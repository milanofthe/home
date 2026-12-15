# milanrother.com

This is Milan Rother's personal website. It presents his work on simulation software for electromagnetic fields, circuits and dynamical systems.

The site uses SvelteKit, TypeScript and Tailwind CSS. The character grid renders text, links and framed images in the same monospace layout across the site.

## Development

Run `npm ci` and `npm run dev` to start the local server. Run `npm run check` and `npm run check-accents` to check the source and the project palette.

The project tiles and detail pages share their content in `src/lib/content/index.ts`. The biography and timeline live in `src/lib/data/content.json`. Run `npm run image-dims` after adding or replacing images. Run `npm run build` to generate the static site in `build/`.

GitHub Actions deploys the site to GitHub Pages on pushes to `main`.

## License

All rights reserved.
