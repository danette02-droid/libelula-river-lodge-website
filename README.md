# Hypatia CRM

A CRM built for Hypatia Smart Technologies to track companies, contacts, sales deals, and follow-up tasks.

## Stack

- **Server**: Node.js, Express, TypeScript, Prisma, SQLite
- **Client**: React, TypeScript, Vite, Tailwind CSS, React Router, Recharts

## Features

- **Dashboard** — open pipeline value, won revenue, pipeline-by-stage chart, upcoming tasks, and recent deals.
- **Companies** — accounts with industry, contact info, and linked contacts/deals.
- **Contacts** — people at each company, with deal history.
- **Deals** — a Kanban-style pipeline (Lead → Qualified → Proposal → Negotiation → Won/Lost) with per-deal value and probability.
- **Tasks** — follow-ups and reminders linked to companies, contacts, or deals, with due dates and open/done status.

No authentication — this is a single-user internal tool.

## Getting started

### 1. Server (API)

```bash
cd server
npm install
npm run prisma:migrate   # creates the SQLite DB and applies the schema
npm run seed              # optional: loads sample data
npm run dev                # starts the API on http://localhost:4000
```

### 2. Client (web app)

In a separate terminal:

```bash
cd client
npm install
npm run dev   # starts the app on http://localhost:5173
```

The client reads the API URL from `client/.env` (`VITE_API_URL`, defaults to `http://localhost:4000/api`).

## Production build

```bash
# server
cd server && npm run build && npm run prisma:deploy && npm start

# client
cd client && npm run build   # outputs static assets to client/dist
```

## Project structure

```
server/
  prisma/schema.prisma   # data model: Company, Contact, Deal, Task
  prisma/seed.ts          # sample data for Hypatia Smart Technologies
  src/routes/              # REST endpoints per resource
  src/index.ts              # Express app entry point

client/
  src/pages/                # Dashboard, Companies, Contacts, Deals, Tasks
  src/components/           # Layout, forms, charts, shared UI
  src/api/                   # typed fetch client
```
