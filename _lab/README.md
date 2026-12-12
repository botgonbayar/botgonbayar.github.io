# Portfolio maintenance

The site is plain HTML at the repository root. GitHub Pages can serve the checked-in files without a build step. From the root, run `python3 -m http.server 8080 --bind 127.0.0.1` and visit http://127.0.0.1:8080/ for a local preview. Opening the HTML with file:// will not load the root-relative assets.

- The homepage, career page and archive live in `index.html`, `about/index.html` and `writeups/index.html`.
- To add a story, create `writeups/<slug>/index.html` and add a corresponding article in the archive. External articles can link to their original publisher. Use the existing topic names or add a filter button. The full list remains available with JavaScript disabled.
- Site styles live in `assets/site.css`. The three existing long-form writeups retain their own interactive layouts and use `assets/reading.css` for shared typography and navigation.
- The portfolio PDF can be updated by running `python3 profile.py` in `_lab` with ReportLab installed.

## Secora simulation

Run `npm ci`, `npm test`, then `npm run build` inside `_lab` using Node 22 or later. Commit the generated files under `assets/lab` alongside the source. The dependency notices ship with the bundles. The lab loads the 3D renderer only when the pass nears the viewport. The canvas alternative supports the same access checks with reduced motion, data saver or no WebGL.

The fictional employee has both Sales group membership and a direct grant to Salesforce. During transfer the group changes but the direct grant persists until reviewed. The 28 tests cover all seven resources across joining, transfer, correction and departure. This is an educational model with no real authentication, physical access or directory integration.

- `src/policy.ts` defines rules and examples. `src/main.ts` renders the review and scenario history.
- `src/pass.ts` draws the two faces of the badge. `src/scene.ts` renders the model with Three.js and uses a Rapier pendulum for the badge movement.
- `secora.blend` is the editable badge hardware. The app adds the printed faces and strap. Export glTF Binary with Y up and modifiers applied to `../assets/lab/secora.glb`. Keep the badge centered with the front facing negative Y in Blender.
- Running `model.py` with Python 3.11 and bpy 4.5.3 regenerates the original hardware and overwrites both model files. Save manual changes elsewhere before regenerating.
