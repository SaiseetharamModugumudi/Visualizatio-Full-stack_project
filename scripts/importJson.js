/* 
 * Script to import jsondata.json into MongoDB.
 * Place your jsondata.json file in backend/data/jsondata.json
 * Then run: npm run import:json
 */

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();

const Insight = require('../src/models/Insight');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hireking_dashboard';
const DATA_PATH = path.join(__dirname, '..', 'data', 'jsondata.json');

async function run() {
  try {
    console.log('Connecting to MongoDB...');
    console.log('URI:', MONGODB_URI.replace(/\/\/.*@/, '//***:***@')); // Hide password in logs
    
    await mongoose.connect(MONGODB_URI, { autoIndex: true });
    console.log('✓ Connected to MongoDB');

    if (!fs.existsSync(DATA_PATH)) {
      throw new Error(`File not found: ${DATA_PATH}\nPlease ensure jsondata.json is placed in backend/data/`);
    }

    const raw = fs.readFileSync(DATA_PATH, 'utf-8');
    const json = JSON.parse(raw);

    if (!Array.isArray(json)) {
      throw new Error('jsondata.json must contain an array of documents');
    }

    console.log(`Found ${json.length} documents in JSON file`);
    await Insight.deleteMany({});
    console.log('✓ Cleared existing data');

    await Insight.insertMany(json);
    console.log(`✓ Successfully inserted ${json.length} documents`);
    console.log('\n✅ Import completed! You can now run: npm start');
  } catch (err) {
    console.error('\n❌ Import failed:', err.message);
    if (err.message.includes('ECONNREFUSED')) {
      console.error('\n💡 MongoDB connection error. Solutions:');
      console.error('   1. Use MongoDB Atlas (cloud): https://cloud.mongodb.com');
      console.error('   2. Install and start local MongoDB');
      console.error('   3. Check your MONGODB_URI in .env file');
    }
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

run();


