# AI Coach for Marathon Training 🏃‍♂️🤖

AI Coach for Marathon Training is an intelligent, beautifully designed web application built with **Next.js**, **Tailwind CSS**, and **Google Gemini**. It directly connects to your Strava account to securely sync your recent running history and uses advanced AI to analyze your marathon and half-marathon training progression.

## ✨ Features
* **Strava Integration**: Securely links to your Strava account using seamless automatic token-refreshing to fetch and safely cache your runs locally via an embedded SQLite database.
* **Intelligent AI Analytics**: Leverages the Gemini model to intelligently evaluate your pacing, long runs, and workout consistency, delivering targeted, personalized coaching advice formatted effortlessly in Markdown.
* **Custom Run Selection**: A dynamic dashboard lets you select specific runs to analyze (like focusing on just your Sunday long runs or recent interval sessions), or quickly select your entire past year.
* **Sleek UI/UX**: Built with powerful Next.js App Router patterns, Tailwind CSS v4 layout concepts, and Lucide react-icons.

## 🚀 Getting Started Locally

### 1. Prerequisites
Before installing, make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### 2. Required API Keys
You will need to gather a few keys to populate your local environment variables.

* **Google OAuth Credentials**: 
  1. Go to the [Google Cloud Console OAuth page](https://console.cloud.google.com/apis/credentials/consent).
  2. Create an OAuth Client ID (Web Application type). 
  3. Add `http://localhost:3000` to **Authorized JavaScript origins**.
  4. Add `http://localhost:3000/api/auth/callback/google` to **Authorized Redirect URIs**.
* **Strava API Credentials**:
  1. Go to your [Strava API Settings](https://www.strava.com/settings/api).
  2. Create an application if you haven't already. Note the **Client ID** and **Client Secret**.
  3. Set the **Authorization Callback Domain** to exactly: `localhost`
* **Google Gemini API Key**:
  1. Go to the [Google AI Studio](https://aistudio.google.com/app/apikey) and generate a free API Key.

### 3. Installation
Clone or download this repository, then navigate into the project folder using your terminal:

```bash
# 1. Install project dependencies
npm install

# 2. Set up the local SQLite database
npx prisma migrate dev --name init
```

### 4. Setting up the `.env.local` File
Create a `.env.local` file at the root of the project with the following structure, making sure to paste in all the keys you gathered above:

```env
# NextAuth settings
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="a_secure_random_string_of_characters" # (You can generate one using `openssl rand -base64 32`)

# Strava configuration
STRAVA_CLIENT_ID="YOUR_STRAVA_CLIENT_ID"
STRAVA_CLIENT_SECRET="YOUR_STRAVA_CLIENT_SECRET"

# Google Login configuration
GOOGLE_CLIENT_ID="YOUR_GOOGLE_CLIENT_ID"
GOOGLE_CLIENT_SECRET="YOUR_GOOGLE_CLIENT_SECRET"

# LLM 
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
```

### 5. Running the Application
Once the database is migrated and environment variables are set, start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser. Log in using Google or Strava, link your accounts, click "Sync Strava Runs", and get coaching from Gemini!

## 🧠 Customizing the AI Coach Prompt
If you want to change how the AI analyzes your runs, adjust its tone, or ask it to focus on specific metrics (like pace strategies or nutrition), you can easily modify the prompt instructions sent to the Gemini model.

Open `src/actions/analyze.ts` and look for the `prompt` variable (around Line 46). Any changes you save here will take effect immediately the next time you click "Generate AI Analysis" in your browser!

## 🛠️ Built With
* [Next.js (App Router)](https://nextjs.org/)
* [NextAuth.js](https://next-auth.js.org/)
* [Prisma SQLite Adapter](https://www.prisma.io/)
* [Tailwind CSS](https://tailwindcss.com/)
* [Google Gemini SDK](https://ai.google.dev/)
