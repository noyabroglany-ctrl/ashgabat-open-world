# Android build

## Local prerequisites

Install Unity 6000.0.23f1 in Unity Hub with Android Build Support, Android SDK & NDK Tools, and OpenJDK.

## Local Editor steps

1. Open this repository as a Unity project.
2. Allow Package Manager to resolve URP 17.0.3.
3. Run **Tools > Ashgabat Open World > Configure URP**.
4. Run **Tools > Ashgabat Open World > Create Bootstrap Scene**.
5. Run **Tools > Ashgabat Open World > Build Android ARM64 APK**.
6. The output path is `Build/Android/AshgabatOpenWorld.apk`.

The build tool selects IL2CPP, ARM64 only, Android API 26 minimum, and APK output (not AAB).

## GitHub Actions license setup

The workflow uses GameCI Unity Builder. Add a repository Actions secret:

- Name: `UNITY_LICENSE`
- Value: the full Unity license file content for an account permitted to run this Unity editor version.

Never commit license text, passwords, keystores, or signing credentials. The initial workflow produces an unsigned APK unless signing is configured separately.

## Workflow behavior

- Runs on pushes to `main` and manual dispatch.
- Uses Unity 6000.0.23f1 and Android target.
- Uploads the APK as a workflow artifact for 14 days.
- Does not publish a GitHub Release automatically.

A successful CI artifact still needs physical-device installation and runtime testing.

## Troubleshooting

- Missing/invalid `UNITY_LICENSE` prevents Unity from starting in CI.
- Confirm repository Actions settings allow workflows.
- Inspect workflow logs for license, package resolution, and Android toolchain errors.
