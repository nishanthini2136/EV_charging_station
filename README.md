# EV Charging Station Booking App

A full-stack web application for electric vehicle (EV) charging station booking and management.

## Overview

This application allows users to:
- Register and authenticate
- View EV charging stations on an interactive map
- Book charging slots at stations
- Manage their bookings

## Tech Stack

### Frontend
- **React 19** - UI framework
- **React Router DOM** - Client-side routing
- **Leaflet** - Interactive maps
- **Axios** - HTTP client for API requests
- **Create React App** - Build tooling

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **MongoDB** - Database (MongoDB Atlas)
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

## Project Structure

```
ev/
├── back/                 # Backend server
│   ├── src/
│   │   ├── models/      # MongoDB models (User, Booking)
│   │   ├── routes/      # API routes (auth, bookings, stations)
│   │   └── index.js     # Server entry point
│   ├── .env             # Environment variables
│   └── package.json
├── front/               # Frontend React app
│   ├── src/
│   │   ├── api/         # API service functions
│   │   ├── components/  # Reusable components
│   │   ├── context/     # React context providers
│   │   ├── pages/       # Page components (Login, Signup, Home, Landing)
│   │   ├── App.js       # Main app component
│   │   └── index.js     # Entry point
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB Atlas account (or local MongoDB instance)

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd ev
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd back
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the `back` directory with the following variables:

```env
MONGO_URI=mongodb+srv://your_username:your_password@cluster0.fmzkavt.mongodb.net/ev_users
JWT_SECRET=your_strong_secret_key_here
PORT=5000
```

### 3. Frontend Setup

Navigate to the frontend directory:

```bash
cd ../front
```

Install dependencies:

```bash
npm install
```

## Running the Application

### Start the Backend

In one terminal, navigate to the backend directory:

```bash
cd back
npm run dev
```

The backend server will start on `http://localhost:5000`

### Start the Frontend

In another terminal, navigate to the frontend directory:

```bash
cd front
npm start
```

The frontend will start on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register a new user
  - Body: `{ name, email, password }`
- `POST /api/auth/login` - Login user
  - Body: `{ email, password }`

### Bookings
- `GET /api/bookings` - Get all bookings (protected)
- `POST /api/bookings` - Create a new booking (protected)
- `DELETE /api/bookings/:id` - Cancel a booking (protected)

### Stations
- `GET /api/stations` - Get all charging stations
- `GET /api/stations/:id` - Get a specific station

## Features

- **User Authentication**: Secure signup and login with JWT tokens
- **Interactive Map**: View charging stations using Leaflet maps
- **Booking System**: Book charging slots at your preferred stations
- **Responsive Design**: Works on desktop and mobile devices
- **Real-time Updates**: Immediate booking confirmations

## Environment Variables

### Backend (.env)
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT token generation
- `PORT` - Server port (default: 5000)

## Development

### Backend Development
- Use `npm run dev` to start the server with nodemon for auto-restart

### Frontend Development
- Use `npm start` to start the React development server
- Use `npm test` to run tests
- Use `npm run build` to create a production build

## Database Schema

### User Model
- name: String
- email: String (unique)
- password: String (hashed)

### Booking Model
- userId: ObjectId (reference to User)
- stationId: ObjectId (reference to Station)
- date: Date
- timeSlot: String
- status: String (pending/confirmed/cancelled)

