# Kutus Rentals Backend

This directory contains a minimal Node.js/Express backend for the Kutus Rentals application. It is intended to provide simple CRUD endpoints that mirror the functionality currently implemented in the client‑side JavaScript.

## Getting Started

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm run dev    # or `npm start` for production mode
   ```

By default the server listens on port `4000`. You can change this by setting the `PORT` environment variable.

## Endpoints

### Users
- `POST /users` – create a new user (body: `{ name, phone }`)
- `GET /users` – list all users

### Listings
- `GET /listings` – retrieve all listings
- `POST /listings` – add a new listing (body is the listing object)
- `PUT /listings/:id` – update an existing listing
- `DELETE /listings/:id` – remove a listing

The database is a simple JSON file (`db.json`) managed by [lowdb](https://github.com/typicode/lowdb).

## Integration Notes

The frontend can be updated to point to this server instead of using `localStorage`. Use `fetch` or `axios` within `app.js` to call the above routes.

For a production deployment you might want to replace `lowdb` with a real database and add authentication/security.
