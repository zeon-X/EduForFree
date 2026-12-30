# EduForFree design direction

## Goal

Make the SSC learning flow feel focused and welcoming for students in Bangladesh. The main path is subject → chapter → playlist (when there is more than one) → video. Keep chapter and video selection close to the player, preserve Bangla and English chapter names, and make the same flow comfortable on a phone.

## Design references

The following local images are the four selected Stitch screen references:

- [`subject home.png`](subject%20home.png) — desktop subject home
- [`player web.png`](player%20web.png) — desktop focused player
- [`subject home mobile.png`](subject%20home%20mobile.png) — mobile subject home
- [`player mobile.png`](player%20mobile.png) — mobile focused player

Stitch project: **EduForFree SSC Learning Platform** (`16532835386437997449`). Selected nodes:

- Subject Home (Desktop): `node_9465220928352846177`
- Study Player — Focused (Video & Playlists): `node_5244405103589842049`
- Subject Home (Mobile): `node_1558454625708533665`
- Study Player (Mobile): `node_13337963889345697063`

## Visual system

- **Brand asset:** use [`../../assets/logo/eduforfree-logo.png`](../../assets/logo/eduforfree-logo.png) as supplied. Do not redraw the wordmark.
- **Palette:** forest `#1D2C19`, secondary forest `#32422E`, lime `#CAF16E`, warm paper `#F8FAF5`, white surfaces, pale green `#F1F5EB`, muted green-gray text.
- **Typography:** Afacad Flux for display and card headings, Instrument Sans for interface copy, Source Code Pro for compact counts and numerals. Keep small utility text at 10px or larger where possible.
- **Desktop layout:** content max width 1280px, 32px outer gutters, generous section spacing. Subject home uses a prominent forest hero and a clear subject-card grid. Study view keeps the video as the visual anchor with a chapter and playlist rail beside it.
- **Mobile layout:** 16px outer gutters, stacked subject cards, video first and chapter/playlist list directly below. Avoid tiny controls and horizontal scrolling.
- **Interaction:** quick 120ms hover feedback, subtle lift for clickable subject cards, clear focus rings, accessible button names and selected states. Chapter rows expand inline. More than one playlist shows a selector; one playlist opens its videos directly. Preserve source video order.

## Content rules

- Do not show invented lesson counts, resume progress, durations, teacher data, or sample video titles as real site content.
- Home-page totals and subject-card counts are calculated from the JSON chapter, playlist, and video entries.
- The continue card is populated from the last video the student actually played and stored in browser local storage. Resume opens that subject, chapter, playlist, and video.
- Show playlist order and actual teacher/video details when the data provides them. Do not add fake timestamps or completion durations.
- Use subject and chapter data from `assets/ssc`; keep Bangla and English names together.
- Subject selection loads that subject's chapters in the player-side panel. Choosing a playlist reveals its videos in their existing order.
- Keep the JSON content structure separate from interface code.

## Current implementation map

- `index.html` — subject home screen
- `study.html` — focused desktop and mobile study player screen
- `styles.css` — palette, typography, layout, responsive behavior, and interaction states
- `app.js` — home subject cards, study subject switcher, chapter accordion, playlist selection, and YouTube playback
- `assets/ssc/` — subject, chapter, playlist, and video data

The implementation uses the local Stitch reference images above as the visual source. The site is a two-page flow: subject cards open `study.html?subject=<id>`, and the study page keeps the subject picker, player, and chapter/playlist list together. Mockup values are replaced by live counts and actual saved lesson state; timestamps and lesson metadata are only shown when supplied by the content data. Exported HTML screen files are not present in this repository.

## Milestone status

- **1. Subject home:** implemented from the desktop/mobile reference composition. Includes the hero, continue card, subject statistics/cards, how-it-works panel, and footer. Totals are calculated from the course JSON. Continue/resume state uses the last video the student played.
- **2. Focused player:** desktop header, subject switcher, player/details card, and chapters/playlist panel are aligned to the reference composition. The existing one-playlist direct list and multi-playlist dropdown flow are preserved. Final visual comparison remains.
- **3. Mobile layouts:** home and study pages now use distinct mobile compositions: compact home hero plus resume card and stacked subject rows; back/subject header, full-width player, lesson metadata, then chapter list on the player screen. Reference-by-reference visual comparison remains.
- **4. Detail polish:** subject SVG icons, active chapter and video states, focus rings, picker feedback, and reduced-motion handling are in place. Final visual comparison remains.
- **5. Content/interaction review:** counts, single/multiple playlist branches, video order, navigation, and resume state were reviewed against the JSON-driven code. Fixed previous/next lookup for standalone chapter videos. Manual testing remains with the user.
- **6. Reference comparison:** reviewed the desktop/mobile composition and sizing against the provided Stitch images at source level. Matched the home page's two-card/three-card row heights and checked the player layout geometry. Browser screenshot comparison remains for the user's own verification; no tests were run.
