/* eslint-disable no-console */
import mongoose from 'mongoose';
import * as fs from 'fs';
import * as path from 'path';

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
        process.env[key!] = value;
      }
    });
  }
}

async function runSeed() {
  loadEnv();
  const mongoUri = process.env.MONGODB_URI || 'mongodb://admin:admin@localhost:27017/ai_studio?authSource=admin';

  console.log(`Connecting to MongoDB at: ${mongoUri}`);
  try {
    await mongoose.connect(mongoUri);
    console.log('Connected successfully!');

    // 1. Seed Plans
    console.log('Seeding SaaS plans...');
    const plansCollection = mongoose.connection.collection('plans');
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
    const presetsCollection = mongoose.connection.collection('presets');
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
  } catch (error) {
    console.error('Seeding failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
}

runSeed();
