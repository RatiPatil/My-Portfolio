# Ratikant Patil · Java Full Stack Developer

[Live portfolio](https://ratikantpatil.netlify.app/) · [Resume (PDF)](https://ratikantpatil.netlify.app/resume/Ratikant_Patil_Resume.pdf)

A single-page portfolio with project summaries, an accessible resume download and direct contact links. The project illustrations are original interface mockups with sample data. Codovate and PharmaSafe have live demo links. The other projects link to their source repositories.

## Local development

Use Node.js 22 or newer. No dependencies, API keys or installation step are required.

- Run `npm run dev` and open [the local preview](http://127.0.0.1:4173).
- Run `npm test` to check syntax, build and validate the published files, links and host configuration.
- Run `npm run build` to rebuild after editing. Restart the preview when adding files.

## Editing and deployment

Edit portfolio content in `index.html`, presentation in `src/index.css` and interactions in `src/main.js`. The portrait and resume live in `public/`. The included DM Sans and Manrope fonts are distributed with their licenses under `public/fonts/`.

Netlify and Vercel use the same build command and publish only `dist/`. Both configurations include redirects from the previous page paths and security headers. Use [the security policy](SECURITY.md) for reporting issues.

The technology icons come from [Devicon](https://github.com/devicons/devicon) under its [MIT license](public/icons/LICENSE.txt). The site uses the original headshot and a responsive SVG clip path.

The GitHub workflow additionally runs Chrome checks at five viewport widths with Playwright Core. It checks navigation, motion preferences, project dialogs and the resume download, then saves screenshots for three days. The separate external link check is informational.
