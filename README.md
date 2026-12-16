# Huso

A full-stack cinema ticket booking app: users pick a showtime, choose seats on an interactive seat map and pay with Stripe; admins schedule shows and track revenue.

**Stack:** React 19 · Vite · Tailwind CSS v4 · Node.js / Express 5 · MongoDB (Mongoose) · Clerk · Stripe · Inngest · TMDB API

[Tiếng Việt](README.vi.md)

![Home page](docs/homepage.png)

## Features

**For customers**
- Home page with now-showing films, search and genre filters.
- Movie pages with plot, cast, ratings and the YouTube trailer.
- Interactive seat map that blocks seats already booked.
- Stripe Checkout payment; a webhook confirms the payment and updates the booking.
- Booking history with payment status.
- Sign in with Clerk (Google or email); user data syncs to MongoDB through Inngest.

**For admins**
- Create and edit showtimes, prices and formats (2D, 3D, IMAX).
- Revenue, tickets sold and seat occupancy per show.
- Import a movie from TMDB by its ID.

## Architecture

```mermaid
graph TD
    React[React + Vite client] -- REST --> Express[Express API + Clerk middleware]
    Express --> Mongo[(MongoDB)]
    Express -- movie data --> TMDB[TMDB API]
    Express -- checkout --> Stripe[Stripe]
    Stripe -- webhook --> Express
    Clerk[Clerk] -- webhooks --> Inngest[Inngest]
    Inngest --> Mongo
```

Main collections: `User` (synced from Clerk), `Movie` (from TMDB), `Show` (time, format, price, booked seats) and `Booking` (seats, amount, payment status).

## Getting started

Requirements: Node.js 22+, a MongoDB database, and Clerk, Stripe, Inngest and TMDB accounts (free tiers work).

```bash
git clone https://github.com/Hieu7825/Huso
cd Huso

# Backend
cd server
cp .env.example .env      # fill in your own keys
npm install
node seed_db.js           # sample movies and showtimes
npm run server            # http://localhost:3000

# Frontend (in a second terminal)
cd ../client
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

## Tests

```bash
cd client && npm test   # Vitest
cd server && npm test   # Node's built-in test runner
```

GitHub Actions runs lint, tests and the production build on every push and pull request.

## Screenshots

![Movie details](docs/moviedetails.png)

## Next steps

- Live seat updates with WebSockets, so two customers can't pick the same seat at once.
- Email tickets with a QR code after payment.

## License

MIT
