# Pitchcraft

[Play latest](https://gitbora1.github.io/pitchcraft/) · [v1.3.0](https://gitbora1.github.io/pitchcraft/v1.3.0.html) · [v1.2.0](https://gitbora1.github.io/pitchcraft/v1.2.0.html) · [v1.1.0](https://gitbora1.github.io/pitchcraft/v1.1.0.html) · [v1.0.0](https://gitbora1.github.io/pitchcraft/v1.0.0.html)

Fly a transport aircraft across three routes. Each versioned HTML file includes its own scripts and, starting with v1.2.0, music. Open it directly in a modern browser or use GitHub Pages.

## Flying

- Start with full throttle. W and S move the left throttle. Hold ↓ to pull at the indicated rotation speed, then release and use short corrections. ↑ pushes the nose down. Drag both levers simultaneously on a touchscreen.
- Press G to retract the gear once airborne. Aim for 170–190 kt, fly through the gold rings for five coins each and watch for gusts. The HUD shows airspeed, pitch θ, flight path γ, effective angle of attack α and gear state. The amber W reads pitch on the horizon ladder. The green aircraft symbol reads flight-path angle. The pink arc spans the signed difference between the two directions at the CG, including gust effects. The horizon scale expands during steep maneuvers.
- Extend gear with G before touchdown and give it one simulated second to lock. Arrive at less than 115 m/s with sink at most 5.5 m/s and pitch between −3° and 14°. The throttle closes automatically on touchdown. Press B to toggle wheel brakes and stop before the end of the 2,200 m runway.
- A safe stop pays 16 coins and up to 30 for short rollout. The short-roll bonus is round(30 × (1 − rollout/2200)), minimum zero. Distance runs from wheel contact to rest.
- Space pauses, R restarts, M toggles the instrumental loop. E independently mutes the engine. Turbofan pitch and volume follow throttle with a gradual spool-up and spool-down. Change the simulation speed between 1×, 1.75× (default) and 2.5×. The physics step stays at 1/120 s. Hangar settings, coins and both audio preferences use local storage.

## Dynamics lab

Admin is a sandbox. Select open loop, closed loop, both or a pinned comparison. Set reference stores the current closed-loop design and speed for this session. The signed step is a percentage of available stick travel and the duration is in simulated seconds. Solid lines and crosses show the first selection. Dashed lines and circles show the comparison. The square at the origin belongs to flight path only. Curves are deviations from trim.

The slider mass m enters only T₂ = mV/(Q S CLα), where Q = ½ρV². At fixed speed this moves the pitch-rate zero (pink diamond) at −1/T₂ and changes the angle-of-attack gain. It does not move either short-period pole. The pitch inertia, runway forces, stall estimate and trim use an independent reference mass of 190 t plus structural adjustments for wing and elevator area. Rewards are independent of m.

Use the open-loop restoring and damping derivatives Mα₀ and Mq₀, or add the two gains directly for closed loop.

    Mα = Mα₀ + Kα      Mq = Mq₀ + Kq
    ωsp = √Mα          ζ = Mq/(2ωsp)
    D(s) = s² + Mq s + Mα
    q/stk = Mα (T₂s + 1)/D(s)
    Δα/stk = Mα T₂/D(s)
    γ = θ − α          Δγ/stk = Mα/(s D(s))

The square at zero is the flight-path integrator. The real-valued ωsp and damping ratio apply to positive restoring stiffness. In flight, the game schedules these coefficients with speed, updates trim, and adds gusts, drag and low-speed effects. Admin holds speed fixed for a linear comparison. This is an illustrative game model.

## Development and releases

Run `node test.cjs` to compare the analytic outputs against numerical integration and fly all three missions through braking. Use `node release.cjs v1.3.1` with a fresh version. Commit the updated index, sources and new HTML together. Tag and push the commit. GitHub Pages serves main at the root. Preserve earlier files for permanent version links.
