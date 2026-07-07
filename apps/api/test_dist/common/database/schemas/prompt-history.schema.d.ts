import type { Document } from 'mongoose';
import { Schema as MongooseSchema } from 'mongoose';
export type PromptHistoryDocument = PromptHistory & Document;
export declare class PromptHistory {
    userId: MongooseSchema.Types.ObjectId;
    prompt: string;
    enhancedPrompt?: string;
    presetType?: string;
}
export declare const PromptHistorySchema: MongooseSchema<PromptHistory, import("mongoose").Model<PromptHistory, any, any, any, Document<unknown, any, PromptHistory, any, {}> & PromptHistory & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, PromptHistory, Document<unknown, {}, import("mongoose").FlatRecord<PromptHistory>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<PromptHistory> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
//# sourceMappingURL=prompt-history.schema.d.ts.map