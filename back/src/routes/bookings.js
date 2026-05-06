import { Router } from 'express';
import jwt from 'jsonwebtoken';
import Booking from '../models/Booking.js';
import User from '../models/User.js';

const router = Router();

// Middleware to verify JWT token
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret_change_me');
    const user = await User.findById(decoded.sub); // Use 'sub' instead of 'userId'
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    req.user = user;
    next();
  } catch (error) {
    console.error('JWT verification error:', error.message);
    return res.status(403).json({ message: 'Invalid token' });
  }
};

// Create a new booking
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      station,
      startTime,
      endTime,
      vehicleType,
      connectorType,
      notes
    } = req.body;

    // Validate required fields
    if (!station || !startTime || !endTime || !vehicleType) {
      return res.status(400).json({ 
        message: 'Missing required fields: station, startTime, endTime, vehicleType' 
      });
    }

    // Calculate duration in minutes
    const start = new Date(startTime);
    const end = new Date(endTime);
    const duration = Math.round((end - start) / (1000 * 60)); // Convert to minutes

    if (duration <= 0) {
      return res.status(400).json({ message: 'End time must be after start time' });
    }

    // Check for overlapping bookings for the same station
    const overlappingBooking = await Booking.findOne({
      'station.id': station.id,
      status: { $in: ['pending', 'confirmed', 'active'] },
      $or: [
        {
          'bookingDetails.startTime': { $lt: end },
          'bookingDetails.endTime': { $gt: start }
        }
      ]
    });

    if (overlappingBooking) {
      return res.status(409).json({ 
        message: 'Station is already booked for this time slot',
        conflictingBooking: {
          startTime: overlappingBooking.bookingDetails.startTime,
          endTime: overlappingBooking.bookingDetails.endTime
        }
      });
    }

    // Estimate cost (simplified calculation: ₹10 per minute)
    const estimatedCost = duration * 10;

    const booking = new Booking({
      user: req.user._id,
      station: {
        id: station.id,
        title: station.title,
        address: station.address,
        town: station.town,
        state: station.state,
        lat: station.lat,
        lon: station.lon,
        operators: station.operators,
        distance: station.distance
      },
      bookingDetails: {
        startTime: start,
        endTime: end,
        duration,
        vehicleType,
        connectorType: connectorType || 'Type 2',
        estimatedCost,
        notes: notes || ''
      }
    });

    await booking.save();
    await booking.populate('user', 'name email');

    res.status(201).json({
      message: 'Booking created successfully',
      booking: {
        id: booking._id,
        station: booking.station,
        bookingDetails: booking.bookingDetails,
        status: booking.status,
        createdAt: booking.createdAt
      }
    });
  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(500).json({ message: 'Failed to create booking', error: error.message });
  }
});

// Get user's bookings
router.get('/my-bookings', authenticateToken, async (req, res) => {
  try {
    const { status, limit = 10, page = 1 } = req.query;
    
    const query = { user: req.user._id };
    if (status) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('user', 'name email');

    const total = await Booking.countDocuments(query);

    res.json({
      bookings,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ message: 'Failed to fetch bookings', error: error.message });
  }
});

// Get specific booking by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('user', 'name email');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    res.json({ booking });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ message: 'Failed to fetch booking', error: error.message });
  }
});

// Update booking status (for user actions like starting/ending charging)
router.patch('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status, actualUsage, cancellationReason } = req.body;
    
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Validate status transition
    const validTransitions = {
      'pending': ['confirmed', 'cancelled'],
      'confirmed': ['active', 'cancelled'],
      'active': ['completed', 'cancelled'],
      'completed': [],
      'cancelled': []
    };

    if (!validTransitions[booking.status].includes(status)) {
      return res.status(400).json({ 
        message: `Cannot change status from ${booking.status} to ${status}` 
      });
    }

    // Update booking
    booking.status = status;
    
    if (status === 'cancelled') {
      booking.cancellationReason = cancellationReason || 'Cancelled by user';
      booking.cancelledAt = new Date();
    }

    if (actualUsage && status === 'completed') {
      booking.actualUsage = {
        ...actualUsage,
        actualCost: actualUsage.energyConsumed * 15 // ₹15 per kWh
      };
    }

    await booking.save();

    res.json({
      message: 'Booking status updated successfully',
      booking: {
        id: booking._id,
        status: booking.status,
        actualUsage: booking.actualUsage,
        cancelledAt: booking.cancelledAt
      }
    });
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({ message: 'Failed to update booking status', error: error.message });
  }
});

// Cancel booking
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { cancellationReason } = req.body;
    
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status === 'completed') {
      return res.status(400).json({ message: 'Cannot cancel completed booking' });
    }

    booking.status = 'cancelled';
    booking.cancellationReason = cancellationReason || 'Cancelled by user';
    booking.cancelledAt = new Date();

    await booking.save();

    res.json({
      message: 'Booking cancelled successfully',
      booking: {
        id: booking._id,
        status: booking.status,
        cancelledAt: booking.cancelledAt
      }
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Failed to cancel booking', error: error.message });
  }
});

// Get station availability for a specific time slot
router.get('/station/:stationId/availability', async (req, res) => {
  try {
    const { startTime, endTime } = req.query;
    
    if (!startTime || !endTime) {
      return res.status(400).json({ 
        message: 'startTime and endTime are required' 
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    const conflictingBookings = await Booking.find({
      'station.id': req.params.stationId,
      status: { $in: ['pending', 'confirmed', 'active'] },
      $or: [
        {
          'bookingDetails.startTime': { $lt: end },
          'bookingDetails.endTime': { $gt: start }
        }
      ]
    }).select('bookingDetails.startTime bookingDetails.endTime status');

    const isAvailable = conflictingBookings.length === 0;

    res.json({
      stationId: req.params.stationId,
      requestedSlot: { startTime: start, endTime: end },
      isAvailable,
      conflictingBookings: conflictingBookings.map(booking => ({
        startTime: booking.bookingDetails.startTime,
        endTime: booking.bookingDetails.endTime,
        status: booking.status
      }))
    });
  } catch (error) {
    console.error('Check availability error:', error);
    res.status(500).json({ message: 'Failed to check availability', error: error.message });
  }
});

export default router;