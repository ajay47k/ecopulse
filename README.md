# EcoPulse - Personal Carbon Footprint Tracker

A comprehensive real-time carbon footprint tracking application that helps users monitor, analyze, and reduce their environmental impact through data visualization, AI recommendations, and gamification.

## Features

- **Real-time Carbon Tracking**: Monitor your daily CO2 emissions from transportation, energy, and lifestyle choices
- **Interactive Dashboard**: Beautiful charts and visualizations powered by Recharts
- **AI Assistant**: Get personalized recommendations using Grok AI to reduce your carbon footprint
- **Gamification**: Leaderboards, achievements, and streak tracking to stay motivated
- **API Integrations**: Connect Google Maps, Uber, smart meters, and more (mock implementations included)
- **Profile Management**: Track your progress and manage connected services

## Tech Stack

- **Frontend**: Next.js 14, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, PostgreSQL
- **AI**: Grok (xAI) integration via AI SDK
- **Charts**: Recharts for data visualization
- **Authentication**: JWT-based with secure token management
- **Deployment**: Vercel (recommended)

## Quick Start

### Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL database
- AI API keys (Grok, Groq, fal, Deep Infra)

### Installation

1. **Clone and install dependencies**
   \`\`\`bash
   git clone <your-repo-url>
   cd ecopulse
   npm install
   \`\`\`

2. **Set up environment variables**
   \`\`\`bash
   cp .env.example .env.local
   \`\`\`
   
   Fill in your environment variables (see Environment Variables section below).

3. **Set up the database**
   \`\`\`bash
   # Create PostgreSQL database
   createdb ecopulse
   
   # Run database setup scripts
   npm run db:setup
   \`\`\`

4. **Start development server**
   \`\`\`bash
   npm run dev
   \`\`\`

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

Create a `.env.local` file with the following variables:

\`\`\`env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/ecopulse"

# AI Integrations
XAI_API_KEY="your_grok_api_key"
GROQ_API_KEY="your_groq_api_key"
FAL_KEY="your_fal_api_key"
DEEPINFRA_API_KEY="your_deepinfra_api_key"

# JWT Secret
JWT_SECRET="your_jwt_secret_key"

# External APIs (Optional - Mock implementations included)
GOOGLE_MAPS_API_KEY="your_google_maps_key"
UBER_API_KEY="your_uber_api_key"
\`\`\`

## Database Setup

The application includes SQL scripts to set up your database schema:

1. **Create tables**: Run `scripts/01-create-database-schema.sql`
2. **Seed data**: Run `scripts/02-seed-sample-data.sql`

### Manual Database Setup

\`\`\`sql
-- Connect to your PostgreSQL database and run:
\i scripts/01-create-database-schema.sql
\i scripts/02-seed-sample-data.sql
\`\`\`

## Deployment

### Vercel (Recommended)

1. **Connect your repository to Vercel**
2. **Add environment variables** in Vercel dashboard
3. **Deploy**: Vercel will automatically build and deploy

### Docker Deployment

\`\`\`bash
# Build Docker image
docker build -t ecopulse .

# Run container
docker run -p 3000:3000 --env-file .env.local ecopulse
\`\`\`

### Manual Deployment

\`\`\`bash
# Build for production
npm run build

# Start production server
npm start
\`\`\`

## API Documentation

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user

### Data Endpoints
- `GET /api/activities` - Get user activities
- `POST /api/activities` - Add new activity
- `GET /api/leaderboard` - Get leaderboard data
- `GET /api/achievements` - Get user achievements

### AI Endpoints
- `POST /api/ai/chat` - Chat with AI assistant

### Profile Endpoints
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update user profile
- `GET /api/integrations` - Get connected integrations

## Project Structure

\`\`\`
ecopulse/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard page
│   ├── login/            # Authentication pages
│   └── profile/          # Profile management
├── components/            # React components
│   ├── auth/             # Authentication components
│   ├── dashboard/        # Dashboard components
│   ├── gamification/     # Leaderboard & achievements
│   ├── profile/          # Profile components
│   └── ui/               # Reusable UI components
├── contexts/             # React contexts
├── hooks/                # Custom React hooks
├── lib/                  # Utility libraries
└── scripts/              # Database scripts
\`\`\`

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the GitHub repository
- Check the documentation in the `/docs` folder
- Review the API documentation above

## Roadmap

- [ ] Real API integrations (Google Maps, Uber, etc.)
- [ ] Mobile app development
- [ ] Advanced AI recommendations
- [ ] Social features and friend connections
- [ ] Carbon offset marketplace integration
- [ ] IoT device integrations
