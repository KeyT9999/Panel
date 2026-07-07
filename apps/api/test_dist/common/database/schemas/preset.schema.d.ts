import type { Document } from 'mongoose';
export type PresetDocument = Preset & Document;
export declare class Preset {
    name: string;
    category: string;
    promptTemplate: string;
    isActive: boolean;
}
export declare const PresetSchema: import("mongoose").Schema<Preset, import("mongoose").Model<Preset, any, any, any, Document<unknown, any, Preset, any, {}> & Preset & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Preset, Document<unknown, {}, import("mongoose").FlatRecord<Preset>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Preset> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
//# sourceMappingURL=preset.schema.d.ts.map