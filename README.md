# 🚀 DeployLite

DeployLite is a modern, Vercel-like self-hosted deployment platform built for developers, agencies, and indie hackers. It allows teams to connect their GitHub repositories, manage environment variables, configure custom domains, track deployments, and scale applications with a simple flat monthly subscription structure.

Built using a state-of-the-art **Turborepo monorepo** architecture, it features a Next.js (React 19, Tailwind CSS v4) frontend and a highly scalable NestJS (TypeScript, Prisma, PostgreSQL) backend.

---

## ✨ Key Features

- **⚡ Fast Deployments**: Connect git repositories, auto-configure build pipelines, and deploy web projects in under 2 minutes.
- **🔄 Auto Redeploy on Git Push**: Configured webhook architecture that redeploys your applications automatically whenever code is pushed.
- **🛡️ Integrated Authentication**: Robust, secure JWT and Passport-based user authentication (with placeholders for social log-ins like GitHub/Google).
- **💼 Multi-tenant Teams & Role Management**: Collaborate with ease. Organize projects within Teams and assign roles (`OWNER`, `DEVELOPER`, `VIEWER`).
- **🔐 Env & Domain Control**: Set project-specific environment variables and configure custom domains with automatic free SSL certs generation.
- **💳 Subscription & Billing Ready**: Tiered subscription structures (`STARTER`, `AGENCY`, `PRO`) linked with billing metadata (Stripe-ready schema).
- **🐳 Preconfigured Local Services**: Pre-defined Docker Compose orchestration for PostgreSQL and Redis to get started instantly.

---

## 🏗️ Architecture & Monorepo Structure

```mermaid
graph TD
    Client[Web Browser / User]
    
    subgraph Monorepo [Turborepo Workspace]
        Web["💻 apps/web (Next.js 16 + Tailwind v4)"]
        API["⚙️ apps/api (NestJS / Express)"]
        UI["📦 packages/ui (Shared Component Library)"]
        TailwindConfig["🎨 packages/tailwind-config"]
        ESLintConfig["🚨 packages/eslint-config"]
        TSConfig["🔧 packages/typescript-config"]
    end
    
    subgraph Infrastructure [Data & Cache]
        Postgres[("🐘 PostgreSQL (via Docker)")]
        Redis[("⚡ Redis (via Docker)")]
    end

    Client -->|Interacts| Web
    Web -->|APIs / JWT Auth| API
    Web -.->|Imports UI Components| UI
    API -->|Prisma ORM| Postgres
    API -->|Caches / Job Queues| Redis
    UI -.->|Imports Shared Styles| TailwindConfig
```

### Monorepo Components:
- **`apps/web`**: A modern Next.js 16 Single Page Application serving the landing page, developer dashboard, user login/registration, and forgot-password flows.
- **`apps/api`**: A NestJS server managing business logic, team memberships, project settings, deployments, build logs, and billing.
- **`packages/ui`**: A shared React component library utilizing Tailwind CSS, ensuring visual consistency across all customer-facing applications.
- **Shared Configuration Packages**:
  - `eslint-config`: Shared ESLint presets for static code analysis.
  - `tailwind-config`: Shared Tailwind configuration files.
  - `typescript-config`: Centralized TypeScript config files.

---

## ⚙️ Tech Stack & Technologies

* **Frontend Framework**: Next.js 16, React 19, Lucide React Icons
* **Styling**: Tailwind CSS v4 (PostCSS)
* **Backend Framework**: NestJS v11 (TypeScript, Express platform)
* **Database & ORM**: PostgreSQL, Prisma Client & Prisma Migrate
* **Authentication**: Passport.js, JWT (`@nestjs/jwt`), bcryptjs
* **Caching & Queue**: Redis
* **Monorepo Build System**: Turborepo, NPM Workspaces

---

## 🚀 Getting Started

Follow these steps to run the complete stack locally:

### 1. Prerequisites
Ensure you have the following installed on your machine:
- [Node.js](https://nodejs.org/) (Version >= 18.x recommended)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (For running PostgreSQL and Redis)

---

### 2. Install Workspace Dependencies
Clone the repository and install all npm package dependencies from the root directory:
```bash
npm install
```

---

### 3. Spin up Local Database & Cache
Launch the PostgreSQL and Redis instances in the background using Docker Compose:
```bash
docker compose up -d
```
*This starts a PostgreSQL instance on port `5432` and Redis on port `6379`.*

---

### 4. Database Setup & Migrations
Before starting the backend API, set up your database schema using Prisma. 

Go to the backend application folder and push the schema:
```bash
# Navigate to the API application
cd apps/api

# Push the schema changes directly to PostgreSQL
npx prisma db push
```

*(Optional) You can open **Prisma Studio** to view and manipulate database tables directly:*
```bash
npx prisma studio
```

---

### 5. Start Development Server
Return to the root workspace directory and launch the Turborepo development runner:
```bash
# Return to the root folder
cd ../..

# Run both frontend (port 3001) and backend (port 3000) simultaneously
npm run dev
```

Your services will be available at:
- **Frontend App**: [http://localhost:3001](http://localhost:3001)
- **Backend API**: [http://localhost:3000](http://localhost:3000)

---

## 📋 Available Commands & Scripts

Run these scripts from the root directory of the workspace:

| Script | Command | Description |
| :--- | :--- | :--- |
| **`npm run dev`** | `turbo run dev` | Runs the web app and API app concurrently in watch mode. |
| **`npm run build`** | `turbo run build` | Builds all applications and shared packages for production. |
| **`npm run lint`** | `turbo run lint` | Lints the entire codebase using ESLint. |
| **`npm run check-types`** | `turbo run check-types`| Performs typescript compile checks across all workspaces. |
| **`npm run format`** | `prettier --write` | Standardizes file formatting using Prettier rules. |

---

## 🔒 Environment Variables

### Backend Configuration (`apps/api/.env`)
Ensure your backend environment is pointing to your Postgres database. A template `.env` is already configured for local Docker deployment:
```env
DATABASE_URL="postgresql://deploylite:deploylite_password@localhost:5432/deploylite?schema=public"
```

If you wish to configure additional authentication providers or integration features, specify keys for JWT secrets, Stripe billing, and GitHub Webhooks here.

---

## 📄 License
This project is proprietary and confidential. All rights reserved.
