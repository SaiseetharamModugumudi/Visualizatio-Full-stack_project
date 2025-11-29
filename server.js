const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const cors = require('cors');
require('dotenv').config();

const Insight = require('./src/models/Insight');

const app = express();
// Use PORT from environment (for deployment platforms like Render, Railway) or default to 4000
const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hireking_dashboard';

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Static frontend
app.use(express.static(path.join(__dirname, 'public')));

// API: get insights with filters
app.get('/api/insights', async (req, res) => {
  try {
    const {
      end_year,
      topic,
      sector,
      region,
      pestle,
      source,
      swot,
      country,
      city
    } = req.query;

    const query = {};

    if (end_year) query.end_year = Number(end_year);
    if (topic) query.topic = topic;
    if (sector) query.sector = sector;
    if (region) query.region = region;
    if (pestle) query.pestle = pestle;
    if (source) query.source = source;
    if (swot) query.swot = swot;
    if (country) query.country = country;
    if (city) query.city = city;

    const results = await Insight.find(query).lean();
    res.json(results);
  } catch (err) {
    console.error('Error fetching insights', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: get distinct values for filters
app.get('/api/filters', async (_req, res) => {
  try {
    const [
      endYears,
      topics,
      sectors,
      regions,
      pestles,
      sources,
      swots,
      countries,
      cities
    ] = await Promise.all([
      Insight.distinct('end_year'),
      Insight.distinct('topic'),
      Insight.distinct('sector'),
      Insight.distinct('region'),
      Insight.distinct('pestle'),
      Insight.distinct('source'),
      Insight.distinct('swot'),
      Insight.distinct('country'),
      Insight.distinct('city')
    ]);

    res.json({
      endYears: endYears.filter((v) => v !== null && v !== '').sort(),
      topics: topics.filter(Boolean).sort(),
      sectors: sectors.filter(Boolean).sort(),
      regions: regions.filter(Boolean).sort(),
      pestles: pestles.filter(Boolean).sort(),
      sources: sources.filter(Boolean).sort(),
      swots: swots.filter(Boolean).sort(),
      countries: countries.filter(Boolean).sort(),
      cities: cities.filter(Boolean).sort()
    });
  } catch (err) {
    console.error('Error fetching filters', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

async function start() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, {
      autoIndex: true
    });
    console.log('✓ Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`✓ Server listening on http://localhost:${PORT}`);
      console.log(`✓ Dashboard available at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    if (err.message.includes('ECONNREFUSED')) {
      console.error('\n💡 MongoDB connection error. Solutions:');
      console.error('   1. Use MongoDB Atlas (cloud): https://cloud.mongodb.com');
      console.error('   2. Install and start local MongoDB');
      console.error('   3. Check your MONGODB_URI in .env file');
    }
    process.exit(1);
  }
}

start();


