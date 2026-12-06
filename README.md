# WrenchDrop (demo)

Two-sided demo for a Dallas mobile mechanic marketplace. Brand name is a placeholder: change `BRAND` in `config.js` (or set the `BRAND` env var).

- `/` customer booking site (job menu with starting prices, quote form, booking flow, demo deposit box, confirmation)
- `/mechanic` mechanic app (open jobs, claim, my jobs, en route, completed)
- `/admin` admin (all bookings + quotes, who claimed, platform cut setting)

Demo logins: mechanics `mike@demo`, `luis@demo`, `dre@demo` / `demo123`. Admin `seven@demo` / `admin123`.

Data is in memory and resets on every restart or redeploy. No payments.

Run: `npm install && npm start` (PORT defaults to 3000). Tests: `python3 tests/e2e.py http://localhost:3000 screens`, `bash tests/race.sh`.
