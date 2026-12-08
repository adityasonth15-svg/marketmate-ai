# MarketMate AI

**Smarter Marketing. Simpler Growth.**

AI-powered marketing assistant designed for small businesses, cafés, restaurants, boutiques, local shops, and home-based brands. Create ready-to-publish social content, plan campaigns, craft margin-smart promotional offers, showcase products, understand local customer segments, and analyze marketing performance—all from one workspace.

---

## Live Demo

- **Deployed Cloud Run URL:** [https://ais-pre-xc5sp2ccxwcy6ec5jpqegu-1004917793527.asia-southeast1.run.app](https://ais-pre-xc5sp2ccxwcy6ec5jpqegu-1004917793527.asia-southeast1.run.app)

---

## Key Features

- **AI Content Studio** — Generate platform-tailored captions, hashtags, calls to action, and best posting times for Instagram, Facebook, WhatsApp, and LinkedIn, with inline editing and a saved content library.
- **Offers & Promotions Generator** — Create 6 margin-aware promotion formats (Percentage Discount, BOGO, Seasonal/Festival, Bundle, Student/Community, and Flash Offer) with copy-ready promotional messages.
- **Campaign Planner** — Organize Draft, Active, and Completed local campaigns and generate full AI campaign strategies including content ideas, posting schedules, and budget splits.
- **Product Catalog & Photos** — Upload and manage product photos, prices, and descriptions, then jump straight into generating posts or offers for any item.
- **Customer Insights** — Explore local audience segments, buying behavior, preferred channels, and practical engagement playbooks tailored to your business category.
- **Marketing Analytics & AI Performance Assistant** — Visualize campaign reach, engagement trends, and channel comparisons with AI-generated performance recommendations.
- **Contextual AI Marketing Assistant** — Chat with a business-aware marketing advisor that references your business profile and active campaigns.
- **Workspace Persistence** — Google Sign-In and cloud-synced data backed by Firebase Authentication and Firestore.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Recharts, Motion
- **Backend:** Node.js, Express (`server.ts`)
- **AI:** `@google/genai` (server-side API routes with automatic model failover)
- **Auth & Database:** Firebase Authentication & Cloud Firestore

---

## Getting Started Locally

### Prerequisites

- Node.js 20+
- A Gemini API key (`GEMINI_API_KEY`)
- A Firebase project configured in `firebase-applet-config.json`

### Installation & Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/marketmate-ai.git
   cd marketmate-ai
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY` and `APP_URL` in `.env`.

4. Run the development server:
   ```bash
   npm run dev
   ```
   The app runs on `http://localhost:3000`.

### Production Build

```bash
npm run build
NODE_ENV=production npm start
```

---

## Suggested GitHub Metadata

- **Repository Name:** `marketmate-ai`
- **Description:** `AI-powered marketing assistant for small businesses to generate social content, plan campaigns, create promotional offers, manage products, and analyze performance.`
- **Topics:** `ai`, `marketing`, `saas`, `small-business`, `react`, `typescript`, `tailwindcss`, `firebase`, `gemini-api`
