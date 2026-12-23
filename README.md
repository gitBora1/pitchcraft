# Pitchcraft

[Play latest](https://gitbora1.github.io/pitchcraft/) · [v1.2.0](https://gitbora1.github.io/pitchcraft/v1.2.0.html) · [v1.1.0](https://gitbora1.github.io/pitchcraft/v1.1.0.html) · [v1.0.0](https://gitbora1.github.io/pitchcraft/v1.0.0.html)

Fly a transport aircraft across three routes. Each versioned HTML file includes its own scripts and, starting with v1.2.0, music. Open it directly in a modern browser or use GitHub Pages.

## Flying

- Start with full throttle. W and S move the left throttle. Hold ↓ to pull at the indicated rotation speed, then release and use short corrections. ↑ pushes the nose down. Drag both levers simultaneously on a touchscreen.
- Press G to retract the gear once airborne. Aim for 170–190 kt, fly through the gold rings for five coins each and watch for gusts. The HUD shows airspeed, pitch θ, flight path γ, effective angle of attack α and gear state. The aircraft datum is amber, the flight-path marker is green and the pink angle includes local wind.
- Extend gear with G before touchdown and give it one simulated second to lock. Arrive at less than 115 m/s with sink at most 5.5 m/s and pitch between −3° and 14°. The throttle closes automatically on touchdown. Press B to toggle wheel brakes and stop before the end of the 2,200 m runway.
- A safe stop pays 10 coins plus one per 5 tonnes above 160 t and up to 30 for short rollout. The short-roll bonus is round(30 × (1 − rollout/2200)), minimum zero. Distance runs from wheel contact to rest.
- Space pauses, R restarts, M toggles the original instrumental loop. Change the simulation speed between 1×, 1.75× (default) and 2.5×. The physics step stays at 1/120 s. Hangar settings, coins and the music preference use local storage.

## Dynamics lab

Admin is a sandbox. Select open loop, closed loop, both or a pinned comparison. Set reference stores the current closed-loop design and speed for this session. The signed step is a percentage of available stick travel and the duration is in simulated seconds. Solid lines and crosses show the first selection. Dashed lines and circles show the comparison. The square at the origin belongs to flight path only. Curves are deviations from trim.

With K = ωsp², B = 2ζωsp and D₀ = s² + Bs + K, the open-loop short-period model is

    q/stk  = K(T₂s + 1)/D₀
    Δα/stk = (q/stk)/(s + 1/T₂) = K T₂/D₀
    Δγ/stk = (q/stk)/s − Δα/stk = K/(s D₀)

Closing negative pitch-rate and angle-of-attack feedback replaces D₀ with D₀ + K[Kq(T₂s + 1) + KαT₂]. The steady pitch rate under a constant command can produce a ramp in flight path. The apparent pole at −1/T₂ cancels. Stability labels refer to the short-period pair.

The game uses the numerical value m/(Q S CLα) as T₂ in seconds as specified. With dynamic pressure Q this ratio is dimensionally s²/m. A dimensional time constant would include airspeed in the numerator. Pitch inertia and stability derivatives are tuned for gameplay. Actual flight schedules the model with airspeed, adds equilibrium trim, saturation, gusts and low-speed sink, and handles runway contact separately. Admin holds speed fixed and omits these nonlinear effects. This is an illustrative game model.

## Development and releases

Run `node test.cjs` to compare the analytic outputs against numerical integration and fly all three missions through braking. Use `node release.cjs v1.2.1` with a fresh version. Commit the updated index, sources and new HTML together. Tag and push the commit. GitHub Pages serves main at the root. Preserve earlier files for permanent version links.
