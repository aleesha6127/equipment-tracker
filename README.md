
# Equipment Tracker

A full-stack equipment management application developed as part of the EyeROV internship take-home assignment.

The application allows operators to manage equipment records and monitor equipment status in real time.

## Features

- Add, edit, delete and view equipment
- Search equipment by name or type
- Filter equipment by status
- Dashboard with equipment statistics
- Real-time updates across browser tabs using Socket.IO
- Login authentication using JWT
- Password hashing using bcrypt
- Docker Compose setup

## Technology Stack

- Frontend: React, Vite, CSS
- Backend: Node.js, Express.js
- Database: MongoDB
- Real-time communication: Socket.IO
- Authentication: JWT and bcrypt
- Containerization: Docker and Docker Compose

## Project Structure

```text
equipment-tracker/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── server.js
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── Dashboard.jsx
│   └── Dockerfile
├── .gitignore
├── docker-compose.yml
└── README.md
```

## Running with Docker

### Prerequisites

- Docker Desktop
- Docker Compose

### Setup

1. Clone the repository and open the project folder.

2. Copy `backend/.env.example` to `backend/.env`.

3. Generate a JWT secret:

```bash
docker run --rm node:22-alpine node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

4. Replace `replace_me` in the new `.env` file with the generated secret.

5. Start the application:

```bash
docker compose up --build -d
```

6. Open the application:

http://localhost:5173

### Demo Login

- Email: operator@example.com
- Password: EyerovDemo@123

These credentials are intended for local demonstration only.

### Stop the application

```bash
docker compose down
```

MongoDB records are stored in a Docker volume.

## Running Locally Without Docker

Install Node.js 22 and MongoDB.

Configure `backend/.env` using the example file and a generated JWT secret.

Start the backend:

```bash
cd backend
npm ci
node server.js
```

Open another terminal and start the frontend:

```bash
cd frontend
npm ci
npm run dev
```

Frontend: http://localhost:5173

Backend: http://localhost:5000

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | User login |
| GET | /api/equipment | List equipment |
| POST | /api/equipment | Add equipment |
| PUT | /api/equipment/:id | Update equipment |
| DELETE | /api/equipment/:id | Delete equipment |

Equipment endpoints require a valid JWT token.

## Real-Time Updates

Socket.IO connects the frontend and backend.

Whenever equipment is added, updated or deleted, the backend emits an `equipmentChanged` event. Connected clients receive the event and fetch the latest equipment records.

To test this feature, open the application in two browser tabs, log in to both tabs and change an equipment status in one tab. The other tab should update without refreshing.

## Limitations

The application uses a single predefined operator account intended for demonstration. Production deployment would require additional security controls and user management.

## Developed By

Aleesha Anas

EyeROV Internship Take-Home Assignment
