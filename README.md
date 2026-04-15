# Document Request Generator

AI-powered plain-language document checklists for accounting firms.

## Deploy to Vercel (15 minutes)

### 1. Get your Anthropic API key

Go to [console.anthropic.com/settings/keys](https://console.anthropic.com/settings/keys) and create a key. You'll need this in step 4.

### 2. Push this project to GitHub

```bash
# In this folder:
git init
git add .
git commit -m "initial commit"

# Create a new repo on github.com (click + > New Repository)
# Name it: document-request-generator
# Leave it empty (no README, no .gitignore)
# Then run:

git remote add origin https://github.com/YOUR_USERNAME/document-request-generator.git
git branch -M main
git push -u origin main
```

### 3. Connect to Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **Import Git Repository**
3. Select your `document-request-generator` repo
4. Click **Deploy** (defaults are fine — Vercel auto-detects Next.js)

### 4. Add your API key

1. In Vercel, go to your project → **Settings** → **Environment Variables**
2. Add:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** `sk-ant-xxxxxxxxxxxxx` (your actual key)
3. Click **Save**
4. Go to **Deployments** → click the three dots on the latest deployment → **Redeploy**

### 5. Done

Your app is live at `https://document-request-generator.vercel.app` (or whatever Vercel assigns).

To use a custom domain: **Settings** → **Domains** → add your domain.

## Local development

```bash
cp .env.example .env.local
# Edit .env.local with your real API key
npm install
npm run dev
# Open http://localhost:3000
```

## Cost

Each checklist generation uses roughly 2,000-3,000 tokens of output from Claude Sonnet. At current pricing that's about $0.03-0.05 per generation. If 100 people use it per day, that's ~$3-5/day.
