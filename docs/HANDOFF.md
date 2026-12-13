# Jaap & Sadhana Tracker — Project Handoff (resume in a new chat)

Last updated: 13 Dec 2026. Owner: Ritik (GitHub: Ritik2703). Language of chat with owner: Hinglish (Hindi in Roman script). App UI language: English + Hindi toggle. Mantra text always in Devanagari.

## 0. How to resume in a new chat
1. Start a new chat, upload `chanting-v2-source.zip` (and this file).
2. Paste this prompt:
   "Read HANDOFF.md fully. We are building the Jaap & Sadhana Tracker (React + Vite + Supabase, hosted on Netlify). Reply in Hinglish. Continue with Phase <N> from the roadmap. Work step by step: tell me the plan in 5 lines, build, test with screenshots, then give me the files and exact deploy steps."
3. Claude in a new chat has no memory of this one. This file is the memory.

## 1. Vision
A beautiful, free, privacy-respecting spiritual practice tracker for bhaktas of any sampradaya (Radha Vallabh, Haridasi, ISKCON/Gaudiya, Shaiv, Sikh, etc). Starts as nishkam seva for <50 friends. Never ads, never sell data. Any earning later must be optional and seva-like (donation, convenience features), never on devotion itself.

## 2. Accounts and links (all public or owner-owned; NO secret keys here)
- Live v1 (single HTML, vanilla JS): https://chantingtracker.netlify.app/ (uses old Supabase table `jaap`)
- GitHub repo: https://github.com/Ritik2703/Chanting_Tracker (v1 `index.html` on main; plan: put v2 source on branch `v2`)
- Netlify: v1 site above. A second Netlify project `radha-vallabh-jaap-tracker` (id a16071a0-1c2f-4300-9da4-2b2eb5d68125) was created by Claude, empty.
- Supabase project URL: https://aswxfrzioexxnkytsejq.supabase.co
- Supabase publishable (anon) key: sb_publishable_KAlxdlrU7SEpA11wDg46wQ_HihQb9-L (public by design, security is Row Level Security). NEVER share the service_role / secret key.
- Supabase auth: email + password. "Confirm email" must be OFF (free SMTP is rate limited).
- v1 artifact (Claude, private): https://claude.ai/artifact/FHznqMQgc7ie2xRuHTUgf7
- Owner also has 17 daily iOS Reminders (6 AM to 10 PM) with the mantra in the title.

## 3. Tech stack (v2)
Vite + React 19, zustand (persist, key `jaap-v2`), framer-motion, canvas-confetti, @supabase/supabase-js, @fontsource/outfit, @fontsource/tiro-devanagari-hindi, vite-plugin-pwa (installable, offline). No custom Node server (not needed under 50 users). Build: `npm run build` -> `dist`. Netlify config in `netlify.toml`. Install used `npm install --before=<date 14+ days old>` for supply-chain safety.

### File map (src/)
- `lib.js` store (zustand), Supabase client, sync engine, i18n dictionary `T` (en, hi), helpers (sod, soh, dkey, countIn...), PRESETS (mantras), TASKS (sadhana defaults), resizeImg.
- `App.jsx` shell, Home screen, Ring component, `boom()` confetti+toast, nav, auth listeners.
- `JaapMode.jsx` fullscreen 108-bead mala, wake lock, bell, Space key.
- `Onboard.jsx` 3-step onboarding + `Auth` modal (login/signup/forgot/new password).
- `Screens.jsx` Sadhana (checklist, streaks, daan, notes) and Insights (14-day bars, hour-of-day peak/focus, weekday, 26-week heatmap).
- `Settings.jsx` account, language/theme, targets, wake/sleep, mantras CRUD, install, backup, feedback.
- `styles.css` design system. `public/` icons + default Radha Vallabh photo.

## 4. Data model (Supabase, see supabase-v2.sql)
- `rounds(id uuid pk, user_id, ts timestamptz, m text)` one row per round. Client generates uuid so upserts are idempotent (no lost rounds across devices).
- `user_settings(user_id pk, data jsonb, updated_at)` blob: profile, mantras, active, target, dayTargets[7], wake, sleep, tasks, log (sadhana per day), notes. Last-write-wins by updated_at.
- `feedback(id, user_id, text, lang, created_at)` anyone can insert.
- Old v1 table `jaap(user_id, data jsonb, updated_at)` still exists with v1 users' data (log as minutes since 2026-01-01, `sd`, target, dtarget).
- RLS on all tables: users see only their own rows.
- Sync: offline-first. Local state is truth; unsynced rounds (`s:0`) are upserted in batches of 500; deletions queued in `deleted`; pull on login, app focus, online. Rounds pulled in pages of 1000.

## 5. Design system
- Mood: Vrindavan night. Default dark: bg #120a2e to #2b0f55, floating blurred blobs (rose #ff3d81, violet #8b5cf6, saffron #ff7a18), falling petals.
- Accent gradient: marigold #ffc23d -> saffron #ff7a18 -> rose #ff3d81. Success: teal #19e3c4 -> #3ddc84.
- Light theme "Mathura morning": #fff1d6 -> #ffd3ea, text #2a1052.
- Fonts: Outfit (UI), Tiro Devanagari Hindi (mantra), gold gradient text.
- Glass cards, big glowing +1 orb, progress ring, bottom pill nav on phone, left rail on desktop (>=860px), 2-column grids on wide screens.
- Rules: mantra always Devanagari; English UI copy simple; Hindi dictionary must be kept in sync with English keys.

## 6. Status
DONE (v2 built and tested in Chrome at phone and desktop sizes, not yet deployed by owner):
onboarding (language, name, multi-mantra, custom mantra + photo, targets, wake/sleep), home (ring, orb, streak, today/week/lifetime, mantra switcher), mala mode, active hours (no "missed" at night), per-weekday daily targets, sadhana checklist with streaks and daan amount, satsang notes, insights, Hindi/English, dark/light, PWA, auth with forgot password, feedback box, backup download, cloud delete.
DONE in v1 only (not yet ported): voice auto-count (sound-level mode and Web Speech mode).
NOT DONE: see roadmap.

## 7. Known issues and limits
- v2 starts empty; v1 data is not migrated yet.
- Reminders / notifications: none in v2 (only owner's iOS Reminders).
- Settings blob is last-write-wins; simultaneous edits on two devices can overwrite each other (rounds are safe).
- Password reset emails use Supabase free SMTP (very low hourly limit). Fix with custom SMTP (e.g. Brevo free) before inviting many users.
- Account deletion removes data rows; the auth user itself needs deletion by owner in Supabase (or an Edge Function).
- JS bundle ~630 KB (190 KB gzip); consider code splitting.
- `App.jsx` and `JaapMode.jsx` import each other (works, but move `boom` and `Ring` to `ui.jsx`).
- Web Speech needs internet; iPhone needs Safari with Dictation on; Hindi/Sanskrit accuracy is imperfect.
- Claude's sandbox cannot deploy to Netlify or push to GitHub. The owner uploads files / links repo himself.
- No tests yet.

## 8. Roadmap (do step by step; finish and test each phase before the next)
**Phase 1 - Launch v2 (do first)**
1. Run `supabase-v2.sql` in Supabase SQL editor. 2. Put source on GitHub branch `v2`; in Netlify enable branch deploy (build `npm run build`, publish `dist`) or drag-drop `dist`. 3. Test: onboarding, +1, sync across phone and laptop, mala mode, offline, install to home screen on iPhone and Android. 4. Collect first feedback from friends via in-app feedback table.
**Phase 2 - Migrate v1 data**: in-app "Import from old version" button (reads `jaap`, converts minutes to timestamps, inserts into `rounds`, maps `sd` tasks/notes/dtarget into `user_settings`).
**Phase 3 - Reminders**: PWA web push (works on installed iOS PWAs 16.4+ and Android). Supabase Edge Function + scheduled cron to send "hour target" nudges only inside the user's wake/sleep hours; per-user schedule and quiet hours; VAPID keys; opt-in UI. Also per-practice reminders (Amritvela etc).
**Phase 4 - Panchang**: tithi, ekadashi (with correct vrat/parana date), purnima/amavasya, major festivals (Radha Ashtami, Harivansh Mahaprabhu prakatya, Janmashtami...), location-based sunrise. Must be verified against a trusted panchang (e.g. Drik Panchang) before launch; wrong ekadashi is harmful. Features: festival countdown, ekadashi vrat tracker, per-tithi target.
**Phase 5 - Port voice auto-count** (sound-level + speech modes) into mala mode, with settings for sensitivity and pause.
**Phase 6 - Deeper sadhana**: granth/vani path progress (page or chapter, bookmarks), ashtayam seva 8 time slots, satsang log (who, when, how long), monthly daan summary, wake-time log for Brahma Muhurat.
**Phase 7 - Sampradaya presets**: onboarding asks tradition; preset mantras, tasks, granths, festivals for Radha Vallabh/Haridasi, Gaudiya/ISKCON (16 rounds of 108 rule, 4 regulative principles), Shaiv, Sikh, etc. Content must be reviewed by practitioners of each tradition.
**Phase 8 - Sangha**: shared sankalp (group goal), friends streak, share cards (image of day/week), optional and non-competitive.
**Phase 9 - Trust and operations**: privacy policy and terms page, custom SMTP, delete-account Edge Function, custom domain, admin view of feedback, privacy-respecting analytics, error monitoring.
**Phase 10 - Polish**: accessibility (big text, screen reader labels, left-hand mode), more languages (Punjabi, Bengali, Gujarati, Marathi), code splitting, unit tests for time and streak logic, Lighthouse/PWA audit.
**Phase 11 - Native wrapper (optional)**: Capacitor build for iOS/Android to get home-screen widget, lock-screen widget, reliable local notifications, Apple Watch. Needs a Mac for iOS. Decide only after real usage proves demand.
**Monetization principle**: nishkam first. Later only optional seva donations or paid convenience (backup, widget); no ads, no selling data.

## 9. Working agreements with the owner
- Reply in Hinglish, short and clear, step by step; explain what to click.
- Prefer free tiers. Target scale: under 50 users for now.
- Test visually (screenshots) before delivering; be honest about what was not tested (anything needing real devices, email, push, microphone).
- Never ask the owner to paste secrets; public Supabase URL and publishable key are fine.
- Keep v1 live and stable while v2 is built on a separate branch/URL; move friends over when v2 is verified.
