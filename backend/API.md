# Kutus Rentals Backend API Specification

This document describes the HTTP endpoints exposed by the backend server (`server.js`). It is meant to serve as a contract between frontend and backend.

## Users

- `POST /users`
  - Create a new user.
  - Body: `{ name: string, phone: string }`
  - Responses: `201` with user object, `400` if missing fields, `409` if phone already exists.

- `GET /users`
  - Retrieve all users.
  - Responses: `200` with array of user objects.

## Listings

- `GET /listings`
  - Get all listings. Response `200` with array.

- `POST /listings`
  - Add a new listing.
  - Body: listing object (see sample in `loadFromLocalStorage()` for structure).
  - Response: `201` with created listing.

- `PUT /listings/:id`
  - Update listing fields.
  - Body: partial listing.
  - Response: `200` with updated listing or `404` if not found.

- `DELETE /listings/:id`
  - Remove listing by id.
  - Response: `204`.

> **Note:**
> - Future versions may add authentication headers and query parameters for filtering.
> - The listing object currently mirrors frontend schema (`id`, `title`, `price`, `images`, etc.).
