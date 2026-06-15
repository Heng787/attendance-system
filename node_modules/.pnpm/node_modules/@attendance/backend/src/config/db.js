/**
 * @file db.js
 * @description Mongoose connection with retry logic (3 attempts, 3s delay).
 * Masks password in logged URI for security.
 * @depends mongoose, config/env.js
 */

'use strict';

const mongoose = require('mongoose');
const { MONGODB_URI } = require('./env');

/**
 * Masks credentials in a MongoDB URI for safe logging.
 * @param {string} uri
 * @returns {string}
 */
function maskUri(uri) {
  return uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@');
}

/**
 * Connects to MongoDB with retry logic.
 * @param {number} retries - Remaining attempts
 * @param {number} delayMs - Delay between retries in ms
 */
async function connectDB(retries = 3, delayMs = 3000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await mongoose.connect(MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`[DB] Connected to ${maskUri(MONGODB_URI)}`);
      return;
    } catch (err) {
      console.error(`[DB] Connection attempt ${attempt}/${retries} failed: ${err.message}`);
      if (attempt < retries) {
        console.log(`[DB] Retrying in ${delayMs / 1000}s...`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      } else {
        console.error('[DB] All connection attempts failed. Exiting.');
        process.exit(1);
      }
    }
  }
}

module.exports = { connectDB };