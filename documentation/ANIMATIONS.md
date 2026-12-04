# Animations and 3D

All motion is custom code (CSS, requestAnimationFrame, IntersectionObserver, raw WebGL).

| Effect | File |
| --- | --- |
| Background surface that morphs between sections | `src/three/particles/formations.ts`, `src/three/scenes/BackgroundScene.ts` |
| Shaders (atmosphere, signals, intro) | `src/three/materials/shaders.ts` |
| Skill constellation, career path | `src/three/scenes/` |
| 3D surface, columns, ribbons | `src/charts/ChartControls/` |
| Letter reveal, count-up | `src/animations/text/` |
| Scroll reveal, parallax | `src/animations/scroll/` |
| Cursor ring, magnetic buttons | `src/animations/interactions/` |
| Route transition | `src/animations/transitions/` |

Brightness per section is the `energy` array in `BackgroundScene.ts`. Loops pause off screen and in
hidden tabs. With reduced motion enabled, animation is turned off and scenes draw single frames.
Resolution drops automatically if frames stay slow.
