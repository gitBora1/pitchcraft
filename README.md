# Pitchcraft
[Play latest](https://gitbora1.github.io/pitchcraft/) · [v1.0.0](https://gitbora1.github.io/pitchcraft/v1.0.0.html)

Open index.html locally or use the hosted game. Hold W to accelerate, S to reduce throttle. Tap ↓ to raise the nose, ↑ to lower it. Hold full thrust until rotation, then aim for about 175–185 kt and ease the throttle back. Use small pitch corrections. Space pauses and R resets. Touch controls support simultaneous inputs.

Fly through gold rings for five coins each. Touch down on the destination strip at less than 115 m/s with sink below 5 m/s and pitch between −2° and 13°. Landing pays 10 coins plus one per 5 t over 160 t of base mass. Coins and Hangar settings persist in browser storage. Admin previews independent settings at a chosen speed.

The model uses SI units, a fixed 120 Hz step, sea-level density, constant maximum thrust, simplified runway contact and post-stall lift loss. Trim is reset at 5° for each design. Elevator area changes control authority, not the fixed stabilizer area. The displayed two-state approximation holds flight path and speed fixed. The flight simulation integrates speed and flight path as well. Coefficients are illustrative and unsuitable for real flight planning.

## Release
Run `node test.cjs` and then `node release.cjs v1.0.1` with a fresh version. Commit the updated index, sources and standalone HTML together, tag the commit and push main and the tag. GitHub Pages serves main at the root. Keep previously released HTML files for stable version links.
