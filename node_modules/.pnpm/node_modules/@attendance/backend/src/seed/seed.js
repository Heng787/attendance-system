const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
async function seed() { await connectDB(); console.log('Seeding...'); process.exit(0); }
seed();