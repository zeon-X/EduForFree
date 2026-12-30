# EduForFree project context

## Product

EduForFree is a free video-class library for Bangladeshi SSC students. Students choose one of five subjects, open a chapter, select a playlist when there are multiple, then choose and watch a video. Keep the interface calm, clear, and friendly for desktop and mobile. Chapter and lesson data preserves Bangla and English where available.

## Brand assets

- Primary logo: [`assets/logo/eduforfree-logo.png`](../assets/logo/eduforfree-logo.png), transparent PNG, 1600 × 366.
- Use the existing logo asset for the site brand; do not recreate or substitute it without a request.
- Design notes, Stitch references, palette, typography, responsive rules, and UI behavior: [`ai/design/README.md`](design/README.md).
- Current palette: forest `#1D2C19`, secondary forest `#32422E`, lime `#CAF16E`, warm paper `#F8FAF5`, pale green `#F1F5EB`.
- Type: Afacad Flux for display, Instrument Sans for UI copy, Source Code Pro for compact numerals.

## Current code and content layout

- `index.html` is the subject home screen; `study.html` is the focused study player. `app.js` and `styles.css` power both pages.
- `assets/ssc/subjects.json` indexes the five subjects.
- Each subject is in `assets/ssc/subjects/<subject>/subject.json`.
- Each chapter has its own file under `assets/ssc/subjects/<subject>/chapters/`.
- Chapter files contain bilingual chapter names, direct `youtube_video_id` video entries, and optional playlist groups.
- Playlist groups contain ordered `videos` entries. Groups from a YouTube playlist also keep `source_playlist_id`, used with the video index so playback can continue in source order.
- A chapter with one playlist shows its videos directly. A chapter with multiple playlists shows a dropdown, then the chosen playlist's stored videos.
- The app loads local JSON; it no longer depends on the YouTube IFrame API for playlist metadata.

## Physics content state

The selected Physics playlists were collected from OnnoRokom Pathshala and stored as 185 direct video entries across 16 retained playlist groups. The Chapter 9 Refraction of Light group contains the five direct video links supplied by the user. Two earlier standalone links remain in Chapter 5 (density and atmospheric pressure). Plane and spherical mirror entries are included in the Chapter 8 playlist and are not duplicated as standalone entries.

The user removed these prior selections; do not restore them unless asked: Physics Vector, the old-syllabus Motion playlist, Pressure and States of Matter, Old Syllabus Fluids, both Chapter 7 Wave playlists, Tanvir's Magnetic Effects playlist, and Astronomy.

## Stitch project

- Project: EduForFree SSC Learning Platform
- Project ID: `16532835386437997449`
- Requested screens and intended local file paths:
  - Subject Home (Desktop), node `node_9465220928352846177` → `screens/subject-home-desktop/SubjectHomeDesktop.html`
  - Study Player — Focused (Video & Playlists), node `node_5244405103589842049` → `screens/study-player-focused/StudyPlayerFocused.html`
  - Subject Home (Mobile), node `node_1558454625708533665` → `screens/subject-home-mobile/SubjectHomeMobile.html`
  - Study Player (Mobile), node `node_13337963889345697063` → `screens/study-player-mobile/StudyPlayerMobile.html`
- The project is visible in the user's Chrome Stitch session. CLI access requires Google OAuth; do not store or copy credentials into the repository.
- The four selected Stitch reference images are available locally in `ai/design/`. The implementation is based on those references; exported HTML screen files are not currently in this repository.

## Collaboration preferences

- The user prefers to run tests themselves. Do not add or run tests unless they ask.
- Keep data in separate JSON files instead of combining course content into `app.js`.
