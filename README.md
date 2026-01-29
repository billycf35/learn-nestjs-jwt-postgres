# NestJS JWT Authentication

A NestJS application with PostgreSQL database and JWT authentication implementation.

## Features

- 🗄️ PostgreSQL database with TypeORM
- 🔐 JWT Authentication (Register & Login)
- 🛡️ Protected routes with Guards
- 📦 CRUD operations for User entity
- 🔒 Password hashing with bcrypt

## Tech Stack

- [NestJS](https://nestjs.com/) - Node.js framework
- [TypeORM](https://typeorm.io/) - ORM for TypeScript
- [PostgreSQL](https://www.postgresql.org/) - Database
- [Passport.js](http://www.passportjs.org/) - Authentication
- [JWT](https://jwt.io/) - JSON Web Tokens
- [bcrypt](https://www.npmjs.com/package/bcrypt) - Password hashing

## Prerequisites

- Node.js (v18+)
- PostgreSQL database
- npm or yarn

## Installation

```bash
# Clone the repository
git clone https://github.com/billycf35/learn-nestjs-jwt-postgres
cd nest-jwt

# Install dependencies
npm install
```

## Configuration

Update database credentials in `src/app.module.ts`:

```typescript
TypeOrmModule.forRoot({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'your_username',
  password: 'your_password',
  database: 'your_database',
  autoLoadEntities: true,
  synchronize: true
})
```

> ⚠️ **Warning**: `synchronize: true` should only be used in development. Use migrations in production.

## Running the App

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login & get JWT token |

### Users (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/user` | Get all users 🔒 |
| GET | `/user/:id` | Get user by ID |
| POST | `/user` | Create user |
| PUT | `/user/:id` | Update user |
| DELETE | `/user/:id` | Delete user |

🔒 = Requires JWT token

## Usage Examples

### Register
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"secret123"}'
```

### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"secret123"}'
```

### Access Protected Route
```bash
curl http://localhost:3000/user \
  -H "Authorization: Bearer <your_jwt_token>"
```

## Project Structure

```
src/
├── app.module.ts
├── main.ts
├── user/
│   ├── user.module.ts
│   ├── user.service.ts
│   ├── user.controller.ts
│   └── entities/
│       └── user.entity.ts
└── auth/
    ├── auth.module.ts
    ├── auth.service.ts
    ├── auth.controller.ts
    ├── jwt.strategy.ts
    └── jwt-auth.guard.ts
```

## License

MIT
