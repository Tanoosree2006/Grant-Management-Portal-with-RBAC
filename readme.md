# Grant Management Portal

A secure Grant Management Portal built using Node.js, Express.js, PostgreSQL, Prisma ORM, Redis, JWT Authentication, Google OAuth 2.0, RBAC (Role-Based Access Control), and Docker.

---

# Project Objective

The goal of this project is to build a secure multi-user backend system where:

- Organizations can create grants.
- Applicants can apply for grants.
- Admins can manage users and roles.
- Authentication is handled through JWT and Google OAuth.
- Authorization is controlled using RBAC.
- The application follows MVC architecture.
- Everything runs using Docker Compose.

---

# Tech Stack

## Backend

- Node.js
- Express.js

## Database

- PostgreSQL

## ORM

- Prisma ORM

## Authentication

- JWT
- Google OAuth 2.0

## Cache

- Redis

## Testing

- Jest
- Supertest

## Containerization

- Docker
- Docker Compose

---

# Roles

## ADMIN

Permissions:

- Assign roles
- Manage users
- Delete any grant

---

## GRANTOR

Permissions:

- Create grants
- Update own grants
- Delete own grants
- View applications for own grants

---

## GRANTEE

Permissions:

- View grants
- Apply for grants
- View own applications

---

# Project Modules

## Module 1 - Authentication

### Features

- User Registration
- User Login
- Password Hashing using bcrypt
- JWT Token Generation
- JWT Verification

### APIs

POST /api/auth/register

POST /api/auth/login

---

## Module 2 - Google OAuth

### Features

- Login using Google Account
- Auto User Creation
- JWT Generation after OAuth Login

### APIs

GET /api/auth/google

GET /api/auth/google/callback

---

## Module 3 - RBAC

### Features

- Role Verification Middleware
- Protected Routes
- Permission Validation

Roles:

ADMIN

GRANTOR

GRANTEE

---

## Module 4 - User Management

### Features

- Assign Role to User

### APIs

POST /api/users/:userId/roles

ADMIN ONLY

Example:

{
  "roleName":"GRANTOR"
}

---

## Module 5 - Grant Management

### Features

- Create Grant
- Update Grant
- Delete Grant
- View Grants

### APIs

POST /api/grants

GET /api/grants

GET /api/grants/:id

PUT /api/grants/:id

DELETE /api/grants/:id

---

## Module 6 - Application Management

### Features

- Apply for Grant
- View Applications
- View Single Application

### APIs

POST /api/grants/:id/apply

GET /api/grants/:id/applications

GET /api/applications/:id

---

# Database Schema

## User

| Field | Type |
|---------|---------|
| id | UUID |
| name | String |
| email | String |
| password | String |
| oauthProvider | String |
| oauthId | String |

---

## Role

| Field | Type |
|---------|---------|
| id | UUID |
| name | String |

Values:

- ADMIN
- GRANTOR
- GRANTEE

---

## UserRole

| Field | Type |
|---------|---------|
| userId | UUID |
| roleId | UUID |

---

## Grant

| Field | Type |
|---------|---------|
| id | UUID |
| title | String |
| description | String |
| amount | Decimal |
| grantorId | UUID |

---

## Application

| Field | Type |
|---------|---------|
| id | UUID |
| grantId | UUID |
| granteeId | UUID |
| proposal | Text |
| status | String |

Status:

- submitted
- under_review
- approved
- rejected

---

# Folder Structure

grant-management-portal/

├── src/

│   ├── controllers/

│   │   ├── authController.js

│   │   ├── userController.js

│   │   ├── grantController.js

│   │   └── applicationController.js

│

│   ├── services/

│   │   ├── authService.js

│   │   ├── userService.js

│   │   ├── grantService.js

│   │   └── applicationService.js

│

│   ├── middleware/

│   │   ├── authMiddleware.js

│   │   ├── roleMiddleware.js

│   │   └── errorMiddleware.js

│

│   ├── routes/

│   │   ├── authRoutes.js

│   │   ├── userRoutes.js

│   │   ├── grantRoutes.js

│   │   └── applicationRoutes.js

│

│   ├── config/

│   │   ├── db.js

│   │   ├── redis.js

│   │   └── passport.js

│

│   ├── utils/

│   │   ├── jwt.js

│   │   └── seed.js

│

│   └── app.js

│

├── prisma/

│   ├── schema.prisma

│   └── seed.js

│

├── tests/

├── Dockerfile

├── docker-compose.yml

├── .env.example

├── PROJECT_PLAN.md

├── package.json

└── README.md

---

# Implementation Steps

## Step 1

Initialize Node Project

```bash
npm init -y
```

## Step 2

Install Dependencies

```bash
npm install express prisma @prisma/client bcrypt jsonwebtoken passport passport-google-oauth20 dotenv cors redis
```

## Step 3

Install Development Dependencies

```bash
npm install -D nodemon jest supertest
```

## Step 4

Configure PostgreSQL

Create database:

```sql
CREATE DATABASE grant_management;
```

## Step 5

Setup Prisma

```bash
npx prisma init
```

## Step 6

Create Database Models

- User
- Role
- UserRole
- Grant
- Application

## Step 7

Run Migration

```bash
npx prisma migrate dev
```

## Step 8

Implement JWT Authentication

- Register
- Login
- Token Generation

## Step 9

Implement Google OAuth

- Configure Google Console
- Create OAuth Credentials
- Setup Passport Strategy

## Step 10

Implement RBAC Middleware

Check:

- JWT validity
- User roles
- Route permissions

## Step 11

Implement Grant CRUD APIs

- Create
- Read
- Update
- Delete

## Step 12

Implement Application APIs

- Apply
- View Applications

## Step 13

Integrate Redis

Use for:

- Session Cache
- Token Blacklist
- Frequently Accessed Data

## Step 14

Dockerize Application

Create:

- Dockerfile
- docker-compose.yml

Services:

- app
- db
- cache

## Step 15

Write Tests

Test:

- Authentication
- OAuth
- RBAC
- Grants
- Applications

Coverage Required:

70%+

---

# Run Application

```bash
docker-compose up --build
```

---

# Expected Output

A fully containerized backend system where:

- Users register and login
- Google OAuth works
- JWT authentication works
- RBAC restricts access
- Grantors create grants
- Grantees apply for grants
- Admins assign roles
- PostgreSQL stores data
- Redis caches data
- Docker runs everything
- Test coverage exceeds 70%