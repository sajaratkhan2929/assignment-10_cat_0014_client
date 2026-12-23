# GreenLoop — Smart Waste Collection & Recycling Platform

GreenLoop is a web-based platform that connects households and businesses with a waste collection and recycling service. Customers can request pickups and track collections, Operators manage assigned pickups and recycling records, and Admins manage the platform.

## Live application

- **Frontend:** https://assignment-10-cat-0014-client.vercel.app
- **Backend API:** https://assignment-10-cat-0014-server.vercel.app
- **API health check:** https://assignment-10-cat-0014-server.vercel.app/api/health

## User roles

The platform supports exactly three roles:

- **Customer:** creates waste collection requests, tracks request progress, views collection and payment history, makes payments, and manages their profile.
- **Operator:** manages only assigned requests, schedules pickups, records collected waste and final fees, and records recycling information.
- **Admin:** manages requests, Operators, waste categories, service areas, recycling centers, and platform operations.

## Main features

### Public website
- Responsive navigation with Home, About Us, Services, Categories, Login, and Register.
- Public home, about, services, and waste category pages.
- Waste categories and service information loaded from the backend.
- Shared footer with navigation, category links, contact details, social links, Privacy Policy, and Terms and Conditions.

### Authentication and access control
- Better Auth email/password authentication and Google sign-in.
- Public registration creates Customer accounts.
- Role-based dashboard navigation for Customer, Operator, and Admin.
- Protected dashboard pages and role-specific access.
- JWT bearer token used for authenticated backend API requests.

### Customer dashboard
- Dashboard overview and collection summaries.
- Multi-category waste pickup request form.
- Request list, request details, status tracking, and cancellation where permitted.
- Payment checkout and payment history.
- Profile management and notifications.
- AI-powered waste management assistant.

### Operator dashboard
- Assigned request list and request details.
- Pickup scheduling and collection updates.
- Actual collected weight and final fee workflow.
- Recycling records, recyclable/non-recyclable quantities, and recycling center selection.

### Admin dashboard
- Operations overview, statistics, and charts.
- Waste category management.
- Operator management.
- Service area management.
- Recycling center management.
- Collection request review, approval, rejection, and Operator assignment.

### Platform services
- In-app notifications.
- SSLCommerz sandbox payment flow.
- AI waste assistant powered by Gemini.
- Image upload service using ImgBB.
- Responsive layouts for mobile, tablet, and desktop.
- Custom unauthorized and access-denied pages.

## Technology stack

- **Frontend:** Next.js (App Router), React, TypeScript
- **Styling:** Tailwind CSS
- **Authentication:** Better Auth
- **Charts:** Recharts
- **Validation:** Zod
- **Backend communication:** REST API with JWT bearer authorization

## Repository

- **Client repository:** https://github.com/sajaratkhan2929/assignment-10_cat_0014_client
- **Server repository:** https://github.com/sajaratkhan2929/assignment-10_cat_0014_server

## Run the client locally

### Requirements
- Node.js
- npm
- The GreenLoop server running locally

### Installation

```bash
git clone https://github.com/sajaratkhan2929/assignment-10_cat_0014_client.git
cd assignment-10_cat_0014_client
npm install
```

Create a `.env.local` file in the client project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
BACKEND_URL=http://localhost:5000
```

The Next.js rewrite forwards `/api/*` requests to the backend. Keep the client-facing API and Better Auth URLs on the client origin so browser requests use the same-origin proxy.

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000.

## Production environment

Configure the following variables for the deployed client:

- `NEXT_PUBLIC_API_URL`: client origin followed by `/api`, for example `https://assignment-10-cat-0014-client.vercel.app/api`.
- `NEXT_PUBLIC_BETTER_AUTH_URL`: client origin, for example `https://assignment-10-cat-0014-client.vercel.app`.
- `BACKEND_URL`: backend origin, for example `https://assignment-10-cat-0014-server.vercel.app`.

Do not commit real credentials, API keys, or secret environment values.

## Available scripts

- `npm run dev` — start the development server.
- `npm run build` — build the production application.
- `npm run start` — start the production server.
- `npm run lint` — run the configured lint command.

## Demo accounts

Admin, Operator, and Customer demo credentials should be provided privately with the assignment submission. Do not publish account passwords in this public repository.
