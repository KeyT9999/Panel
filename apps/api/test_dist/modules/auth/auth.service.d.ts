import type { Model } from 'mongoose';
import type { JwtService } from '@nestjs/jwt';
import type { UserDocument } from '../../common/database/schemas/user.schema';
import type { RegisterDto, LoginDto } from './dtos/auth.dtos';
export declare class AuthService {
    private readonly userModel;
    private readonly jwtService;
    constructor(userModel: Model<UserDocument>, jwtService: JwtService);
    register(dto: RegisterDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            name: string;
            avatar: string | undefined;
            creditBalance: number;
            role: "user" | "admin";
            planId: string | undefined;
        };
    }>;
    login(dto: LoginDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            name: string;
            avatar: string | undefined;
            creditBalance: number;
            role: "user" | "admin";
            planId: string | undefined;
        };
    }>;
    refresh(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            name: string;
            avatar: string | undefined;
            creditBalance: number;
            role: "user" | "admin";
            planId: string | undefined;
        };
    }>;
    private generateTokens;
    private sanitizeUser;
}
//# sourceMappingURL=auth.service.d.ts.map