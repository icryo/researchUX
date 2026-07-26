# Chatbot Workspace UI

A responsive chatbot interface template with a technical control-surface aesthetic. It includes a persistent composer, searchable sessions, collapsible context and response panels, keyboard navigation, and light and dark themes.

This repository is a front-end demo. The sample assistant response is generated locally so the interaction can be explored without authentication, API keys, or a backend.

## Features

- Persistent message composer
- Searchable session archive
- Pin and delete session flows
- Collapsible context and response controls
- Light and dark themes with saved preferences
- Hidden `Cmd/Ctrl + K` command palette
- Keyboard, touch, and reduced-motion support
- Responsive desktop and mobile layouts

## Quick start

Requirements: Node.js 22.13 or newer.

```bash
npm install
npm run dev
```

Open the local address shown in the terminal. Before publishing a change, run:

```bash
npm test
```

## Customize

Start with [`app/chat-config.ts`](app/chat-config.ts):

- `chatConfig` controls the product name, assistant label, model label, page metadata, and browser-storage keys.
- `demoSessions` contains all sample session content.

The main interface lives in [`app/page.tsx`](app/page.tsx). Design tokens, responsive behavior, and component styling live in [`app/globals.css`](app/globals.css).

The palette is defined near the top of `app/globals.css`. Change the light and dark theme variables there before editing individual components.

## Connect a chatbot backend

Replace the simulated response inside `submitMessage` in `app/page.tsx` with your own request. Keep these interface states:

1. Add the user message immediately.
2. Set `isThinking` while the request is in flight.
3. Append the assistant response.
4. Clear `isThinking` and surface errors in the status area.

The template intentionally does not prescribe an AI provider, authentication method, database, or session API.

## Project structure

```text
app/
  chat-config.ts   product identity and demo content
  globals.css      visual system and responsive layout
  layout.tsx       fonts and page metadata
  page.tsx         interface and local demo interactions
worker/
  index.ts         Cloudflare-compatible application entry
```

## Publish

This project uses [vinext](https://github.com/cloudflare/vinext) and produces a Cloudflare Worker-compatible build. The `.openai/hosting.json` file is intentionally unbound so a new deployment can create its own project association.

For a public GitHub repository:

1. Choose and add a license.
2. Replace the demo identity and content in `app/chat-config.ts`.
3. Add a repository screenshot or social preview after branding is final.
4. Confirm `npm test` passes.
5. Create the repository and push this directory.

GitHub can host the source repository, but this Worker build is not configured for GitHub Pages.
