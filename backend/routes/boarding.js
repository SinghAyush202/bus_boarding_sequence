const express = require('express');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');
const boardingController = require('../controllers/boardingController');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'booking-data-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || 
        file.mimetype === 'text/plain' || 
        file.originalname.endsWith('.csv') || 
        file.originalname.endsWith('.txt')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV and TXT files are allowed'), false);
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 
  }
});


function parseBookingFile(filePath) {
  return new Promise((resolve, reject) => {
    const bookings = [];
    const errors = [];
    
    fs.createReadStream(filePath)
      .pipe(csv({
        headers: ['booking_id', 'seats'],
        skipEmptyLines: true,
        skipLinesWithError: true
      }))
      .on('data', (row, index) => {
        try {
          // Skip header row if it contains text
          if (row.booking_id && !isNaN(row.booking_id)) {
            const booking = {
              booking_id: parseInt(row.booking_id),
              seats: row.seats ? row.seats.trim() : ''
            };
            
            if (booking.booking_id && booking.seats) {
              bookings.push(booking);
            }
          }
        } catch (error) {
          errors.push(`Row ${index + 1}: ${error.message}`);
        }
      })
      .on('end', () => {
        if (bookings.length === 0 && errors.length === 0) {
          reject(new Error('No valid booking data found in file'));
        } else {
          resolve({ bookings, errors });
        }
      })
      .on('error', (error) => {
        reject(error);
      });
  });
}


router.post('/generate', boardingController.generateSequence.bind(boardingController));

router.post('/upload', upload.single('bookingFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'No file uploaded',
        message: 'Please upload a CSV or TXT file containing booking data'
      });
    }

    const { bookings, errors } = await parseBookingFile(req.file.path);
    
    if (bookings.length === 0) {
      return res.status(400).json({
        error: 'No valid data found',
        message: 'The uploaded file does not contain valid booking data'
      });
    }

    req.body = { bookings };
    await boardingController.generateSequence(req, res);

    fs.unlink(req.file.path, (err) => {
      if (err) console.error('Error deleting uploaded file:', err);
    });

  } catch (error) {
    console.error('File upload error:', error);

    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting uploaded file:', err);
      });
    }

    res.status(500).json({
      error: 'File processing failed',
      message: error.message
    });
  }
});

router.get('/sequence/:sessionId', boardingController.getSequence.bind(boardingController));


router.get('/sequences', boardingController.getAllSequences.bind(boardingController));

router.delete('/sequence/:sessionId', boardingController.deleteSequence.bind(boardingController));

router.get('/algorithm-info', boardingController.getAlgorithmInfo.bind(boardingController));

router.get('/sample-data', (req, res) => {
  const sampleData = [
    { booking_id: 101, seats: "A1,B1" },
    { booking_id: 120, seats: "A20,C2" },
    { booking_id: 201, seats: "C2" },
    { booking_id: 213, seats: "C18" }
  ];

  res.json({
    success: true,
    data: sampleData,
    message: 'Sample booking data for testing'
  });
});

router.post('/validate', (req, res) => {
  try {
    const { bookings } = req.body;

    if (!bookings || !Array.isArray(bookings)) {
      return res.status(400).json({
        error: 'Invalid input',
        message: 'Bookings must be provided as an array'
      });
    }

    const BoardingSequenceGenerator = require('../utils/boardingAlgorithm');
    const algorithm = new BoardingSequenceGenerator();
    
    const errors = algorithm.validateBookingData(bookings);

    res.json({
      success: errors.length === 0,
      valid: errors.length === 0,
      errors,
      message: errors.length === 0 ? 'All booking data is valid' : 'Validation errors found'
    });

  } catch (error) {
    console.error('Validation error:', error);
    res.status(500).json({
      error: 'Validation failed',
      message: error.message
    });
  }
});

module.exports = router;