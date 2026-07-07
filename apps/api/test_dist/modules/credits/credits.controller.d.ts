import type { CreditsService } from './credits.service';
export declare class CreditsController {
    private readonly creditsService;
    constructor(creditsService: CreditsService);
    getBalance(user: {
        userId: string;
    }): Promise<{
        balance: number;
    }>;
    getTransactions(user: {
        userId: string;
    }): Promise<{
        transactions: import("../../common/database/schemas").CreditTransaction[];
    }>;
}
//# sourceMappingURL=credits.controller.d.ts.map