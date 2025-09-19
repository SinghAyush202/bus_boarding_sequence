const BoardingSequenceGenerator = require('../utils/boardingAlgorithm');

describe('BoardingSequenceGenerator', () => {
  let algorithm;

  beforeEach(() => {
    algorithm = new BoardingSequenceGenerator();
  });

  describe('parseSeats', () => {
    test('should parse comma-separated seats correctly', () => {
      expect(algorithm.parseSeats('A1,B1')).toEqual(['A1', 'B1']);
      expect(algorithm.parseSeats('A20,C2')).toEqual(['A20', 'C2']);
      expect(algorithm.parseSeats('C18')).toEqual(['C18']);
    });

    test('should handle whitespace and case normalization', () => {
      expect(algorithm.parseSeats(' a1 , b1 ')).toEqual(['A1', 'B1']);
      expect(algorithm.parseSeats('c2')).toEqual(['C2']);
    });

    test('should handle invalid input', () => {
      expect(algorithm.parseSeats('')).toEqual([]);
      expect(algorithm.parseSeats(null)).toEqual([]);
      expect(algorithm.parseSeats(undefined)).toEqual([]);
    });
  });

  describe('calculateBookingDistance', () => {
    test('should calculate correct distance for single seats', () => {
      expect(algorithm.calculateBookingDistance(['A1'])).toBe(1);
      expect(algorithm.calculateBookingDistance(['A20'])).toBe(20);
      expect(algorithm.calculateBookingDistance(['C2'])).toBe(2);
    });

    test('should return maximum distance for multiple seats', () => {
      expect(algorithm.calculateBookingDistance(['A1', 'B1'])).toBe(1);
      expect(algorithm.calculateBookingDistance(['A20', 'C2'])).toBe(20);
      expect(algorithm.calculateBookingDistance(['A5', 'C18'])).toBe(18);
    });

    test('should handle empty or invalid seats', () => {
      expect(algorithm.calculateBookingDistance([])).toBe(0);
      expect(algorithm.calculateBookingDistance(['INVALID'])).toBe(0);
    });
  });

  describe('generateBoardingSequence', () => {
    test('should generate correct sequence for sample data', () => {
      const bookings = [
        { booking_id: 101, seats: 'A1,B1' },
        { booking_id: 120, seats: 'A20,C2' },
        { booking_id: 201, seats: 'C2' },
        { booking_id: 213, seats: 'C18' }
      ];

      const result = algorithm.generateBoardingSequence(bookings);

      
      expect(result).toHaveLength(4);
      expect(result[0].booking_id).toBe(120); 
      expect(result[1].booking_id).toBe(213); 
      expect(result[2].booking_id).toBe(201); 
      expect(result[3].booking_id).toBe(101); 
    });

    test('should handle tie-breaking by booking ID', () => {
      const bookings = [
        { booking_id: 200, seats: 'A5' },
        { booking_id: 100, seats: 'B5' },
        { booking_id: 300, seats: 'C5' }
      ];

      const result = algorithm.generateBoardingSequence(bookings);
      
      expect(result[0].booking_id).toBe(100);
      expect(result[1].booking_id).toBe(200);
      expect(result[2].booking_id).toBe(300);
    });

    test('should assign correct sequence numbers', () => {
      const bookings = [
        { booking_id: 101, seats: 'A1' },
        { booking_id: 102, seats: 'A2' }
      ];

      const result = algorithm.generateBoardingSequence(bookings);
      
      expect(result[0].seq).toBe(1);
      expect(result[1].seq).toBe(2);
    });

    test('should handle empty input', () => {
      expect(algorithm.generateBoardingSequence([])).toEqual([]);
      expect(algorithm.generateBoardingSequence(null)).toEqual([]);
    });
  });

  describe('validateBookingData', () => {
    test('should validate correct booking data', () => {
      const bookings = [
        { booking_id: 101, seats: 'A1,B1' },
        { booking_id: 120, seats: 'A20,C2' }
      ];

      const errors = algorithm.validateBookingData(bookings);
      expect(errors).toEqual([]);
    });

    test('should detect missing booking_id', () => {
      const bookings = [
        { seats: 'A1,B1' }
      ];

      const errors = algorithm.validateBookingData(bookings);
      expect(errors).toContain('Booking at index 0: missing booking_id');
    });

    test('should detect missing seats', () => {
      const bookings = [
        { booking_id: 101 }
      ];

      const errors = algorithm.validateBookingData(bookings);
      expect(errors).toContain('Booking 101: missing seats');
    });

    test('should detect invalid seat labels', () => {
      const bookings = [
        { booking_id: 101, seats: 'INVALID,A1' }
      ];

      const errors = algorithm.validateBookingData(bookings);
      expect(errors).toContain('Booking 101: invalid seat INVALID');
    });

    test('should detect non-array input', () => {
      const errors = algorithm.validateBookingData('not an array');
      expect(errors).toContain('Bookings must be an array');
    });
  });

  describe('getBoardingStats', () => {
    test('should calculate correct statistics', () => {
      const sequence = [
        { seq: 1, booking_id: 120, seats: 'A20,C2', maxDistance: 20 },
        { seq: 2, booking_id: 213, seats: 'C18', maxDistance: 18 },
        { seq: 3, booking_id: 201, seats: 'C2', maxDistance: 2 },
        { seq: 4, booking_id: 101, seats: 'A1,B1', maxDistance: 1 }
      ];

      const stats = algorithm.getBoardingStats(sequence);
      
      expect(stats.totalBookings).toBe(4);
      expect(stats.uniqueDistances).toBe(4);
      expect(parseFloat(stats.averageDistance)).toBeCloseTo(10.25, 1);
      expect(stats.distanceDistribution).toEqual({
        1: 1,
        2: 1,
        18: 1,
        20: 1
      });
    });

    test('should handle empty sequence', () => {
      const stats = algorithm.getBoardingStats([]);
      
      expect(stats.totalBookings).toBe(0);
      expect(stats.uniqueDistances).toBe(0);
      expect(stats.averageDistance).toBe(0);
      expect(stats.distanceDistribution).toEqual({});
    });
  });
});