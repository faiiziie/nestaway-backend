# NestAway — Rental Booking Platform (Backend)

A REST API built with Node.js, Express and MongoDB. It includes JWT authentication, property listings, booking management, reviews, Cloudinary image uploads and optional Mapbox geocoding.

## Requirements
- Node.js 20+
- MongoDB local instance or MongoDB Atlas database
- Optional: Cloudinary account for image uploads
- Optional: Mapbox access token for address geocoding

## Setup
```bash
npm install
cp .env.example .env
```
Fill in `MONGODB_URI` and a long, random `JWT_SECRET`. Start the API:
```bash
npm run dev
```
The API runs at `http://localhost:5000`. Health check: `GET /api/health`.

## Authentication
Register and login return a JWT. Send it on protected routes:
`Authorization: Bearer YOUR_TOKEN`

Never commit `.env`. Use a strong secret and HTTPS in production.

## API overview

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| POST | `/api/auth/register` | No | Create user or host account |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/properties` | No | Search/list properties |
| GET | `/api/properties/:id` | No | Property details |
| POST | `/api/properties` | Yes | Create listing (host) |
| PATCH | `/api/properties/:id` | Yes | Update own listing |
| DELETE | `/api/properties/:id` | Yes | Delete own listing |
| POST | `/api/properties/:id/images` | Yes | Upload images; multipart field `images` |
| POST | `/api/bookings` | Yes | Book a property |
| GET | `/api/bookings/my` | Yes | Guest bookings |
| GET | `/api/bookings/host` | Yes | Bookings for host's properties |
| PATCH | `/api/bookings/:id/cancel` | Yes | Cancel booking |
| POST | `/api/reviews` | Yes | Review a completed stay |
| GET | `/api/reviews/property/:propertyId` | No | Property reviews |

### Example requests

Register:
```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "password": "StrongPass123",
  "role": "host"
}
```

Create property (authenticated):
```json
{
  "title": "Modern 2BHK near city centre",
  "description": "Furnished apartment with Wi-Fi and parking.",
  "type": "apartment",
  "pricePerNight": 2400,
  "maxGuests": 4,
  "bedrooms": 2,
  "bathrooms": 2,
  "amenities": ["Wi-Fi", "Parking", "Kitchen"],
  "address": {
    "line1": "Vijay Nagar",
    "city": "Indore",
    "state": "Madhya Pradesh",
    "country": "India",
    "postalCode": "452010"
  }
}
```

Create booking (authenticated):
```json
{
  "propertyId": "REPLACE_WITH_PROPERTY_OBJECT_ID",
  "checkIn": "2027-01-10",
  "checkOut": "2027-01-13",
  "guests": 2
}
```

Search examples:
- `/api/properties?city=Indore`
- `/api/properties?type=apartment&minPrice=1000&maxPrice=4000&guests=2&page=1&limit=10`

## Integrations
- **Cloudinary:** set all three Cloudinary environment variables, then send image files as `multipart/form-data` under the `images` field.
- **Mapbox:** set `MAPBOX_ACCESS_TOKEN`. Property creation attempts geocoding from its address. Without a token, provide `latitude` and `longitude` in the create-property JSON if you need coordinates.

## Important production work
This is a strong portfolio starter, not a finished commercial booking system. Before real customer use, add payment gateway integration, email/phone verification, password reset, refresh-token/session revocation, booking transaction/atomic inventory protection, cancellation/refund rules, audit logs, stronger per-route rate limits, image deletion, admin moderation, and integration tests. The current overlap check is useful for a demo but simultaneous booking requests should be protected with a transactional/locking strategy.

## Project structure
```text
nestaway-backend/
├── server.js
├── package.json
├── .env.example
├── src/
│   ├── app.js
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── utils/
└── README.md
```
