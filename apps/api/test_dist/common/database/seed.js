"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-disable no-console */
const mongoose_1 = __importDefault(require("mongoose"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
function loadEnv() {
    // Check process.cwd() first (root or app folder)
    let envPath = path.resolve(process.cwd(), '.env');
    if (!fs.existsSync(envPath)) {
        envPath = path.resolve(process.cwd(), '../../.env');
    }
    if (!fs.existsSync(envPath)) {
        envPath = path.resolve(__dirname, '../../../../../.env');
    }
    if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, 'utf8');
        content.split('\n').forEach((line) => {
            const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
            if (match) {
                const key = match[1];
                let value = match[2] || '';
                // Remove surrounding quotes if any
                if (value.length > 0 && value.charAt(0) === '"' && value.charAt(value.length - 1) === '"') {
                    value = value.substring(1, value.length - 1);
                }
                process.env[key] = value;
            }
        });
    }
}
async function runSeed() {
    loadEnv();
    const mongoUri = process.env.MONGODB_URI || 'mongodb://admin:admin@localhost:27017/ai_studio?authSource=admin';
    console.log(`Connecting to MongoDB at: ${mongoUri}`);
    try {
        await mongoose_1.default.connect(mongoUri);
        console.log('Connected successfully!');
        // 1. Seed Plans
        console.log('Seeding SaaS plans...');
        const plansCollection = mongoose_1.default.connection.collection('plans');
        await plansCollection.deleteMany({});
        await plansCollection.insertMany([
            {
                name: 'Free',
                monthlyCredit: 10,
                price: 0,
                features: { upscale: false, batch: false, characterLock: false },
                createdAt: new Date(),
                updatedAt: new Date(),
            },
            {
                name: 'Pro',
                monthlyCredit: 150,
                price: 1900, // $19.00 represented in cents
                features: { upscale: true, batch: true, characterLock: true },
                createdAt: new Date(),
                updatedAt: new Date(),
            },
            {
                name: 'Studio',
                monthlyCredit: 500,
                price: 4900, // $49.00 represented in cents
                features: { upscale: true, batch: true, characterLock: true },
                createdAt: new Date(),
                updatedAt: new Date(),
            },
        ]);
        console.log('Plans seeded!');
        // 2. Seed Presets
        console.log('Seeding default AI presets...');
        const presetsCollection = mongoose_1.default.connection.collection('presets');
        await presetsCollection.deleteMany({});
        await presetsCollection.insertMany([
            {
                name: 'Studio light',
                category: 'lighting',
                promptTemplate: 'Studio lighting, professional portrait photography, soft highlights, clean reflective studio background, detailed facial features',
                isActive: true,
                createdAt: new Date(),
                updatedAt: new Date(),
            },
            {
                name: 'Sunset background',
                category: 'background',
                promptTemplate: 'Replace background with a cinematic golden hour sunset sky, warm backlight hitting the subject, realistic depth of field, natural shadows',
                isActive: true,
                createdAt: new Date(),
                updatedAt: new Date(),
            },
            {
                name: 'Change outfit',
                category: 'outfit',
                promptTemplate: 'Change the current clothing to a sleek professional business suit, high-quality fabric texture, natural pose folds, matching colors',
                isActive: true,
                createdAt: new Date(),
                updatedAt: new Date(),
            },
            {
                name: 'Skin retouch',
                category: 'skin',
                promptTemplate: 'High-end beauty retouch, soft natural skin texture, smooth lighting transitions, remove blemishes, maintain realistic pores and details',
                isActive: true,
                createdAt: new Date(),
                updatedAt: new Date(),
            },
            {
                name: 'Product photo',
                category: 'product',
                promptTemplate: 'Commercial product photography, glossy polished surface, studio lighting with clean softbox reflections, commercial style advertisement concept',
                isActive: true,
                createdAt: new Date(),
                updatedAt: new Date(),
            },
            {
                name: 'Wedding photo',
                category: 'wedding',
                promptTemplate: 'Bright cinematic wedding portrait, soft romantic pastel color grading, warm sun flare, dreamlike romantic composition',
                isActive: true,
                createdAt: new Date(),
                updatedAt: new Date(),
            },
            {
                name: 'Vintage style',
                category: 'style',
                promptTemplate: '35mm vintage film photography style, retro warm color palette, subtle film grain, nostalgic aesthetic, classic analog film look',
                isActive: true,
                createdAt: new Date(),
                updatedAt: new Date(),
            },
        ]);
        console.log('Presets seeded!');
        console.log('Database seeding finished successfully!');
    }
    catch (error) {
        console.error('Seeding failed:', error);
    }
    finally {
        await mongoose_1.default.disconnect();
        console.log('Disconnected from MongoDB.');
    }
}
runSeed();
//# sourceMappingURL=seed.js.map