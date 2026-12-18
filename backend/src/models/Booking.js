import mongoose from 'mongoose';

const passengerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Passenger name is required'],
      trim: true,
    },
    age: {
      type: Number,
      required: [true, 'Passenger age is required'],
      min: 1,
      max: 120,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: true,
    },
    berthPreference: {
      type: String,
      default: 'No Preference',
    },
    seatNumber: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    pnr: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    train: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Train',
      required: true,
    },
    journeyDate: {
      type: Date,
      required: [true, 'Journey date is required'],
    },
    coachClass: {
      type: String,
      enum: ['SL', 'CC', '3A', '2A', '1A'],
      required: true,
    },
    passengers: {
      type: [passengerSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one passenger is required',
      },
    },
    allocatedSeats: {
      type: [String],
      default: [],
    },
    contactEmail: {
      type: String,
      trim: true,
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    serviceFee: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    totalFare: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['Confirmed', 'Cancelled'],
      default: 'Confirmed',
    },
    cancelledAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ train: 1, journeyDate: 1 });

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
