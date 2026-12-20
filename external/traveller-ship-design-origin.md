# Traveller Ship Design — upstream source copy

This is a pinned source copy of [Doomy66/Traveller-Ship-Design](https://github.com/Doomy66/Traveller-Ship-Design), kept in its own directory within Traveller Tools.

- **Source directory:** [traveller-ship-design/](./traveller-ship-design/)
- **Upstream revision:** [`2a4650924fd51b7e4d452f48fccba71ae20449cb`](https://github.com/Doomy66/Traveller-Ship-Design/commit/2a4650924fd51b7e4d452f48fccba71ae20449cb)
- **Copy recorded:** December 19, 2026
- **Original running application:** https://doomy66.github.io/Traveller-Ship-Design/

The upstream files are preserved byte for byte, including their original README, rule references, tests, build configuration, licenses and attribution. Future updates should be compared with the pinned revision before replacing this snapshot.

## Project boundary

This copy is a separate application with its own engine, interface, file format and build. Keep it independent from the custom `tools/ship-builder/` tool; the two applications must not be combined.

## License and attribution

The code uses the **PolyForm Noncommercial License 1.0.0**, with the required notice **Copyright 2026 Steve Burrows**. Keep [LICENSE.md](./traveller-ship-design/LICENSE.md) and its notices with copies or derivatives.

The bundled floor-plan symbols retain their **CC BY-NC 4.0** attribution to Robert Pearce and Eric B. Smith. The Tabler icon retains its **MIT** license. Their original notice files remain in the source tree.

## Build and run

Use Node.js 24, matching the upstream deployment workflow:

```sh
cd external/traveller-ship-design
npm ci
npm test
npm run dev
```

For a production build, run `npm run build`; Vite writes the compiled application to `dist/`. The original README describes the designer and its file format.

## Copy verification

The source snapshot contains 312 tracked files. Each copied file is checked against the upstream Git blob hash, and the copied subtree is checked against the upstream tree. The upstream [test and deployment run](https://github.com/Doomy66/Traveller-Ship-Design/actions/runs/49330007902) for this exact revision completed successfully. This is a source snapshot; any later application changes need their own tests.
