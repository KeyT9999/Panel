/** Credit costs per job type */
export declare const CREDIT_COSTS: {
    readonly 'edit-image': 2;
    readonly 'generate-image': 2;
    readonly upscale: 1;
    readonly 'remove-background': 2;
    readonly 'character-lock-addon': 1;
    readonly batch: 2;
};
/** Job status labels (Vietnamese) */
export declare const JOB_STATUS_LABELS: {
    readonly pending: "Đang chờ";
    readonly processing: "Đang xử lý";
    readonly completed: "Hoàn thành";
    readonly failed: "Thất bại";
};
/** API routes */
export declare const API_ROUTES: {
    readonly AUTH: {
        readonly REGISTER: "/auth/register";
        readonly LOGIN: "/auth/login";
        readonly REFRESH: "/auth/refresh";
        readonly LOGOUT: "/auth/logout";
    };
    readonly USER: {
        readonly ME: "/me";
        readonly CREDITS: "/me/credits";
        readonly PLAN: "/me/plan";
    };
    readonly IMAGES: {
        readonly UPLOAD: "/images/upload";
    };
    readonly JOBS: {
        readonly EDIT_IMAGE: "/jobs/edit-image";
        readonly GENERATE_IMAGE: "/jobs/generate-image";
        readonly UPSCALE: "/jobs/upscale";
        readonly GET_BY_ID: "/jobs/:id";
        readonly GET_RESULT: "/jobs/:id/result";
    };
    readonly HISTORY: "/history";
    readonly PROMPT: {
        readonly ENHANCE: "/prompt/enhance";
    };
    readonly PRESETS: {
        readonly LIST: "/presets";
        readonly RUN: "/presets/run";
    };
    readonly ADMIN: {
        readonly USERS: "/admin/users";
        readonly JOBS: "/admin/jobs";
        readonly USAGE: "/admin/usage";
        readonly ADD_CREDIT: "/admin/users/:id/add-credit";
        readonly PRESETS: "/admin/presets";
    };
};
/** Maximum reference images allowed */
export declare const MAX_REFERENCE_IMAGES = 4;
/** Supported image formats */
export declare const SUPPORTED_IMAGE_FORMATS: readonly ["image/jpeg", "image/png", "image/webp"];
/** Maximum image upload size in bytes (20MB) */
export declare const MAX_IMAGE_SIZE: number;
//# sourceMappingURL=index.d.ts.map