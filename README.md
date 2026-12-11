<div align="center">

# Tarek Alam Bhuiyan

### A minimal, motion-rich developer portfolio with a built-in admin

Software Engineer · AI-Native Full-Stack Developer · Generalist · Dhaka, Bangladesh

<p>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-20232a?logo=react&logoColor=61dafb">
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white">
  <img alt="GSAP" src="https://img.shields.io/badge/GSAP-ScrollTrigger-88ce02?logo=greensock&logoColor=white">
  <img alt="Astryx" src="https://img.shields.io/badge/UI-Astryx-111111">
  <img alt="Motion" src="https://img.shields.io/badge/Motion-Animate%20UI%20%2B%20Motion-000000">
  <img alt="Responsive" src="https://img.shields.io/badge/Responsive-phone%20%C2%B7%20tablet%20%C2%B7%20desktop-10b981">
</p>

<table>
  <tr>
    <td align="center" width="50%"><b>Landing: Light mode</b><br>
      <img src="docs/screenshots/landing-light.jpg" alt="The landing screen in light mode" width="100%">
    </td>
    <td align="center" width="50%"><b>Landing: Dark mode</b><br>
      <img src="docs/screenshots/landing-dark.jpg" alt="The landing screen in dark mode" width="100%">
    </td>
  </tr>
</table>

</div>

---

## Contents

- [Highlights](#highlights)
- [Tour of the site](#tour-of-the-site)
- [Themes](#themes)
- [Design and motion](#design-and-motion)
- [Admin](#admin)
- [Under the hood](#under-the-hood)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [API](#api)
- [Deploying](#deploying)
- [Project structure](#project-structure)
- [Credits](#credits)
- [Licence](#licence)

## Highlights

| | |
| --- | --- |
| **Everything is editable** | A password-protected `/admin` edits every piece of content (profile, projects, places, music, photos, writing, even the PC parts list) with no code changes and no database. Music, movies and series are added by searching, not typing. |
| **Fits the first screen** | The name, bio and About Me are sized from the window height, so the landing view fits one screen on any laptop or desktop. Phones scroll normally. |
| **Motion with restraint** | Lenis smooth scrolling and GSAP reveals. Section icons draw themselves and titles type out as you reach them. All of it switches off under `prefers-reduced-motion`. |
| **Light and dark** | A white light mode and a near-black dark mode, both strictly monochrome apart from per-section accent colours, with a droplet animation when you switch. |
| **Eight more looks** | A 3×3 theme grid beside the light/dark switch restyles the whole site: Terminal, Paper, Neon, Forest, **Lava**, **Freeze**, **Windows 95** and **Glass**, each with its own palette, fonts, shapes and atmosphere. See [Themes](#themes). |
| **Light on the wire** | Interest pages and the admin load on demand, images are WebP at display size, and the main script is about 231 KB gzipped. |
| **Private visitor count** | A unique-visitor counter that counts each different IP address once and stores only a keyed hash (HMAC) of it, never the address; without the secret it counts nothing. No cookies, no personal data. |

## Tour of the site

### Home page

The single page has a top bar (a **Home** pill, a link to every section, the 3×3 theme grid and the light/dark switch) and a timeline on the right edge (including **Home**) that jumps directly to any section centered in the viewport.

| Section | What is in it |
| --- | --- |
| **Hero** | Name, role, short bio, and pills for GitHub, LinkedIn, LeetCode, X, **CV** and **My Setup**. |
| **About Me** | A portrait that is also a small photo deck: double-click (double-tap on a phone) to send the top photo to the bottom and bring up the next, with a one-off hint on first load. The photos are editable in the admin. Then the bio, professional-interest chips, and coloured "Outside of Work" chips with icons (Travelling, Photography, Writing, Music, Memes, Games, Learning, TV Series & Movies) that open the interest pages, with a "Click to explore" hint beside them. |
| **Experience** | Work and research roles with company logos, bullet points and dates. Each company name is a pill in the company's own colour, and its date range matches. |
| **Education** | Degree, school and notes, with school logos and a small photo of each institution. Click a name or its photo for a popup with a larger photo, the exact location, a short bio and a Google Maps link. |
| **Projects** | All 12 project cards float in a **circular 3D orbital ring** (`FloatingProjects.tsx` with Motion & Animate UI), highlighting the hovered project in the center space. As you scroll down, the cards smoothly sort into a **3×3 paginated grid** (`01`–`02`) with a vertical rotated **Projects** pill on the left. Each card shows a hero preview and a concise tagline. |
| **Skills** | Pills in brand colours with icons, grouped into Languages, Web & Backend, AI / ML, Data & Tools and Spoken Languages. |
| **Achievements & Certificates** | A card grid split into **Hackathons**, **Certifications** and **Training**, each card with its certificate or poster image. |
| **Footer** | Call to action with icon-labeled **Email me** and LinkedIn-blue **Connect on LinkedIn** pills, the unique-visitor count and a giant wordmark whose letters rise in and lift on hover. |

<table width="70%">
  <tr>
    <td align="center" width="100%"><b>Experience</b><br>
      <img src="docs/screenshots/experience.jpg" alt="The Experience section, with a colour-coded pill for each company" width="100%">
    </td>
  </tr>
</table>

<table>
  <tr>
    <td align="center" width="50%"><b>Projects: Orbit</b><br>
      <img src="docs/screenshots/projects-orbit.png" alt="Circular 3D floating project cards" width="100%">
    </td>
    <td align="center" width="50%"><b>Projects: Grid</b><br>
      <img src="docs/screenshots/projects-grid.png" alt="Projects sorted into a 3x3 paginated grid with vertical Projects title" width="100%">
    </td>
  </tr>
</table>

<table width="70%">
  <tr>
    <td align="center" width="100%"><b>Achievements</b><br>
      <img src="docs/screenshots/achievements.jpg" alt="Achievements grouped into hackathons, certifications and training" width="100%">
    </td>
  </tr>
</table>

### CV

The **CV** pill in the hero opens a CV maker (`src/CvModal.tsx`) built from the same content as the site. Pick a role (Default, Full-Stack, Backend, Frontend, AI / ML, Software Engineer) to re-order skills and projects, and one of seven **single-column, ATS-friendly** formats: Classic (ATS), LaTeX, Modern, Executive, Developer, Minimal and Compact. **Edit** (top right of the preview) lets you change the text before **Download** or **Print / PDF** (both open the print dialog; choose *Save as PDF*). The print step fits the CV on one A4 page.

<table>
  <tr>
    <td align="center" width="50%"><b>CV: Modern</b><br>
      <img src="docs/screenshots/cv-modern.jpg" alt="The CV maker with the Modern format" width="100%">
    </td>
    <td align="center" width="50%"><b>CV: Executive</b><br>
      <img src="docs/screenshots/cv-executive.jpg" alt="The CV maker with the Executive format" width="100%">
    </td>
  </tr>
</table>

### Project pages

Every project has its own page at `/projects/<slug>` with an overview, problem statement, highlights, tech stack, downloadable **Documents** (such as the `XEB-FuseNet` thesis PDF, `CSE461` solar irrigation poster PDF, and `CSE421` network topology/VLSM docs), and a carousel of live-page screenshots where the project is online. A `← Projects` link returns directly to the `#projects` section, and each page ends with **Previous Project**, **Next Project** and **Main Page** buttons.

### Interest pages

| Page | What is in it |
| --- | --- |
| **Travelling** `/interests/travelling` | **Bangladesh only**, cut out of a clean grey basemap (light or dark, with no place names of its own): the 64 district outlines are drawn on top with the visited ones in green and every district named (names grow as you zoom, and crowded ones appear as you zoom in), plus a progress counter and a list of places. Pick a place and the map flies to it and drops numbered pins on its spots, with street-level detail up to full zoom. The edges fade into the page, and dark mode gets a dark map. **Tap any spot (in the list or on the map) to open a popup** with a hero photo, an interesting fact and a photo credit. |
| **Photography** `/interests/photography` | A masonry wall of my shots with category tabs. Titles are always visible on the photos. Click one for a lightbox that shows the whole photo with its title, location and a short reflection (← / → to move, Esc to close). |
| **Writing** `/interests/writing` | My random pieces and blog posts as a grid of cards (type, date, title, summary, reading time). Each opens at `/interests/writing/<title>` in a narrow reading layout; a post can also just link out (for example to Medium). The text supports paragraphs, `##` headings, `>` quotes, `-` lists, `---`, **bold**, *italic*, `code` and links. |
| **Music** `/interests/music` | Currently listening, favourite artists, favourite genres, favourite songs, favourite albums and songs I have listened to, each with its cover or picture and a link. Playlists appear too if any are added. Every list is filled by searching in the admin. |
| **Watching** `/interests/watching` | A poster grid of movies and series with ratings. |
| **Memes** `/interests/memes` | A masonry grid of memes with a title (and optional caption) each. Add your own with the upload button in the admin. |
| **Video Games** `/interests/gaming` | Games with platform and notes. |
| **Learning** `/interests/learning` | What I am learning right now, with tags. |

<table>
  <tr>
    <td align="center" width="50%"><b>Travelling</b><br>
      <img src="docs/screenshots/interest-travelling.jpg" alt="The Travelling page" width="100%">
    </td>
    <td align="center" width="50%"><b>Photography</b><br>
      <img src="docs/screenshots/interest-photography.jpg" alt="The Photography page" width="100%">
    </td>
  </tr>
</table>

<table>
  <tr>
    <td align="center" width="50%"><b>Writing</b><br>
      <img src="docs/screenshots/interest-writing.jpg" alt="The Writing page" width="100%">
    </td>
    <td align="center" width="50%"><b>Music</b><br>
      <img src="docs/screenshots/interest-music.jpg" alt="The Music page" width="100%">
    </td>
  </tr>
</table>

<table>
  <tr>
    <td align="center" width="50%"><b>Memes</b><br>
      <img src="docs/screenshots/interest-memes.jpg" alt="The Memes page" width="100%">
    </td>
    <td align="center" width="50%"><b>TV Series & Movies</b><br>
      <img src="docs/screenshots/interest-watching.jpg" alt="The Watching page" width="100%">
    </td>
  </tr>
</table>

<table>
  <tr>
    <td align="center" width="50%"><b>Video Games</b><br>
      <img src="docs/screenshots/interest-gaming.jpg" alt="The Video Games page" width="100%">
    </td>
    <td align="center" width="50%"><b>Learning</b><br>
      <img src="docs/screenshots/interest-learning.jpg" alt="The Learning page" width="100%">
    </td>
  </tr>
</table>

### My Setup

`/setup` shows the gear I use, with **tabs** to switch between the **PC** (case, CPU, GPU, motherboard, RAM, storage, cooler and OS), the **laptop**, the **phones** and the **peripherals** (Dareu FLEX75 keyboard, VXE R1 SE+ mouse) in the same place. Each part is a card with an icon, its exact model and a product photo.

<table width="70%">
  <tr>
    <td align="center" width="100%"><b>My Setup</b><br>
      <img src="docs/screenshots/setup.jpg" alt="The My Setup page" width="100%">
    </td>
  </tr>
</table>

### Mobile View

The whole site is responsive. On phones the top bar wraps, the project slider uses the full width (swipe, with the pager to jump), spacing tightens, and the About Me photo stacks above the text.

<table width="90%">
  <tr>
    <td align="center" width="100%"><b>Mobile View</b><br>
      <img src="docs/screenshots/mobile.jpg" alt="The home page on a phone: hero, projects and achievements" width="100%">
    </td>
  </tr>
</table>

## Themes

A swatch button next to the light/dark switch opens a list of looks. The choice is remembered in the browser and applies to every page. Each look is a small design system (a heading face and a body face, layered surfaces with one accent, one corner-radius scale, soft or hard shadows), has its own light and dark palette, and keeps every text pair above WCAG AA contrast.

| Look | Character |
| --- | --- |
| **Classic** | The original: minimal black and white, content first. The default. |
| **Terminal** | A developer-tool look. Monospace headings and labels, a clean sans for reading, one soft green accent, a `$` prompt with a blinking cursor, and a faint rain of 0s and 1s behind the page that fades out under the text. |
| **Paper** | Editorial. Warm paper tones, serif type (Fraunces and Newsreader), an italic name and generous line spacing, with no decoration. |
| **Neon** | Midnight violet with one soft glow at the top, a white-to-violet name and gradient accents. |
| **Forest** | Calm and botanical: soft greens, rounded shapes, Lora and Nunito type. Slender vines grow round every section title (except About Me) and the portrait, and grass grows along the footer, all driven by your scrolling (nothing is there until you scroll, and it recedes if you scroll back). |
| **Lava** | Molten glow: charred black (warm cream in light mode), ember-orange accent, orange-fired name gradient and ember-rimmed cards. A soft heat glow in all four corners and a light scatter of embers (small dots and short sparks) drifting up both side margins, drawn on a canvas with no library and off for reduced motion. |
| **Freeze** | Glacier & midnight-ice palettes, frosted-glass cards/pills (`backdrop-filter`), soft corner frost blooms, and realistic falling snow (`react-snowfall`) masked to the side margins so text stays crisp. |
| **Windows 95** | A retro 95 desktop that fills the whole window: teal page (a deeper teal in dark mode), silver beveled controls, `0px` corners, and a taskbar with a working **Start** menu (Programs, Settings to change theme, Documents, Help, Show Desktop, Shut Down), a clock, desktop icons and a shutdown screen. |
| **Glass** | Apple-style liquid glass: a plain neutral page with frosted translucent panes, capsule controls and a soft highlight that follows the pointer over cards and buttons. |

<table>
  <tr>
    <td align="center" width="50%"><b>Classic</b><br>
      <img src="docs/screenshots/themes-classic.png" alt="Classic theme" width="100%">
    </td>
    <td align="center" width="50%"><b>Terminal</b><br>
      <img src="docs/screenshots/themes-terminal.png" alt="Terminal theme" width="100%">
    </td>
  </tr>
</table>
<table>
  <tr>
    <td align="center" width="50%"><b>Paper</b><br>
      <img src="docs/screenshots/themes-paper.png" alt="Paper theme" width="100%">
    </td>
    <td align="center" width="50%"><b>Neon</b><br>
      <img src="docs/screenshots/themes-neon.png" alt="Neon theme" width="100%">
    </td>
  </tr>
</table>
<table>
  <tr>
    <td align="center" width="50%"><b>Forest</b><br>
      <img src="docs/screenshots/themes-forest.png" alt="Forest theme" width="100%">
    </td>
    <td align="center" width="50%"><b>Lava</b><br>
      <img src="docs/screenshots/themes-lava.jpg" alt="Lava theme" width="100%">
    </td>
  </tr>
</table>
<table>
  <tr>
    <td align="center" width="50%"><b>Freeze</b><br>
      <img src="docs/screenshots/themes-freeze.png" alt="Freeze theme" width="100%">
    </td>
    <td align="center" width="50%"><b>Windows 95</b><br>
      <img src="docs/screenshots/themes-win95.jpg" alt="Windows 95 theme: a teal page with a taskbar and Start button" width="100%">
    </td>
  </tr>
</table>
<table width="50%">
  <tr>
    <td align="center" width="100%"><b>Glass</b><br>
      <img src="docs/screenshots/themes-glass.jpg" alt="Glass theme" width="100%">
    </td>
  </tr>
</table>

Nothing in a look blocks clicks or obscures text: Terminal's rain, Freeze's snow and Forest's scroll-grown plants sit *behind* the content, pause or hide when off-screen or tabbed away, and respect `prefers-reduced-motion`. Palettes and fonts live in `src/themes.ts`, the Astryx themes in `src/theme.ts` and the per-look rules in `src/vibes.css`.

## Design and motion

- **Palette.** One file, `src/palette.ts`, drives the page background, cards, borders and text for light and dark. Light mode is plain white with black text (`#000` on `#fff`); dark mode is `#121212`. Each section has its own accent colour for its header and its hover state in the top bar.
- **Theme switch.** An icon button runs a droplet animation that floods the page with the next theme (adapted from [Pin UI](https://www.pinui.xyz/components/theme-switch)).
- **Smooth scroll and reveals.** [Lenis](https://lenis.darkroom.engineering/) drives scrolling from GSAP's ticker, and ScrollTrigger fades content up as it arrives.
- **Section headers.** The icon is drawn stroke by stroke and the title types out as each section scrolls into view. The first screen, which is already visible, appears at once.
- **Always starts at the top.** A refresh, the browser back button and the "Home" links all land at the very top.
- **Accessible.** Keyboard operable (the slider, the pager, popups and the map spots), focus rings, contrast above WCAG AA, labelled controls, and `prefers-reduced-motion` support.
- **Clear borders in light mode.** Cards and pills use one `--edge` variable, stronger in light mode and softer in dark, so they stay legible on white.
- **Design system.** UI built from [Astryx](https://astryx.atmeta.com/docs/getting-started) components and its neutral theme. The rules live in [`DESIGN.md`](DESIGN.md).

## Admin

Open `/admin` and sign in. Visitors can only read; every change needs a signed session token.

The admin is a full-screen dashboard with a side navigation (an icon and colour for every list, collapsible to an icon rail) and a rounded content panel. It follows the site theme (it has its own theme picker and light/dark switch), is responsive down to phones, and each list shows 5 items per page. A **Preview** button shows the matching part of the public site next to the editor, reloads after every save, and can be resized or closed. Every image field has an **Upload** button: the browser shrinks the picture, the server stores it with your content and the field gets its address.

<table>
  <tr>
    <td align="center" width="50%"><b>Admin: Sign-in</b><br>
      <img src="docs/screenshots/admin-login.jpg" alt="The admin sign-in page" width="100%">
    </td>
    <td align="center" width="50%"><b>Admin: Dashboard</b><br>
      <img src="docs/screenshots/admin-dashboard.jpg" alt="The admin dashboard: side navigation and a paginated list" width="100%">
    </td>
  </tr>
</table>
<table>
  <tr>
    <td align="center" width="50%"><b>Admin: Live preview</b><br>
      <img src="docs/screenshots/admin-preview.jpg" alt="The Memes list with the live preview of the site beside it" width="100%">
    </td>
    <td align="center" width="50%"><b>Admin: Profile editor</b><br>
      <img src="docs/screenshots/admin-profile.jpg" alt="The Profile editor with social links and the About me section" width="100%">
    </td>
  </tr>
</table>

| Collection | Edits |
| --- | --- |
| Profile | Name, headline, summary, email and social links (with logos), plus the About me photo and story, hobbies and professional interests, in four labelled sections |
| Experience, Education | Roles and schools, logos, dates, bullet points; for schools also a photo, exact address, map coordinates and the popup bio |
| Projects | Cards, summaries, stacks, highlights, screenshots |
| Skills | Groups and items |
| Achievements | Hackathons, certifications and training, with images and links |
| Travel places | Places, spots with coordinates, districts, facts, hero images and credits |
| Movies & series | Search as you type, poster and rating; import a Letterboxd diary |
| Music | One entry with six tabs: artists, genres, favourite songs, favourite albums, currently listening and songs listened to. Search [Deezer](https://developers.deezer.com/api) as you type and press Add. |
| Photography | Photos with title, type, place, date, camera and a short reflection |
| Writing | Pieces and blog posts: title, type, date, summary, text, optional outside link |
| Memes | Meme images (upload or address) with a title and caption |
| Video games, Learning | Lists with notes and tags |
| My Setup | PC parts, laptop, phones and peripherals with names, details and photos |

Everything has defaults in `src/content.ts`. Edits are stored on the server and loaded on top of them, and **Reset to default** removes an edit. The forms and the server-side validation both come from one file, [`shared/schema.json`](shared/schema.json): to make a new field editable, add it there.

## Under the hood

| Area | Choice |
| --- | --- |
| Framework | React 19, React Router 7, TypeScript |
| Build | Vite 8 |
| UI | Astryx components and `@astryxdesign/theme-neutral` |
| Motion | GSAP (ScrollTrigger) and Lenis |
| Maps | [Leaflet](https://leafletjs.com/) with Esri's grey canvas basemap |
| Music search | [Deezer](https://developers.deezer.com/api)'s free public API (no key), called from the server |
| Fonts | Self-hosted with [Fontsource](https://fontsource.org/); a theme's fonts load only when it is picked |
| Icons | Heroicons and Simple Icons |
| Server | A small dependency-free Node API (`server/`) that also runs as a Vercel function |
| Storage | A JSON file, or Upstash Redis / Vercel KV for hosts without a disk |

**Performance.** The interest pages (with the Bangladesh map and Leaflet), the Photography and Writing pages and the admin are split into chunks that load only when opened, so the main script is about 702 KB (231 KB gzipped) instead of more than 1 MB. All spot and certificate images are WebP at display size.

**Privacy and security.**

- The admin password is never stored: only a salted `scrypt` hash and a session-signing secret live in `.env` or the host's environment.
- Login attempts are rate-limited per IP, sessions expire after 4 hours (rotate `ADMIN_SESSION_SECRET` to end all of them at once), the page is served with a Content-Security-Policy, and every write is validated against the schema on the server.
- The visitor counter counts each different IP address once and stores only a salted SHA-256 hash of it, never the address itself. The `/admin` page is not counted.

## Getting started

Requires Node 20.19 or newer.

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # type-checks, then builds to dist/
npm run preview      # serve the production build
npm start            # production server: the built site and the API in one Node process
```

Set up the admin once:

```bash
ADMIN_PASSWORD='choose a password' npm run admin:setup   # writes ADMIN_PASSWORD_HASH and ADMIN_SESSION_SECRET to .env
npm run dev                                              # then open http://localhost:5173/admin
```

## Configuration

Copy `.env.example` to `.env` (or set these in your host's environment).

| Variable | Required | Purpose |
| --- | --- | --- |
| `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET` | For the admin | Created by `npm run admin:setup`. |
| `TMDB_API_KEY` | No | Better movie and series search with posters (free key from themoviedb.org). Without it, series use TVmaze and movies use Wikipedia. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | No | Where edits and visitor counts are saved on a host without a disk (Vercel's Upstash / KV integration fills these in). Without them, data goes to `data/` on disk. |
| `CONTENT_FILE` | No | Custom path for the saved edits. |
| `PORT` | No | Port for `npm start` (default 3000). |

## API

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /api/content` | Public | Edited content. |
| `POST /api/visit` | Public | Counts the caller's IP once (body `{id}` is only a sanity check); returns the total. |
| `GET /api/visitors` | Public | The unique-visitor count. |
| `POST /api/login` | Public | `{password}` → `{token}`. |
| `GET /api/session` | Token | Checks a token. |
| `PUT /api/content/:name` | Token | Saves a collection. |
| `DELETE /api/content/:name` | Token | Resets a collection to its default. |
| `GET /api/search?type=&q=` | Token | Movie or series search. |
| `GET /api/music?type=&q=` | Token | Artist, song, album or genre search (`type` is `artist`, `track`, `album` or `genre`), through Deezer. |
| `GET /api/letterboxd?user=` | Token | Imports a Letterboxd diary from its public RSS feed. |
| `POST /api/upload` | Token | Stores an uploaded image (`{data}`, a JPEG, PNG or WebP data URL) and returns its address. |
| `GET /api/img/:id` | Public | Serves an uploaded image, cached for a year. |

## Deploying

The admin needs a server, so the site cannot be hosted as static files alone.

- **Vercel.** Import the repo, set `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET`, and add an Upstash Redis (or Vercel KV) store so edits and the visitor count persist. `api/index.js` serves the API and `vercel.json` rewrites everything else to the app.
- **Any Node host with a persistent disk.** `npm run build && npm start`.

## Project structure

```
src/
  App.tsx, main.tsx          routes, theme, layout, on-demand page loading
  pages/                     ErrorPage (404, 500 and offline pages), Home, ProjectPage, Interests (travel, music, watching, games, learning, memes), Photography, Writing, Setup, shell
  admin/                     the /admin screen (side navigation, generic form editor, Profile form, image upload, movie, music and game search, live preview)
  content.ts                 built-in content        remote.ts   loads saved edits on top
  palette.ts, theme.ts       Classic's page colours and the Astryx theme builder
  themes.ts, vibes.css       all eight looks: palettes, fonts, shapes and per-look rules
  ThemePicker.tsx            3×3 theme grid (also shown in the admin through theme-controls.ts)
  CvModal.tsx                the CV maker: roles, seven formats, edit, print to one A4 page
  Win95Taskbar.tsx           the Windows 95 taskbar, Start menu, desktop icons and shutdown       BinaryRain.tsx / SnowFall.tsx
  ForestFlora.tsx            Forest's scroll-grown vines and grass
  hobby-icons.ts             icons and colours for the Outside of Work chips
  motion.ts                  Lenis + GSAP setup, direct centered anchor jumps, section-header effects
  FloatingProjects.tsx       circular 3D floating project orbit morphing into a 3×3 paginated grid
  Footer.tsx, SectionRail.tsx, ThemeToggle.tsx, visitors.ts
  theme-rain/                the theme-change animation engine
  bd-map.ts                  the 64 district shapes (generated)
server/                      API core, storage (file or Redis), adapters, production server
api/                         Vercel function
shared/schema.json           the editable-content schema used by the admin and the server
public/                      images, logos, certificates, institution, place, part and photography photos
docs/screenshots/            the pictures in this README
```

`CLAUDE.md`, `AGENTS.md` and `DESIGN.md` describe the design rules and how AI coding agents should work in this repository.

## Credits

- UI components and theme: [Astryx](https://github.com/meta/astryx) (Meta). Brand icons from [Simple Icons](https://simpleicons.org/), other icons from Heroicons.
- The theme-change animation is adapted from the Theme Switch component by [Pin UI](https://www.pinui.xyz/components/theme-switch) (see the header of `src/theme-rain/engine.ts`).
- The Travelling map uses Esri's World Light/Dark Gray Canvas basemap (tiles © Esri, HERE, Garmin, © OpenStreetMap contributors) through [Leaflet](https://leafletjs.com/). The district map was inspired by [Unseen Bangladesh](https://unseenbd.com/). Its outlines are simplified from administrative boundary data used in the AVN project; check the data provider's licence (GADM is free for non-commercial use) before reusing them.
- Photos in the Travelling popups come from [Wikimedia Commons](https://commons.wikimedia.org/) under free licences (CC BY, CC BY-SA, CC0). Each popup shows the author and licence and links to the file page. The facts are drawn from Wikipedia.
- Music search results (names, covers and pictures) come from [Deezer](https://developers.deezer.com/api)'s public API.
- Institution photos in the Education popups: Government Mohammadpur Model School and College and Dhanmondi Government Boys' High School from [Wikimedia Commons](https://commons.wikimedia.org/) (CC BY-SA); the BRAC University campus photo is from the university's own website.
- Fonts (JetBrains Mono, Inter, Fraunces, Newsreader, Space Grotesk, Lora, Nunito, Archivo) are served through [Fontsource](https://fontsource.org/) under their open licences.
- Movie and series data comes from TVmaze, Wikipedia, TMDB (optional) and Letterboxd's public feed.
- Company, school, certificate and product logos and photos (including the My Setup product images) belong to their owners and are shown to describe my work, education and equipment.

## Licence

This is a personal site. The code and content are not licensed for reuse (all rights reserved), except for the third-party parts credited above, which keep their own licences.
