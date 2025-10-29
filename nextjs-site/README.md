# Doctor Appointment Booking - Patient Site

A simple Next.js application for patients to book medical appointments online.

## Features

### Current Implementation
- **Single Page Booking**: Complete booking flow on one page
- **Available Slots**: View and select from available appointment times
- **Patient Information**: Enter name and email for booking
- **Booking Confirmation**: Success page with appointment details
- **Responsive Design**: Works on desktop and mobile devices

### Technical Features
- **Mock Data**: Demo with sample available time slots
- **API Ready**: Prepared for integration with FastAPI backend
- **Type Safety**: Full TypeScript implementation
- **Modern UI**: Built with Tailwind CSS and shadcn/ui

## Tech Stack

- **Framework**: Next.js 16.0+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Components**: shadcn/ui
- **API**: Fetch API for backend communication

## Getting Started

### Prerequisites
- Node.js 24.0+
- npm or yarn

### Installation

1. Install dependencies:
   ```bash
   cd nextjs-site
   npm install
   ```

2. Set up environment variables:
   ```bash
   cp .env.local.example .env.local
   ```
   Edit `.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3001](http://localhost:3001) in your browser

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # App layout
│   └── page.tsx            # Main booking page
├── components/ui/          # shadcn/ui components
├── lib/
│   └── booking-api.ts      # API client for bookings
└── types/
    └── booking.ts          # TypeScript type definitions
```

## API Integration

The patient site integrates with the FastAPI backend:

- **GET** `/doctors/{id}/availability` - Get available time slots
- **POST** `/doctors/{id}/appointments` - Create new appointment

Currently uses mock data for demonstration. To connect to the real API:

1. Ensure the FastAPI backend is running on `http://localhost:8000`
2. Update `getAvailableSlots()` in `src/lib/booking-api.ts` to use real API
3. The appointment creation already calls the real API endpoint

## User Flow

1. **Select Time Slot**: Patient chooses from available appointment times
2. **Enter Information**: Patient provides name and email address
3. **Review & Confirm**: Summary of selected appointment is shown
4. **Book Appointment**: Submit booking request to backend
5. **Confirmation**: Success page with appointment details

## Booking Process

### Available Slots Display
- Shows dates and times in a user-friendly format
- Grouped by date for easy selection
- Real-time availability (when connected to backend)

### Patient Information
- Required fields: Full name, Email address
- Basic validation before booking submission
- Email used for appointment confirmations

### Confirmation Flow
- Immediate feedback on booking success/failure
- Detailed appointment summary
- Option to book additional appointments

## Mock Data

For development and demonstration, the app includes:
- Sample available time slots for next few days
- 30-minute appointment durations
- Various time slots throughout the day

## Future Enhancements

### Planned Features
- **Calendar View**: Visual calendar for slot selection
- **Phone Number**: Additional patient contact information
- **Appointment Notes**: Patient can add special requests
- **Email Notifications**: Automatic confirmation emails
- **Multiple Doctors**: Support for booking with different doctors

### Technical Improvements
- **Real-time Updates**: WebSocket for live availability updates
- **Caching**: Optimize API calls with caching
- **Offline Support**: Basic offline functionality
- **Analytics**: Track booking patterns and success rates

## Deployment

Designed for deployment on Vercel:

1. Connect GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

## Related Projects

- **Doctor Dashboard**: `../nextjs-saas/` - Doctor management interface
- **Backend API**: `../backend/` - FastAPI server
- **Documentation**: `../docs/` - API specifications and requirements

## Development

### Code Style
- TypeScript for type safety
- Tailwind CSS for styling
- English language for all UI text
- Component-based architecture

### Testing (Planned)
- Unit tests for booking logic
- Integration tests for API calls
- E2E tests for complete booking flow

### Contributing
1. Follow established TypeScript patterns
2. Maintain responsive design principles
3. Test booking flow thoroughly
4. Update documentation for changes
