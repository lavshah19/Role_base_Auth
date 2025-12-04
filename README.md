## Role-Based Authentication API (Node.js + TypeScript)

This project is a **Role-Based Authentication API** built with **Node.js**, **Express**, and **TypeScript**.  
It implements a complete JWT-based auth flow with refresh tokens, role-based access control (RBAC), rate limiting, and schema validation using Zod.

### Features

- **User registration & login**
- **JWT access & refresh tokens**
- **HTTP-only refresh token cookies**
- **Role-based access control (RBAC)** (`USER`, `MODERATOR`, `ADMIN`)
- **Protected routes** using `protect` middleware
- **Role restrictions** using `restrictTo` middleware
- **Rate limiting** for login and globally
- **Input validation** with **Zod**
- **Centralized error handling**
- **MongoDB** with **Mongoose**
- **Redis** for rate limiting / token handling (via `ioredis` / `rate-limiter-flexible`)

---

### Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express
- **Database**: MongoDB (via Mongoose)
- **Cache / Rate limit store**: Redis
- **Auth**: JWT (access & refresh tokens), HTTP-only cookies
- **Validation**: Zod

---

### Getting Started

#### 1. Install dependencies

```bash
npm install
```

#### 2. Environment variables

Create a `.env` file in the project root (same level as `package.json`) with values similar to:

```bash
PORT=5000
MONGO_URI=mongodb://localhost:27017/role_base_auth
JWT_ACCESS_SECRET=your_access_jwt_secret
JWT_REFRESH_SECRET=your_refresh_jwt_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development

# Redis (if used in your config)
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

Adjust keys to match your actual `src/config/db.ts`, `src/config/redis.ts`, and `src/utils/jwt.ts` implementations.

#### 3. Run in development

```bash
npm run dev
```

The server will start on `http://localhost:5000` (or the port you set in `.env`).

#### 4. Build & run in production

```bash
npm run build
npm start
```

---

### Project Structure

```text
src/
  config/
    db.ts               # MongoDB connection
    redis.ts            # Redis client setup
  controllers/
    auth.controller.ts  # Auth logic (register, login, refresh, logout, getMe)
  middleware/
    auth/
      auth.middleware.ts    # protect middleware (JWT auth)
      role.middleware.ts    # restrictTo(role...) RBAC
      zodValidate.ts        # Zod request validator
    globalError/
      globalErrorHandler.ts # Central error handler
    rateLimiting/
      rateLimiter.middleware.ts # Global + login rate limiter
  models/
    User.model.ts        # User schema & password hashing
    RefreshToken.model.ts# Refresh token store
  routes/
    auth.routes.ts       # /api/auth routes
  types/
    auth/
      index.ts           # Auth types, USER_ROLES, SafeUser, etc.
  utils/
    asyncHandler.ts      # Async wrapper to catch errors
    authError.ts         # Custom AuthError class
    jwt.ts               # JWT helpers (sign/verify access & refresh)
    rateLimitError.ts    # Custom error for rate limits
    sendTokenResponse.ts # Helper to send tokens & cookies
  validators/
    auth.schema.ts       # Zod validation schemas
  server.ts              # Express app bootstrap
```

---

### API Overview

All auth routes are prefixed with: **`/api/auth`**

#### 1. Register

- **URL**: `POST /api/auth/register`
- **Body**:

```json
{
  "name": "lav shah",
  "email": "lavshah1@example.com",
  "password": "Password123!",
  "role": "USER" // optional, defaults to USER
}
```

- **Validation**: `registerSchema` via Zod
- **Rate limiting**: `loginRateLimiter` (shared limiter)
- **Response**: Creates user and sends tokens via `sendTokenResponse`.

#### 2. Login

- **URL**: `POST /api/auth/login`
- **Body**:

```json
{
  "email": "lavshah1@example.com",
  "password": "Password123!"
}
```

- **Validation**: `loginSchema`
- **Rate limiting**: `loginRateLimiter`
- **Response**:
  - JSON with success data
  - Sets HTTP-only `refreshToken` cookie
  - Returns access token payload (see `sendTokenResponse` implementation)

#### 3. Refresh Token

- **URL**: `POST /api/auth/refresh-token`
- **Cookies**:
  - `refreshToken` (HTTP-only)
- **Behavior**:
  - Verifies refresh token (`verifyRefreshToken`)
  - Checks in `RefreshToken` collection
  - Returns new access token

#### 4. Logout

- **URL**: `POST /api/auth/logout`
- **Behavior**:
  - Deletes refresh token record
  - Clears `refreshToken` cookie

#### 5. Get Current User

- **URL**: `GET /api/auth/me`
- **Auth**: `Authorization: Bearer <access_token>`
- **Behavior**:
  - Uses `protect` middleware
  - Returns `req.user` (safe user data)

#### 6. Role-Based Protected Routes

- **Admin only**
  - **URL**: `GET /api/auth/admin`
  - **Middlewares**: `protect`, `restrictTo(USER_ROLES.ADMIN)`
  - **Response**: `{ "message": "Welcome Admin!" }`

- **Moderator or Admin**
  - **URL**: `GET /api/auth/moderator`
  - **Middlewares**: `protect`, `restrictTo(USER_ROLES.ADMIN, USER_ROLES.MODERATOR)`
  - **Response**: `{ "message": "Moderator or Admin access granted!" }`

---

### Middleware & Error Handling

- **`protect`** (in `auth.middleware.ts`):
  - Reads JWT from `Authorization: Bearer <token>`
  - Verifies token and attaches `req.user` as a `SafeUser`

- **`restrictTo(...roles)`**:
  - Checks `req.user.role` against allowed roles
  - Throws `AuthError` if unauthorized

- **`globalRateLimiter` / `loginRateLimiter`**:
  - Rate-limits requests using Redis + `rate-limiter-flexible`

- **`globalErrorHandler`**:
  - Centralized error formatter for all thrown errors (including `AuthError` & rate limit errors).

---

### CORS & Client Integration

The server enables CORS in `server.ts`:

- **Origin**: `process.env.CLIENT_URL` or `http://localhost:5173`
- **Methods**: `GET`, `POST`
- **Credentials**: `true` (cookies and auth headers allowed)

If you have a frontend (e.g., React/Vite on port `5173`), set `CLIENT_URL` accordingly and ensure:

- `withCredentials: true` on HTTP client (Axios/fetch) when dealing with cookies.
- `Authorization: Bearer <access_token>` header for protected endpoints.

---

### Running with Docker (optional)

This repo contains a `dockerfile` and `docker-compose.yml`.  
You can adapt them to:

- Run the Node.js API
- Run MongoDB and Redis services

Example (if configured):

```bash
docker-compose up --build
```

Check and adjust the compose file to match your environment variables and ports.

---




