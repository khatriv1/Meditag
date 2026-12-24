const mongoose = require('mongoose');

const generatePatientId = (name) => {
  const prefix = name
    .trim()
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 6) || 'PAT';
  const num = Math.floor(10000 + Math.random() * 90000);
  return `${prefix}-${num}`;
};

const PatientSchema = new mongoose.Schema(
  {
    patientId: { type: String, unique: true },
    name: { type: String, required: true, trim: true },
    dob: { type: Date, required: true },
    criticalData: {
      allergies: { type: [String], default: [] },
      medications: { type: [String], default: [] },
      chronicConditions: { type: [String], default: [] },
    },
  },
  { timestamps: true }
);

PatientSchema.pre('save', async function (next) {
  if (!this.patientId) {
    let id = generatePatientId(this.name);
    let exists = await mongoose.model('Patient').findOne({ patientId: id });
    while (exists) {
      id = generatePatientId(this.name);
      exists = await mongoose.model('Patient').findOne({ patientId: id });
    }
    this.patientId = id;
  }
  next();
});

module.exports = mongoose.model('Patient', PatientSchema);
