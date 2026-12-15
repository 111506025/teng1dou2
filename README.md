# 識聽識講，唔識寫 / Can hear it, can say it, can't write it

Interactive companion for the 校學士 capstone exhibition (X.EDU, 12/18–12/20). Visitors scan the QR code on the poster.
Hosted on GitHub Pages.

## Booth kiosk mode
Open any page with `?kiosk=1` on the booth tablet (e.g. `https://…/teng1dou2/?kiosk=1`). After 60 s untouched it asks
"還有人在嗎？" and, with no answer in 15 s, goes back to the start with a new session and default language.
`?idle=90` changes the wait; `?kiosk=0` turns it off. Not active on record.html.
