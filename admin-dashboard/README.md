# CRM Blueprint Admin Dashboard

A modern, fast, and beautiful admin dashboard for multi-tenant CRM campaign management built with React 19, Vite 5, TypeScript 5, and Tailwind CSS v4.

## Tech Stack

- **React 19** - Latest stable release with new features like Actions, Server Components support, and improved performance
- **Vite 5** - Lightning-fast build tool with SWC for optimal performance
- **TypeScript 5** - Strict mode enabled for type safety
- **Tailwind CSS v4 Alpha** - CSS-first configuration with Oxide engine (5x-100x faster)
- **shadcn/ui** - Beautiful, accessible components with React 19 support
- **Zustand** - Lightweight state management
- **React Router v7** - Client-side routing
- **React Query** - Server state management
- **Radix UI** - Unstyled, accessible UI primitives
- **Lucide React** - Beautiful icon library

## Features

### Core Functionality
- 🔐 **OAuth 2.0 Authentication** - GoHighLevel integration ready
- 📊 **Dashboard** - Real-time metrics and activity monitoring
- 🚀 **Campaign Management** - Create, edit, and track campaigns
- 📋 **Blueprint Builder** - Design reusable campaign templates
- 👥 **Client Management** - Multi-tenant support with onboarding wizard
- 📈 **Analytics** - Campaign performance insights
- ⚙️ **Settings** - Account and preference management

### Technical Features
- ⚡ **Optimized Performance** - Manual chunking, code splitting, and lazy loading
- 🎨 **Dark Mode Support** - Built-in theme switching
- 📱 **Responsive Design** - Mobile-first approach
- ♿ **Accessibility** - ARIA compliant components
- 🔄 **Hot Module Replacement** - Instant development feedback
- 🛡️ **Type Safety** - Full TypeScript coverage with strict mode

## Project Structure

```
admin-dashboard/
├── src/
│   ├── api/              # API client and endpoints
│   ├── components/       # Reusable UI components
│   │   ├── auth/        # Authentication components
│   │   └── ui/          # shadcn/ui components
│   ├── features/         # Feature-specific components
│   ├── hooks/           # Custom React hooks
│   ├── layouts/         # Layout components
│   ├── lib/             # Utility functions
│   ├── pages/           # Route pages
│   ├── stores/          # Zustand stores
│   ├── styles/          # Global styles
│   ├── types/           # TypeScript types
│   └── utils/           # Helper functions
├── public/              # Static assets
└── package.json         # Dependencies
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or pnpm

### Installation

1. Navigate to the project directory:
```bash
cd admin-dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```bash
# GoHighLevel OAuth
VITE_GHL_CLIENT_ID=your-ghl-client-id
VITE_GHL_CLIENT_SECRET=your-ghl-client-secret
VITE_GHL_REDIRECT_URI=http://localhost:3001/oauth/callback

# API Configuration
VITE_API_URL=http://localhost:3000/api
```

### Development

Start the development server:
```bash
npm run dev
```

The app will be available at http://localhost:3001

### Build

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## Key Components

### Authentication Flow
- Email/password login
- GoHighLevel OAuth integration
- Persistent session management with Zustand
- Protected route guards

### State Management
- **authStore** - User authentication and session
- **campaignStore** - Campaign CRUD operations
- **blueprintStore** - Blueprint management (to be implemented)
- **clientStore** - Client data management (to be implemented)

### UI Components
All components follow shadcn/ui patterns with:
- Consistent styling via Tailwind CSS
- Full accessibility support
- Dark mode compatibility
- TypeScript props validation

## Performance Optimizations

1. **Vite Optimizations**
   - SWC instead of Babel for faster compilation
   - Manual chunks for better caching
   - File warming for frequently used components
   - Optimized dependency pre-bundling

2. **React Optimizations**
   - Lazy loading for route components
   - Memoization where appropriate
   - Optimistic updates in state management

3. **Tailwind CSS v4**
   - Oxide engine for 5x-100x faster builds
   - CSS-first configuration
   - Automatic content detection
   - Built-in optimizations

## Next Steps

1. **Backend Integration**
   - Connect to actual API endpoints
   - Implement real OAuth flow with GoHighLevel
   - Add WebSocket support for real-time updates

2. **Feature Development**
   - Complete Blueprint Builder UI
   - Implement Campaign Creation Wizard
   - Add Real-time Testing Tools
   - Build Analytics Dashboard

3. **Testing**
   - Add unit tests with Vitest
   - Integration tests for critical flows
   - E2E tests with Playwright

4. **Deployment**
   - Docker containerization
   - CI/CD pipeline setup
   - Environment configuration

## Contributing

1. Follow the existing code style
2. Use TypeScript strict mode
3. Add proper types for all props
4. Test on both light and dark modes
5. Ensure mobile responsiveness

## License

Private - All rights reserved