# Nihal Rahoof

Personal portfolio for Muhammed Nihal C. The site runs in the browser, with local scripts, fonts, illustrations and résumé. Relative links support both a domain root and a repository path such as `/Portfolio_NR/`.

## Publish on GitHub Pages

1. Extract `Portfolio-GitHub-Pages.zip` and commit the contents at the repository root. Keep `index.html`, `.nojekyll`, the other HTML files and `assets/` together.
2. Open **Settings → Pages** and select **Deploy from a branch**.
3. Choose the branch containing the files, typically **main**, select **/(root)** and save.

The archive contains a compiled Three.js bundle, so GitHub Pages can serve it directly. The old HTML addresses forward to the corresponding sections. The contact form opens a draft in the visitor’s email app, where they can review and send it.

[GitHub Pages publishing guidance](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Interactions

- Turn the blue response dial on the homepage by dragging its rim, or drag upward from the center. The oscilloscope and LED meter respond to the gain setting independently of terrain. Press the on-screen keys or use 1, 2 and 3 with the controller focused. Drag to tilt and press Home to reset the angle.
- Scroll through Projects in either direction. The four simulations show a pool detection and rescue mechanism, an adaptive vehicle controller on an incline, a neighborhood foot traffic map and a battery fault isolation sequence. Drag sideways or focus a model and use the left and right arrow keys to inspect it. Turn the PULSE winch to raise the platform, change the incline with the side wheel, drag the map pin between sites or flip the battery disconnect. Scroll to resume the automatic sequence. All 21 projects follow immediately with their 3D illustrations and details expanded. Drag a miniature sideways to operate its moving parts. Search and category filters are optional. Short screens and reduced motion layouts show the four illustrated entries in sequence without pinning.
- Scroll through Experience or select a role to switch between the autonomous vehicle and on-board charger illustrations. Adjust the roof scanner speed and the charger PWM duty cycle on the models. Focus a highlighted control and use arrow keys, Home or End to adjust it from the keyboard.
- In About, drag the photo badge and release it to swing. Click or press Enter to flip it.
- The motion follows the system’s reduced motion preference. Browsers without WebGL 2 show local WebP illustrations. All 3D assemblies, software interfaces and signal traces are conceptual illustrations. They use simulated data.

## Edit and test

Use the full source folder for development. The deployment ZIP contains only the public files.

- With Python 3 and Node.js installed, run `npm ci`, then `npm start` and visit [the local preview](http://127.0.0.1:4173/).
- Edit `index.html` for profile, roles and contact information. The archive is in `assets/js/projects-data.js`. Articles, services and photo notes are in `assets/js/content.js`.
- Edit `src/workbench.js` for featured project selections, camera movement and model interactions. Featured scenes are in `src/systems.js`. Physical control parts are in `src/hardware.js`, with pointer, touch and keyboard handling in `src/controls.js`. The project index illustrations are in `src/collection.js`. Keep project IDs in sync with the models and regenerate the WebP images after changing them. After changing these files, run `npm run build` and include the updated `assets/js/workbench.min.js` when publishing.
- Run `node tests/illustrations.cjs` and `node tests/posters.cjs` to regenerate the fallback images with Google Chrome.
- With the preview running and Google Chrome installed, run `npm test` in another terminal. Run `node tests/controls.mjs` to test the interactive components with desktop mouse and simulated mobile touch gestures. Set `SITE_URL` to test another deployment path ending in a slash.

Three.js is distributed under the MIT license. Geist and IBM Plex Mono include their licenses in the fonts directory.
