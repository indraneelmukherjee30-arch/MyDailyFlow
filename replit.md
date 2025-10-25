# MyDailyFlow - Routine & Medication Manager

## Overview

MyDailyFlow is a comprehensive web-based routine planning and management application that helps users structure their daily schedules from start to finish. The application enables users to build detailed, hour-by-hour daily routines incorporating both tasks and medication schedules. It features an integrated alarm system for scheduled items and provides flexible routine management across multiple days of the week.

The application serves individuals seeking better organization, patients managing complex medical schedules, and professionals needing structured time management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Form Management**: React Hook Form with Zod validation via @hookform/resolvers
- **Build Tool**: Vite for fast development and optimized production builds

**UI Component System**: 
- Built on Radix UI primitives for accessible, unstyled components
- Styled with Tailwind CSS using a custom configuration
- shadcn/ui design system with "new-york" style variant
- Custom theme implementation with CSS variables for light/dark mode support
- Material Design 3 influences with Linear and Notion aesthetics

**Responsive Design**:
- Desktop (lg+): Two-column layout with fixed 280px sidebar and main content area
- Tablet (md): Single column with collapsible sidebar drawer
- Mobile: Full-width stack with bottom navigation
- Mobile breakpoint defined at 768px

**Typography**:
- Primary font: Inter (Google Fonts) for all UI elements
- Monospace font: JetBrains Mono for time displays, durations, and dosage amounts

### Backend Architecture

**Server Framework**: Express.js with TypeScript
- **Module System**: ESM (ES Modules) throughout the application
- **Development Mode**: tsx for TypeScript execution in development
- **Production Build**: esbuild for server bundling with ESM output format

**API Design**:
- RESTful endpoints under `/api` prefix
- Endpoints for routine items: GET all, GET by day, POST create, PUT update, DELETE
- Special "apply to all days" endpoint for copying routines across the week
- Request validation using Zod schemas
- JSON-based request/response format

**Data Layer**:
- In-memory storage implementation (MemStorage class) for development/testing
- Interface-based design (IStorage) allows easy swapping to persistent storage
- Drizzle ORM configured for PostgreSQL migration when database is added
- Schema definitions in shared directory for type safety across client/server

### Database Schema (Prepared for PostgreSQL)

**Users Table**:
- id: UUID primary key (auto-generated)
- username: unique text field
- password: text field (intended for hashed passwords)

**Routine Items Table**:
- id: UUID primary key (auto-generated)
- dayOfWeek: integer (0-6, where 0 = Sunday)
- startTime: text in HH:MM format
- endTime: text in HH:MM format
- type: enum ('task' or 'medication')
- Task-specific fields: taskName, duration (minutes), priority (high/medium/low)
- Medication-specific fields: medicineName, dosage, frequency, instructions
- why: required context/motivation field for all items
- alarmEnabled: integer boolean (1 = enabled, 0 = disabled)

**Design Rationale**: Single table for both tasks and medications with nullable type-specific fields provides flexibility while maintaining simplicity. Alternative considered was separate tables, but rejected to avoid join complexity and enable easier cross-type querying.

### Authentication & Authorization

Currently, the application has user schema defined but no authentication implementation. The storage layer includes user CRUD methods prepared for future authentication integration. When implemented, this will likely use session-based authentication given the Express session middleware setup.

### Alarm System

**Implementation**: Web Audio API for cross-browser audio playback
- Custom oscillator-based alarm sound generation (no external audio files)
- Automatic audio context resumption to handle browser autoplay policies
- Continuous alarm loop until user interaction (dismiss or snooze)
- Snooze functionality with configurable durations (5, 10, 15 minutes)

**Alarm Logic**:
- Polls current routine items every 30 seconds via React Query
- Compares current time against scheduled routine start times
- Tracks snoozed alarms using a Map with item ID and snooze-until timestamp
- Modal interface for alarm interaction with accessibility attributes (aria-live)

**Permissions**: Uses Web Audio API which requires user interaction before first playback (browser security requirement)

### State Management Strategy

**Server State**: TanStack Query handles all server data fetching, caching, and synchronization
- Query keys organized by route pattern: `['/api/routines', dayOfWeek]`
- Automatic cache invalidation on mutations
- 30-second refetch interval for alarm system data freshness
- Infinite stale time for most queries (manual invalidation on changes)

**Client State**: React hooks for UI state (modal visibility, form state, etc.)
- useAlarmSystem custom hook encapsulates alarm logic and state
- Form state managed by React Hook Form with Zod validation
- No global client state management library needed

### File Structure & Organization

**Monorepo Structure**:
- `/client`: Frontend React application
- `/server`: Backend Express application  
- `/shared`: Shared TypeScript types and schemas (Zod definitions, database schema)
- Path aliases configured for clean imports: `@/` for client, `@shared/` for shared code

**Component Organization**:
- `/client/src/components/ui`: Reusable UI primitives (shadcn/ui components)
- `/client/src/components`: Application-specific components
- `/client/src/pages`: Route-level page components
- `/client/src/hooks`: Custom React hooks
- `/client/src/lib`: Utility functions and client libraries

## External Dependencies

### Core Framework Dependencies

- **React 18+**: UI library with modern hooks and concurrent features
- **Express**: Node.js web server framework
- **TypeScript**: Static typing across entire application

### Database & ORM

- **Drizzle ORM**: Type-safe ORM configured for PostgreSQL
- **drizzle-kit**: Schema migration and management tools
- **@neondatabase/serverless**: PostgreSQL driver (Neon Database serverless driver prepared for use)
- **drizzle-zod**: Automatic Zod schema generation from Drizzle schemas

### UI Component Libraries

- **Radix UI**: Complete suite of unstyled, accessible component primitives (~20 packages)
- **Tailwind CSS**: Utility-first CSS framework with custom configuration
- **class-variance-authority**: Type-safe component variant management
- **Lucide React**: Icon library for consistent iconography

### Form & Validation

- **React Hook Form**: Performant form state management
- **Zod**: TypeScript-first schema validation
- **@hookform/resolvers**: Bridges React Hook Form with Zod

### Utility Libraries

- **date-fns**: Date manipulation and formatting
- **clsx & tailwind-merge**: Conditional className utilities
- **cmdk**: Command menu component (prepared for future use)
- **wouter**: Lightweight routing library (2KB alternative to React Router)

### Development Tools

- **Vite**: Build tool and development server
- **tsx**: TypeScript execution engine for development
- **esbuild**: Fast bundler for production builds
- **PostCSS & Autoprefixer**: CSS processing pipeline

### Third-Party Services

**Google Fonts**: 
- Inter font family for primary UI text
- JetBrains Mono for monospace elements (times, codes, dosages)
- Loaded via CDN link in HTML head

**Browser APIs**:
- Web Audio API for alarm sound generation (no external dependencies)
- LocalStorage (prepared for offline alarm state persistence)

### Future Integration Points

The codebase is structured to easily integrate:
- PostgreSQL database (Drizzle ORM fully configured)
- Session-based authentication (connect-pg-simple included for PostgreSQL session store)
- Push notifications for alarms (service worker prepared in Vite config)
- PWA capabilities (manifest and offline support prepared)