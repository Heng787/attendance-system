/**
 * @file server.js
 * @description Application entry point.
 * Connects to MongoDB then starts the HTTP server.
 * @depends ./app, ./config/db, ./config/env
 */

"use strict";

const app = require("./app");
const { connectDB } = require("./config/db");
const { PORT } = require("./config/env");

async function startServer() {
  await connectDB();

  // Added '0.0.0.0' right after PORT
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Workforce Management API running on port ${PORT}`);
    console.log(
      `[Server] Environment: ${process.env.NODE_ENV || "development"}`,
    );
    console.log(`[Server] Health check: http://localhost:${PORT}/health`);
  });
}

startServer();
