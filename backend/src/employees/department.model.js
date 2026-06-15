/**
 * @file department.model.js
 * @description Mongoose model for organizational departments.
 * @depends mongoose
 */

'use strict';

const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Department name is required'],
    unique: true,
    trim: true,
  },
  managerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    default: null,
  },
});

module.exports = mongoose.model('Department', departmentSchema);
