# Resilio - Flask + React Development Setup

## Quick Start Guide

Your Flask backend (OpenAI.py) and React frontend (Vite) are now configured to run together automatically!

### Option 1: Using npm (Recommended)

```bash
npm run dev
```

This will automatically start:
- ✅ Flask API server on `http://localhost:5000`
- ✅ Vite development server on `http://localhost:5173`

### Option 2: Using Batch File (Windows)

Double-click `dev.bat` file or run:

```cmd
dev.bat
```

### What's Happening Automatically

1. **Flask Backend** starts on port 5000
   - Location: `OpenAI.py`
   - API endpoint: `http://localhost:5000/chat`
   - Handles AI chat responses via OpenAI GPT-4o-mini

2. **React Frontend** starts on port 5173 (or next available)
   - Built with Vite
   - CareBuddy.tsx component automatically connects to Flask API
   - No manual configuration needed!

### API Integration

The CareBuddy.tsx component is pre-configured to:
- ✅ Auto-detect Flask server running at `http://localhost:5000`
- ✅ Send chat messages as: `{ "msg": "user message" }`
- ✅ Receive responses as: `{ "response": "bot response" }`
- ✅ Display friendly error messages if Flask is not running

### Troubleshooting

**If Flask doesn't start:**
- Make sure Python is installed and in PATH
- Required packages: `flask`, `flask-cors`, `openai`
- Check that port 5000 is not already in use

**If Vite doesn't start:**
- Make sure Node.js is installed
- Run `npm install` if you haven't already
- Check that port 5173 is not already in use

**To stop both services:**
- Press `Ctrl+C` in the terminal

---

**Environment:** Windows | Python + Flask | Node.js + React/Vite
