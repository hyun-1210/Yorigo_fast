# 온기 ONGI - 관계 관리 앱

## Overview

A Korean-language relationship management application that helps users track and improve their personal relationships. The app features an AI coach interface, interactive relationship visualization hub, notification system, and profile management. Built as a mobile-first single-page application with a modern, artistic UI design.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite with custom configuration
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support)
- **UI Components**: shadcn/ui component library (New York style) with Radix UI primitives
- **State Management**: TanStack React Query for server state
- **Animations**: Framer Motion for smooth transitions and interactions
- **Routing**: Single-page app with tab-based navigation (Home/Profile tabs)

### Backend Architecture
- **Runtime**: Node.js with Express 5
- **Language**: TypeScript with ESM modules
- **Build**: esbuild for production bundling, tsx for development
- **API Pattern**: RESTful endpoints prefixed with `/api`

### Data Storage
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` for shared type definitions
- **Migrations**: Drizzle Kit with migrations in `./migrations`
- **Development Storage**: In-memory storage implementation (`MemStorage`) for development/demo purposes

### Project Structure
```
├── client/          # React frontend
│   └── src/
│       ├── components/    # UI components (including shadcn/ui)
│       ├── hooks/         # Custom React hooks
│       ├── lib/           # Utilities and data
│       └── pages/         # Page components (Home, Profile)
├── server/          # Express backend
│   ├── index.ts     # Entry point
│   ├── routes.ts    # API route definitions
│   ├── storage.ts   # Data storage interface
│   └── vite.ts      # Vite dev server integration
├── shared/          # Shared types and schemas
│   └── schema.ts    # Drizzle schema definitions
└── script/          # Build scripts
```

### Key Design Decisions

1. **Mobile-First Container**: The app renders inside a fixed mobile device frame (390x844px - iPhone 17 dimensions) with Dynamic Island notch for consistent mobile UX during development and demo purposes.

2. **Component-Based Demo Data**: Relationship data, notifications, and chat messages are stored as static demo data in `client/src/lib/data.ts`, allowing the frontend to function independently.

3. **Shared Schema Pattern**: Database schemas and types are defined in `shared/` directory, enabling type sharing between frontend and backend.

4. **CSS Variables Theming**: Uses HSL-based CSS custom properties for comprehensive theming support, including relationship-specific colors.

## Recent Changes (2026-01-31)

- **Frontend API Integration**: Updated all components to fetch data from backend APIs instead of static demo data
- **Authentication Handling**: Hooks return `null` on 401 errors for graceful unauthenticated state handling
- **Auto-seeding**: New authenticated users with empty databases automatically receive demo data
- **Fallback Pattern**: Components use `apiData ?? undefined` to fall back to static demo data when needed

## External Dependencies

### Database
- **PostgreSQL**: Primary database (requires `DATABASE_URL` environment variable)
- **connect-pg-simple**: Session storage for Express sessions

### UI/Component Libraries
- **@radix-ui/***: Accessible UI primitives (dialog, popover, dropdown, etc.)
- **shadcn/ui**: Pre-built component system configured in `components.json`
- **lucide-react**: Icon library
- **framer-motion**: Animation library
- **embla-carousel-react**: Carousel component

### Build & Development
- **Vite**: Frontend build tool with HMR
- **esbuild**: Server bundling for production
- **drizzle-kit**: Database migration tooling
- **@replit/vite-plugin-***: Replit-specific development plugins

### Validation & Forms
- **zod**: Schema validation
- **drizzle-zod**: Drizzle-to-Zod schema generation
- **@hookform/resolvers**: Form validation integration
- **react-hook-form**: Form state management