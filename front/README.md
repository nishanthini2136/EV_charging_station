# EV App Auth Setup

## Quickstart

- Frontend (React):
  - In one terminal:
    - cd ev
    - npm install
    - npm start

- Backend (Node/Express):
  - In another terminal:
    - cd server
    - npm install
    - Create optional .env:
      - MONGO_URI=mongodb+srv://rithish:rithish@cluster0.fmzkavt.mongodb.net/ev_users
      - JWT_SECRET=your_strong_secret
      - PORT=5000
    - npm run dev

CRA proxy forwards API to http://localhost:5000. MongoDB Atlas DB: ev_users.

Endpoints:
- POST /api/auth/signup {name,email,password}
- POST /api/auth/login {email,password}
- GET /api/health

After login or signup, the app redirects to /home.