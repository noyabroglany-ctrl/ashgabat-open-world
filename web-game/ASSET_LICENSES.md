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

## Stage 2 city environment assets

- City buildings, landmark structures, road furniture, vegetation, fountain, and PBR texture maps are generated procedurally by project source code at runtime.
- The marble, polished marble, concrete, stone, asphalt and ceramic base-colour/normal/roughness/AO maps are generated from deterministic Canvas pixel patterns in `src/world/buildings/BuildingMaterials.js`; no third-party texture file or external model is downloaded.
- Procedural geometry and in-code texture patterns are original project-generated assets. No external asset license is required for these Stage 2 environment elements.
- Glass, metal, water and foliage materials are created with Three.js material classes and project-defined parameters.
- Landmark forms are original Ashgabat-inspired designs, not claimed to be accurate copies of a specific real building or monument.
- Runtime texture canvases are 128×128 pixels per map and shared through material reuse; no large external texture pack is included.
