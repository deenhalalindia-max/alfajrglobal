# Al Fajr Global Holdings LLC

Corporate website for Al Fajr Global Holdings LLC. Includes the animated Dubai homepage, About, Leadership, five business divisions, Contact and Enquiry.

## Build and verify

Use Node.js 22 or later and Bash. No external packages are required.

```sh
npm run build
npm run validate
npm test
```

The build generates the Worker entry point at `dist/server/index.js` and the hosting manifest at `dist/.openai/hosting.json`. The tests use a mock database.

## Editing

- Edit company information, services and leadership profiles in `data.js`.
- Edit page templates, routing and enquiry handling in `app.js`.
- Edit styles in `style.css` and the homepage animation in `motion.js`.
- The logo, portraits and photographs are in `assets/`. Update `bundle.js` when adding assets.

## Hosting

This is a server-side JavaScript Worker. The enquiry endpoint needs a D1 database binding named `DB`. It creates the enquiries table on first submission and stores submissions there. The repository contains no enquiry records or credentials.

The hosting manifest identifies the original private site. Pushing changes to GitHub does not deploy them to that site. Static GitHub Pages hosting alone cannot run the Worker or store enquiries.
