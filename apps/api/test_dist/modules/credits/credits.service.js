"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreditsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const user_schema_1 = require("../../common/database/schemas/user.schema");
const credit_transaction_schema_1 = require("../../common/database/schemas/credit-transaction.schema");
let CreditsService = class CreditsService {
    userModel;
    transactionModel;
    constructor(userModel, transactionModel) {
        this.userModel = userModel;
        this.transactionModel = transactionModel;
    }
    /**
     * Retrieves the current credit balance of a user.
     */
    async getBalance(userId) {
        const user = await this.userModel.findById(userId).select('creditBalance').exec();
        if (!user) {
            throw new common_1.NotFoundException('Người dùng không tồn tại');
        }
        return user.creditBalance;
    }
    /**
     * Ledger-style atomic credit transaction.
     * Decrements or increments a user's credit balance and creates a transaction log.
     */
    async transact(userId, amount, type, reason, jobId) {
        if (amount === 0) {
            return this.getBalance(userId);
        }
        let session;
        try {
            session = await this.userModel.db.startSession();
        }
        catch (_err) {
            // Standalone MongoDB setup (no replica set configured in development)
            // Execute atomically using sequential updates without session
            const user = await this.userModel.findById(userId).exec();
            if (!user) {
                throw new common_1.NotFoundException('Người dùng không tồn tại');
            }
            if (amount < 0 && user.creditBalance + amount < 0) {
                throw new common_1.BadRequestException('Không đủ credit để thực hiện tác vụ này');
            }
            const updatedUser = await this.userModel.findByIdAndUpdate(userId, { $inc: { creditBalance: amount } }, { new: true }).exec();
            if (!updatedUser) {
                throw new common_1.BadRequestException('Cập nhật số dư credit thất bại');
            }
            // Log the ledger transaction
            const transaction = new this.transactionModel({
                userId: new mongoose_2.Types.ObjectId(userId),
                amount,
                type,
                reason,
                jobId: jobId ? new mongoose_2.Types.ObjectId(jobId) : undefined,
            });
            await transaction.save();
            return updatedUser.creditBalance;
        }
        let updatedBalance = 0;
        try {
            await session.withTransaction(async () => {
                // Fetch user inside transaction session to verify existence
                const user = await this.userModel.findById(userId).session(session).exec();
                if (!user) {
                    throw new common_1.NotFoundException('Người dùng không tồn tại');
                }
                // For deductions (negative amount), verify sufficient balance
                if (amount < 0 && user.creditBalance + amount < 0) {
                    throw new common_1.BadRequestException('Không đủ credit để thực hiện tác vụ này');
                }
                // Perform atomic update inside the transaction
                const updatedUser = await this.userModel.findByIdAndUpdate(userId, { $inc: { creditBalance: amount } }, { new: true, session }).exec();
                if (!updatedUser) {
                    throw new common_1.BadRequestException('Cập nhật số dư credit thất bại');
                }
                updatedBalance = updatedUser.creditBalance;
                // Log the ledger transaction
                const transaction = new this.transactionModel({
                    userId: new mongoose_2.Types.ObjectId(userId),
                    amount,
                    type,
                    reason,
                    jobId: jobId ? new mongoose_2.Types.ObjectId(jobId) : undefined,
                });
                await transaction.save({ session });
            });
            return updatedBalance;
        }
        finally {
            await session.endSession();
        }
    }
    /**
     * Retrieves credit transaction history for a user.
     */
    async getTransactionHistory(userId) {
        return this.transactionModel
            .find({ userId: new mongoose_2.Types.ObjectId(userId) })
            .sort({ createdAt: -1 })
            .exec();
    }
};
exports.CreditsService = CreditsService;
exports.CreditsService = CreditsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(1, (0, mongoose_1.InjectModel)(credit_transaction_schema_1.CreditTransaction.name)),
    __metadata("design:paramtypes", [Function, Function])
], CreditsService);
//# sourceMappingURL=credits.service.js.map