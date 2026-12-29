# EduForFree SSC content context

## Project purpose

EduForFree is a free video-class library for Bangladeshi SSC students. The site has five SSC subjects. Each subject keeps Bengali and English chapter names, and videos are shown in the chapter playlist panel beside the player.

## Data layout

```text
assets/ssc/
├── subjects.json
├── AI_DOCS/
│   └── PROJECT_CONTEXT.md
└── subjects/
    ├── general-mathematics/
    │   ├── subject.json
    │   └── chapters/*.json
    ├── higher-mathematics/
    │   ├── subject.json
    │   └── chapters/*.json
    ├── physics/
    │   ├── subject.json
    │   └── chapters/*.json
    ├── chemistry/
    │   ├── subject.json
    │   └── chapters/*.json
    └── biology/
        ├── subject.json
        └── chapters/*.json
```

`subjects.json` is the subject index. Each `data_file` points to a subject manifest. A subject manifest stores subject metadata and chapter references. Each chapter JSON stores the chapter's bilingual names, any individual `videos`, and any named `playlists`.

A playlist group has this shape:

```json
{
  "title_en": "Playlist name",
  "teacher": "Teacher name",
  "source_playlist_id": "YouTube playlist ID",
  "videos": [
    {
      "title_en": "Video title",
      "youtube_video_id": "video ID"
    }
  ]
}
```

The `videos` array follows the order displayed on the source YouTube playlist page. For a user-provided sequence, `source_playlist_id` can be omitted and its videos still appear and play in the stored order.

## Player behavior

- A chapter with one playlist shows the playlist's videos directly, without a playlist dropdown.
- A chapter with multiple playlists shows a dropdown. Choosing one reveals that group's stored video entries.
- Each video entry has a direct YouTube video ID. When it comes from a source playlist, the player also receives that playlist ID and position to preserve the playlist's sequence.
- No YouTube IFrame API or runtime title lookup is required. Video titles and IDs are stored in chapter JSON.
- User preference: do not run tests unless the user asks. They handle testing themselves.

## Physics playlist collection

Collected directly from the OnnoRokom Pathshala YouTube playlist pages. Each listed playlist's page count matched the number of collected video entries. The original playlist order is preserved.

| SSC chapter | Playlist | Teacher | Video count | Source playlist ID |
|---|---|---|---:|---|
| 2 Motion | Physics — Dynamics | Niaz Morshed | 9 | `PLxSt9YDBipm691XHRPE0twpSlPV22qVqP` |
| 3 Force | Physics — Newtonian Mechanics (Newton's Law) | Maksudul Hossain Jewel | 12 | `PLxSt9YDBipm5HTnpW02GtahazrA22Ijti` |
| 3 Force | Physics — Newtonian Mechanics (Conservation of Momentum & Kinetic Energy), Lecture 02 | Maksudul Hossain Jewel | 12 | `PLxSt9YDBipm5WZFn4QkyWnc2HtnRNGEUT` |
| 3 Force | Physics — Gravitation & Gravity | Ratul Khan | 15 | `PLxSt9YDBipm6RVBy1J7Vi9LFvMTw70RsK` |
| 3 Force | Physics — Gravitation and Gravity, Lecture 01 | Maksudul Hossain Jewel | 7 | `PLxSt9YDBipm4MwgezVW4b-1yAu6YiuOg6` |
| 3 Force | Physics — Gravitation and Gravity, Lecture 02 | Maksudul Hossain Jewel | 7 | `PLxSt9YDBipm5zaNO0j_aCLKSgLQMtDYsc` |
| 4 Work, Power and Energy | Physics — Work, Energy & Power | Ratul Khan | 11 | `PLxSt9YDBipm5sKLI3HfguhSdsshe5D1Fw` |
| 4 Work, Power and Energy | Physics HSC — Emptying a Well or a Tank | Ratul Khan | 3 | `PLxSt9YDBipm5eugWLVzCgw5g_lam6YAi3` |
| 5 State of Matter and Pressure | Physics — Structural Properties of Matter | Ratul Khan | 7 | `PLxSt9YDBipm6O_ewk5GPDMkLJokDXRUIA` |
| 6 Effect of Heat on Matter | Physics — Thermodynamics | Sourov Bijoy | 11 | `PLxSt9YDBipm5gi-ilHoWRnVeuJljCw-2u` |
| 7 Waves and Sound | Physics — Periodic Motion [Simple Harmonic Motion (SHM)] | Maksudul Hossain Jewel | 12 | `PLxSt9YDBipm593Taxjxo_aUf8ILwKpUDl` |
| 8 Reflection of Light | Physics — Reflection of Light | Enayet Chowdhury | 7 | `PLxSt9YDBipm5cZz61eGW3UKU7Pxyazd9M` |
| 10 Static Electricity | Physics — Statical Electricity, Lecture 02 | Shaon Das | 16 | `PLxSt9YDBipm4h8VOMwGov15a0kydWKBj2` |
| 11 Current Electricity | Physics — Current Electricity | Ratul Khan | 12 | `PLxSt9YDBipm5KlnBk5hfseR0yQdgs5ZUu` |
| 12 Magnetic Effect of Current | Physics — Magnetic Effects of Electric Current and Magnetism | Tusher Chakraborty | 33 | `PLxSt9YDBipm6EeFRjCjtkdcRpQiPweaIf` |
| 13 Modern Physics and Electronics | Physics — Semiconductor & Electronics | Mahmudul Hasan Sohag | 11 | `PLxSt9YDBipm6B2e0qlu_2mEvTu-7NuTCb` |

The Chapter 9 Refraction of Light playlist is a five-video sequence supplied by the user. Its video titles and IDs are stored directly in that chapter's JSON.

Two older standalone video entries remain in Physics Chapter 5: density and atmospheric pressure. The plane and spherical mirror links are present inside the Chapter 8 playlist, so their duplicate standalone entries were removed.

## Prior user removals

The user removed the Physics Vector playlist, the old-syllabus Motion playlist, Pressure and States of Matter, Old Syllabus Fluids, both Wave playlists from Chapter 7, Tanvir's Magnetic Effects playlist, and the Astronomy playlist. Do not restore these unless asked.
