import mongoose from 'mongoose';

const coachSchema = new mongoose.Schema(
  {
    coachClass: {
      type: String,
      enum: ['SL', 'CC', '3A', '2A', '1A'],
      required: true,
    },
    totalSeats: {
      type: Number,
      required: true,
      min: 0,
      default: 60,
    },
    availableSeats: {
      type: Number,
      required: true,
      min: 0,
      default: 60,
    },
    fare: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const trainSchema = new mongoose.Schema(
  {
    trainNumber: {
      type: String,
      required: [true, 'Train number is required'],
      unique: true,
      trim: true,
    },
    trainName: {
      type: String,
      required: [true, 'Train name is required'],
      trim: true,
    },
    source: {
      type: String,
      required: [true, 'Source station is required'],
      trim: true,
    },
    destination: {
      type: String,
      required: [true, 'Destination station is required'],
      trim: true,
    },
    departureTime: {
      type: String,
      required: [true, 'Departure time is required'],
      trim: true,
    },
    arrivalTime: {
      type: String,
      required: [true, 'Arrival time is required'],
      trim: true,
    },
    baseFare: {
      type: Number,
      required: [true, 'Base fare is required'],
      min: 1,
    },
    runningDays: {
      type: [String],
      default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    routeStops: {
      type: [String],
      default: [],
    },
    coaches: {
      type: [coachSchema],
      default: [],
    },
  },
  { timestamps: true }
);

trainSchema.index({ source: 1, destination: 1 });

const Train = mongoose.model('Train', trainSchema);
export default Train;
