# Overview

MedTracker is a comprehensive medication management application designed as a mobile-first web app. It helps users track their medications, log doses, monitor adherence, and maintain a complete history of their medication intake. The application features a clean, modern interface with progress tracking, reminder functionality, and comprehensive reporting capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built as a Single Page Application (SPA) using React with TypeScript and Vite as the build tool. The architecture follows a modern component-based approach with several key design decisions:

- **Component Structure**: Uses shadcn/ui components for consistent design system implementation, providing a professional and accessible interface
- **State Management**: Implements React Query (@tanstack/react-query) for server state management, handling API calls, caching, and synchronization
- **Routing**: Uses Wouter as a lightweight client-side routing solution, optimized for mobile-first navigation
- **Styling**: Tailwind CSS with custom CSS variables for theming, supporting both light and dark modes with a consistent design token system
- **Form Handling**: React Hook Form with Zod validation for type-safe form management and user input validation

## Backend Architecture
The backend follows a RESTful API design using Express.js with TypeScript:

- **API Structure**: RESTful endpoints for medications and dose logs with full CRUD operations
- **Storage Interface**: Abstract storage interface (IStorage) allowing for different storage implementations - currently uses in-memory storage (MemStorage) but designed to easily switch to database storage
- **Request Handling**: Express middleware for JSON parsing, CORS handling, and comprehensive request/response logging
- **Error Handling**: Centralized error handling with proper HTTP status codes and user-friendly error messages
- **Development Integration**: Vite integration for hot module replacement and development server proxying

## Data Storage Solutions
The application is architected with a flexible storage layer:

- **Database Schema**: Uses Drizzle ORM with PostgreSQL schema definitions, including medications and dose_logs tables with proper relationships
- **Storage Abstraction**: Implements an interface-based storage pattern allowing easy switching between storage implementations
- **Schema Validation**: Zod schemas ensure type safety between frontend, backend, and database layers
- **Migration Support**: Drizzle Kit configuration for database migrations and schema updates

## Authentication and Authorization
Currently implements a minimal authentication approach focused on simplicity:

- **Session Management**: Uses express-session with PostgreSQL session storage (connect-pg-simple)
- **Architecture Ready**: The storage interface and API structure are prepared for user-based authentication when needed

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18 with TypeScript, React Hook Form, and React Query for modern React patterns
- **Backend Framework**: Express.js with TypeScript for robust server-side development
- **Build Tools**: Vite for fast development and optimized production builds, ESBuild for server bundling

### Database and ORM
- **Database**: PostgreSQL with Neon Database serverless driver (@neondatabase/serverless)
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Schema Validation**: Zod for runtime type checking and drizzle-zod for seamless integration

### UI and Design System
- **Component Library**: Radix UI primitives for accessible, unstyled components
- **Styling**: Tailwind CSS with shadcn/ui design system for consistent, modern UI
- **Icons**: Lucide React for consistent iconography
- **Utilities**: class-variance-authority for component variant management, clsx and tailwind-merge for className utilities

### Developer Experience
- **Development Environment**: Replit-specific plugins for enhanced development experience
- **Code Quality**: TypeScript for type safety, ESLint configurations
- **Fonts**: Google Fonts integration (Inter, Architects Daughter, DM Sans, Fira Code, Geist Mono)

### Session and State Management
- **Sessions**: connect-pg-simple for PostgreSQL session storage
- **Client State**: React Query for server state, React Hook Form for form state
- **Date Handling**: date-fns for date manipulation and formatting