# ReachInbox Email Job Scheduler

A full-stack email job scheduling application built for the ReachInbox hiring assignment.

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS

### Backend
- Node.js
- Express.js
- TypeScript
- BullMQ
- Redis
- PostgreSQL
- Ethereal SMTP
- Elasticsearch
- Slack OAuth
- Google OAuth
- Bull Board

## Features

- Google OAuth login
- Compose and schedule emails
- CSV/TXT lead upload
- Automatic email detection
- Configurable delay between emails
- Configurable hourly email rate limit
- Persistent delayed jobs using BullMQ
- Configurable worker concurrency
- PostgreSQL persistence
- Ethereal SMTP email delivery
- Automatic rescheduling when hourly limit is reached
- Slack notification when hourly limit is reached
- Elasticsearch email indexing
- Elasticsearch search
- BullMQ queue monitoring dashboard
- Scheduled email view
- Sent email view
- Email detail view

## Project Structure

```text
outbox_project/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── workers/
│   │   ├── bullBoard.ts
│   │   └── server.ts
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── .gitignore
└── README.md