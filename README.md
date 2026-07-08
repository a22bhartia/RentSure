# RentKaro

RentKaro is a full-stack broker-free rental platform that helps tenants discover verified rental properties and helps owners manage listings, bookings, and tenant interest from a secure dashboard.

## Features

- Email and password authentication with NextAuth.js credentials provider.
- Tenant and owner onboarding with government ID validation.
- Property listing workflow with pricing, location, amenities, availability, and image placeholders.
- Search and discovery page with filters for location, price, property type, bedrooms, bathrooms, amenities, and sorting.
- Owner dashboard for property management, booking visibility, revenue totals, and booking status actions.
- Prisma-powered data model for users, properties, bookings, and reviews.
- Responsive UI built with reusable components, Tailwind CSS, Radix UI primitives, and Lucide icons.

## Technologies Used

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Prisma ORM
- SQLite for local development
- NextAuth.js
- bcryptjs
- Zod
- React Hook Form
- Radix UI
- Lucide React

## Project Architecture

RentKaro uses the Next.js App Router. UI routes live under `src/app`, API handlers live under `src/app/api`, shared UI components live under `src/components`, and reusable server/client helpers live under `src/lib`.

The application stores core rental marketplace data through Prisma models:

- `User`: account, credentials, verification status, and ownership relationships.
- `Property`: listing details, pricing, amenities, images, availability, and owner relationship.
- `Booking`: rental date range, status, tenant, property, and message metadata.
- `Review`: property ratings and reviewer relationships.

## Installation

### Prerequisites

- Node.js 18 or newer
- npm

### Setup

```bash
git clone <repository-url>
cd RentKaro
npm install
cp .env.example .env.local
npm run db:push
npm run db:generate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

Create `.env.local` from `.env.example` and update values as needed:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="replace-with-a-random-secret"
UPLOAD_DIR="./public/uploads"
MAX_FILE_SIZE=10485760
```

Use a strong random value for `NEXTAUTH_SECRET` before deploying.

## Usage

1. Start the app with `npm run dev`.
2. Sign up with your name, email, password, and government ID details.
3. List a property from the dashboard or browse available rentals from the search page.
4. Use filters to narrow properties by location, price, property type, room count, and amenities.
5. Review dashboard cards for property counts, booking counts, and confirmed booking revenue.

## Screenshots

Screenshots can be added after the app is running locally or deployed.

| Home | Search | Dashboard |
| --- | --- | --- |
| `docs/screenshots/home.png` | `docs/screenshots/search.png` | `docs/screenshots/dashboard.png` |

## Folder Structure

```text
RentKaro/
+-- prisma/
|   +-- schema.prisma
+-- src/
|   +-- app/
|   |   +-- api/
|   |   +-- auth/
|   |   +-- dashboard/
|   |   +-- properties/
|   |   +-- search/
|   |   +-- globals.css
|   |   +-- layout.tsx
|   |   +-- page.tsx
|   +-- components/
|   |   +-- ui/
|   |   +-- navigation.tsx
|   |   +-- providers.tsx
|   +-- lib/
|   |   +-- auth.ts
|   |   +-- prisma.ts
|   |   +-- utils.ts
|   |   +-- validations.ts
|   +-- types/
+-- .env.example
+-- .gitignore
+-- next.config.js
+-- package.json
+-- tailwind.config.js
+-- tsconfig.json
```

## Available Scripts

```bash
npm run dev          # Start the development server
npm run build        # Build for production
npm run start        # Start the production server
npm run lint         # Run Next.js linting
npm run db:push      # Push Prisma schema changes to the database
npm run db:generate  # Generate Prisma Client
npm run db:studio    # Open Prisma Studio
```

## Future Improvements

- Add production-ready image uploads with S3, Cloudinary, or another object storage provider.
- Add booking creation and property detail/edit API routes to complete the full marketplace flow.
- Add email verification, password reset, and owner approval workflows.
- Add automated tests for API routes, validation schemas, and critical user journeys.
- Add map-based search and geocoding for property locations.
- Add deployment configuration for Vercel with a managed production database.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
