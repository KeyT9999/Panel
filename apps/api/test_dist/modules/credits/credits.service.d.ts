import type { Model } from 'mongoose';
import type { UserDocument } from '../../common/database/schemas/user.schema';
import type { CreditTransactionDocument } from '../../common/database/schemas/credit-transaction.schema';
import { CreditTransaction } from '../../common/database/schemas/credit-transaction.schema';
export declare class CreditsService {
    private readonly userModel;
    private readonly transactionModel;
    constructor(userModel: Model<UserDocument>, transactionModel: Model<CreditTransactionDocument>);
    /**
     * Retrieves the current credit balance of a user.
     */
    getBalance(userId: string): Promise<number>;
    /**
     * Ledger-style atomic credit transaction.
     * Decrements or increments a user's credit balance and creates a transaction log.
     */
    transact(userId: string, amount: number, type: 'purchase' | 'usage' | 'refund' | 'admin-adjust' | 'monthly-reset', reason: string, jobId?: string): Promise<number>;
    /**
     * Retrieves credit transaction history for a user.
     */
    getTransactionHistory(userId: string): Promise<CreditTransaction[]>;
}
//# sourceMappingURL=credits.service.d.ts.map