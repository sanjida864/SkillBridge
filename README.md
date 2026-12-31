# SkillBridge

## Setup
1. Copy the `src` folder and this README into your project (next to src/lib).
2. MongoDB Atlas: create a cluster and user, allow network access 0.0.0.0/0, copy the URI with `/skillbridge`.
3. Set MONGODB_URI, SEED_KEY, DEMO_PASSWORD (8+), ADMIN_PASSWORD (12+) in `.env.local` and in Vercel.
4. `npm install && npm run build`, push to GitHub, import in Vercel.
5. Open `/api/seed?key=YOUR_SEED_KEY` once.

## Demo accounts
student@demo.test, company@demo.test, mentor@demo.test (DEMO_PASSWORD); admin@demo.test (ADMIN_PASSWORD). Log in at /login/<role>.

## Status
Working (not yet tested end to end): accounts, posting, explorer, CV, match, gap, What-if, apply, review, Feed, evidence, roadmap, progress, HTML/CSS/JavaScript MCQ, mentorship with chat, support profile, reports.

Simulated: coding challenge (browser only), interview questions (fixed bank).

Planned: full Bangla for every message (main labels only), automated tests for pages and permissions.
AI feedback and explanations need ANTHROPIC_API_KEY; otherwise prepared text is shown.

## Talent Finder (/talent)
Students opt in with their field. Companies describe who they need and invite a match to apply. Optional ANTHROPIC_API_KEY lets AI read the request; without it keyword rules are used. Ranking is always rule-based. Not tested yet.

## Disclosure
Built with AI assistance. Demo data is fictional.
