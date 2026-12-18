import Booking from '../models/Booking.js';
import Train from '../models/Train.js';
import User from '../models/User.js';

export const getDashboardStats = async (_req, res, next) => {
  try {
    const [totalUsers, totalTrains, bookingSummary] = await Promise.all([
      User.countDocuments(),
      Train.countDocuments(),
      Booking.aggregate([
        {
          $group: {
            _id: null,
            totalBookings: { $sum: 1 },
            confirmedBookings: {
              $sum: { $cond: [{ $eq: ['$status', 'Confirmed'] }, 1, 0] },
            },
            cancelledBookings: {
              $sum: { $cond: [{ $eq: ['$status', 'Cancelled'] }, 1, 0] },
            },
            totalRevenue: {
              $sum: {
                $cond: [{ $eq: ['$status', 'Confirmed'] }, '$totalFare', 0],
              },
            },
          },
        },
      ]),
    ]);

    const summary = bookingSummary[0] || {
      totalBookings: 0,
      confirmedBookings: 0,
      cancelledBookings: 0,
      totalRevenue: 0,
    };

    const coachBreakdown = await Booking.aggregate([
      { $match: { status: 'Confirmed' } },
      {
        $group: {
          _id: '$coachClass',
          bookings: { $sum: 1 },
          passengers: { $sum: { $size: '$passengers' } },
          revenue: { $sum: '$totalFare' },
        },
      },
      { $sort: { revenue: -1 } },
    ]);

    return res.json({
      totalUsers,
      totalTrains,
      totalBookings: summary.totalBookings,
      confirmedBookings: summary.confirmedBookings,
      cancelledBookings: summary.cancelledBookings,
      totalRevenue: summary.totalRevenue,
      coachBreakdown,
    });
  } catch (error) {
    return next(error);
  }
};

export const getAllUsers = async (_req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.json({ users });
  } catch (error) {
    return next(error);
  }
};

export const getAllBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && ['Confirmed', 'Cancelled'].includes(status)) {
      filter.status = status;
    }

    const bookings = await Booking.find(filter)
      .populate('user', 'name email phone')
      .populate('train', 'trainNumber trainName source destination departureTime arrivalTime')
      .sort({ createdAt: -1 });

    return res.json({ bookings });
  } catch (error) {
    return next(error);
  }
};
