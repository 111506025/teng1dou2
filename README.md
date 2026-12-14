# 識聽識講，唔識寫 / Can hear it, can say it, can't write it

Interactive site for the 校學士 capstone exhibition (X.EDU, 2026-12-18 – 12-20).
Visitors scan the QR code on the poster: **https://111506025.github.io/teng1dou2/**

Static site (plain HTML/CSS/JS, no build step, no dependencies to install). Answers and recordings are sent
to a Google Sheet through a Google Apps Script web app (see *Data* below).

## Data freeze (2026-12-14)
No new recordings are being added. The published set is final:

- **532 clips, 29 speakers** (S1–S30; S16 has no public clips), in `audio/clips/<word>/<speaker>.mp3`, listed in `audio/manifest.js`.
- Cut-offs: batch 1 = S1–S25 (12/5), batch 2 = S26–S29 (12/8), batch 3 = S30 (12/12).
- Response data for the charts was closed 12/11 (last response used: 12/9). The site still sends answers
  to the Sheet during the exhibition; those rows come after the cut-off.
- The review pipeline (labels, review results, export_site.py, make_charts.py) lives in the private
  `teng1dou2-review` folder on the author's computer, not in this repo.

Tag `data-freeze-2026-12-14` marks this state.

## Pages
| File | What it is |
|---|---|
| `index.html` + `app.js`, `content.js` | Main site (the exhibition's core): five short steps on hearing vs writing Cantonese |
| `transcribe.html` + `transcribe.js` | 聽一聽，寫下來: listen to real voices, write down what you hear |
| `native.html` + `native.js` | 像不像母語者？: unlabelled voices, judge which sound native and why |
| `record.html` + `record.js` | 幫我錄個音: recording page for contributors (closed for new data, still works) |
| `about.js`, `share.js`, `shared.js`, `kiosk.js`, `script.js` | About box, share/“還想玩嗎？” links, saving, kiosk mode |
| `vendor/opencc-t2cn.js` | Traditional → Simplified for the 简 switch (OpenCC, Apache-2.0) |
| `fonts/` | Atkinson Hyperlegible (OFL) |
| `apps-script/sheet-script.gs` | Source of the Google Apps Script that receives answers (copy only; the live one runs in Google) |

All interface text (中／简／EN), words and settings are in `content.js`. `SITE.nativeJudge` configures the
native page (number of voices, exclusions, each non-native speaker's L1 tonal/non-tonal).

## Run locally
Any static server, from the repo folder:

```
python -m http.server 8000
```

then open http://localhost:8000/. (Opening `index.html` straight from the file system blocks audio on some browsers.)

## Deploy (GitHub Pages)
Settings → Pages → *Build and deployment*: Source **Deploy from a branch**, branch **main**, folder **/ (root)**.
The `.nojekyll` file keeps Pages from running Jekyll. Every push to `main` goes live within a minute or two.
The repo name must stay `teng1dou2`, or the poster QR code stops matching.

## Data (Google Sheet)
`SITE.saveEndpoint` in `content.js` is the Apps Script web-app URL. The script writes:

- answers → tab `responses` (time, session, interface, cantonese_level, step, item, answer)
- recordings → Drive folder “teng1dou2 recordings” + tab `recordings`
- failures → tab `errors`

To change the script: paste the new version into the Apps Script editor, then Deploy → Manage deployments →
edit → Version: New version → Deploy. This keeps the same URL, so `content.js` doesn't change.
Empty `saveEndpoint` and the site works the same without saving anything.

Analysis notes: for `native-judge`, take the last row per session + voice (a changed pick adds a row).
Row types per page: transcribe (`transcribe`, `transcribe-method`, `transcribe-order`, `transcribe-hanzi`,
`romanisation`), native (`native-set`, `native-judge`, `native-why`, `native-why-text`, `native-mirror`,
`romanisation`), all pages (`thoughts`).

## Booth kiosk mode
Add `?kiosk=1` on the booth tablet, e.g. `https://111506025.github.io/teng1dou2/?kiosk=1`. After 60 s untouched
it asks “還有人在嗎？” and, with no answer in 15 s, goes back to the start with a new session and default language.
`?idle=90` changes the wait; `?kiosk=0` turns it off. Not active on `record.html`.

## Wording
「懶音」 always appears in quotes in user-facing text.
