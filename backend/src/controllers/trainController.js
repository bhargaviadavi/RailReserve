import Train from '../models/Train.js';
import { buildDefaultCoaches } from '../utils/bookingHelpers.js';

const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getTrains = async (req, res, next) => {
  try {
    const { source, destination, search } = req.query;
    const query = {};

    if (source && source.trim()) {
      query.source = { $regex: escapeRegex(source.trim()), $options: 'i' };
    }

    if (destination && destination.trim()) {
      query.destination = { $regex: escapeRegex(destination.trim()), $options: 'i' };
    }

    if (search && search.trim()) {
      const pattern = escapeRegex(search.trim());
      query.$or = [
        { trainNumber: { $regex: pattern, $options: 'i' } },
        { trainName: { $regex: pattern, $options: 'i' } },
        { source: { $regex: pattern, $options: 'i' } },
        { destination: { $regex: pattern, $options: 'i' } },
      ];
    }

    const trains = await Train.find(query).sort({ departureTime: 1, trainNumber: 1 });
    return res.json({ trains });
  } catch (error) {
    return next(error);
  }
};

export const getTrainById = async (req, res, next) => {
  try {
    const train = await Train.findById(req.params.id);
    if (!train) {
      res.status(404);
      throw new Error('Train not found.');
    }
    return res.json({ train });
  } catch (error) {
    return next(error);
  }
};

export const createTrain = async (req, res, next) => {
  try {
    const {
      trainNumber,
      trainName,
      source,
      destination,
      departureTime,
      arrivalTime,
      baseFare,
      runningDays,
      routeStops,
      coaches,
    } = req.body;

    if (
      !trainNumber ||
      !trainName ||
      !source ||
      !destination ||
      !departureTime ||
      !arrivalTime ||
      !baseFare
    ) {
      res.status(400);
      throw new Error('All required train fields must be provided.');
    }

    const normalizedCoaches =
      Array.isArray(coaches) && coaches.length > 0
        ? coaches.map((c) => ({
            coachClass: c.coachClass,
            totalSeats: Number(c.totalSeats ?? c.availableSeats ?? 60),
            availableSeats: Number(c.availableSeats ?? c.totalSeats ?? 60),
            fare: Number(c.fare),
          }))
        : buildDefaultCoaches(baseFare);

    const train = await Train.create({
      trainNumber: String(trainNumber).trim(),
      trainName: String(trainName).trim(),
      source: String(source).trim(),
      destination: String(destination).trim(),
      departureTime,
      arrivalTime,
      baseFare: Number(baseFare),
      runningDays:
        Array.isArray(runningDays) && runningDays.length > 0
          ? runningDays
          : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      routeStops: Array.isArray(routeStops) ? routeStops : [],
      coaches: normalizedCoaches,
    });

    return res.status(201).json({ train });
  } catch (error) {
    return next(error);
  }
};

export const updateTrain = async (req, res, next) => {
  try {
    const train = await Train.findById(req.params.id);
    if (!train) {
      res.status(404);
      throw new Error('Train not found.');
    }

    const updatableFields = [
      'trainNumber',
      'trainName',
      'source',
      'destination',
      'departureTime',
      'arrivalTime',
      'baseFare',
      'runningDays',
      'routeStops',
      'coaches',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        train[field] = req.body[field];
      }
    });

    const updated = await train.save();
    return res.json({ train: updated });
  } catch (error) {
    return next(error);
  }
};

export const deleteTrain = async (req, res, next) => {
  try {
    const deleted = await Train.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404);
      throw new Error('Train not found.');
    }
    return res.json({ message: 'Train deleted successfully.' });
  } catch (error) {
    return next(error);
  }
};
