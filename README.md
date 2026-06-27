# Notes App — Backend

Express + MongoDB backend for the Notes App with JWT authentication, CRUD operations, profile image upload, and Swagger documentation.

## Tech Stack

- Node.js
- Express
- MongoDB + Mongoose
- JWT (jsonwebtoken)
- bcrypt
- Multer (file uploads)
- Swagger (API docs)

## Prerequisites

- Node.js v18+
- MongoDB running locally or a MongoDB Atlas connection string

## Setup

```bash
# Install dependencies
npm install

# Create your .env file
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/notes-app
JWT_SECRET=your_secret_key_here
```

```bash
# Start development server (with nodemon)
npm run dev

# Or start production server
npm start
```

The server runs at `http://localhost:5000`.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start with nodemon (auto-restart) |
| `npm start` | Start production server |
| `npm test` | Run unit tests |

## API Documentation

Swagger UI available at `http://localhost:5000/api-docs` when the server is running.

## API Endpoints

### Auth

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | No | Register a new user |
| POST | `/auth/login` | No | Login, returns JWT |
| GET | `/auth/me` | Yes | Get current user |
| POST | `/auth/upload-image` | Yes | Upload profile image |

### Notes

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/notes` | Yes | Get all notes (with search, filter, sort, pagination) |
| GET | `/notes/:id` | Yes | Get a single note |
| POST | `/notes` | Yes | Create a note |
| PATCH | `/notes/:id` | Yes | Update a note |
| DELETE | `/notes/:id` | Yes | Delete a note |

### Query Parameters for GET /notes

| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Search title and content |
| `category` | string | Filter by category |
| `status` | string | Filter by status (active / archived) |
| `sortBy` | string | Sort: `title`, `date`, `updated` |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 10) |

## Project Structure

```
├── config/
│   ├── db.js           # MongoDB connection
│   └── swagger.js      # Swagger configuration
├── middleware/
│   └── auth.js         # JWT auth middleware
├── models/
│   ├── User.js         # User schema
│   └── Note.js         # Note schema
├── routes/
│   ├── auth.js         # Auth endpoints
│   └── notes.js        # Notes CRUD endpoints
├── uploads/            # Profile images (git-ignored)
├── __tests__/          # Unit tests
│   ├── auth.test.js
│   └── notes.test.js
├── app.js              # Express app (no server listen)
├── server.js           # Entry point (connects DB, starts server)
├── .env.example
└── package.json
```

## Database Models

### User
- `name` (string, required)
- `email` (string, required, unique)
- `password` (string, required, hashed with bcrypt)
- `profileImage` (string, default: "")

### Note
- `title` (string, required)
- `content` (string, required)
- `category` (string, default: "General")
- `tags` (array of strings)
- `status` (enum: active / archived, default: active)
- `isPinned` (boolean, default: false)
- `userId` (ObjectId, ref to User)
- `createdAt`, `updatedAt` (auto)
