# 聽得到，寫不出 / Heard it, can't write it

Interactive companion for the 校學士 capstone exhibition (X.EDU, 12/18–12/20). Visitors scan the QR code on the poster.
Static site: no backend, nothing is recorded. Hosted on GitHub Pages.

## Editing
- **Words, glosses, notes, all interface text (中／EN):** `content.js`. `app.js` doesn't need touching.
- **諧音 column:** placeholder examples. Replace with ones your students actually wrote.

## Recordings
Put files in `audio/`, named exactly as below, in `.mp3` (or change `audioExt` in `content.js`, e.g. to `m4a`).
Until a file exists, standard items use the phone's built-in Cantonese voice if it has one; 懶音 items show "錄音待補".

| Step | Files |
|---|---|
| 1 聽完寫低 | `m4goi1` `sik6faan6` `jyut6jyu5` |
| 2 六個聲調 | `si1` `si2` `si3` `si4` `si5` `si6` |
| 3 不靠注音 | `nei5hou2` `jat1cai4` `leng3` |
| 4 聽唔聽到分別 | `ngo5` `o5` `nei5` `lei5` `gwong2` `gong2` |

18 clips total. Tip: record each standalone, leave ~0.3 s silence at each end, phone voice memo is fine.
