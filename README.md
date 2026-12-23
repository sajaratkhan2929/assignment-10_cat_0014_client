# GreenLoop — Client

GreenLoop is a smart waste collection and recycling platform. This repository contains the Next.js frontend.

## Live application

- Client: https://assignment-10-cat-0014-client.vercel.app
- Backend API: https://assignment-10-cat-0014-server.vercel.app

## Features

- Customer, Admin, and Operator dashboards with role-based access
- Waste collection request submission and request tracking
- Admin approval, rejection, and operator assignment
- Operator scheduling, pickup, collection, and fee confirmation
- SSLCommerz sandbox checkout and payment history
- Notifications and unread notification count
- Recycling center and waste category management
- Recycling records and dashboard statistics
- AI waste sorting assistant
- Profile management, responsive navigation, and shared footer

## Tech stack

- Next.js 15, React 19, TypeScript
- Tailwind CSS
- Better Auth
- Recharts
- Zod

## Local setup

Requirements: Node.js and npm.

```bash
git clone https://github.com/sajaratkhan2929/assignment-10_cat_0014_client.git
cd assignment-10_cat_0014_client
npm install
```

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:5000
```

Start the backend separately (see the server repository README), then run:

```bash
npm run dev
```

Open http://localhost:3000.

## Production environment

Configure these client environment variables in the deployment platform:

- `NEXT_PUBLIC_API_URL`: backend API base URL, ending in `/api`
- `NEXT_PUBLIC_BETTER_AUTH_URL`: Better Auth base URL. In production, use the client origin so the `/api/auth` Next.js rewrite proxies authentication requests to the backend.

Never commit real credentials or secret environment values.

## Available scripts

- `npm run dev` — start the development server
- `npm run build` — create a production build
- `npm run start` — start the production server
- `npm run lint` — run the configured lint command

## Related repository

Backend: https://github.com/sajaratkhan2929/assignment-10_cat_0014_server
