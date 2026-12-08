# BuildFlow ERP — Demo Site

Presented by Parable Pixel Media. This is a fictional demonstration, not a production ERP.

## Run locally

Install Node.js 20+ and then execute:

```bash
npm install
npm run dev
```

## Build for Cloudflare Pages

```bash
npm run build
```

Output folder: `dist/`.

## Cloudflare Pages: Direct Upload (fastest)

1. Run `npm install` then `npm run build`.
2. Open https://dash.cloudflare.com and go to Workers & Pages.
3. Create a Pages application with Direct Upload / Upload assets.
4. Upload the contents of the `dist` folder, or a ZIP of its contents.
5. Publish. Cloudflare assigns a `*.pages.dev` URL.

## Cloudflare Pages: GitHub connection (easier updates)

Push the project source to a GitHub repository, connect the repository under Cloudflare Pages, and set:

- Framework: React (Vite) / Vite
- Build command: `npm run build`
- Build output directory: `dist`

## Demo caveats

- Uses browser localStorage for demo changes; each browser keeps its own data.
- Role switching is only a demonstration, not secure authorization.
- Financial figures and project records are synthetic; there are no live banking or government integrations.
- For a real deployment with customer information, payments or approvals, implement backend authorization, database, security testing, and accounting reconciliation.
