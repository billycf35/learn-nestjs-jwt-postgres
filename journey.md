# 🚀 NestJS + PostgreSQL + JWT Authentication Journey

Dokumentasi perjalanan belajar NestJS dari setup database hingga implementasi JWT Authentication.

---

## 📋 Daftar Isi

1. [Setup Database PostgreSQL](#1-setup-database-postgresql)
2. [Membuat User Entity](#2-membuat-user-entity)
3. [CRUD Operations](#3-crud-operations)
4. [JWT Authentication](#4-jwt-authentication)
5. [Protect Routes dengan Guard](#5-protect-routes-dengan-guard)
6. [Exclude Password dari Response](#6-exclude-password-dari-response)
7. [Struktur Project Akhir](#7-struktur-project-akhir)

---

## 1. Setup Database PostgreSQL

### Dependencies yang diinstall:
```bash
npm install @nestjs/typeorm typeorm pg
```

### Konfigurasi di `app.module.ts`:
```typescript
TypeOrmModule.forRoot({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'bil',
  password: 'q',
  database: 'mydatabase',
  autoLoadEntities: true,
  synchronize: true  // Hanya untuk development!
})
```

### Konsep yang dipelajari:
- `TypeOrmModule.forRoot()` - konfigurasi koneksi database di root module
- `autoLoadEntities: true` - auto-register entities dari semua module
- `synchronize: true` - auto-sync schema ke database (jangan pakai di production!)

---

## 2. Membuat User Entity

### File: `src/user/entities/user.entity.ts`
```typescript
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm"
import { Exclude } from 'class-transformer'

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id: number

    @Column({ unique: true })
    email: string

    @Column()
    @Exclude()
    password: string

    @CreateDateColumn()
    createdAt: Date
}
```

### Konsep yang dipelajari:
- `@Entity()` - menandai class sebagai tabel database
- `@PrimaryGeneratedColumn()` - auto-increment primary key
- `@Column()` - kolom biasa
- `@Column({ unique: true })` - kolom dengan constraint unique
- `@CreateDateColumn()` - auto-fill timestamp saat record dibuat
- `@Exclude()` - exclude field dari serialization (dari `class-transformer`)

### Register Entity di Module:
```typescript
// user.module.ts
@Module({
  imports: [TypeOrmModule.forFeature([User])],
  // ...
})
```

---

## 3. CRUD Operations

### Repository Pattern

```
Controller → Service → Repository → Database
   (HTTP)     (Logic)    (Query)      (PostgreSQL)
```

### Inject Repository di Service:
```typescript
constructor(
  @InjectRepository(User)
  private userRepository: Repository<User>,
) {}
```

### Method Repository yang digunakan:
| Method | Fungsi |
|--------|--------|
| `create()` | Buat instance entity (belum save ke DB) |
| `save()` | Simpan ke database |
| `find()` | Ambil semua record |
| `findOneBy()` | Cari satu record by criteria |
| `update()` | Update record |
| `delete()` | Hapus record |

### Endpoints CRUD:
| Method | Endpoint | Fungsi |
|--------|----------|--------|
| POST | `/user` | Create user |
| GET | `/user` | Get all users |
| GET | `/user/:id` | Get user by ID |
| PUT | `/user/:id` | Update user |
| DELETE | `/user/:id` | Delete user |

### Controller Decorators:
- `@Get()`, `@Post()`, `@Put()`, `@Delete()` - HTTP method
- `@Body()` - extract request body
- `@Param('id')` - extract URL parameter

---

## 4. JWT Authentication

### Dependencies:
```bash
npm install @nestjs/jwt @nestjs/passport passport passport-jwt bcrypt
npm install -D @types/passport-jwt @types/bcrypt
```

### Konfigurasi JWT di `auth.module.ts`:
```typescript
JwtModule.register({
  secret: 'your-secret-key',
  signOptions: { expiresIn: '1h' }
})
```

### Register Flow:
1. Terima email & password
2. Hash password dengan `bcrypt.hash(password, 10)`
3. Simpan user ke database
4. Return user data (tanpa password)

### Login Flow:
1. Terima email & password
2. Cari user by email
3. Compare password dengan `bcrypt.compare()`
4. Jika valid, generate JWT token dengan `jwtService.sign(payload)`
5. Return `access_token`

### JWT Token Payload:
```typescript
const payload = { sub: user.id, email: user.email }
```

### Endpoints Auth:
| Method | Endpoint | Fungsi |
|--------|----------|--------|
| POST | `/auth/register` | Daftar user baru |
| POST | `/auth/login` | Login & dapat token |

---

## 5. Protect Routes dengan Guard

### JWT Strategy (`jwt.strategy.ts`):
```typescript
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: 'your-secret-key'
    })
  }

  async validate(payload: { sub: number; email: string }) {
    return { userId: payload.sub, email: payload.email }
  }
}
```

### JWT Guard (`jwt-auth.guard.ts`):
```typescript
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
```

### Penggunaan di Controller:
```typescript
@UseGuards(JwtAuthGuard)
@Get()
findAll() {
  return this.userService.findAll();
}
```

### Cara Akses Protected Route:
```bash
curl http://localhost:3000/user \
  -H "Authorization: Bearer <jwt_token>"
```

---

## 6. Exclude Password dari Response

### Install:
```bash
npm install class-transformer
```

### Di Entity, tambahkan `@Exclude()`:
```typescript
@Column()
@Exclude()
password: string
```

### Di `main.ts`, enable serialization:
```typescript
import { ClassSerializerInterceptor } from '@nestjs/common'
import { Reflector } from '@nestjs/core'

app.useGlobalInterceptors(
  new ClassSerializerInterceptor(app.get(Reflector))
)
```

---

## 7. Struktur Project Akhir

```
src/
├── app.module.ts           # Root module
├── app.controller.ts       # Root controller
├── app.service.ts          # Root service
├── main.ts                 # Entry point + global interceptors
│
├── user/
│   ├── user.module.ts      # User module
│   ├── user.service.ts     # User business logic + repository
│   ├── user.controller.ts  # User HTTP endpoints
│   └── entities/
│       └── user.entity.ts  # User entity/tabel
│
└── auth/
    ├── auth.module.ts      # Auth module + JWT config
    ├── auth.service.ts     # Register & login logic
    ├── auth.controller.ts  # Auth HTTP endpoints
    ├── jwt.strategy.ts     # JWT validation strategy
    └── jwt-auth.guard.ts   # Route protection guard
```

---

## 📚 Konsep Kunci yang Dipelajari

1. **Module Pattern** - Setiap fitur punya module sendiri
2. **Dependency Injection** - NestJS auto-inject dependencies via constructor
3. **Repository Pattern** - Abstraksi untuk database operations
4. **Decorators** - Metadata untuk class, method, dan parameter
5. **Guards** - Middleware untuk protect routes
6. **Strategy Pattern** - Passport strategies untuk authentication
7. **Serialization** - Transform response sebelum dikirim ke client

---

## 🔗 Referensi

- [NestJS Documentation](https://docs.nestjs.com/)
- [TypeORM Documentation](https://typeorm.io/)
- [Passport.js](http://www.passportjs.org/)

---

*Dokumentasi ini dibuat pada: 29 Januari 2026*
