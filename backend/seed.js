const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');

dotenv.config();

const doctorsData = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikram Rao',
    specialization: 'Orthopedics',
    consultationFee: 1200,
    isAvailable: false,
  },
];

const doctorAccountData = {
  name: 'Dr. Aarav Mehta',
  email: 'aarav.mehta@medislot.com',
  password: 'Doctor@123',
  phone: '9876543210',
  role: 'doctor',
};

const seedDatabase = async () => {
  try {
    const conn = await connectDB();

    // Seed doctors without duplicating existing records
    let doctorsInserted = 0;
    for (const doc of doctorsData) {
      const exists = await Doctor.findOne({
        name: doc.name,
        specialization: doc.specialization,
      });
      if (!exists) {
        await Doctor.create(doc);
        doctorsInserted += 1;
      }
    }

    // Seed one doctor login account without duplicating
    let userInserted = 0;
    const existingDoctorUser = await User.findOne({
      email: doctorAccountData.email,
    });
    if (!existingDoctorUser) {
      await User.create(doctorAccountData);
      userInserted += 1;
    }

    const collections = await conn.connection.db.listCollections().toArray();
    const collectionNames = collections.map((c) => c.name).sort();
    const doctorCount = await Doctor.countDocuments();
    const userCount = await User.countDocuments();

    console.log('Seed completed successfully.');
    console.log(`Database Name: ${conn.connection.name}`);
    console.log(`Collections: ${collectionNames.join(', ')}`);
    console.log(
      `Doctors: ${doctorCount} total (${doctorsInserted} newly inserted)`
    );
    console.log(
      `Users: ${userCount} total (${userInserted} doctor account newly inserted)`
    );

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error(`Seed Error: ${error.message}`);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seedDatabase();
