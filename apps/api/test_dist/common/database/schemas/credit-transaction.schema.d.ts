import type { Document } from 'mongoose';
import { Schema as MongooseSchema } from 'mongoose';
export type CreditTransactionDocument = CreditTransaction & Document;
export declare class CreditTransaction {
    userId: MongooseSchema.Types.ObjectId;
    amount: number;
    type: 'purchase' | 'usage' | 'refund' | 'admin-adjust' | 'monthly-reset';
    reason: string;
    jobId?: MongooseSchema.Types.ObjectId;
}
export declare const CreditTransactionSchema: MongooseSchema<CreditTransaction, import("mongoose").Model<CreditTransaction, any, any, any, Document<unknown, any, CreditTransaction, any, {}> & CreditTransaction & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, CreditTransaction, Document<unknown, {}, import("mongoose").FlatRecord<CreditTransaction>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<CreditTransaction> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
//# sourceMappingURL=credit-transaction.schema.d.ts.map