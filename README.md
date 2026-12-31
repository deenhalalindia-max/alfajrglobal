# Al Fajr Global Holdings LLC

Corporate website for Al Fajr Global Holdings LLC. Includes the animated Dubai homepage, About, Leadership, five business divisions, Contact and Enquiry.

## Run and test

Use Node.js 22 or later.

```sh
npm install
npm run build
npm test
npm start
```

`npm run build` generates `worker/index.js`, which `server.js` serves. Run it again after changing content, styles or assets. The tests use a mock database and mailer.

## Editing

- Edit company information, services and leadership profiles in `data.js`.
- Edit page templates, routing and enquiry handling in `app.js`.
- Edit styles in `style.css` and the homepage animation in `motion.js`.
- The logo, portraits and photographs are in `assets/`. Update `bundle.js` when adding assets.

## Plain HTML version

`npm run build:html` exports the site to `html-site/` for ordinary PHP web hosting. Upload the contents to `public_html`. The pages are plain HTML; `submit.php` emails the enquiries. Its sender mailbox must exist on the hosting account.

Edit the source files and export again, because each export overwrites `html-site/`.

## Hosting

The site runs as a Node.js web app. It needs no database: enquiries are sent by email.

- Install command: `npm install`
- Build command: `npm run build`
- Start command: `npm start` (entry file `server.js`)
- Environment variables: `SMTP_USER` and `SMTP_PASSWORD` (required for enquiries), plus optional `SMTP_HOST`, `SMTP_PORT` and `MAIL_TO`. See `.env.example`. The host normally sets `PORT`; the default is 3000.

Enquiries go to `MAIL_TO`, or to the address in `data.js` if it is not set. Without SMTP settings, the pages work but enquiries cannot be sent. The app does not load `.env` files automatically; locally, use `node --env-file=.env server.js`.

### Original Worker hosting

`npm run build:worker` (requires Bash) generates the Worker at `dist/server/index.js` and its manifest. Check them with `npm run validate`. That version needs a D1 database binding named `DB`.
