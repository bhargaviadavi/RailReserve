import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Train from '../models/Train.js';
import User from '../models/User.js';

dotenv.config();

const SAMPLE_TRAINS = [
  {
    trainNumber: '12951',
    trainName: 'Mumbai Rajdhani Express',
    source: 'New Delhi',
    destination: 'Mumbai Central',
    departureTime: '16:55',
    arrivalTime: '08:35',
    baseFare: 1100,
    runningDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    routeStops: ['Kota', 'Vadodara', 'Surat'],
    coaches: [
      { coachClass: '3A', totalSeats: 72, availableSeats: 72, fare: 1980 },
      { coachClass: '2A', totalSeats: 48, availableSeats: 48, fare: 2750 },
      { coachClass: '1A', totalSeats: 24, availableSeats: 24, fare: 4180 },
    ],
  },
  {
    trainNumber: '12007',
    trainName: 'Chennai Shatabdi Express',
    source: 'Bengaluru',
    destination: 'Chennai Central',
    departureTime: '06:00',
    arrivalTime: '11:00',
    baseFare: 650,
    runningDays: ['Mon', 'Tue', 'Wed', 'Fri', 'Sat', 'Sun'],
    routeStops: ['Katpadi', 'Vellore'],
    coaches: [
      { coachClass: 'CC', totalSeats: 78, availableSeats: 78, fare: 845 },
      { coachClass: '2A', totalSeats: 40, availableSeats: 40, fare: 1625 },
    ],
  },
  {
    trainNumber: '12259',
    trainName: 'Sealdah Duronto Express',
    source: 'Kolkata',
    destination: 'New Delhi',
    departureTime: '17:00',
    arrivalTime: '11:15',
    baseFare: 950,
    runningDays: ['Mon', 'Wed', 'Thu', 'Sun'],
    routeStops: ['Dhanbad', 'Pt. DD Upadhyaya', 'Kanpur Central'],
    coaches: [
      { coachClass: 'SL', totalSeats: 72, availableSeats: 72, fare: 950 },
      { coachClass: '3A', totalSeats: 72, availableSeats: 72, fare: 1710 },
      { coachClass: '2A', totalSeats: 48, availableSeats: 48, fare: 2375 },
      { coachClass: '1A', totalSeats: 20, availableSeats: 20, fare: 3610 },
    ],
  },
  {
    trainNumber: '12702',
    trainName: 'Hussainsagar Express',
    source: 'Hyderabad',
    destination: 'Pune',
    departureTime: '14:50',
    arrivalTime: '00:40',
    baseFare: 480,
    runningDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    routeStops: ['Wadi', 'Kalaburagi', 'Solapur'],
    coaches: [
      { coachClass: 'SL', totalSeats: 72, availableSeats: 72, fare: 480 },
      { coachClass: '3A', totalSeats: 64, availableSeats: 64, fare: 864 },
      { coachClass: '2A', totalSeats: 48, availableSeats: 48, fare: 1200 },
    ],
  },
  {
    trainNumber: '12627',
    trainName: 'Karnataka Express',
    source: 'Bengaluru',
    destination: 'New Delhi',
    departureTime: '19:20',
    arrivalTime: '09:00',
    baseFare: 1050,
    runningDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    routeStops: ['Dharmavaram', 'Secunderabad', 'Bhopal', 'Agra Cantt'],
    coaches: [
      { coachClass: 'SL', totalSeats: 72, availableSeats: 72, fare: 1050 },
      { coachClass: '3A', totalSeats: 72, availableSeats: 72, fare: 1890 },
      { coachClass: '2A', totalSeats: 48, availableSeats: 48, fare: 2625 },
      { coachClass: '1A', totalSeats: 24, availableSeats: 24, fare: 3990 },
    ],
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    for (const trainData of SAMPLE_TRAINS) {
      await Train.findOneAndUpdate(
        { trainNumber: trainData.trainNumber },
        { $setOnInsert: trainData },
        { upsert: true, new: true }
      );
    }

    const demoUsers = [
      {
        name: 'RailReserve Admin',
        email: 'admin@railreserve.com',
        phone: '+91 9000000001',
        password: 'Admin@123',
        role: 'admin',
      },
      {
        name: 'Aarav Sharma',
        email: 'customer@railreserve.com',
        phone: '+91 9000000002',
        password: 'Customer@123',
        role: 'customer',
      },
    ];

    for (const userData of demoUsers) {
      const exists = await User.findOne({ email: userData.email });
      if (!exists) {
        await User.create(userData);
      }
    }

    console.log('Database seeded successfully with sample trains and demo users.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
