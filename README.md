# Car Management System

A full-stack web application for managing car listings with user authentication, image uploads, and a responsive frontend interface.

## Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [API Endpoints](#api-endpoints)

## Features

### Backend
- **User Authentication**: JWT-based authentication with signup and login
- **Car Management**: Create, read, update, and delete car listings
- **Image Uploads**: Support for multiple image uploads per car
- **Flexible Storage**: Works with both MongoDB and file-based storage
- **Password Security**: Bcrypt password hashing
- **CORS Support**: Cross-origin resource sharing enabled
- **Health Check**: API health monitoring endpoint

### Frontend
- **Responsive Design**: Clean and user-friendly interface
- **Product Listing**: Browse all available cars
- **Product Details**: View detailed information about individual cars
- **Create Listing**: Add new cars with images and descriptions
- **Styling**: Multiple stylesheets for consistent UI

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js (v4.21.1)
- **Database**: MongoDB (v8.8.1) or File-based storage
- **Authentication**: JWT, Bcrypt
- **File Upload**: Multer
- **Environment**: Dotenv

### Frontend
- **HTML5**, **CSS3**, **Vanilla JavaScript**
- **Static file serving**

## Project Structure

```
car-management/
├── backend/
│   ├── config.js                 # Database configuration
│   ├── fileStore.js             # File-based storage utility
│   ├── server.js                # Main server file
│   ├── package.json             # Backend dependencies
│   ├── models/
│   │   ├── Car.js              # Car schema/model
│   │   └── User.js             # User schema/model
│   ├── routes/
│   │   ├── authRoutes.js       # Authentication endpoints
│   │   └── carRoutes.js        # Car management endpoints
│   ├── data/
│   │   └── store.json          # File-based data storage
│   └── uploads/                # Car image uploads directory
├── frontend/
│   ├── index.html              # Home page
│   ├── product-list.html       # Car listings page
│   ├── product-detail.html     # Car detail page
│   ├── create-product.html     # Create car listing page
│   ├── styles.css              # Main stylesheet
│   ├── styles1.css             # Additional styles
│   └── styles2.css             # Additional styles
├── images/                      # Static images
└── README.md                   # Project documentation
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (optional, can use file-based storage instead)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
JWT_SECRET=your-secret-key-here
MONGODB_URI=mongodb://localhost:27017/car-management
```

4. Start the server:
```bash
npm start
```

The backend will run on `http://localhost:5000` by default.

### Frontend Setup

1. Open a live server or static file server in the `frontend` directory
2. Or simply open `index.html` in your browser

**Note**: The frontend expects the backend API to be running on `http://localhost:5000`

## Configuration

### Environment Variables

Create a `.env` file in the `backend` directory with the following variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `JWT_SECRET` | Secret key for JWT tokens | `dev-secret-key` |
| `MONGODB_URI` | MongoDB connection string | - |

**Note**: If `MONGODB_URI` is not provided, the application will use file-based storage via `fileStore.js`.

## Usage

### User Authentication

**Sign Up**
```bash
POST /api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "city": "New York",
  "state": "NY",
  "password": "password123"
}
```

**Login**
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

Response includes JWT token for authenticated requests.

### Car Management

All car endpoints require JWT authentication via the `Authorization` header:
```
Authorization: Bearer <your-jwt-token>
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Login user

### Cars
- `GET /api/cars` - Get all cars (paginated)
- `POST /api/cars` - Create a new car (requires auth, supports image uploads)
- `GET /api/cars/:id` - Get car details
- `PUT /api/cars/:id` - Update a car (requires auth)
- `DELETE /api/cars/:id` - Delete a car (requires auth)

### System
- `GET /api/health` - Health check endpoint

## Development

### Backend Development
```bash
cd backend
npm start
```

### Frontend Development
Use your preferred static file server:
```bash
# Using Python (Python 3)
python -m http.server 8000 --directory frontend

# Or using Node.js http-server
npx http-server frontend
```

## Notes

- The application supports both MongoDB and file-based storage
- JWT tokens expire in 1 hour
- Images are stored in the `backend/uploads/` directory
- Maximum 10 images per car listing
- Passwords are hashed using bcryptjs with salt rounds of 10

## License

This project is open source and available under the MIT License.
