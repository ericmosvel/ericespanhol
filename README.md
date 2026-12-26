# Espanhol — publication

Set `SITE_URL` to the final HTTPS origin (no path) in the build environment or
`.env.production`, then run `npm run build`. This generates canonical links,
absolute social image URLs and `/sitemap.xml` advertised by `/robots.txt`.
Without a configured origin, static preview builds omit these domain-dependent
signals. Local development uses the dev server origin for preview.

The sitemap includes the homepage, `/explore/` and published MDX articles.
The diagnostic preview and 404 are excluded. Serve `dist/404.html` with HTTP
status 404 for missing URLs. Submit the deployed sitemap in Google Search Console.

### Site settings

Copy `.env.example` to `.env.production` and fill in the confirmed public values.
Restart the dev server after editing `.env`; rebuild for deployment. Defaults and
validation live in `src/config/site.ts`. Never store secrets in `PUBLIC_` settings.

- `PUBLIC_BRAND_NAME` updates both headers, the footer and the SEO site name.
- `PUBLIC_WHATSAPP` takes 8–15 digits including the country code, without `+`
  or spaces. It enables both plan links and adds the WhatsApp footer link.
- `PUBLIC_CONTACT_EMAIL` and `PUBLIC_INSTAGRAM_URL` add optional footer links.
- `PUBLIC_PRIVACY_URL` and `PUBLIC_TERMS_URL` accept HTTPS URLs or paths starting
  with `/`. Unconfigured links are omitted.
- `PUBLIC_DIAGNOSTIC_URL` switches all four CTAs to the live test. Leave blank
  until the test and its availability message are verified. The built-in
  `/teste-de-espanhol/` route remains a non-indexed preview.

## Astro Starter Kit: Basics

```sh
npm create astro@latest -- --template basics
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
│   └── favicon.svg
├── src
│   ├── assets
│   │   └── astro.svg
│   ├── components
│   │   └── Welcome.astro
│   ├── layouts
│   │   └── Layout.astro
│   └── pages
│       └── index.astro
└── package.json
```

To learn more about the folder structure of an Astro project, refer to [our guide on project structure](https://docs.astro.build/en/basics/project-structure/).

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
