const BoardingSequenceGenerator = require('../utils/boardingAlgorithm');
const { v4: uuidv4 } = require('uuid');

class BoardingController {
  constructor() {
    this.algorithm = new BoardingSequenceGenerator();
    // In-memory storage
    this.bookings = new Map();
    this.sequences = new Map();
  }

  
  async generateSequence(req, res) {
    try {
      const { bookings } = req.body;

      if (!bookings || !Array.isArray(bookings)) {
        return res.status(400).json({
          error: 'Invalid input',
          message: 'Bookings must be provided as an array'
        });
      }

      // Validate booking data
      const validationErrors = this.algorithm.validateBookingData(bookings);
      if (validationErrors.length > 0) {
        return res.status(400).json({
          error: 'Validation failed',
          errors: validationErrors
        });
      }

      // Generate boarding sequence
      const sequence = this.algorithm.generateBoardingSequence(bookings);
      const stats = this.algorithm.getBoardingStats(sequence);

      // Create session ID for tracking
      const sessionId = uuidv4();

      // Save to in-memory storage
      const savedBookings = [];
      for (const booking of bookings) {
        const bookingData = {
          booking_id: booking.booking_id,
          seats: booking.seats,
          seatArray: this.algorithm.parseSeats(booking.seats),
          maxDistance: this.algorithm.calculateBookingDistance(
            this.algorithm.parseSeats(booking.seats)
          ),
          createdAt: new Date()
        };
        
        this.bookings.set(booking.booking_id, bookingData);
        savedBookings.push(booking.booking_id);
      }

      // Save boarding sequence
      const boardingSequence = {
        sessionId,
        bookings: savedBookings,
        sequence,
        totalBookings: sequence.length,
        stats,
        createdAt: new Date()
      };

      this.sequences.set(sessionId, boardingSequence);

      res.json({
        success: true,
        sessionId,
        sequence,
        stats,
        message: `Generated boarding sequence for ${sequence.length} bookings`
      });

    } catch (error) {
      console.error('Error generating sequence:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to generate boarding sequence'
      });
    }
  }

  
  getSequence(req, res) {
    try {
      const { sessionId } = req.params;

      const boardingSequence = this.sequences.get(sessionId);

      if (!boardingSequence) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Boarding sequence not found for the given session ID'
        });
      }

      res.json({
        success: true,
        data: boardingSequence
      });

    } catch (error) {
      console.error('Error retrieving sequence:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to retrieve boarding sequence'
      });
    }
  }

 
  getAllSequences(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      const allSequences = Array.from(this.sequences.values())
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      const total = allSequences.length;
      const sequences = allSequences.slice(skip, skip + limit);

      res.json({
        success: true,
        data: sequences,
        pagination: {
          current: page,
          total: Math.ceil(total / limit),
          count: sequences.length,
          totalRecords: total
        }
      });

    } catch (error) {
      console.error('Error retrieving sequences:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to retrieve boarding sequences'
      });
    }
  }

  deleteSequence(req, res) {
    try {
      const { sessionId } = req.params;

      const boardingSequence = this.sequences.get(sessionId);
      
      if (!boardingSequence) {
        return res.status(404).json({
          error: 'Not found',
          message: 'Boarding sequence not found'
        });
      }

      for (const bookingId of boardingSequence.bookings) {
        this.bookings.delete(bookingId);
      }
      
      this.sequences.delete(sessionId);

      res.json({
        success: true,
        message: 'Boarding sequence deleted successfully'
      });

    } catch (error) {
      console.error('Error deleting sequence:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to delete boarding sequence'
      });
    }
  }

  
  getAlgorithmInfo(req, res) {
    try {
      res.json({
        success: true,
        algorithm: {
          name: 'Bus Boarding Sequence Generator',
          version: '1.0.0',
          description: 'Generates optimal boarding sequence to minimize boarding time',
          rules: [
            'All passengers board from the front entry',
            'Passengers with seats further from entry board first',
            'In case of tie, earlier booking IDs get priority',
            'Algorithm considers maximum distance of seats in a booking'
          ],
          seatLayout: {
            rows: 20,
            columns: ['A', 'B', 'C', 'D'],
            entryPoint: 'Front (rows 1-20, A1/B1 C1/D1 closest to entry)'
          }
        }
      });
    } catch (error) {
      console.error('Error getting algorithm info:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to get algorithm information'
      });
    }
  }
}

module.exports = new BoardingController();