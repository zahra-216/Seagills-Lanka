const mongoose = require('mongoose');
const { Schema } = mongoose;

const reportSchema = new Schema({
  pdfLink: { type: String, required: true }, // Path or cloud storage URL
  title: { type: String, required: true },
  description: { type: String },
  type: { type: String, required: true },
}, { timestamps: { createdAt: 'createdTimestamp', updatedAt: false } }); 
// Only keep createdTimestamp

const Report = mongoose.model('Report', reportSchema);

module.exports = Report;
