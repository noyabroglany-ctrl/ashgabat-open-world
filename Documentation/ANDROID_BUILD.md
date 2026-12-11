# Android build

## Local prerequisites

Install Unity 6000.0.23f1 using Unity Hub with Android Build Support, Android SDK & NDK Tools, and OpenJDK.

## Stage 2 local Editor steps

1. Open this repository as a Unity project.
2. Allow Package Manager to resolve URP and Unity UI dependencies.
3. Run **Tools > Ashgabat Open World > Stage 2 > Create Player Test Scene**.
4. Run **Tools > Ashgabat Open World > Stage 2 > Build Android ARM64 APK**.
5. Find the output at Build/Android/AshgabatOpenWorld.apk.

The build tool selects IL2CPP, ARM64 only, Android API 26 minimum, and APK output (not AAB).

## GitHub Actions license setup

The workflow uses GameCI Unity Builder. Add a repository Actions secret:

- Name: UNITY_LICENSE
- Value: the full Unity license file content for an account permitted to run this Unity editor version.

Never commit license text, passwords, keystores, or signing credentials. The initial workflow produces an unsigned APK unless signing is configured separately.

## Workflow behavior

- Runs on pushes to main and manual dispatch.
- Uses Unity 6000.0.23f1 and Android target.
- Calls the Stage 2 Editor build method, which generates Player_Test before building.
- Uploads the APK artifact for 14 days if the build succeeds.

A workflow run failing at the Unity build step does not create an APK. Inspect the Unity Builder logs and confirm licensing, editor-version availability, package resolution, and Android modules before retrying.

A successful CI artifact still needs physical-device installation and runtime testing.
