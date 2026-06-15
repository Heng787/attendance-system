/**
 * @file errorHandler.js
 * @description Global Express error handler (4-argument signature).
 * Handles ZodError → 400, Mongoose ValidationError → 400,
 * Mongoose CastError → 404, duplicate key 11000 → 409, others → 500.
 * Response shape: { success: false, message, errors? }
 * @depends zod, mongoose
 */

'use strict';

const { ZodError } = require('zod');

/**
 * Express global error handler. Must be registered last in app.js.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // --- Zod validation error → 400 ---
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
  }

  // --- Mongoose ValidationError → 400 ---
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors,
    });
  }

  // --- Mongoose CastError (bad ObjectId) → 404 ---
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    return res.status(404).json({
      success: false,
      message: `Resource not found: invalid ID format.`,
    });
  }

  // --- MongoDB duplicate key error → 409 ---
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `A record with this ${field} already exists.`,
    });
  }

  // --- JWT / Auth errors passed through from auth middleware ---
  if (err.status === 401) {
    return res.status(401).json({ success: false, message: err.message });
  }

  // --- All others → 500 ---
  const statusCode = err.status || err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error.',
  });
};

module.exports = { errorHandler };