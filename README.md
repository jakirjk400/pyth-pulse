# Pyth Pulse
1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env` and put in your Weir and Groq API keys.
3. Run `node --env-file=.env server.js`
4. Open http://localhost:3000

Never upload `.env` to GitHub. Scores are cached for 24 hours. Do not attach rewards to scores.

Pyth Team handles are listed in pyth-team.json. Add or remove handles there and redeploy. Matching is case-insensitive.
