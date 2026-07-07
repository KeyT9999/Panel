import type { AuthService } from './auth.service';
import type { RegisterDto, LoginDto, RefreshTokenDto } from './dtos/auth.dtos';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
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
    refresh(dto: RefreshTokenDto): Promise<{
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
    getMe(user: {
        userId: string;
        email: string;
        role: string;
    }): Promise<{
        userId: string;
        email: string;
        role: string;
    }>;
}
//# sourceMappingURL=auth.controller.d.ts.map