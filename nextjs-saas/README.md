# Doctor SaaS - Doctor Ui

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
   cp .env.example .env.local
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser


## Tech Stack

- **Framework**: Next.js 16.0+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Components**: shadcn/ui
- **State Management**: React hooks
- **API Client**: Fetch API


## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── dashboard/          # Doctor dashboard
│   └── availability-settings/   # Weekly Available Slot Setting
├── components/             # UI components (Atomic Design)
│   ├── atoms/             # shadcn/ui components
│   ├── molecules/         # Composite components
│   └── organisms/         # Complex components
├── lib/                   # Utilities and configurations
├── services/              # API services
└── types/                 # TypeScript type definitions
```
