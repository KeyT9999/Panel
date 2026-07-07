import type { Document } from 'mongoose';
import { Schema as MongooseSchema } from 'mongoose';
export type JobDocument = Job & Document;
export declare class Job {
    userId: MongooseSchema.Types.ObjectId;
    type: 'edit-image' | 'generate-image' | 'upscale' | 'remove-background' | 'batch';
    status: 'pending' | 'processing' | 'completed' | 'failed';
    model: string;
    prompt: string;
    enhancedPrompt?: string;
    inputImageUrl?: string;
    outputImageUrl?: string;
    referenceImageUrls?: string[];
    creditCost: number;
    errorMessage?: string;
    completedAt?: Date;
}
export declare const JobSchema: MongooseSchema<Job, import("mongoose").Model<Job, any, any, any, Document<unknown, any, Job, any, {}> & Job & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Job, Document<unknown, {}, import("mongoose").FlatRecord<Job>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Job> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
//# sourceMappingURL=job.schema.d.ts.map