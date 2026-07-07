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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreditTransactionSchema = exports.CreditTransaction = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let CreditTransaction = class CreditTransaction {
    userId;
    amount; // Positive for top-up, negative for usage
    type;
    reason; // e.g., 'Completed Edit Image Job #123' or 'Stripe Package Purchase'
    jobId;
};
exports.CreditTransaction = CreditTransaction;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'User', required: true, index: true }),
    __metadata("design:type", mongoose_2.Schema.Types.ObjectId)
], CreditTransaction.prototype, "userId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], CreditTransaction.prototype, "amount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: ['purchase', 'usage', 'refund', 'admin-adjust', 'monthly-reset'] }),
    __metadata("design:type", String)
], CreditTransaction.prototype, "type", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], CreditTransaction.prototype, "reason", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'Job' }),
    __metadata("design:type", mongoose_2.Schema.Types.ObjectId)
], CreditTransaction.prototype, "jobId", void 0);
exports.CreditTransaction = CreditTransaction = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'credit_transactions' })
], CreditTransaction);
exports.CreditTransactionSchema = mongoose_1.SchemaFactory.createForClass(CreditTransaction);
// Add compound index for user + date for audit performance
exports.CreditTransactionSchema.index({ userId: 1, createdAt: -1 });
//# sourceMappingURL=credit-transaction.schema.js.map