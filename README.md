# Fired Arts Brand Dashboard

Next.js branding sandbox, palette reference, SVG exporter and copy generator. Saved `marketing_copy` history remains append-only; there are no update or delete actions.

## Run and validate

```sh
npm ci
npm test
npm run build
npm run dev
```

The branding tools and SVG export remain available when cloud history is unconfigured. Set the existing Firebase project's `NEXT_PUBLIC_FIREBASE_API_KEY` and `NEXT_PUBLIC_FIREBASE_PROJECT_ID` (plus the remaining Firebase web configuration fields as appropriate) to enable cloud history. Do not create another Firebase project for this app. Missing or denied history access is shown explicitly.

Generation uses server-side `GEMINI_API_KEY`. `GEMINI_MODEL` is optional and defaults to `gemini-3.5-flash-lite`; check current availability for the provider project before changing it. The provider key is sent in a header. The route validates inputs, checks provider status, handles blocked/empty responses and has a 20-second timeout. Failed generation is not a saveable copy variant. A saved variant retains the prompt and format used to generate it even after the draft fields change.

Current model and endpoint references checked December 14, 2026:
- https://ai.google.dev/gemini-api/docs/models
- https://ai.google.dev/api/generate-content
- https://firebase.google.com/docs/ai-logic/models

Tailwind CSS is compiled through the repository's PostCSS configuration. The preview backing is contextual; SVG export contains the logo itself with transparency. Clipboard feedback waits for browser success and reports failures.

Tests use synthetic prompts and mocked provider/clipboard interfaces. They do not save history, send messages or contact the AI provider. Physical print colors and the placeholder logo artwork need a separate branding review.
