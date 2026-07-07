import type { Document } from 'mongoose';
import { Schema as MongooseSchema } from 'mongoose';
export type ApiUsageLogDocument = ApiUsageLog & Document;
export declare class ApiUsageLog {
    provider: string;
    model: string;
    jobId: MongooseSchema.Types.ObjectId;
    userId: MongooseSchema.Types.ObjectId;
    estimatedCost: number;
    status: string;
}
export declare const ApiUsageLogSchema: MongooseSchema<ApiUsageLog, import("mongoose").Model<ApiUsageLog, any, any, any, Document<unknown, any, ApiUsageLog, any, {}> & ApiUsageLog & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, ApiUsageLog, Document<unknown, {}, import("mongoose").FlatRecord<ApiUsageLog>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<ApiUsageLog> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
//# sourceMappingURL=api-usage-log.schema.d.ts.map