# Kodular Quick Wrap (fastest APK)

Goal: wrap /web/index.html into an Android WebView app and export an APK.

## Steps
1) Create project in Kodular.
2) Add a **WebViewer** component.
3) Set WebViewer.HomeUrl to a hosted URL (GitHub Pages) OR load from assets (advanced).
4) Add a Splash screen image (use assets/yggdrasil_splash.svg converted to PNG if needed).
5) Export APK.

## Easiest hosting (GitHub Pages)
- Push this repo to GitHub
- Enable Pages for /web folder (or root and set /web as site)
- Use that URL in WebViewer.HomeUrl

## Notes
- `mailto:` drafts open the device email client.
- For real submissions, replace `your-email@example.com` in web/app.js with your real email.
