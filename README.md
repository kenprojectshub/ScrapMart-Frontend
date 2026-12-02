# ScrapMart — Frontend

**A digital marketplace for recyclable materials and scrap trading in Lagos, Nigeria.**

ScrapMart is a marketplace concept designed to connect individuals, businesses and scrap collectors with buyers of recyclable and reusable materials. The platform aims to make scrap trading more accessible through structured listings, marketplace discovery and dedicated buyer and seller experiences.

This repository contains the **ScrapMart frontend, independently designed and developed by me** using Next.js, React and TypeScript.

## Project Status

**Status: In Progress — Frontend Prototype**

The frontend currently provides marketplace pages, user interfaces and prototype interactions. It is not yet a fully operational marketplace connected to a production backend.

## Key Features

- **Marketplace:** Browse available scrap and recyclable material listings.
- **Search and discovery:** Search, filter, sort and paginate marketplace listings.
- **Categories:** Explore materials through dedicated category interfaces.
- **Listing details:** View individual listing information.
- **Buyer interfaces:** Access account, onboarding and vendor-contact experiences.
- **Seller interfaces:** Create and manage listing drafts through a vendor dashboard.
- **Vendor profiles:** View vendor profile pages.
- **Authentication interfaces:** Login, signup and password recovery screens.
- **Informational pages:** Buyer guidelines, seller guidelines, prohibited items and platform information.
- **Responsive design:** Interfaces developed for different screen sizes.

## Application Screenshots

### Homepage
![ScrapMart homepage](public/images/screenshots/scrapmart-homepage.png)

### Marketplace
![ScrapMart marketplace](public/images/screenshots/scrapmart-marketplace.png)

### Listing Details
![ScrapMart listing details](public/images/screenshots/scrapmart-listing-details.png)

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | React framework and application routing |
| React 19 | User interface development |
| TypeScript | Static typing |
| Tailwind CSS 4 | Styling |
| React Hook Form | Form state management |
| Zod | Data validation |
| ESLint | Code quality and linting |

## Project Structure

```text
src/
├── app/                 # Application routes and pages
├── components/
│   ├── forms/           # Authentication and listing forms
│   ├── home/            # Homepage components
│   ├── layout/          # Navigation and shared layouts
│   ├── marketplace/     # Marketplace components
│   └── ui/              # Reusable UI components
└── lib/
    ├── data/            # Demo data and prototype listing logic
    ├── orders/          # Order lifecycle logic
    └── validations/     # Form validation schemas

public/
└── images/              # Marketplace and category images
```

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

Clone the repository:

```bash
git clone https://github.com/kenprojectshub/ScrapMart-Frontend.git
cd ScrapMart-Frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Current Implementation Notes

This repository represents the frontend prototype. Some features use demonstration data and browser-local storage.

The following integrations are not yet connected to production services:

- Real user authentication and account persistence.
- Backend-powered listing storage and marketplace updates.
- Identity and vendor verification.
- Server-side messaging and notifications.
- Operational order processing and payment integration.

The vendor dashboard's locally stored drafts are prototype data and are not published as live marketplace listings.

## Development and Validation

The current project has successfully passed:

- ESLint checks.
- TypeScript validation during production build.
- Next.js production compilation.
- Static page generation.

## My Contribution

**Role: Sole Frontend Developer**

I independently developed the ScrapMart frontend, including:

- Structuring the Next.js application and route architecture.
- Building reusable React and TypeScript components.
- Implementing marketplace browsing and listing discovery interfaces.
- Developing buyer and seller-facing pages and workflows.
- Building form interfaces and validation schemas.
- Implementing prototype interactions and browser-local data handling.
- Organising the frontend codebase for future backend integration.

## Future Development

- Integrate the frontend with the ScrapMart backend API.
- Implement production authentication and authorization.
- Connect listing creation and management to persistent storage.
- Integrate vendor verification and location services.
- Implement messaging, notifications and operational order workflows.

---

**ScrapMart is an ongoing project focused on making recyclable-material trading more accessible and organised.**
