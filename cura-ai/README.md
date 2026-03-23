# 🩺 Cura AI — Smart Health Assistant

Cheerful, colorful AI-powered medical document analyzer.

## Quick Start

### 1. Install
```
cd cura-ai
npm run install:all
```

### 2. Add Groq API Key
```
cd server
copy .env.example .env
notepad .env
```
Set `GROQ_API_KEY=gsk_your_key_here`
Get free key: https://console.groq.com

### 3. Run — two CMD windows

**Window 1 (Server):**
```
cd cura-ai\server
npm run dev
```

**Window 2 (Client):**
```
cd cura-ai\client
npm run dev
```

Open http://localhost:5173 in Chrome ✅

## Features
- 🔬 Scan — Prescriptions, lab reports, bills, discharge summaries, handwritten docs
- 💬 Chat — Ask anything about medicines, side effects, lab results
- ⏰ Remind — Set custom times per dose, notifications + sound
- 📅 Track — Today's medicines + 14-day history calendar
- ✨ Tools — Generic finder, drug interactions checker, 8-language voice
- 🔗 Share — Share analysis with family/doctor via 6-letter code
- 👥 Profiles — Separate profiles for every family member
