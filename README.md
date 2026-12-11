# Ashgabat Open World

An original Ashgabat-inspired third-person open-world game for Android, built with Unity 6 and URP.

## Current stage

Stage 1 foundation and Stage 2 gameplay source are in the repository. The Stage 2 Unity Editor generator creates the Player prefab, placeholder Animator Controller and Player_Test scene. These generated Unity assets still require opening the project in Unity Editor.

## Requirements

- Unity 6000.0.23f1 with Android Build Support, Android SDK & NDK Tools, and OpenJDK.
- Git and an Android ARM64 device for final testing.

## Open and generate Stage 2 assets

1. Clone this repository and add the folder in Unity Hub.
2. Open with Unity 6000.0.23f1 and allow Package Manager to resolve URP.
3. Run **Tools > Ashgabat Open World > Stage 2 > Create Player Test Scene**.
4. Press Play and test keyboard controls in the Editor, then touch controls on Android.

## Android APK

Run **Tools > Ashgabat Open World > Stage 2 > Build Android ARM64 APK**. Output: Build/Android/AshgabatOpenWorld.apk.

GitHub Actions uses GameCI Unity Builder and requires the repository secret UNITY_LICENSE. See Documentation/ANDROID_BUILD.md and Documentation/STAGE_2_PLAYER_CONTROLS.md.

## Project status

See PROJECT_STATUS.md, TODO.md and CHANGELOG.md. Unity compilation, generated scene inspection, CI build, APK installation and physical-device tests must be verified before being marked complete.
