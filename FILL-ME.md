# What to fill before going live

## 1. Links: one place only
Open `js/main.js`. At the very top is the `LINKS` list. Paste your URLs there:
- ruhi-live, kelvaro-live, nova-live: your 3 live demo URLs
- soundwave-live, studymate-live: your two app URLs
- youtube: your channel URL
- whatsapp: `https://wa.me/91XXXXXXXXXX` (country code + number, no + or spaces)
- email: your public email

Empty links simply do nothing, so the site never breaks while you fill them.

## 2. Images: replace the placeholders (same file names)
Put your real files in `assets/img/` with these exact names:

| File | Size | What |
|---|---|---|
| kalpa.webp | 800x1000 | Your photo (portrait) |
| ruhi-desktop.webp / ruhi-mobile.webp | 1600x1000 / 780x1688 | Ruhi Bakehouse screenshots |
| kelvaro-desktop.webp / kelvaro-mobile.webp | same | Kelvaro H1 screenshots |
| nova-desktop.webp / nova-mobile.webp | same | NOVA screenshots |
| soundwave.webp | 1600x1000 | Soundwave screenshot |
| studymate.webp | 1600x1000 | StudyMate AI screenshot |
| og.png | 1200x630 | Share card for WhatsApp/LinkedIn previews |

Use your own screenshots only. Keep each under ~150 KB (squoosh.app converts to WebP).
The hero uses the Ruhi pair. Swap `ruhi-*` for your best one if you prefer.

## 3. Contact form
In `index.html`, find `name="access_key" value=""` and paste your Web3Forms key.
Until then the form shows a friendly "message me on WhatsApp" note.

## 4. Site address (SEO)
After first deploy you will know your workers.dev address. Replace `https://YOUR-DOMAIN/` in:
`index.html` (canonical, og:url, og:image, JSON-LD x2), `robots.txt`, `sitemap.xml`.
Then submit the sitemap in Google Search Console and Bing Webmaster Tools.
Also add your YouTube URL inside `"sameAs": []` in the JSON-LD.

## 5. Quick checks before sharing
- Click every button once (Let's talk, WhatsApp, 5 live links, YouTube)
- Submit the form once and see the email arrive
- Open on your phone and on a tablet-size window
- Run Lighthouse (Chrome DevTools) and look for 90+

## Deploy
Same as your other sites: push this folder to GitHub, connect to Cloudflare.
No build step; the output directory is the folder itself.
