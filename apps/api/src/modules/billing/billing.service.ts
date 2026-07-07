import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { PayOS } from '@payos/node';
import { User, UserDocument } from '../../common/database/schemas/user.schema';
import { Plan, PlanDocument } from '../../common/database/schemas/plan.schema';
import { CreditTransaction, CreditTransactionDocument } from '../../common/database/schemas/credit-transaction.schema';
import { PaymentOrder, PaymentOrderDocument } from '../../common/database/schemas/payment-order.schema';

@Injectable()
export class BillingService {
  private payOS: PayOS;

  constructor(
    private readonly configService: ConfigService,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Plan.name) private readonly planModel: Model<PlanDocument>,
    @InjectModel(CreditTransaction.name) private readonly creditTransactionModel: Model<CreditTransactionDocument>,
    @InjectModel(PaymentOrder.name) private readonly paymentOrderModel: Model<PaymentOrderDocument>,
  ) {
    const clientId = this.configService.get<string>('payos.clientId');
    const apiKey = this.configService.get<string>('payos.apiKey');
    const checksumKey = this.configService.get<string>('payos.checksumKey');

    if (!clientId || !apiKey || !checksumKey) {
      throw new InternalServerErrorException('Cấu hình PayOS thiếu Client ID, API Key hoặc Checksum Key');
    }

    this.payOS = new PayOS({ clientId, apiKey, checksumKey });
  }

  async getPlans(): Promise<PlanDocument[]> {
    return this.planModel.find().exec();
  }

  async createCheckoutSession(userId: string, planId: string) {
    const plan = await this.planModel.findById(planId).exec();
    if (!plan) {
      throw new NotFoundException('Gói dịch vụ không tồn tại');
    }

    if (plan.price <= 0) {
      throw new BadRequestException('Không thể thanh toán cho gói miễn phí');
    }

    const orderCode = Date.now() + Math.floor(Math.random() * 1000);
    const amountVnd = plan.price * 250; // USD cents to VND

    const returnUrl = this.configService.get<string>('payos.returnUrl');
    const cancelUrl = this.configService.get<string>('payos.cancelUrl');

    if (!returnUrl || !cancelUrl) {
      throw new InternalServerErrorException('Chưa cấu hình returnUrl hoặc cancelUrl cho PayOS');
    }

    try {
      const paymentData = {
        orderCode,
        amount: amountVnd,
        description: `Mua goi ${plan.name}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').slice(0, 25), // PayOS allows max 25 chars, alphanumeric
        returnUrl,
        cancelUrl,
      };

      const checkoutResponse = await this.payOS.paymentRequests.create(paymentData);

      // Save payment order to track
      const order = new this.paymentOrderModel({
        orderCode,
        userId,
        planId: plan._id,
        amount: amountVnd,
        status: 'pending',
      });
      await order.save();

      return {
        orderCode,
        checkoutUrl: checkoutResponse.checkoutUrl,
        qrCode: checkoutResponse.qrCode,
      };
    } catch (err: any) {
      throw new InternalServerErrorException(`Lỗi tạo phiên thanh toán PayOS: ${err.message}`);
    }
  }

  async handlePayOSWebhook(webhookBody: any) {
    try {
      const verifiedData = await this.payOS.webhooks.verify(webhookBody);
      if (!verifiedData) {
        throw new BadRequestException('Xác thực chữ ký webhook PayOS thất bại');
      }

      const { orderCode, code } = verifiedData;

      if (code === '00') {
        const order = await this.paymentOrderModel.findOne({ orderCode, status: 'pending' }).exec();
        if (order) {
          order.status = 'completed';
          await order.save();

          const plan = await this.planModel.findById(order.planId).exec();
          if (plan) {
            const user = await this.userModel.findById(order.userId).exec();
            if (user) {
              user.planId = plan._id as any;
              user.creditBalance += plan.monthlyCredit;
              await user.save();

              // Record credit transaction
              const tx = new this.creditTransactionModel({
                userId: user._id,
                amount: plan.monthlyCredit,
                type: 'purchase',
                reason: `Thanh toán gói ${plan.name} qua PayOS`,
              });
              await tx.save();
            }
          }
        }
      } else {
        // Cancel order if not completed
        const order = await this.paymentOrderModel.findOne({ orderCode, status: 'pending' }).exec();
        if (order) {
          order.status = 'cancelled';
          await order.save();
        }
      }
      return { success: true };
    } catch (err: any) {
      throw new BadRequestException(`Xử lý webhook thất bại: ${err.message}`);
    }
  }
}
