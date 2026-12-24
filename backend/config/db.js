const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected...');

    const db = mongoose.connection.db;

    // A new database has no patients collection yet, so there is no old index to remove.
    const collections = await db.listCollections({ name: 'patients' }).toArray();
    if (collections.length === 0) return;

    const indexes = await db.collection('patients').indexes();
    const hasOldIndex = indexes.some((idx) => idx.name === 'qrCodeId_1');
    if (hasOldIndex) {
      await db.collection('patients').dropIndex('qrCodeId_1');
      console.log('Dropped legacy qrCodeId index.');
    }
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
