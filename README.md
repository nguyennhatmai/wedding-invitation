# Mai & Quang — wedding invitation

Vietnamese-first (VI/EN) wedding invitation with an envelope opening, a scratch-to-reveal photo,
a timeline, an RSVP form saved to a Google Sheet, and walking pets.

**Live:** https://nguyennhatmai.github.io/wedding-invitation/?v=b (bride) · [?v=g](https://nguyennhatmai.github.io/wedding-invitation/?v=g) (groom)

## URL variants

| Query | Meaning |
|-------|---------|
| `?v=b` (default) | Bride's side: "M & Q", burgundy envelope, reception 10:00 at 130 QL21A, Thôn 4, Hòa Lạc |
| `?v=g` | Groom's side: "Q & M", coral envelope, ceremony 16:30 at Thôn 7, Hòa Lạc, groom's family listed first |
| `&a=p` | Formal wording for parents' guests ("quý khách" instead of "bạn"); combine with either side |
| `&x=anh` | Replaces "bạn" everywhere in the Vietnamese copy (e.g. anh, chị, em, anh chị); friends wording only, ignored with `a=p` |
| `&w=chúng em` | Replaces "chúng mình" everywhere, keeping caps ("CHÚNG MÌNH SẮP KẾT HÔN" → "CHÚNG EM SẮP KẾT HÔN"); friends wording only |
| `&game=1` / `&game=0` | Cat game: `1` brings the first pet ~3 s after the photo is revealed (even with reduced motion); `0` turns it off. Default: a pet visits every 18–45 s, triple-tap to summon |
| `&to=Tên` | Replaces "MỘT LỜI MỜI TỪ TRÁI TIM" above the envelope with "Kính mời Tên" (parents: "Trân trọng kính mời Tên") / "Dear Tên", e.g. `?v=b&to=Anh%20Minh%20%26%20Chị%20Lan` |

The variant is set on `<html data-version>` by an inline script in `<head>` (so CSS can theme before paint);
the copy is then swapped by `js/variants.js`.

## Structure

```
wedding-invitation/
├── public/                     # The static site (everything a browser loads)
│   ├── index.html              # Markup: shared by both variants
│   ├── admin.html              # Guest list + personalised link generator (css/admin.css, js/admin.js)
│   ├── css/style.css           # All styles; groom theme via html[data-version="g"]
│   ├── js/
│   │   ├── config.js           # RSVP_ENDPOINT: the Google Apps Script web-app URL
│   │   ├── variants.js         # ?v= / ?a= copy, times, venue, envelope art, calendar links
│   │   ├── invitation.js       # Envelope open, scratch-to-reveal canvas, VI/EN toggle, "open again"
│   │   ├── rsvp.js             # RSVP submit to RSVP_ENDPOINT + scroll-in animations
│   │   └── pets.js             # Visiting-cat easter egg (triple-tap to summon, tap to feed)
│   ├── assets/
│   │   ├── fonts/              # WeddingSerif / Italic / Slanted / Antique (URW, see FONT-LICENSE-URW.txt)
│   │   ├── images/             # Couple photos, envelope pieces, floral frame, scratch covers
│   │   └── pets/               # Walking sprite frames, footer walk, visit GIFs, paw guide
│   └── calendar/               # wedding.ics (bride), wedding-groom.ics (groom)
├── .github/workflows/pages.yml # Deploys public/ to GitHub Pages on every push to main
├── rsvp-sheet/                 # Google Apps Script that appends RSVPs to a Sheet (+ setup steps)
├── server/                     # Legacy Cloudflare backend from the original site (not used by Pages)
│   ├── worker.js               # Cloudflare Worker: serves bundled assets + POST /api/rsvp
│   └── database.js             # Inserts an RSVP into D1 (binding: DB)
├── db/schema.ts                # Drizzle schema: rsvps(id, name, attendance, guests, created_at)
├── drizzle/                    # SQL migrations generated from the schema
├── build.mjs                   # Bundles public/** into dist/server/assets.js, copies the Worker
└── .openai/hosting.json        # Original ChatGPT Sites config (project id + D1 binding)
```

## Page sections (top to bottom)

1. **Header**: monogram + VI/EN language toggle
2. **Envelope cover** (`#cover`): tap the wax seal to open
3. **Card** (`#card`): scratch canvas over the couple photo, then names, both families, date (solar + lunar), time
4. **Our story** (`.about-section`): photo + short text
5. **Details** (`.details`): when / where, Google Calendar, .ics download, directions
6. **Timeline** (`.timeline-section`): 4 steps, times differ per variant
7. **RSVP** (`.rsvp-section`): name, attending yes/no, party size 1–10, honeypot field
8. **Footer**: sign-off + walking cats & Pomeranian

Text is bilingual inline: each string is `<span class="vi">…</span><span class="en">…</span>`, and
`body[data-lang]` hides the other language.

## Admin: guest links

Open `/admin.html` (e.g. https://nguyennhatmai.github.io/wedding-invitation/admin.html) to enter recipients.
Each guest gets a link like `?v=b&a=p&to=Tên`; copy/share it and tick "Đã gửi" to track who has it.
The list is stored only in that browser's localStorage. Use **Xuất CSV / Nhập CSV** to back up or move it.

## Develop

```sh
npm run dev        # static preview at http://localhost:8000/?v=b  or  ?v=g
```

## Deploy (GitHub Pages)

Every push to `main` that touches `public/` deploys automatically via `.github/workflows/pages.yml`.
One-time setup: repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.

RSVPs: follow [rsvp-sheet/README.md](rsvp-sheet/README.md) once, then put the web-app URL in `public/js/config.js`.

## Legacy: Cloudflare Worker

`server/`, `db/`, `drizzle/` and `build.mjs` are the original ChatGPT Sites backend (Worker + D1).
`npm run build` still bundles `public/` into `dist/server/`, but the Worker expects `application/json`
at `/api/rsvp`, so it would need small changes to pair with the current `rsvp.js`.

## Four-chapter story timeline

The Our story section now has four clickable milestones. Each opens a native dialog with a photo gallery, captions and longer story text. Desktop uses four columns and a split gallery/story dialog; mobile uses a vertical timeline and a full-screen dialog.

Edit `public/js/story-data.js` to replace the clearly labelled sample content:
- Keep four events, each with a unique `id`.
- Set `date`, `title` and `summary` in both `vi` and `en`. Summaries should be one or two sentences.
- Put longer text in `paragraphs.vi` and `paragraphs.en`.
- Each event needs at least one item in `photos`, with `src`, translated `alt`, and an optional translated `caption`. Paths are relative to `public/index.html`.

Existing photos are reused as placeholders and do not document the sample event titles. Replace them with the actual milestone photos before sharing the finished story.

Gallery controls support thumbnails, previous/next photos, Left/Right keys and horizontal touch swipes. Escape or the close button closes the dialog and restores focus and scroll position. Previous/next chapter controls stay within the four chapters. Theme colors follow the bride/groom palette; story text updates with the VI/EN toggle.

