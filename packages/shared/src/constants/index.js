"use strict";
// ============================================
// Shared Constants — Photoshop AI Studio
// ============================================
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAX_IMAGE_SIZE = exports.SUPPORTED_IMAGE_FORMATS = exports.MAX_REFERENCE_IMAGES = exports.API_ROUTES = exports.JOB_STATUS_LABELS = exports.CREDIT_COSTS = void 0;
/** Credit costs per job type */
exports.CREDIT_COSTS = {
    'edit-image': 2,
    'generate-image': 2,
    upscale: 1,
    'remove-background': 2,
    'character-lock-addon': 1, // Additional cost when character lock is enabled
    batch: 2,
};
/** Job status labels (Vietnamese) */
exports.JOB_STATUS_LABELS = {
    pending: 'Đang chờ',
    processing: 'Đang xử lý',
    completed: 'Hoàn thành',
    failed: 'Thất bại',
};
/** API routes */
exports.API_ROUTES = {
    AUTH: {
        REGISTER: '/auth/register',
        LOGIN: '/auth/login',
        REFRESH: '/auth/refresh',
        LOGOUT: '/auth/logout',
    },
    USER: {
        ME: '/me',
        CREDITS: '/me/credits',
        PLAN: '/me/plan',
    },
    IMAGES: {
        UPLOAD: '/images/upload',
    },
    JOBS: {
        EDIT_IMAGE: '/jobs/edit-image',
        GENERATE_IMAGE: '/jobs/generate-image',
        UPSCALE: '/jobs/upscale',
        GET_BY_ID: '/jobs/:id',
        GET_RESULT: '/jobs/:id/result',
    },
    HISTORY: '/history',
    PROMPT: {
        ENHANCE: '/prompt/enhance',
    },
    PRESETS: {
        LIST: '/presets',
        RUN: '/presets/run',
    },
    ADMIN: {
        USERS: '/admin/users',
        JOBS: '/admin/jobs',
        USAGE: '/admin/usage',
        ADD_CREDIT: '/admin/users/:id/add-credit',
        PRESETS: '/admin/presets',
    },
};
/** Maximum reference images allowed */
exports.MAX_REFERENCE_IMAGES = 4;
/** Supported image formats */
exports.SUPPORTED_IMAGE_FORMATS = ['image/jpeg', 'image/png', 'image/webp'];
/** Maximum image upload size in bytes (20MB) */
exports.MAX_IMAGE_SIZE = 20 * 1024 * 1024;
//# sourceMappingURL=index.js.map