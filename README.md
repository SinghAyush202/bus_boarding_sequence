# Bus Boarding Sequence Generator - MEAN Stack

A web application that generates optimal boarding sequences for bus passengers to minimize boarding time. Built with the MEAN stack (MongoDB, Express.js, Angular, Node.js).

## 🚌 Problem Statement

The system generates a booking-wise boarding sequence for bus passengers considering:

- Single front entry point
- Passengers with seats further from entry board first
- Earlier booking IDs get priority in case of ties
- Algorithm optimizes for minimal boarding time

## 🏗 Architecture

```
Project Structure:
├── backend/          # Express.js API server
│   ├── controllers/  # Route controllers
│   ├── models/       # MongoDB schemas
│   ├── routes/       # API routes
│   ├── utils/        # Boarding algorithm
│   └── uploads/      # File upload directory
├── frontend/         # Angular application
│   └── src/
│       ├── app/
│       │   ├── components/  # UI components
│       │   └── services/    # HTTP services
│       └── assets/
└── sample-data/      # Test data files
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v16+)
- MongoDB (v4.4+)
- Angular CLI (v16+)

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
ng serve
```

### MongoDB Setup

```bash
# Start MongoDB service
mongod

# Database will be created automatically as 'bus_boarding'
```

## 📡 API Endpoints

| Method | Endpoint                            | Description                     |
| ------ | ----------------------------------- | ------------------------------- |
| POST   | `/api/boarding/generate`            | Generate sequence from JSON     |
| POST   | `/api/boarding/upload`              | Upload file & generate sequence |
| GET    | `/api/boarding/sequence/:sessionId` | Get sequence by session ID      |
| GET    | `/api/boarding/sequences`           | Get all sequences (paginated)   |
| POST   | `/api/boarding/validate`            | Validate booking data           |
| GET    | `/api/boarding/sample-data`         | Get sample test data            |
| DELETE | `/api/boarding/sequence/:sessionId` | Delete a sequence               |

## 🧮 Algorithm Logic

### Bus Layout

```
A20/B20    C20/D20
A19/B19    C19/D19
...        ...
A2/B2      C2/D2
A1/B1      C1/D1
    🚪 ENTRY (Front)
```

### Boarding Rules

1. **Distance Priority**: Passengers with seats further from entry board first
2. **Tie Breaking**: Earlier booking IDs get priority when distances are equal
3. **Multi-seat Bookings**: Use maximum seat distance for the booking
4. **Single Entry**: All passengers board from the front door

### Example

Input:

```
Booking_ID | Seats
101        | A1,B1
120        | A20,C2
201        | C2
213        | C18
```

Output Sequence:

```
Seq | Booking_ID | Max Distance
1   | 120        | 20 (A20)
2   | 213        | 18 (C18)
3   | 201        | 2  (C2)
4   | 101        | 1  (A1,B1)
```

## 🎯 Features

### Frontend (Angular)

- 📤 File upload (CSV/TXT)
- ✍️ Manual booking entry
- 📊 Visual sequence display
- 📈 Boarding statistics
- 📱 Responsive design
- ✅ Data validation

### Backend (Express.js)

- 🔄 RESTful API
- 📁 File processing
- 🗃️ MongoDB integration
- ⚡ Boarding algorithm
- 🔒 Error handling
- 📝 Request logging

## 📊 Sample Data

### CSV Format

```csv
Booking_ID,Seats
101,A1,B1
120,A20,C2
201,C2
213,C18
```

### Expected Output

```json
{
  "sequence": [
    { "seq": 1, "booking_id": 120, "seats": "A20,C2", "maxDistance": 20 },
    { "seq": 2, "booking_id": 213, "seats": "C18", "maxDistance": 18 },
    { "seq": 3, "booking_id": 201, "seats": "C2", "maxDistance": 2 },
    { "seq": 4, "booking_id": 101, "seats": "A1,B1", "maxDistance": 1 }
  ],
  "stats": {
    "totalBookings": 4,
    "averageDistance": "10.25",
    "uniqueDistances": 4
  }
}
```

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm test
```

Test Coverage:

- ✅ Algorithm logic
- ✅ Data validation
- ✅ Statistics calculation
- ✅ Edge cases

### Test Data Files

- `sample-data/booking_data_sample.csv` - Complex test data
- `sample-data/simple_booking_data.txt` - Basic test data

## 🔧 Configuration

### Backend Environment (.env)

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/bus_boarding
FRONTEND_URL=http://localhost:4200
NODE_ENV=development
```

### Frontend Environment

- Development server: `http://localhost:4200`
- API endpoint: `http://localhost:3000/api`

## 🛠️ Development

### Available Scripts

**Backend:**

- `npm start` - Production server
- `npm run dev` - Development with nodemon
- `npm test` - Run Jest tests

**Frontend:**

- `ng serve` - Development server
- `ng build` - Production build
- `ng test` - Unit tests

## 🚀 Deployment

### Backend Deployment

1. Set production environment variables
2. Ensure MongoDB connection
3. Run `npm start`

### Frontend Deployment

1. Build: `ng build --prod`
2. Serve `dist/` folder
3. Update API endpoints

## 📋 API Usage Examples

### Generate Sequence (JSON)

```javascript
POST /api/boarding/generate
{
  "bookings": [
    {"booking_id": 101, "seats": "A1,B1"},
    {"booking_id": 120, "seats": "A20,C2"}
  ]
}
```

### Upload File

```javascript
POST /api/boarding/upload
Content-Type: multipart/form-data
FormData: {bookingFile: file.csv}
```

### Get Sequence

```javascript
GET / api / boarding / sequence / { sessionId };
```

## 🏆 Performance

- **Algorithm Complexity**: O(n log n) where n = number of bookings
- **Memory Usage**: O(n) for storing bookings and sequence
- **API Response**: < 100ms for typical datasets
- **File Upload**: Supports up to 5MB files

## 🔍 Troubleshooting

### Common Issues

**MongoDB Connection Error:**

```bash
# Ensure MongoDB is running
mongod --dbpath /data/db
```

**Angular Build Error:**

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**API CORS Error:**

```bash
# Check FRONTEND_URL in backend .env
FRONTEND_URL=http://localhost:4200
```

## 📜 License

MIT License - see LICENSE file for details

## 👥 Contributing

1. Fork the repository
2. Create feature branch
3. Add tests for new features
4. Submit pull request

---

Built with ❤️ using the MEAN Stack
