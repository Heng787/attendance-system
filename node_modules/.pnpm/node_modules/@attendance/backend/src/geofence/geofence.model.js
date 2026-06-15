const mongoose = require('mongoose');
const schema = new mongoose.Schema({ name: String, siteName: String, center: { lat: Number, lng: Number }, radiusMeters: Number, isActive: Boolean });
module.exports = mongoose.model('GeofenceZone', schema);