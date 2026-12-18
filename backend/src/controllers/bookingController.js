import Booking from '../models/Booking.js';
import Train from '../models/Train.js';
import { COACH_MULTIPLIERS, SERVICE_FEE_RATE } from '../utils/constants.js';
import { allocateCoachSeats, generatePNR } from '../utils/bookingHelpers.js';

export const createBooking = async (req, res, next) => {
  let seatDecremented = false;
  let decrementedTrainId = null;
  let decrementedCoachClass = null;
  let passengerCount = 0;

  try {
    const { trainId, journeyDate, coachClass, passengers, contactEmail } = req.body;

    if (!trainId || !journeyDate || !coachClass || !Array.isArray(passengers) || passengers.length === 0) {
      res.status(400);
      throw new Error('Train, journey date, coach class, and at least one passenger are required.');
    }

    if (passengers.length > 6) {
      res.status(400);
      throw new Error('Maximum 6 passengers allowed per booking.');
    }

    passengerCount = passengers.length;

    const train = await Train.findById(trainId);
    if (!train) {
      res.status(404);
      throw new Error('Selected train was not found.');
    }

    const targetCoach = train.coaches.find((c) => c.coachClass === coachClass);
    if (!targetCoach) {
      res.status(400);
      throw new Error(`Coach class ${coachClass} is not available on this train.`);
    }

    if (targetCoach.availableSeats < passengerCount) {
      res.status(400);
      throw new Error(
        `Only ${targetCoach.availableSeats} seat(s) left in ${coachClass} class.`
      );
    }

    // Atomically reserve seats so concurrent requests cannot overbook
    const reservedTrain = await Train.findOneAndUpdate(
      {
        _id: trainId,
        coaches: {
          $elemMatch: {
            coachClass,
            availableSeats: { $gte: passengerCount },
          },
        },
      },
      {
        $inc: { 'coaches.$.availableSeats': -passengerCount },
      },
      { new: false }
    );

    if (!reservedTrain) {
      res.status(409);
      throw new Error('Insufficient seats available. Please try again.');
    }

    seatDecremented = true;
    decrementedTrainId = trainId;
    decrementedCoachClass = coachClass;

    const preUpdateCoach = reservedTrain.coaches.find(
      (c) => c.coachClass === coachClass
    );
    const allocatedSeats = allocateCoachSeats(preUpdateCoach, passengerCount);

    const passengersWithSeats = passengers.map((p, idx) => ({
      name: String(p.name).trim(),
      age: Number(p.age),
      gender: p.gender,
      berthPreference: p.berthPreference || 'No Preference',
      seatNumber: allocatedSeats[idx],
    }));

    const unitFare =
      Number(preUpdateCoach.fare) > 0
        ? Number(preUpdateCoach.fare)
        : Math.round(train.baseFare * (COACH_MULTIPLIERS[coachClass] || 1));
    const subtotal = unitFare * passengerCount;
    const serviceFee = Math.round(subtotal * SERVICE_FEE_RATE);
    const totalFare = subtotal + serviceFee;

    const booking = await Booking.create({
      pnr: generatePNR(),
      user: req.user._id,
      train: train._id,
      journeyDate: new Date(journeyDate),
      coachClass,
      passengers: passengersWithSeats,
      allocatedSeats,
      contactEmail: contactEmail || req.user.email,
      subtotal,
      serviceFee,
      totalFare,
      status: 'Confirmed',
    });

    const populated = await Booking.findById(booking._id).populate(
      'train',
      'trainNumber trainName source destination departureTime arrivalTime'
    );

    return res.status(201).json({ booking: populated });
  } catch (error) {
    if (seatDecremented && decrementedTrainId && decrementedCoachClass) {
      await Train.updateOne(
        { _id: decrementedTrainId, 'coaches.coachClass': decrementedCoachClass },
        { $inc: { 'coaches.$.availableSeats': passengerCount } }
      ).catch(() => {});
    }
    return next(error);
  }
};

export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('train', 'trainNumber trainName source destination departureTime arrivalTime')
      .sort({ createdAt: -1 });

    return res.json({ bookings });
  } catch (error) {
    return next(error);
  }
};

export const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('train', 'trainNumber trainName source destination departureTime arrivalTime')
      .populate('user', 'name email phone');

    if (!booking) {
      res.status(404);
      throw new Error('Booking not found.');
    }

    const isOwner = booking.user?._id?.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('You are not authorized to view this booking.');
    }

    return res.json({ booking });
  } catch (error) {
    return next(error);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found.');
    }

    const isOwner = booking.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('You are not authorized to cancel this booking.');
    }

    if (booking.status === 'Cancelled') {
      res.status(400);
      throw new Error('This booking is already cancelled.');
    }

    booking.status = 'Cancelled';
    booking.cancelledAt = new Date();
    await booking.save();

    // Release seats back to the train coach without exceeding totalSeats
    const seatCount = booking.passengers.length;
    const train = await Train.findById(booking.train);
    if (train) {
      const coach = train.coaches.find((c) => c.coachClass === booking.coachClass);
      if (coach) {
        coach.availableSeats = Math.min(
          coach.totalSeats,
          coach.availableSeats + seatCount
        );
        await train.save();
      }
    }

    const populated = await Booking.findById(booking._id).populate(
      'train',
      'trainNumber trainName source destination departureTime arrivalTime'
    );

    return res.json({ booking: populated });
  } catch (error) {
    return next(error);
  }
};
