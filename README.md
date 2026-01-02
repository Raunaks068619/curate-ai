# InstaShop-Bot 🤖

A monorepo project that automates Instagram Reel-to-Product mapping, enabling users to share Reels via DM and receive instant product links.

## 🏗️ Project Structure

```
InstaShop-Bot/
├── frontend/       # Next.js 14+ App Router
├── backend/        # Node.js Express API
├── vercel.json     # Deployment configuration
└── supabase_schema.sql
```

## ✨ Features (MVP 1.0)

- **Instagram Webhook Integration**: Listens for Reel shares in DMs
- **Automated Responses**: Sends product links based on Reel mappings
- **Instagram OAuth**: Secure authentication via NextAuth
- **Dashboard**: Protected admin panel for testing and managing mappings
- **Supabase Database**: PostgreSQL backend with JSONB support

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Supabase account
- Meta Developer account (for Instagram API access)

### 1. Clone and Install

```bash
cd InstaShop-Bot
npm run install:all
```

### 2. Database Setup

1. Create a new Supabase project
2. Run the SQL in `supabase_schema.sql` in your Supabase SQL editor

### 3. Environment Variables

#### Backend (`/backend/.env`)

```bash
cp backend/.env.example backend/.env
```

Fill in:
- `SUPABASE_URL` and `SUPABASE_SERVICE_KEY`
- `VERIFY_TOKEN` (create a random string)
- `PAGE_ACCESS_TOKEN` (from Meta Developer Console)

#### Frontend (`/frontend/.env.local`)

```bash
cp frontend/.env.local.example frontend/.env.local
```

Fill in:
- Supabase credentials
- Instagram App ID and Secret
- `NEXTAUTH_SECRET` (generate with: `openssl rand -base64 32`)
- `NEXTAUTH_URL` (e.g., `http://localhost:3000`)

### 4. Instagram/Meta Setup

1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Create a new app or select existing
3. Add **Instagram** product
4. Get your **App ID** and **App Secret**
5. Set up webhook subscriptions:
   - Callback URL: `https://your-domain.com/webhook`
   - Verify Token: (same as in your `.env`)
   - Subscribe to: `messages`

### 5. Run Development Servers

```bash
# Run both frontend and backend
npm run dev

# Or run individually
npm run dev:frontend  # http://localhost:3000
npm run dev:backend   # http://localhost:3001
```

## 📦 Deployment (Vercel)

1. Push your code to GitHub
2. Import project to Vercel
3. Configure environment variables in Vercel dashboard
4. Deploy!

The `vercel.json` configuration handles routing between Next.js and Express automatically.

## 🔧 How It Works

1. User shares an Instagram Reel to your bot via DM
2. Instagram sends webhook POST to `/webhook`
3. Backend extracts Reel ID from the share
4. Queries Supabase for matching product data
5. Responds via Instagram Send API with product links

## 📝 API Endpoints

### Backend

- `GET /webhook` - Webhook verification (Meta requirement)
- `POST /webhook` - Receives Instagram messages
- `GET /health` - Health check

### Frontend

- `/` - Landing page with Instagram login
- `/dashboard` - Protected admin dashboard
- `/api/auth/[...nextauth]` - NextAuth endpoints

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, NextAuth, Tailwind CSS, Supabase JS
- **Backend**: Express, Axios, Supabase JS
- **Database**: Supabase (PostgreSQL)
- **Deployment**: Vercel
- **Authentication**: Instagram OAuth 2.0

## 📊 Database Schema

The `reel_product_map` table stores:
- `instagram_reel_id` (unique)
- `carousel_payload` (JSONB - Facebook Generic Template)
- Timestamps

## 🧪 Testing

Use the dashboard form to add test Reel mappings:
1. Login with Instagram
2. Go to Dashboard
3. Enter a Reel ID (e.g., from `instagram.com/reel/ABC123/`)
4. Paste JSON carousel payload
5. Submit to database

## 📄 License

MIT

---

**MVP 1.0** - Basic acknowledgment flow implemented
