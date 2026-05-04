# JcurveIQ Agent Run Panel

Standalone React dashboard that visualizes a live multi-agent research run as an event stream.

## Prerequisites
- Node.js 18+ (recommended 20 LTS)
- npm 9+

## Setup
```bash
npm install
```

## Run locally
```bash
npm run dev
```

## Switching fixtures
- Use the top buttons in the app:
  - `Run: Success`
  - `Run: Error`
- Clicking either button resets current state, stops any active emitter run, and starts the selected fixture replay.

## Known gaps / given more time
1. Add deeper automated tests for reducer transitions and time-based emitter playback order.
2. Improve timestamp display in tool rows by storing per-result timestamps in derived state, not only call timestamps.
3. Add optional "output history" and richer task lifecycle analytics for analyst QA workflows.
4. Add polish for very large runs (virtualized task rendering, sticky section anchors, filter/search).
---

This project was authered by Anmol Agarwal with help of AI agent Claude with Cursor IDE
