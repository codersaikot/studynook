# StudyNook — Library Study Room Booking System

A full-stack MERN application for browsing, listing, and booking library study rooms with real-time
conflict-free scheduling. Built with a premium, SaaS-style UI (Linear/Notion/Calendly-inspired).

## Overview

StudyNook lets students and staff:
- Browse and search study rooms by name, amenities, price, and floor
- View room details and book specific time slots
- Get automatic protection against double-booking (server-side overlap detection)
- Manage their bookings (view, cancel future bookings)
- List and manage their own rooms (create/edit/delete) with an owner dashboard
- Log in via email/password or Google
- Use the app comfortably in light or dark mode, on any device

## Tech Stack

**Frontend:** React 19, Vite, Tailwind CSS, React Router, Axios, React Hook Form, TanStack Query,
Framer Motion, React Hot Toast, Lucide React, React Icons, @react-oauth/google

**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT (HTTP-only cookies), bcrypt, Helmet,
express-rate-limit, express-validator, xss-clean

## Project Structure

```
studynook/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── api/            # Axios instance + API service functions
│       ├── components/     # Reusable UI, layout, room, booking components
│       ├── context/        # AuthContext, ThemeContext
│       ├── hooks/          # React Query hooks (useRooms, useBookings, etc.)
│       ├── pages/          # Route-level pages
│       ├── routes/         # ProtectedRoute guard
│       └── utils/          # Formatting helpers
└── server/                 # Express + MongoDB backend
    ├── config/             # env + DB connection
    ├── controllers/        # auth, room, booking business logic
    ├── middlewares/        # auth, error handling, validation
    ├── models/             # User, Room, Booking (Mongoose schemas)
    ├── routes/             # Express routers
    ├── utils/              # token signing, time/overlap helpers
    └── validators/         # express-validator rule sets
```

## Getting Started

### 1. Backend setup

```bash
cd server
cp .env.example .env    # then fill in MONGO_URI, JWT_SECRET, etc.
npm install
npm run dev              # starts on http://localhost:5000
```

### 2. Frontend setup

```bash
cd client
cp .env.example .env    # set VITE_API_URL and (optionally) VITE_GOOGLE_CLIENT_ID
npm install
npm run dev              # starts on http://localhost:5173
```

Open http://localhost:5173 in your browser.

## Environment Variables

### Server (`server/.env`)
| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string (Atlas or local) |
| `JWT_SECRET` | Long random string used to sign JWTs |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `COOKIE_EXPIRES_DAYS` | Cookie lifetime in days |
| `CLIENT_URL` | Frontend origin, for CORS |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID (optional, enables Google login) |

### Client (`client/.env`)
| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL, e.g. `http://localhost:5000/api` |
| `VITE_GOOGLE_CLIENT_ID` | Same Google Client ID as the backend (optional) |

> **Google login note:** create an OAuth 2.0 Client ID in the Google Cloud Console, add
> `http://localhost:5173` to Authorized JavaScript origins, and put the client ID in both
> `.env` files. Without it, the Google button will show a "not configured" notice and
> email/password auth still works fully.

## API Endpoints

### Auth (`/api/auth`)
| Method | Route | Description | Auth |
|---|---|---|---|
| POST | `/register` | Register with name/email/password | Public |
| POST | `/login` | Log in with email/password | Public |
| POST | `/google` | Log in/register via Google credential | Public |
| POST | `/logout` | Clear auth cookie | Public |
| GET | `/me` | Get current logged-in user | Private |

### Rooms (`/api/rooms`)
| Method | Route | Description | Auth |
|---|---|---|---|
| GET | `/` | List rooms (search/filter/paginate) | Public |
| GET | `/latest` | Latest 6 rooms | Public |
| GET | `/meta/amenities` | Distinct amenity list for filters | Public |
| GET | `/my/rooms` | Rooms owned by current user | Private |
| GET | `/:id` | Room details | Public |
| POST | `/` | Create room | Private |
| PUT | `/:id` | Update room (owner only) | Private |
| DELETE | `/:id` | Delete room (owner only) | Private |

### Bookings (`/api/bookings`) — all Private
| Method | Route | Description |
|---|---|---|
| POST | `/` | Create a booking (conflict-checked) |
| GET | `/room/:roomId/slots?date=` | Booked slots for a room/date |
| GET | `/my` | Current user's bookings |
| GET | `/owner` | Bookings received on rooms the user owns |
| PATCH | `/:id/cancel` | Cancel a future booking |

## Booking Conflict Detection

Bookings are stored with `date` (`YYYY-MM-DD`) and zero-padded `startTime`/`endTime` (`HH:mm`).
A new booking is rejected if any existing **upcoming** booking on the same room and date satisfies:

```
existing.startTime < new.endTime  AND  existing.endTime > new.startTime
```

This is executed as a single indexed MongoDB query (`{ room, date, status: "upcoming", startTime: { $lt }, endTime: { $gt } }`),
so overlap checking is atomic and doesn't require pulling all bookings into application code.

## Security

- Passwords hashed with bcrypt (never stored/returned in plaintext)
- JWT stored in an HTTP-only, SameSite cookie (not accessible to client-side JS)
- Helmet for secure HTTP headers
- express-rate-limit on auth routes and globally on `/api`
- express-validator on every mutating route
- xss-clean input sanitization
- Ownership checks on every room/booking mutation (can't edit/delete/cancel someone else's data)

## Deployment Notes

- **Backend:** deploy to Render/Railway/Fly.io. Set all `server/.env` variables in the platform's
  environment settings. Set `NODE_ENV=production` so cookies are sent with `secure: true` and
  `sameSite: "none"` (required for cross-origin cookies in production).
- **Frontend:** deploy to Vercel/Netlify. Set `VITE_API_URL` to your deployed backend's `/api` URL.
- **CORS:** update `CLIENT_URL` on the backend to your deployed frontend origin.
- **MongoDB:** use MongoDB Atlas; whitelist your backend host's IP (or `0.0.0.0/0` for platforms
  with dynamic IPs).

## Roadmap / Next Steps

This is a complete, working core: auth, room CRUD, search/filter, conflict-safe booking, dashboard,
dark mode, and responsive premium UI. Natural next iterations:
- Image upload (Cloudinary) instead of pasted image URLs
- Email notifications on booking/cancellation
- Admin role UI for moderating rooms
- Real-time slot availability via WebSockets
- Code-splitting the bundle (the current build is a single ~530kB chunk; `React.lazy` per-route
  would address the Vite build warning)
