# 💻 DeployLite Frontend (Web)

This is the Next.js frontend application for **DeployLite**. It provides a dashboard interface for users to sign up, manage teams, register projects, configure custom domains, set environment variables, and review application deployments.

---

## 🛠️ Tech Stack & Styling
- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **State Management**: React Context (`UserContext`)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)

---

## 🚀 Getting Started

### 1. Install Dependencies
If you haven't installed dependencies at the root workspace, run:
```bash
npm install
```

### 2. Run the Development Server
To run the web application individually:
```bash
npm run dev
```
By default, the server runs on **port 3001** to avoid conflicts with the backend API. Open [http://localhost:3001](http://localhost:3001) in your browser to view the application.

---

## 📂 Project Structure
- `app/`: Next.js App Router folders containing components and pages for `login`, `register`, `forgot-password`, `dashboard`, and the public landing page.
- `context/`: Application-wide react contexts (e.g. `UserContext` for login state).
- `lib/`: Shared utilities including API client helpers (`api.ts`) and cookies handlers (`cookies.ts`).
- `public/`: Static resources like icons and images.
