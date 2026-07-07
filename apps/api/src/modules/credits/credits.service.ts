import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { ClientSession, Model} from 'mongoose';
import { Types } from 'mongoose';
import type { UserDocument } from '../../common/database/schemas/user.schema';
import { User } from '../../common/database/schemas/user.schema';
import type { CreditTransactionDocument } from '../../common/database/schemas/credit-transaction.schema';
import { CreditTransaction } from '../../common/database/schemas/credit-transaction.schema';

@Injectable()
export class CreditsService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(CreditTransaction.name)
    private readonly transactionModel: Model<CreditTransactionDocument>,
  ) {}

  /**
   * Retrieves the current credit balance of a user.
   */
  async getBalance(userId: string): Promise<number> {
    const user = await this.userModel.findById(userId).select('creditBalance').exec();
    if (!user) {
      throw new NotFoundException('Người dùng không tồn tại');
    }
    return user.creditBalance;
  }

  /**
   * Ledger-style atomic credit transaction.
   * Decrements or increments a user's credit balance and creates a transaction log.
   */
  async transact(
    userId: string,
    amount: number,
    type: 'purchase' | 'usage' | 'refund' | 'admin-adjust' | 'monthly-reset',
    reason: string,
    jobId?: string,
  ): Promise<number> {
    if (amount === 0) {
      return this.getBalance(userId);
    }

    let session: ClientSession | null = null;
    try {
      session = await this.userModel.db.startSession();
      let updatedBalance = 0;

      try {
        await session.withTransaction(async () => {
          const user = await this.userModel.findById(userId).session(session).exec();
          if (!user) {
            throw new NotFoundException('Người dùng không tồn tại');
          }

          if (amount < 0 && user.creditBalance + amount < 0) {
            throw new BadRequestException('Không đủ credit để thực hiện tác vụ này');
          }

          const updatedUser = await this.userModel.findByIdAndUpdate(
            userId,
            { $inc: { creditBalance: amount } },
            { new: true, session },
          ).exec();

          if (!updatedUser) {
            throw new BadRequestException('Cập nhật số dư credit thất bại');
          }

          updatedBalance = updatedUser.creditBalance;

          const transaction = new this.transactionModel({
            userId: new Types.ObjectId(userId),
            amount,
            type,
            reason,
            jobId: jobId ? new Types.ObjectId(jobId) : undefined,
          });

          await transaction.save({ session });
        });

        return updatedBalance;
      } catch (transError: any) {
        // If it's a business validation exception we threw, propagate it directly
        if (transError instanceof BadRequestException || transError instanceof NotFoundException) {
          throw transError;
        }
        // Otherwise (e.g. "Transaction numbers are only allowed on a replica set..."), fallback to non-transactional
        return this.transactWithoutSession(userId, amount, type, reason, jobId);
      } finally {
        if (session) {
          await session.endSession();
        }
      }
    } catch (outerError: any) {
      // If we failed to start session or any other outer error, and it's not a business error, fallback
      if (outerError instanceof BadRequestException || outerError instanceof NotFoundException) {
        throw outerError;
      }
      return this.transactWithoutSession(userId, amount, type, reason, jobId);
    }
  }

  /**
   * Helper to perform ledger update without transaction session.
   * Used for standalone MongoDB installations during development.
   */
  private async transactWithoutSession(
    userId: string,
    amount: number,
    type: 'purchase' | 'usage' | 'refund' | 'admin-adjust' | 'monthly-reset',
    reason: string,
    jobId?: string,
  ): Promise<number> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('Người dùng không tồn tại');
    }

    if (amount < 0 && user.creditBalance + amount < 0) {
      throw new BadRequestException('Không đủ credit để thực hiện tác vụ này');
    }

    const updatedUser = await this.userModel.findByIdAndUpdate(
      userId,
      { $inc: { creditBalance: amount } },
      { new: true },
    ).exec();

    if (!updatedUser) {
      throw new BadRequestException('Cập nhật số dư credit thất bại');
    }

    const transaction = new this.transactionModel({
      userId: new Types.ObjectId(userId),
      amount,
      type,
      reason,
      jobId: jobId ? new Types.ObjectId(jobId) : undefined,
    });
    await transaction.save();

    return updatedUser.creditBalance;
  }

  /**
   * Retrieves credit transaction history for a user.
   */
  async getTransactionHistory(userId: string): Promise<CreditTransaction[]> {
    return this.transactionModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .exec();
  }
}
