# Asset licenses — Visual Upgrade Stage 1

## Player character

- Generator/source: [Ara 3D Gen](https://ara3dgen.com/) — open-source character generator; generator code is MIT-licensed.
- Base human mesh, morph targets, skins and character assets: MakeHuman data, CC0.
- Motion-capture animations: CMU Graphics Lab Motion Capture Database. The generator's export bundle includes applicable credits/license notices; retain those notices when distributing the generated model.
- Character generation preset: **The Adventurer**, medium detail, game skeleton, locomotion, jump and idle animation clips.
- Runtime format: glTF 2.0 binary (.glb), generated during GitHub Actions; the generated binary is not committed to the source repository.
- Project integration: Three.js GLTFLoader and AnimationMixer.

Ara's published terms permit personal and commercial use of creations. The exact credits and notices emitted by the pinned generator version remain the authoritative asset-level record. Do not remove or replace those notices when packaging a release.

Sources:
- https://ara3dgen.com/terms/
- https://ara3dgen.com/docs/cli/
- https://ara3dgen.com/docs/exporting/
- https://ara3dgen.com/docs/engines/
- https://makehuman.org/
- https://mocap.cs.cmu.edu/
