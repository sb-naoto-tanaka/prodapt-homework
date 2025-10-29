# Doctor Appointment System - Frontend

A Next.js-based SaaS application for doctors to manage their availability and appointments.

## Features

### Current Implementation
- **Doctor Authentication**: Login system with JWT tokens
- **Availability Management**: Configure weekly availability slots
- **Responsive UI**: Built with Tailwind CSS and shadcn/ui
- **English Interface**: All UI elements in English as per requirements

### Planned Features
- **Public Booking Interface**: For patients to book appointments
- **Appointment Management**: View and update appointment status
- **Blocked Periods**: Set specific unavailable times

## Tech Stack

- **Framework**: Next.js 16.0+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Components**: shadcn/ui
- **State Management**: React hooks (Zustand for global state - planned)
- **API Client**: Fetch API with custom client

## Getting Started

### Prerequisites
- Node.js 24.0+
- pnpm 10.14+

### Installation

1. Install dependencies:
   ```bash
   cd nextjs-saas
   npm install
   ```

2. Set up environment variables:
   ```bash
   cp .env.local.example .env.local
   ```
   Edit `.env.local` and configure:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
src/
├── app/                     # Next.js App Router pages
│   ├── dashboard/          # Doctor dashboard
│   ├── login/              # Authentication
│   └── booking/            # Public booking (planned)
├── components/             # UI components (Atomic Design)
│   ├── atoms/shadcn/      # shadcn/ui components
│   ├── molecules/         # Composite components
│   └── organisms/         # Complex components
├── lib/                   # Utilities and configurations
├── services/              # API services
└── types/                 # TypeScript type definitions
```

## Key Components

### AvailabilitySettingsForm
- Main component for doctors to set their weekly availability
- Supports multiple time slots per day
- Integrates with FastAPI backend via `/me/availability-slots`

### Authentication Flow
- Login page with email/password
- JWT token storage in localStorage
- Automatic redirect to dashboard on successful login

## API Integration

The frontend connects to a FastAPI backend with the following endpoints:

- `POST /auth/login` - Doctor authentication
- `GET /me/availability-slots` - Get availability settings
- `POST /me/availability-slots` - Update availability settings

## Development Guidelines

### Code Style
- Follow the frontend policy in `.github/instructions/4.frontend-policy.instructions.md`
- Use Atomic Design principles for component organization
- Prefer TypeScript for type safety
- Use English for all UI text

### Component Development
1. Create Storybook stories for new components
2. Follow shadcn/ui patterns for consistent styling
3. Implement proper error handling and loading states

## Testing (Planned)

- **Unit Tests**: Jest + React Testing Library
- **Component Tests**: Storybook integration
- **E2E Tests**: Playwright
- **Visual Regression**: Storycap + reg-suit

## Deployment

The application is designed to be deployed on Vercel:

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

## Contributing

1. Follow the established code patterns
2. Update documentation for new features
3. Ensure TypeScript compilation passes
4. Test with the FastAPI backend

## Related Projects

- **Backend API**: `../backend/` - FastAPI server
- **Documentation**: `../docs/` - API specifications and requirements
