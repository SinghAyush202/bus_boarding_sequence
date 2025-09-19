const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  booking_id: {
    type: Number,
    required: true,
    unique: true,
    min: 1
  },
  seats: {
    type: String,
    required: true,
    trim: true
  },
  seatArray: [{
    type: String,
    trim: true,
    uppercase: true
  }],
  maxDistance: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

const boardingSequenceSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    unique: true
  },
  bookings: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking'
  }],
  sequence: [{
    seq: {
      type: Number,
      required: true
    },
    booking_id: {
      type: Number,
      required: true
    },
    seats: {
      type: String,
      required: true
    },
    maxDistance: {
      type: Number,
      required: true
    }
  }],
  totalBookings: {
    type: Number,
    default: 0
  },
  stats: {
    averageDistance: Number,
    uniqueDistances: Number,
    distanceDistribution: mongoose.Schema.Types.Mixed
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

bookingSchema.index({ booking_id: 1 });
bookingSchema.index({ createdAt: -1 });

boardingSequenceSchema.index({ sessionId: 1 });
boardingSequenceSchema.index({ createdAt: -1 });

bookingSchema.virtual('formattedSeats').get(function() {
  return this.seats.split(',').map(seat => seat.trim()).join(', ');
});

boardingSequenceSchema.virtual('formattedSequence').get(function() {
  return this.sequence.map(item => ({
    sequence: item.seq,
    booking: item.booking_id,
    seats: item.seats,
    distance: item.maxDistance
  }));
});


bookingSchema.set('toJSON', { virtuals: true });
boardingSequenceSchema.set('toJSON', { virtuals: true });

const Booking = mongoose.model('Booking', bookingSchema);
const BoardingSequence = mongoose.model('BoardingSequence', boardingSequenceSchema);

module.exports = {
  Booking,
  BoardingSequence
};