# ⚙️ DeployLite API

The scalable NestJS backend for the **DeployLite** self-hosted deployment platform. It manages teams, roles, projects, domain verification, automated deployment triggers, build logs, and billing subscriptions.

---

## 🛠️ Tech Stack & Architecture
- **Framework**: [NestJS v11](https://nestjs.com/)
- **Database ORM**: [Prisma ORM](https://www.prisma.io/)
- **Database Provider**: PostgreSQL
- **Security & Cryptography**: Passport JWT and `bcryptjs` for secure authentication and password hashing.

---

## 🚀 Getting Started

### 1. Database Configuration
Ensure a PostgreSQL database is running. If you are using the root-level Docker configuration:
```bash
docker compose up -d
```

Check that your `apps/api/.env` file points to the PostgreSQL instance:
```env
DATABASE_URL="postgresql://deploylite:deploylite_password@localhost:5432/deploylite?schema=public"
```

### 2. Push Schema to Database
Initialize your PostgreSQL database schemas using Prisma:
```bash
npx prisma db push
```

### 3. Run the Development Server
To launch the NestJS API server individually in watch mode:
```bash
npm run dev
```
The server will run on port **3000**.

---

## 🧪 Testing

```bash
# Unit tests
npm run test

# End-to-end tests
npm run test:e2e

# Test coverage report
npm run test:cov
```

---

## 📂 Key Folders & Services
- `src/auth/`: Contains controllers, guards, JWT strategy, and service logic for user login, signup, and authentication token issuance.
- `src/prisma/`: Custom database service wrapper for initialization and query bindings.
- `src/projects/`: Core deployment platform logic including pipeline triggers, logs, domain registration, and status updates.
