<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/b3c14773-6346-4b56-93ee-bf381bb582b0

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Segurança e privacidade

O app é usado por crianças. Antes de publicar, leia [docs/SEGURANCA-E-LGPD.md](docs/SEGURANCA-E-LGPD.md):
ele explica as regras do Firestore, o consentimento parental e os marcadores que precisam ser
preenchidos em `src/legal.ts`.
