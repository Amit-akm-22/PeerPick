/**
 * Seed Script — creates initial admin accounts and sample categories.
 *
 * Usage:
 *   node src/utils/seed.js
 *
 * WARNING: This will NOT duplicate existing records (idempotent by email/name).
 * Safe to run multiple times.
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const Category = require('../models/Category');
const slugify = require('slugify');

// ── Admin credentials from .env ──────────────────────────────────────────────
// Set SEED_* variables in your .env before running this script.
const ADMINS = [
  {
    name:         process.env.SEED_ADMIN_NAME     || 'Admin',
    email:        process.env.SEED_ADMIN_EMAIL    || 'admin@campusmarket.in',
    passwordHash: process.env.SEED_ADMIN_PASSWORD || 'Admin@1234',
    role: 'admin',
  },
];

// Warn if still using fallback defaults
const usingDefaults = !process.env.SEED_ADMIN_EMAIL;
if (usingDefaults) {
  console.warn('⚠  SEED_* env vars not set — using built-in default credentials.');
  console.warn('   Set SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, etc. in .env\n');
}

const CATEGORIES = [
  { name: 'Books', description: 'Textbooks, novels, guides and study material.' },
  { name: 'Electronics', description: 'Mobiles, laptops, chargers and accessories.' },
  { name: 'Furniture', description: 'Chairs, tables, shelves and room essentials.' },
  { name: 'Cycles', description: 'Bicycles and cycling accessories.' },
  { name: 'Stationery', description: 'Pens, notebooks, art supplies and more.' },
  { name: 'Clothing', description: 'Clothes, shoes and accessories.' },
  { name: 'Daily Essentials', description: 'Kitchen, bathroom and daily use items.' },
  { name: 'Other', description: 'Everything else that does not fit above.' },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✔ Connected to MongoDB');

    // Seed admins
    for (const adminData of ADMINS) {
      const existing = await Admin.findOne({ email: adminData.email });
      if (!existing) {
        await Admin.create(adminData);
        console.log(`✔ Created admin: ${adminData.email}`);
      } else {
        console.log(`  Skipped (already exists): ${adminData.email}`);
      }
    }

    // Seed categories
    for (const catData of CATEGORIES) {
      const slug = slugify(catData.name, { lower: true, strict: true });
      const existing = await Category.findOne({ slug });
      if (!existing) {
        await Category.create({ ...catData, slug });
        console.log(`✔ Created category: ${catData.name}`);
      } else {
        console.log(`  Skipped (already exists): ${catData.name}`);
      }
    }

    console.log('\n✅ Seed complete!');
    console.log('\nAdmin credentials seeded:');
    ADMINS.forEach((a) =>
      console.log(`  [${a.role}] ${a.email} / ${a.passwordHash}`)
    );
    console.log('\n⚠  Change these passwords immediately in production!\n');

  } catch (error) {
    console.error('❌ Seed failed:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seed();
