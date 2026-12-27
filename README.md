# Gentle

**A little care, in your digital world.**

Gentle is a warm, soothing, local-first digital wellbeing companion inspired by motherly care — written in natural **Hinglish** (with **Hindi** and **English** support).

> "Main tumhara phone control nahi karungi. Bas kabhi-kabhi tumhe khud ka khayal rakhna yaad dilaungi."

## Features

- **Motherly Onboarding**: Language, optional nickname, gentle *"beta"* toggle, soft daily intentions, quiet hours (`22:00–08:00`), and privacy-by-default setup.
- **Home / Today Presence**: Time-aware greetings, companion status (*Gently watching out*, *Quiet hours*, *Busy mode*, *Break cooldown*), active contextual reminders with Helpful / Snooze / Dismiss / Take Break actions, and compact mood check-in.
- **Awareness & Interaction Engines (Modules A & B)**: Local multi-signal evaluation, work/study & messaging protection, cooldowns, daily caps, dismissal learning, and duplicate-free controlled message library across 6 categories and 3 personality influences.
- **Little Moments (Module C)**: 7 gentle wellbeing activities including an interactive 1-minute breathing orb, shoulder stretch guide, eye rest, hydration, walk, and 5-minute phone-aside timer.
- **Your Wellbeing (Module D)**: Weighted weekly stacked SVG chart with day inspector, calm Focus Timer with soft Web Audio bell, manual session & steps logger, most-used apps breakdown, dynamic weekly summary, and healthy-behavior metrics.
- **Talk to Gentle (Module E)**: Local-only conversational companion with starter chips, context-aware replies, actionable shortcuts, optional Web Speech API playback, and honest AI boundaries.
- **Care Preferences & Awareness Lab (Module F)**: Full control over language, voice mode, soothing green *Morning Mist* / *Quiet Forest* dark theme, frequency, quiet hours, awareness apps, interactive simulator, Android readiness overview, and JSON export / full data wipe.
- **Web-First → Android PWA**: Zero external dependencies, frosted glass UI, scroll-reveal animations, safe-area insets, `manifest.json`, offline service worker (`sw.js`), and SEO metadata.

## Running Locally

Because Gentle uses native ES modules and a service worker, serve it over HTTP:

```bash
python -m http.server 8765
```

Then open `http://127.0.0.1:8765/`.

## Privacy

All data is stored locally in `localStorage`. Nothing is uploaded to any server, and there is no app blocking or forced restriction.
