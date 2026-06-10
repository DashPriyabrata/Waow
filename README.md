# Waow Backend Auth API

NestJS REST API for phone-number authentication with JWT, OTP verification, PostgreSQL, and Prisma ORM.

## Implementation Notes

The original assessment mentions NodeJS, ExpressJS, PostgreSQL, and Sequelize ORM or an equivalent ORM. However, I have used NestJS which is very similar to ExpressJS. 
This solution uses:

- **NestJS** as the NodeJS backend framework. NestJS runs on top of an HTTP platform adapter and provides controllers, services, guards, pipes, filters, and interceptors.
- **Fastify adapter** for the HTTP server.
- **Prisma ORM** as the Sequelize-equivalent ORM.
- **PostgreSQL** as the database.
- **Prisma migrations** as the SQL migration tool.

The project is structured around NestJS modules while preserving the requested backend layers: controllers, services, DTO validations, guards/middlewares, config, helpers, and database migrations.

## Features

- Request OTP with temporary JWT returned in the `Authorization` response header
- Register and login using the temporary JWT plus OTP
- Access JWT authentication for protected profile APIs
- OTP expiry after 1 minute
- Max 3 wrong OTP attempts
- Max 3 OTP requests within 1 hour
- Strict request validation with unknown-field rejection
- Consistent API response format
- SQL migration files included
- Optional local profile image upload served from `/uploads`

## Setup

```bash
npm install
```

Create `backend/.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/waow?schema=public"
JWT_SECRET="replace-with-your-secret"
PORT=3000
```

Run migrations. SQL migration files are included under `prisma/migrations`:

```bash
npx prisma migrate deploy
```

The initial migration creates the users and OTP verification tables.

Start the server:

```bash
npm run start:dev
```

Swagger docs are available at:

```text
http://localhost:3000/api/docs
```

## Main Endpoints

- `POST /auth/otp/request`
- `POST /auth/register`
- `POST /auth/login`
- `GET /users/profile`
- `PATCH /users/profile`
- `POST /users/profile/image`

Use the temporary JWT from `POST /auth/otp/request` for register/login. Use the access JWT returned by register/login for protected user endpoints.

## Verification

```bash
npm run format
npx tsc --noEmit --incremental false
npm run build
```

N.B. The NestJS approach can easily be converted to use ExpressJS given some more time.
