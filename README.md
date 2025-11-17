# 🚀 Satellite Reservation System

A **microservice-based backend platform** for scheduling satellite communication with ground stations. Users can reserve time slots for uplink/downlink operations while preventing conflicts across multiple operators.

This project demonstrates:

* **Microservices architecture**
* **Distributed locking with Redis**
* **Event-driven communication using RabbitMQ**
* **Conflict detection in time-based reservations**
* **Real-world domain simulation** (SpaceX Starlink, NASA, AWS Ground Station)

---

## 🏗 Project Overview

### Services

| Service                             | Purpose / Responsibilities                                            | Port |
| ----------------------------------- | --------------------------------------------------------------------- | ---- |
| **Satellite Metadata Service**      | Store satellite metadata (name, orbit, frequency, operator)           | 3000 |
| **Ground Station Service**          | Manage ground stations, antennas, supported frequencies, pass windows | 3001 |
| **Scheduler / Reservation Service** | Handle reservations, validate pass windows, prevent conflicts         | 3002 |
| **Optional Future Services**        | Billing, Notifications, Communication Sessions                        | TBD  |

### Core Features

* CRUD operations for Satellites, Ground Stations, Pass Windows, Reservations
* Conflict detection for overlapping reservations
* Pass window validation (reservation must occur within satellite visibility)
* Distributed locks with Redis to prevent double booking
* Event publishing via RabbitMQ (`reservation_created`)

---

## ⚡ Tech Stack

* **Node.js + TypeScript**
* **Express.js** for REST APIs
* **Prisma ORM** for Postgres integration
* **PostgreSQL** (Docker container)
* **Redis** (distributed locks)
* **RabbitMQ** (event-driven communication)
* **Docker / Docker Compose** for containerized services

---

## 🗂 Directory Structure

### Satellite Metadata Service

```
satellite-metadata/
├── src/
│   ├── index.ts           # Express server + CRUD endpoints
│   └── db/
│       └── prisma.ts      # Prisma client instance
├── prisma/
│   └── schema.prisma      # Satellite model
├── package.json
├── tsconfig.json
└── .env                   # DATABASE_URL
```

### Ground Station Service

```
ground-station/
├── src/
│   ├── index.ts           # Express server + CRUD endpoints for GroundStation & PassWindow
│   └── db/
│       └── prisma.ts
├── prisma/
│   └── schema.prisma      # GroundStation & PassWindow models
├── package.json
├── tsconfig.json
└── .env                   # DATABASE_URL
```

### Scheduler / Reservation Service

```
scheduler/
├── src/
│   ├── index.ts
│   ├── db/
│   │   └── prisma.ts
│   ├── routes/
│   │   └── reservation.ts
│   ├── controllers/
│   │   └── reservation.controller.ts
│   └── publisher.ts
├── prisma/
│   └── schema.prisma      # Reservation model
├── package.json
├── tsconfig.json
└── .env                   # DATABASE_URL, RABBITMQ_URL, REDIS_URL
```

---

## 📦 Database Schemas (Prisma)

### Satellite

```prisma
model Satellite {
  id             String   @id @default(uuid())
  name           String
  orbitalSlot    String
  frequencyBand  String
  tle_orbit_data String
  operator       String
  createdAt      DateTime @default(now())
}
```

### GroundStation

```prisma
model GroundStation {
  id                   String   @id @default(uuid())
  name                 String
  location             String
  antennas             Int
  supportedFrequencies String[]
  createdAt            DateTime @default(now())
}

model PassWindow {
  id              String   @id @default(uuid())
  satelliteId     String
  groundStationId String
  startTime       DateTime
  endTime         DateTime
  @@index([satelliteId])
  @@index([groundStationId])
}
```

### Reservation

```prisma
model Reservation {
  id              String   @id @default(uuid())
  satelliteId     String
  groundStationId String
  userId          String
  reservedStart   DateTime
  reservedEnd     DateTime
  status          String
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}
```

---

## 🔧 Setup & Installation

### Prerequisites

* Node.js LTS + npm
* Docker & Docker Compose
* Redis & RabbitMQ (via Docker)
* Build tools (`build-essential`, `libssl-dev`)

### Steps

1. Clone the repository:

```bash
git clone <repo-url>
cd satellite-reservation-system
```

2. Install dependencies:

```bash
cd satellite-metadata
npm install
cd ../ground-station
npm install
cd ../scheduler
npm install
```

3. Set environment variables (`.env`) for each service:

```env
DATABASE_URL=postgres://<user>:<pass>@localhost:5432/<db>
REDIS_URL=redis://localhost:6379
RABBITMQ_URL=amqp://guest:guest@localhost:5672
```

4. Start Docker containers for Postgres, Redis, RabbitMQ:

```bash
docker-compose up -d
```

5. Run Prisma migrations:

```bash
npx prisma migrate dev --name init
```

6. Start each service:

```bash
# Satellite
cd satellite-metadata && npm run dev
# Ground Station
cd ground-station && npm run dev
# Scheduler / Reservation
cd scheduler && npm run dev
```

---

## 🚦 Sample API Requests

### Satellites

```bash
curl -X POST http://localhost:3000/satellites \
-H 'Content-Type: application/json' \
-d '{"name":"SAT-1","orbitalSlot":"GEO","frequencyBand":"Ku","tle_orbit_data":"TLEDATA","operator":"OperatorX"}'
```

### Ground Stations

```bash
curl -X POST http://localhost:3001/ground-stations \
-H 'Content-Type: application/json' \
-d '{"name":"GS-1","location":"USA","antennas":2,"supportedFrequencies":["Ku"]}'
```

### Pass Window

```bash
curl -X POST http://localhost:3001/pass-windows \
-H 'Content-Type: application/json' \
-d '{"satelliteId":"<SAT_ID>","groundStationId":"<GS_ID>","startTime":"2025-11-16T12:00:00Z","endTime":"2025-11-16T12:30:00Z"}'
```

### Reservation

```bash
curl -X POST http://localhost:3002/reservations \
-H 'Content-Type: application/json' \
-d '{"satelliteId":"<SAT_ID>","groundStationId":"<GS_ID>","userId":"user1","reservedStart":"2025-11-16T12:00:00Z","reservedEnd":"2025-11-16T12:10:00Z"}'
```

---

## 🔑 Notes

* All timestamps are UTC (ISO 8601 format)
* Distributed lock with Redis prevents double booking
* Reservation events are published via RabbitMQ for downstream services
* Recommended: reset databases for testing with `deleteMany({})` before scenario tests

---

## 🌟 Next Steps

1. Implement **Subscriber Service** to consume `reservation_created` events
2. Integrate **Billing** & **Notification microservices**
3. Optional frontend to visualize ground stations, satellite paths, and reservations
