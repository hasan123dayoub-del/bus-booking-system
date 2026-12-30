# Bus Booking System

[![CI](https://github.com/hasan123dayoub-del/bus-booking-system/actions/workflows/ci.yml/badge.svg)](https://github.com/hasan123dayoub-del/bus-booking-system/actions/workflows/ci.yml)

Full-stack booking system for an intercity bus company in Syria: trips and recurring schedules, seat-map booking, cash and Sham Cash payments, and three roles.

> **Status:** the backend API, the web dashboard (admin + reception) and the customer mobile app work end to end.

## Live Demo

| | |
|---|---|
| 🤖 **Android app** (latest APK, Android 7+) | [Download rihlati.apk](https://github.com/hasan123dayoub-del/bus-booking-system/releases/latest/download/rihlati.apk) · [all versions](https://github.com/hasan123dayoub-del/bus-booking-system/releases) |
| 📱 **Customer app** in the browser; on iPhone tap Share → "Add to Home Screen" to install it | [rihlati-hasan.vercel.app](https://rihlati-hasan.vercel.app) |
| 🖥️ **Admin + reception dashboard** | [rihlati-dashboard-hasan.vercel.app](https://rihlati-dashboard-hasan.vercel.app) |
| ⚙️ **API** (home page lists the demo accounts) | [rihlati-api-hasan.vercel.app](https://rihlati-api-hasan.vercel.app) |

Demo accounts, password `Rihlati123` for all: admin `0900000000`, reception `0944120981`, customer `0944123456`. The demo data resets every night.

Hosting: Vercel (the API runs as one serverless function, next to its MongoDB Atlas database; a nightly Vercel Cron resets the demo and generates the next 30 days of trips).

## My contribution

A team of 3 at Bytes4Future (Aga Khan Foundation), November 2026. I led the project and wrote **83% of the final code** (measured with `git blame` on the source: 99% of the web dashboard, 75% of the API and 67% of the mobile app). My teammates wrote the first versions of the mobile app and the web screens and started the backend; I reworked those parts as well.

- **Lead:** the analysis and the UI design, the repository setup (backend, web and mobile in TypeScript), the branch workflow, and reviewing and merging the team's pull requests.
- **API:** completed the backend: 40 REST endpoints in Express 5 + TypeScript, in layers (routes → Zod validation → controllers → services → Mongoose), 5 MongoDB models, JWT auth for 3 roles (admin, reception, customer), and Syrian phone numbers accepted in Latin or Arabic-Indic digits.
- **No double booking:** a seat is reserved with one atomic conditional update on the trip, so two people racing for the same seat can never both get it. Measured and tested: 50 parallel requests for one seat give exactly 1 booking and 49 clean `409` answers.
- **Schedules:** daily, weekly and monthly trip schedules that generate the next 30 days of trips (safe to run twice), and trips that switch to *departed* on their own.
- **Dashboard:** rebuilt the Next.js 16 admin and reception dashboard from the Figma screens: desk booking, passenger lists, buses, trips, schedules, staff and reports.
- **Mobile:** reworked the React Native (Expo) customer app (67% of its final code) and updated it to SDK 58.
- **Quality:** automated seat-race and trip-cancellation tests against a real MongoDB, and GitHub Actions that test the API and build the dashboard and the app on every push.
- **Deployment:** all three on Vercel (the API as a serverless function next to its MongoDB Atlas database), with a nightly Vercel Cron that resets the demo data.
- **Docs:** the case study, the presentation and the demo video.

## Documents

| | |
| :--- | :--- |
| 🎬 **Demo video** (1 min) | [docs/demo/rihlati-demo.mp4](docs/demo/rihlati-demo.mp4): the customer books from the app, the seats show as booked at reception, then the admin dashboard |
| 📊 **Presentation** | [docs/presentation/Rihlati-Pitch-EN.pdf](docs/presentation/Rihlati-Pitch-EN.pdf) |
| 📘 **Case study** | [docs/case-study/rihlati-case-study.pdf](docs/case-study/rihlati-case-study.pdf) (also as [HTML](docs/case-study/index.html)): problem, roles, data model, booking rules, API and every screen |
| 🖼️ **Screens** | [docs/case-study/screens](docs/case-study/screens): 9 mobile and 8 web screens from the Figma design |

---

## The Problem

The company runs buses between Syrian cities, but customers can't easily see which trips exist, their prices, or which seats are free. Booking happens only at the office.

This system gives:

- **Admin:** a dashboard to manage buses, create trips, and set recurring schedules (daily, weekly, monthly).
- **Receptionist:** a fast screen to book seats for walk-in customers, change seats, cancel, and record refunds.
- **Customer:** a mobile app to browse trips, pick a seat from the bus layout, and book.

## Features

- **Seat map built from the bus type.** 3 classes × 2 sizes = 6 layouts, generated in code, not drawn by hand:

  | Class | Layout | Large (11 rows) | Medium (9 rows) |
  | :--- | :---: | :---: | :---: |
  | Regular | 2+2 (+1 back middle seat) | 45 | 37 |
  | First class | 2+1 | 33 | 27 |
  | Business | 1+1 | 22 | 18 |

- **No double booking.** Booked seats live on the trip document and are reserved with one atomic MongoDB update that only succeeds if every requested seat is still free; otherwise the API returns `409`.
- **Recurring schedules.** A daily job keeps trips generated 30 days ahead, without creating duplicates.
- **Payments.** The app takes Sham Cash only: the customer enters the transfer number and the booking is confirmed at once (no "pending" state). The office takes cash or Sham Cash.
- **Cancellation and refunds.** Customers cancel from the app up to 2 hours before departure; staff can cancel until departure. Seats go back on sale at once, and reception records the manual refund (`refunded`).
- **Fixed data.** The 14 Syrian governorates and the 6 bus types are constants, not editable tables.
- **Arabic first.** Right-to-left UI.

## Roles

| Action | Admin | Receptionist | Customer |
| :--- | :---: | :---: | :---: |
| Manage buses, trips, schedules, receptionists | ✅ | ❌ | ❌ |
| View trips and seat maps | ✅ | ✅ | ✅ |
| Book for a walk-in customer | ✅ | ✅ | ❌ |
| Book for themselves (app) | ❌ | ❌ | ✅ |
| Take payment at the office, record refunds | ✅ | ✅ | ❌ |
| Cancel a booking | ✅ any | ✅ any | ✅ own, up to 2h before |
| Trip manifest | ✅ | ✅ | ❌ |
| Reports | ✅ | ❌ | ❌ |

## Tech Stack

| Part | Technology |
| :--- | :--- |
| Backend | Node.js, Express, TypeScript, MongoDB, Mongoose, JWT, bcrypt, node-cron, zod |
| Web (Admin + Reception) | Next.js, TypeScript, Tailwind CSS |
| Mobile (Customer) | React Native (Expo), TypeScript |

## Data Model

Five collections: `users`, `buses`, `trips`, `tripschedules`, `bookings`. Passenger seats are embedded in each booking.

## Repository Structure

```
bus-booking-system/
├── backend/     # Express + MongoDB API
├── web/         # Next.js: Admin + Receptionist
├── mobile/      # React Native (Expo): Customer
└── docs/        # Case study, presentation, demo video
```

## API

Base URL `/api`. Every success is `{ data }` (paged lists add `{ meta }`); every error is `{ code, message }`.

| Who | Endpoints |
| :--- | :--- |
| Public | `GET /cities` · `GET /bus-types` · `GET /trips?from&to&date&class` · `GET /trips/:id` |
| Auth | `POST /auth/register` · `POST /auth/login` · `GET /auth/me` |
| Customer | `POST /bookings` · `GET /me/bookings` · `POST /bookings/:id/cancel` |
| Reception + admin | `GET /staff/trips?date` · `GET /staff/trips/:id/manifest` · `GET /staff/bookings?q&date&status&refunded&page` · `POST /staff/bookings` · `PATCH /staff/bookings/:id/change-seat` · `POST /staff/bookings/:id/cancel` · `PATCH /staff/bookings/:id/refund` |
| Admin | CRUD `/admin/buses`, `/admin/trips`, `/admin/schedules`, `/admin/receptionists` · `POST /admin/trips/:id/cancel` · `PATCH /admin/trips/:id/status` · `GET /admin/reports/occupancy\|revenue?from&to` · `GET /admin/reports/summary?date` |

Background jobs (node-cron, Damascus time): every night the schedules are filled 30 days ahead, and every 5 minutes trips past their departure time become `DEPARTED`.

## Getting Started

Needs Node.js 20+ and MongoDB (local, or a MongoDB Atlas connection string).

```bash
# Backend: http://localhost:4000/api/health
cd backend
npm install
cp .env.example .env
npm test            # seat-race and trip-cancellation tests (needs MONGODB_URI; wipes that database)
npm run seed:demo   # optional: demo staff, buses, schedules, two weeks of bookings (deletes the database first)
npm run dev

# Web: http://localhost:3000
cd web
npm install
npm run dev

# Mobile: scan the QR code with Expo Go
cd mobile
npm install
npm start
```

Demo logins after `seed:demo` (password `DEMO_PASSWORD` from `.env.example`): admin `0900000000`, reception `0944120981`.
For a real deployment use `npm run seed:admin` instead, which only creates the admin account.

## Roadmap

- [x] Analysis
- [x] UI design
- [x] Project setup (TypeScript in all three parts)
- [x] Backend: auth and roles, buses, trips, schedules, bookings
- [x] Web dashboard (Admin + Receptionist)
- [x] Mobile app (Customer)
- [x] Case study, presentation and demo video
- [x] Live demo on Vercel

## License

[MIT](LICENSE)
