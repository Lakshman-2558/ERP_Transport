# University Transport ERP Module

A comprehensive Transport Management ERP module built with **React + Spring Boot + MySQL** for university transport operations.

## Features

### Three User Roles
- **Admin** – Full access including analytics, reports, and all management operations
- **Transport Manager** – Fleet, route, trip, and bus pass management with renewal reminders
- **Student** – View/download digital bus pass, live vehicle tracking, notifications

### Core Modules

| Module | Capabilities |
|--------|-------------|
| **Route Management** | CRUD routes with stops, distance, timings; assign to trips |
| **Fleet Management** | Vehicle registration, insurance, maintenance logs, oil consumption tracking, renewal alerts (15 days before expiry) |
| **Trip Management** | Schedule/start/complete/cancel trips; breakdown notifications to students; live status tracking |
| **Bus Pass Management** | Issue/renew digital passes, QR code generation, fee tracking, download/print |
| **Live Vehicle Tracking** | Real-time GPS via WebSocket (STOMP/SockJS), OpenStreetMap integration |
| **Analytics & Reports** | Route-wise student pie chart, fleet oil bar chart, branch-wise travel, maintenance reports, students-without-pass report |
| **Notifications** | In-app notifications for breakdowns, cancellations, renewals; mark read/unread |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 5, Tailwind CSS 3.4, Recharts, React-Leaflet, QRCode.react |
| Backend | Spring Boot 3.2.3, Java 17, Spring Security + JWT, Spring Data JPA, WebSocket (STOMP) |
| Database | MySQL 8.0 with optimized indexes, views for analytics, generated columns |
| DevOps | Docker, Docker Compose, Nginx |

## Project Structure

```
Transport_ERP/
├── database/
│   └── schema.sql              # Complete DB schema + seed data
├── backend/
│   ├── pom.xml
│   ├── Dockerfile
│   └── src/main/java/com/university/transport/
│       ├── entity/             # JPA entities (11 tables)
│       ├── repository/         # Spring Data repositories
│       ├── dto/                # Data transfer objects
│       ├── security/           # JWT auth (filter, provider, user details)
│       ├── config/             # Security & WebSocket config
│       ├── service/            # Business logic (7 services + scheduler)
│       ├── controller/         # REST controllers (7 controllers)
│       └── exception/          # Global exception handler
├── frontend/
│   ├── package.json
│   ├── Dockerfile
│   ├── nginx.conf
│   └── src/
│       ├── services/api.js     # Axios API layer
│       ├── context/AuthContext.jsx
│       ├── components/Layout.jsx
│       └── pages/              # 10 page components
├── docker-compose.yml
└── README.md
```

## Quick Start

### Prerequisites
- Java 17+, Maven 3.8+
- Node.js 18+, npm 9+
- MySQL 8.0+

### Option 1: Docker Compose (Recommended)

```bash
docker-compose up --build
```

Access at: **http://localhost:3000**

### Option 2: Manual Setup

#### 1. Database
```sql
-- Create database and run schema
mysql -u root -p < database/schema.sql
```

#### 2. Backend
```bash
cd backend
mvn spring-boot:run
```
Backend runs on **http://localhost:8080**

#### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on **http://localhost:3000** (proxies API requests to :8080)

## Demo Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Transport Manager | transport_mgr | manager123 |
| Student | student1 | student123 |

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Register user |

### Routes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/routes` | List all routes |
| POST | `/api/routes` | Create route |
| PUT | `/api/routes/{id}` | Update route |
| DELETE | `/api/routes/{id}` | Delete route |

### Fleet
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/fleet` | List all fleet |
| POST | `/api/fleet` | Add vehicle |
| PUT | `/api/fleet/{id}` | Update vehicle |
| POST | `/api/fleet/{id}/oil-consumption` | Log oil consumption |
| POST | `/api/fleet/{id}/maintenance` | Log maintenance |
| GET | `/api/fleet/renewal-reminders` | Get renewal alerts |

### Trips
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/trips` | List trips |
| GET | `/api/trips/active` | Active trips only |
| POST | `/api/trips` | Create trip |
| PUT | `/api/trips/{id}/status` | Update trip status |

### Bus Pass
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/bus-pass` | List all passes |
| GET | `/api/bus-pass/my-pass` | Student's own pass |
| POST | `/api/bus-pass` | Issue pass |
| PUT | `/api/bus-pass/{id}` | Update pass |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/dashboard` | Dashboard summary |
| GET | `/api/analytics/route-students` | Route-wise student count |
| GET | `/api/analytics/fleet-oil/range` | Oil consumption by date range |
| GET | `/api/analytics/branch-travel` | Branch-wise travel report |
| GET | `/api/analytics/fleet-maintenance` | Maintenance summary |
| GET | `/api/analytics/students-without-pass` | Students without active pass |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | User notifications |
| PUT | `/api/notifications/{id}/read` | Mark as read |
| PUT | `/api/notifications/read-all` | Mark all as read |

### WebSocket
- Endpoint: `/ws` (SockJS)
- Subscribe: `/topic/trip/{tripId}/location` for live GPS updates

## Database Schema

11 tables with optimized indexes and 7 analytics views:

- `users`, `students`, `routes`, `route_stops`
- `fleets`, `fleet_oil_consumption`, `fleet_maintenance`
- `trips`, `trip_location_history`
- `bus_passes`, `notifications`

**Views:** `vw_route_student_count`, `vw_fleet_oil_daily`, `vw_fleet_oil_monthly`, `vw_branch_student_travel`, `vw_students_without_pass`, `vw_fleet_renewal_reminders`, `vw_fleet_maintenance_summary`

## Key Design Decisions

- **JWT Authentication** – Stateless auth with 24h token expiry, BCrypt password encoding
- **WebSocket (STOMP/SockJS)** – Real-time vehicle tracking with fallback
- **Scheduled Tasks** – Daily 8 AM check for fleet renewal reminders (insurance, pollution, road tax) 15 days before expiry
- **Optimized Queries** – Database views + indexed columns for fast analytics
- **Role-based Access** – URL-level Spring Security + component-level React route guards
- **Responsive UI** – Tailwind CSS utility-first design, mobile-friendly sidebar

## License

Internal university project – All rights reserved.
