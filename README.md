# CanteenQ – Campus Canteen Order (Progressive Web App)

Order food from the campus canteen, pick a slot, skip the queue. Installable, works offline.

**Live demo:** https://<your-username>.github.io/canteenq/

## PWA features
| Feature | Implementation |
|---|---|
| Installable | `manifest.webmanifest` (name, icons incl. maskable, `display: standalone`, shortcuts) + `beforeinstallprompt` Install button |
| Offline | `sw.js` precaches the app shell (Cache API); navigations fall back to the cached shell / `offline.html` |
| Fresh | Versioned cache, old caches deleted on `activate`, stale-while-revalidate for assets |
| Offline orders | Orders placed offline are queued and marked *synced* when the `online` event fires (demo – no backend) |
| Re-engagement | "Order ready" notification via Notification API + `registration.showNotification` |
| Responsive | Mobile-first CSS Grid/Flexbox, viewport meta, safe-area insets |
| Secure | Served over HTTPS (GitHub Pages), no third-party requests |

## Tech
HTML5 · CSS3 · Vanilla JavaScript (ES6+) · Web App Manifest · Service Worker + Cache API · localStorage · Notification API

## Run locally
```bash
python3 -m http.server 8080      # or: npx serve .
# open http://localhost:8080
```
(Service workers need `localhost` or HTTPS.)

## Deploy on GitHub Pages
Repo → Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.

## Audit (Lighthouse 11, localhost)
Performance 100 · Accessibility 100 · Best Practices 100 · SEO 100 · PWA: installable + all optimized checks pass.
Reports are in `docs/`.

## Structure
```
index.html  styles.css  app.js  sw.js  manifest.webmanifest  offline.html
icons/  screenshots/  docs/
```
