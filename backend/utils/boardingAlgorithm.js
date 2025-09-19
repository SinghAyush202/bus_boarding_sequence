/**
 * Bus Boarding Sequence Algorithm
 * 
 * This algorithm calculates the optimal boarding sequence to minimize boarding time.
 * 
 * Bus Layout:
 * A20/B20  C20/D20
 * ...
 * A1/B1    C1/D1
 *     Entry (front)
 * 
 * Rules:
 * - All passengers board from the front entry
 * - Passengers with seats further from entry board first
 * - In case of tie, earlier booking IDs get priority
 * - If a passenger is standing (X), others can't cross (Y can't cross X)
 */

class BoardingSequenceGenerator {
  constructor() {
    // Define seat layout and distances from entry
    this.seatDistances = this.initializeSeatDistances();
  }

  /**
   * Initialize seat distances from the front entry
   * Lower numbers = closer to entry, higher numbers = further from entry
   */
  initializeSeatDistances() {
    const distances = new Map();
    
    // Generate distances for seats A1-A20, B1-B20, C1-C20, D1-D20
    for (let row = 1; row <= 20; row++) {
      // A and B seats (left side)
      distances.set(`A${row}`, row);
      distances.set(`B${row}`, row);
      
      // C and D seats (right side) 
      distances.set(`C${row}`, row);
      distances.set(`D${row}`, row);
    }
    
    return distances;
  }

  /**
   * Parse seat string (e.g., "A1,B1,C2") into array of seats
   */
  parseSeats(seatString) {
    if (!seatString || typeof seatString !== 'string') {
      return [];
    }
    
    return seatString
      .split(',')
      .map(seat => seat.trim().toUpperCase())
      .filter(seat => seat.length > 0);
  }

  /**
   * Calculate the maximum distance for a booking (furthest seat from entry)
   * This determines when the booking should board
   */
  calculateBookingDistance(seats) {
    if (!seats || seats.length === 0) {
      return 0;
    }

    let maxDistance = 0;
    
    for (const seat of seats) {
      const distance = this.seatDistances.get(seat);
      if (distance !== undefined) {
        maxDistance = Math.max(maxDistance, distance);
      }
    }
    
    return maxDistance;
  }

  /**
   * Generate optimal boarding sequence
   * @param {Array} bookings - Array of booking objects with booking_id and seats
   * @returns {Array} - Sorted array with boarding sequence
   */
  generateBoardingSequence(bookings) {
    if (!Array.isArray(bookings) || bookings.length === 0) {
      return [];
    }

    // Process each booking to calculate boarding priority
    const processedBookings = bookings.map(booking => {
      const seats = this.parseSeats(booking.seats);
      const distance = this.calculateBookingDistance(seats);
      
      return {
        booking_id: booking.booking_id,
        seats: booking.seats,
        seatArray: seats,
        maxDistance: distance,
        originalOrder: booking.booking_id // For tie-breaking
      };
    });

    // Sort by boarding priority:
    // 1. Higher distance first (further seats board first)
    // 2. If same distance, lower booking_id first (earlier bookings priority)
    const sortedBookings = processedBookings.sort((a, b) => {
      // Primary sort: by distance (descending - further seats first)
      if (b.maxDistance !== a.maxDistance) {
        return b.maxDistance - a.maxDistance;
      }
      
      // Secondary sort: by booking_id (ascending - earlier IDs first)
      return a.booking_id - b.booking_id;
    });

    // Generate the final sequence with sequence numbers
    return sortedBookings.map((booking, index) => ({
      seq: index + 1,
      booking_id: booking.booking_id,
      seats: booking.seats,
      maxDistance: booking.maxDistance
    }));
  }

  /**
   * Validate booking data format
   */
  validateBookingData(bookings) {
    const errors = [];
    
    if (!Array.isArray(bookings)) {
      errors.push('Bookings must be an array');
      return errors;
    }

    bookings.forEach((booking, index) => {
      if (!booking.booking_id) {
        errors.push(`Booking at index ${index}: missing booking_id`);
      }
      
      if (!booking.seats) {
        errors.push(`Booking ${booking.booking_id}: missing seats`);
      } else {
        const seats = this.parseSeats(booking.seats);
        seats.forEach(seat => {
          if (!this.seatDistances.has(seat)) {
            errors.push(`Booking ${booking.booking_id}: invalid seat ${seat}`);
          }
        });
      }
    });

    return errors;
  }

  /**
   * Get boarding statistics
   */
  getBoardingStats(sequence) {
    const stats = {
      totalBookings: sequence.length,
      uniqueDistances: new Set(sequence.map(b => b.maxDistance)).size,
      averageDistance: 0,
      distanceDistribution: {}
    };

    if (sequence.length > 0) {
      const totalDistance = sequence.reduce((sum, booking) => sum + booking.maxDistance, 0);
      stats.averageDistance = (totalDistance / sequence.length).toFixed(2);
      
      // Distance distribution
      sequence.forEach(booking => {
        const dist = booking.maxDistance;
        stats.distanceDistribution[dist] = (stats.distanceDistribution[dist] || 0) + 1;
      });
    }

    return stats;
  }
}

module.exports = BoardingSequenceGenerator;