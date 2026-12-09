# Community Vote logo

The mark is a cream **C** closed by a peach **tick** on a wine tile
(wine `#871c2a`, peach `#f8bb83`, cream `#fef3e7`; the name in espresso
`#302420`), the site's cream & wine palette. The name is set in
Newsreader 600 and outlined, so no file needs the font installed.

`preview.html` shows every file on light and cocoa backgrounds.

## Files (`export/`)

| File | Use |
| --- | --- |
| `icon.svg` | The app icon: wine rounded tile. Favicon, app icons, OG cards |
| `icon-square.svg` | Same, square corners: iOS and Android round it themselves |
| `icon-light.svg` | Cream tile, espresso C, wine tick: on cocoa or dark backgrounds |
| `mark.svg`, `mark-white.svg` | The C and tick alone, no tile |
| `logo-horizontal.svg` (`-white`) | Tile and name side by side |
| `logo-stacked.svg` (`-white`) | Tile above the name |
| `logo.svg` | The horizontal lockup on a 1024 x 512 artboard |
| `png/` | `icon-*` and `logo-*` at 16, 32, 48, 192, 512, 1024 and 2048 px |
| `web/` | Favicons, `favicon.ico`, apple-touch-icon, PWA and maskable icons |
| `google-ads/` | Logos and images for Google Ads (below) |

The site uses copies in `public/` and `app/`: `public/logo.svg` (`icon.svg`)
and `public/logo-rounded-light.svg` (`icon-light.svg`) for the `BrandLogo`
component, `public/logo-lockup-cocoa.svg` (`logo-horizontal-white.svg`) for
the cocoa header and footer, the icons in `app/layout.tsx` and
`app/manifest.ts`, and `public/icon-192.png` (the emails).

## Google Ads

Logos (upload at least one square one, the landscape one is optional):

- `logo-square-1200x1200.png`: the mark on full wine. Use this one first.
- `logo-square-white-1200x1200.png`: the rounded tile on white
- `logo-square-name-1200x1200.png`: tile and name on white
- `logo-landscape-1200x300.png`: tile and name, 4:1, on white
- `logo-landscape-transparent-1200x300.png`: the same, transparent

Images, each in Google's three ratios, all on the site's cream ground:

- `marketing-en-*`, `marketing-el-*`: the demo ballot with one option marked,
  in English and Greek (the Greek set for the Greek campaigns)
- `marketing-people-*`: the home page's illustration of neighbours voting on a
  phone, a tablet and a laptop (no words, any language)
- `marketing-communities-*`: the home page's building illustration (no words,
  any language)

Ratios: `*-1200x628.png` landscape 1.91:1, `*-1200x1200.png` square 1:1,
`*-960x1200.png` portrait 4:5.

There is no logo on the images, and the illustrations have no text: Google adds
the headline and the logo itself and advises against overlays. The ballot
images carry the ballot's own words, as a product picture.

Final URLs: `https://communityvote.app/` for English campaigns and
`https://communityvote.app/?lang=el` for Greek ones. `?lang=el` opens the
site in Greek for that visit (proxy.ts) and works on every public page, for
example `/for/buildings?lang=el`.

## Video (`export/video/`)

A 19-second animated ad in the site's look, silent, in English and Greek and
in the three shapes Google Ads and YouTube take: `community-vote-<en|el>-16x9`
(1920 x 1080), `-1x1` (1080 x 1080) and `-9x16` (1080 x 1920), each as MP4
(H.264, plays everywhere) and WebM (VP9).
Five scenes: the neighbours and the headline; a ballot marked, cast and
sealed; the result sealed, then opened; the three guarantees; the end card
with the logo, "Start your first vote free" and the address.

Upload them to YouTube (or from Google Ads, which puts them on YouTube) and add
the links to the asset group; English to the English campaign, Greek to the
Greek one. YouTube Studio's audio library can add music. Upload the MP4;
the WebM is the same video for browsers (QuickTime does not play it).

The video is one page, `tools/video/video.html`, that draws any moment of it;
`tools/video.mjs` records it frame by frame (below). The files are not in git
(about 33 MB of MP4 and 14 MB of WebM): build them when needed.

## Ad copy (Performance Max)

In the site's voice since the cream & wine redesign (November 2026). Every
line is within Google's limits: headlines 30 characters (one of them 15 or
less), long headlines and descriptions 90 (one description 60 or less),
sitelink text 25 and its two lines 35 each, callouts 25. The facts match the
site: plans, prices and limits in `lib/i18n/ui.ts`, change both together.

The Greek copy has no dollar prices (Greek visitors expect euros) and uses
sentence case, as Greek does. Campaign-level sitelinks override account-level
ones.

### English

Headlines:

- Community Vote
- One Member, One Vote
- Fully Secret Ballots
- Voting with Integrity
- Your First Vote in 3 Steps
- Results Sealed Until Close
- Start Free, No Card Needed
- Votes for HOAs and Buildings
- Private Votes for Clubs
- Elect Your Board Online
- Only Approved Members Vote
- Pay Per Vote From $19
- Printable Record for Minutes
- Vote From Any Phone
- Where Every Voice Counts

Long headlines:

- A Community Begins with a Single Voice. Run Private, Secret-Ballot Votes Online
- Important Decisions Deserve More Than a WhatsApp Group. Start Your First Vote Free
- One Member, One Vote, Secret Ballots and Results Sealed Until Voting Closes
- Built for Buildings, Clubs and Associations Where Trust Matters
- Your Community's Next Decision Starts Here. Free for Votes of Up to 15 Voters

Descriptions (the first is the short one):

- Secret ballots, approved members only, sealed results.
- Organize official votes for your community simply, securely and without confusion.
- Create your community, invite and approve members, launch the vote. Free to start.
- The system records that someone voted, never what they chose. Print the record as PDF.
- Free up to 15 voters. Pro $25 a month, Business $59, or pay once per vote from $19.

Sitelinks (text / line 1 / line 2 / final URL):

| Text | Line 1 | Line 2 | URL |
| --- | --- | --- | --- |
| Pricing | Free, Pro and Business plans | Or pay once per vote from $19 | `https://communityvote.app/pricing` |
| Secret Ballot Explained | We record that you voted | Never what you chose | `https://communityvote.app/how-anonymity-works` |
| For Buildings and HOAs | Repairs, budgets, contractors | Each approved resident votes once | `https://communityvote.app/for/buildings` |
| Compare With WhatsApp | Why chat polls fall short | Approved voters, secret ballots | `https://communityvote.app/compare` |
| See a Sample Record | What you keep after a vote | Counts, turnout and dates as PDF | `https://communityvote.app/sample-record` |
| Start Your First Vote | No card needed | Set up in a few minutes | `https://communityvote.app/register` |

Callouts:

- Secret Ballots
- Approved Members Only
- Sealed Results
- Free Up to 15 Voters
- Works on Any Phone
- Printable PDF Record
- English and Greek

### Greek

Headlines:

- Community Vote
- Ένα μέλος, μία ψήφος
- Απόλυτα μυστική ψήφος
- Ψηφοφορία με ακεραιότητα
- Πρώτη ψηφοφορία σε 3 βήματα
- Σφραγισμένα αποτελέσματα
- Δωρεάν, χωρίς κάρτα
- Ψηφοφορίες για πολυκατοικίες
- Ψηφοφορίες για συλλόγους
- Εκλέξτε το ΔΣ online
- Ψηφίζουν μόνο εγκεκριμένοι
- Δωρεάν έως 15 ψηφοφόρους
- Πρακτικό σε PDF
- Ψηφίστε από το κινητό
- Κάθε φωνή μετράει

Long headlines:

- Μια κοινότητα ξεκινά με μία φωνή. Ιδιωτικές ψηφοφορίες με μυστική ψήφο
- Οι σημαντικές αποφάσεις αξίζουν κάτι περισσότερο από μια ομάδα WhatsApp
- Ένα μέλος, μία ψήφος, μυστικά ψηφοδέλτια και αποτελέσματα σφραγισμένα ως τη λήξη
- Για πολυκατοικίες, συλλόγους και σωματεία όπου μετράει η εμπιστοσύνη
- Η επόμενη απόφαση της κοινότητάς σας ξεκινά εδώ. Δωρεάν έως 15 ψηφοφόρους

Descriptions (the first is the short one):

- Μυστική ψήφος, μόνο εγκεκριμένα μέλη, κρυφά αποτελέσματα.
- Οργανώστε επίσημες ψηφοφορίες για την κοινότητά σας, απλά, με ασφάλεια, χωρίς σύγχυση.
- Δημιουργήστε την κοινότητα, εγκρίνετε τα μέλη, ξεκινήστε την ψηφοφορία. Δωρεάν.
- Το σύστημα καταγράφει ότι κάποιος ψήφισε, ποτέ τι επέλεξε. Πρακτικό για εκτύπωση.
- Δωρεάν έως 15 ψηφοφόρους. Pro και Business για μεγαλύτερες ομάδες, ή ανά ψηφοφορία.

Sitelinks:

| Text | Line 1 | Line 2 | URL |
| --- | --- | --- | --- |
| Τιμές | Πλάνα Free, Pro και Business | Ή πληρωμή ανά ψηφοφορία | `https://communityvote.app/pricing?lang=el` |
| Πώς μένει μυστική η ψήφος | Καταγράφεται ότι ψηφίσατε | Ποτέ τι επιλέξατε | `https://communityvote.app/how-anonymity-works?lang=el` |
| Για πολυκατοικίες | Επισκευές, έξοδα, εργολάβοι | Κάθε εγκεκριμένο μέλος μία φορά | `https://communityvote.app/for/buildings?lang=el` |
| Σύγκριση με WhatsApp | Γιατί το chat δεν αρκεί | Εγκεκριμένα μέλη, μυστική ψήφος | `https://communityvote.app/compare?lang=el` |
| Δείγμα πρακτικού | Τι κρατάτε μετά την ψηφοφορία | Αποτελέσματα και συμμετοχή σε PDF | `https://communityvote.app/sample-record?lang=el` |
| Ξεκινήστε δωρεάν | Χωρίς κάρτα | Έτοιμο σε λίγα λεπτά | `https://communityvote.app/register?lang=el` |

Callouts:

- Μυστική ψήφος
- Μόνο εγκεκριμένα μέλη
- Σφραγισμένα αποτελέσματα
- Δωρεάν έως 15 ψηφοφόρους
- Λειτουργεί στο κινητό
- Πρακτικό σε PDF
- Ελληνικά και αγγλικά

## Building them again (`tools/`)

```sh
cd logos/tools && npm install --no-package-lock && cd ../..
node logos/tools/gen.mjs      # every SVG in export/
node logos/tools/render.mjs   # the PNGs in png/, web/ and the Google Ads logos
python3 logos/tools/make_ico.py logos/export/web/favicon.ico \
  logos/export/web/favicon-16.png logos/export/web/favicon-32.png logos/export/web/favicon-48.png
# The ad images take the demo ballot and the illustrations from the dev server (pnpm dev):
node logos/tools/marketing.mjs
# The videos (all six, or e.g. `en 16x9`). MP4 uses the macOS H.264 encoder
# (tools/video/mp4.swift, needs Swift); WebM uses Playwright's ffmpeg unless FFMPEG is set:
node logos/tools/video.mjs --mp4
node logos/tools/video.mjs
```

The renders use Playwright's Chromium; set `CHROMIUM_PATH` to use another
Chrome binary. Copy the results into `public/` and `app/` as listed above.
