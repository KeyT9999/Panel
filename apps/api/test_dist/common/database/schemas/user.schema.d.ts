import type { Document } from 'mongoose';
import { Schema as MongooseSchema } from 'mongoose';
export type UserDocument = User & Document;
export declare class User {
    email: string;
    passwordHash: string;
    name: string;
    avatar?: string;
    planId?: MongooseSchema.Types.ObjectId;
    creditBalance: number;
    role: 'user' | 'admin';
    isActive: boolean;
}
export declare const UserSchema: MongooseSchema<User, import("mongoose").Model<User, any, any, any, Document<unknown, any, User, any, {}> & User & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, User, Document<unknown, {}, import("mongoose").FlatRecord<User>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<User> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
//# sourceMappingURL=user.schema.d.ts.map