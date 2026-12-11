using System;
using System.IO;
using AshgabatOpenWorld.CameraSystem;
using AshgabatOpenWorld.Player;
using AshgabatOpenWorld.UI;
using UnityEditor;
using UnityEditor.Animations;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.SceneManagement;
using UnityEngine.UI;

namespace AshgabatOpenWorld.Editor
{
    public static class PlayerTestSceneGenerator
    {
        private const string Root = "Assets/AshgabatOpenWorld";
        private const string ScenePath = Root + "/Scenes/Player_Test.unity";
        private const string PrefabPath = Root + "/Prefabs/Player.prefab";
        private const string ControllerPath = Root + "/Animations/PlayerAnimator.controller";
        private const string OutputPath = "Build/Android/AshgabatOpenWorld.apk";

        [MenuItem("Tools/Ashgabat Open World/Stage 2/Create Player Test Scene")]
        public static void CreatePlayerTestScene()
        {
            EnsureFolder(Root + "/Scenes");
            EnsureFolder(Root + "/Prefabs");
            EnsureFolder(Root + "/Animations");
            EnsureFolder("Assets/Settings");

            AnimatorController animatorController = CreateAnimatorController();
            GameObject prefab = CreatePlayerPrefab(animatorController);
            CreateMaterial("Test_Ground", new Color(0.72f, 0.74f, 0.70f));
            CreateMaterial("Test_Road", new Color(0.16f, 0.17f, 0.18f));
            CreateMaterial("Test_Obstacle", new Color(0.75f, 0.55f, 0.28f));

            Scene scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            CreateCube("Ground", new Vector3(0f, -0.25f, 0f), new Vector3(42f, 0.5f, 42f), "Test_Ground");
            CreateCube("Test Wall", new Vector3(0f, 1.5f, 10f), new Vector3(10f, 3f, 0.5f), "Test_Obstacle");
            CreateCube("Obstacle A", new Vector3(-4f, 0.65f, 2f), new Vector3(1.3f, 1.3f, 1.3f), "Test_Obstacle");
            CreateCube("Obstacle B", new Vector3(4f, 0.9f, 5f), new Vector3(1.5f, 1.8f, 1.5f), "Test_Obstacle");

            GameObject ramp = CreateCube("Slope Test", new Vector3(-7f, 0.8f, 2f),
                new Vector3(4f, 0.35f, 7f), "Test_Road");
            ramp.transform.rotation = Quaternion.Euler(-14f, 0f, 0f);

            for (int i = 0; i < 5; i++)
                CreateCube("Stair " + (i + 1), new Vector3(7f, 0.15f + i * 0.125f, 1.5f + i * 0.8f),
                    new Vector3(3f, 0.3f + i * 0.25f, 0.8f), "Test_Road");

            GameObject player = (GameObject)PrefabUtility.InstantiatePrefab(prefab);
            player.name = "Player";
            player.transform.position = new Vector3(0f, 0f, -5f);

            GameObject cameraObject = new GameObject("Main Camera");
            cameraObject.tag = "MainCamera";
            Camera camera = cameraObject.AddComponent<Camera>();
            camera.fieldOfView = 60f;
            camera.nearClipPlane = 0.1f;
            camera.farClipPlane = 180f;
            cameraObject.AddComponent<AudioListener>();

            CreateDirectionalLight();
            Canvas canvas = CreateCanvas();
            CreateEventSystem();
            MobileCameraInput cameraInput = CreateCameraArea(canvas.transform);
            MobileJoystick joystick = CreateJoystick(canvas.transform);
            MobileControlButton jump = CreateHoldButton(canvas.transform, "JUMP",
                new Vector2(0.82f, 0.18f), false);
            MobileControlButton run = CreateHoldButton(canvas.transform, "RUN",
                new Vector2(0.66f, 0.18f), true);
            MobileControlButton action = CreateHoldButton(canvas.transform, "ACTION",
                new Vector2(0.82f, 0.34f), false);

            PlayerMovement movement = player.GetComponent<PlayerMovement>();
            movement.joystick = joystick;
            movement.jumpButton = jump;
            movement.runButton = run;
            movement.actionButton = action;

            ThirdPersonCamera follow = cameraObject.AddComponent<ThirdPersonCamera>();
            SerializedObject cameraSerialized = new SerializedObject(follow);
            cameraSerialized.FindProperty("target").objectReferenceValue = player.transform.Find("Camera Target");
            cameraSerialized.FindProperty("touchInput").objectReferenceValue = cameraInput;
            cameraSerialized.ApplyModifiedPropertiesWithoutUndo();

            CreateHud(canvas.transform, movement);
            EditorSceneManager.SaveScene(scene, ScenePath);
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(ScenePath, true) };
            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();
            Debug.Log("Stage 2: Player_Test scene, Player prefab and placeholder animation controller created.");
        }

        [MenuItem("Tools/Ashgabat Open World/Stage 2/Build Android ARM64 APK")]
        public static void BuildAndroidArm64()
        {
            if (!File.Exists(ScenePath)) CreatePlayerTestScene();
            ConfigureAndroidPlayerSettings();
            Directory.CreateDirectory("Build/Android");
            BuildReport report = BuildPipeline.BuildPlayer(new BuildPlayerOptions
            {
                scenes = new[] { ScenePath },
                locationPathName = OutputPath,
                target = BuildTarget.Android,
                options = BuildOptions.None
            });
            if (report.summary.result != BuildResult.Succeeded)
                throw new Exception("Android build failed: " + report.summary.result);
            Debug.Log("APK created: " + Path.GetFullPath(OutputPath));
        }

        public static void BuildAndroidArm64ForCI() => BuildAndroidArm64();

        private static void ConfigureAndroidPlayerSettings()
        {
            PlayerSettings.SetApplicationIdentifier(BuildTargetGroup.Android, "com.sypayy.ashgabatopenworld");
            PlayerSettings.productName = "Ashgabat Open World";
            PlayerSettings.companyName = "Ashgabat Open World";
            PlayerSettings.SetScriptingBackend(BuildTargetGroup.Android, ScriptingImplementation.IL2CPP);
            PlayerSettings.Android.targetArchitectures = AndroidArchitecture.ARM64;
            PlayerSettings.Android.minSdkVersion = AndroidSdkVersions.AndroidApiLevel26;
            PlayerSettings.Android.targetSdkVersion = AndroidSdkVersions.AndroidApiLevelAuto;
            EditorUserBuildSettings.buildAppBundle = false;
            EditorUserBuildSettings.androidBuildSystem = AndroidBuildSystem.Gradle;
        }

        private static GameObject CreatePlayerPrefab(AnimatorController controller)
        {
            if (AssetDatabase.LoadAssetAtPath<GameObject>(PrefabPath) != null)
                AssetDatabase.DeleteAsset(PrefabPath);

            GameObject root = new GameObject("Player");
            CharacterController character = root.AddComponent<CharacterController>();
            character.height = 1.8f;
            character.radius = 0.32f;
            character.center = new Vector3(0f, 0.9f, 0f);
            character.slopeLimit = 48f;
            character.stepOffset = 0.32f;
            character.skinWidth = 0.04f;
            character.minMoveDistance = 0f;

            GameObject model = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            model.name = "Model";
            model.transform.SetParent(root.transform, false);
            model.transform.localPosition = new Vector3(0f, 0.9f, 0f);
            model.transform.localScale = new Vector3(0.72f, 0.9f, 0.72f);
            UnityEngine.Object.DestroyImmediate(model.GetComponent<Collider>());
            Animator animator = model.AddComponent<Animator>();
            animator.runtimeAnimatorController = controller;
            animator.applyRootMotion = false;

            GameObject target = new GameObject("Camera Target");
            target.transform.SetParent(root.transform, false);
            target.transform.localPosition = new Vector3(0f, 1.45f, 0f);
            GameObject ground = new GameObject("Ground Check");
            ground.transform.SetParent(root.transform, false);
            ground.transform.localPosition = new Vector3(0f, 0.08f, 0f);

            PlayerMovement movement = root.AddComponent<PlayerMovement>();
            SerializedObject movementData = new SerializedObject(movement);
            movementData.FindProperty("groundCheck").objectReferenceValue = ground.transform;
            movementData.FindProperty("groundMask").intValue = 1;
            movementData.ApplyModifiedPropertiesWithoutUndo();
            SetLayerRecursively(root, LayerMask.NameToLayer("Ignore Raycast"));
            PlayerAnimationController animationController = root.AddComponent<PlayerAnimationController>();
            SerializedObject animationData = new SerializedObject(animationController);
            animationData.FindProperty("animator").objectReferenceValue = animator;
            animationData.FindProperty("movement").objectReferenceValue = movement;
            animationData.ApplyModifiedPropertiesWithoutUndo();
            root.AddComponent<PlayerController>();

            GameObject saved = PrefabUtility.SaveAsPrefabAsset(root, PrefabPath);
            UnityEngine.Object.DestroyImmediate(root);
            return saved;
        }

        private static AnimatorController CreateAnimatorController()
        {
            if (AssetDatabase.LoadAssetAtPath<AnimatorController>(ControllerPath) != null)
                AssetDatabase.DeleteAsset(ControllerPath);
            string[] clipNames = { "Idle", "Walk", "Run", "Jump", "Fall", "Land" };
            foreach (string clipName in clipNames)
            {
                string clipPath = Root + "/Animations/" + clipName + ".anim";
                if (AssetDatabase.LoadAssetAtPath<AnimationClip>(clipPath) != null)
                    AssetDatabase.DeleteAsset(clipPath);
            }

            AnimatorController controller = AnimatorController.CreateAnimatorControllerAtPath(ControllerPath);
            controller.AddParameter("Speed", AnimatorControllerParameterType.Float);
            controller.AddParameter("Grounded", AnimatorControllerParameterType.Bool);
            controller.AddParameter("VerticalSpeed", AnimatorControllerParameterType.Float);

            AnimatorStateMachine machine = controller.layers[0].stateMachine;
            AnimatorState idle = machine.AddState("Idle");
            AnimatorState walk = machine.AddState("Walk");
            AnimatorState run = machine.AddState("Run");
            AnimatorState jump = machine.AddState("Jump");
            AnimatorState fall = machine.AddState("Fall");
            AnimatorState land = machine.AddState("Land");
            idle.motion = CreateClip("Idle", 0.90f, 0.025f);
            walk.motion = CreateClip("Walk", 0.55f, 0.07f);
            run.motion = CreateClip("Run", 0.38f, 0.11f);
            jump.motion = CreateClip("Jump", 0.65f, 0.18f);
            fall.motion = CreateClip("Fall", 0.65f, 0.035f);
            land.motion = CreateClip("Land", 0.24f, 0.10f);
            machine.defaultState = idle;

            AddFloatTransition(idle, walk, "Speed", 0.15f, true);
            AddFloatTransition(walk, idle, "Speed", 0.12f, false);
            AddFloatTransition(walk, run, "Speed", 4.2f, true);
            AddFloatTransition(run, walk, "Speed", 4.0f, false);
            AddBoolTransition(idle, jump, "Grounded", false);
            AddBoolTransition(walk, jump, "Grounded", false);
            AddBoolTransition(run, jump, "Grounded", false);
            AddFloatTransition(jump, fall, "VerticalSpeed", 0.1f, false);
            AddBoolTransition(fall, land, "Grounded", true);
            AddBoolTransition(jump, land, "Grounded", true);
            AddBoolTransition(land, idle, "Grounded", true);
            return controller;
        }

        private static AnimationClip CreateClip(string name, float duration, float amplitude)
        {
            AnimationClip clip = new AnimationClip { name = name, frameRate = 30f };
            AnimationCurve curve = new AnimationCurve(
                new Keyframe(0f, 0.9f),
                new Keyframe(duration * 0.5f, 0.9f + amplitude),
                new Keyframe(duration, 0.9f));
            clip.SetCurve(string.Empty, typeof(Transform), "localPosition.y", curve);
            clip.wrapMode = (name == "Jump" || name == "Land") ? WrapMode.Once : WrapMode.Loop;
            AssetDatabase.CreateAsset(clip, Root + "/Animations/" + name + ".anim");
            return clip;
        }

        private static void AddFloatTransition(AnimatorState from, AnimatorState to,
            string parameter, float threshold, bool greater)
        {
            AnimatorStateTransition transition = from.AddTransition(to);
            transition.hasExitTime = false;
            transition.duration = 0.12f;
            transition.AddCondition(greater ? AnimatorConditionMode.Greater : AnimatorConditionMode.Less,
                threshold, parameter);
        }

        private static void AddBoolTransition(AnimatorState from, AnimatorState to,
            string parameter, bool value)
        {
            AnimatorStateTransition transition = from.AddTransition(to);
            transition.hasExitTime = false;
            transition.duration = 0.1f;
            transition.AddCondition(value ? AnimatorConditionMode.If : AnimatorConditionMode.IfNot, 0f, parameter);
        }

        private static Canvas CreateCanvas()
        {
            GameObject go = new GameObject("Mobile UI", typeof(Canvas), typeof(CanvasScaler), typeof(GraphicRaycaster));
            Canvas canvas = go.GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            CanvasScaler scaler = go.GetComponent<CanvasScaler>();
            scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scaler.referenceResolution = new Vector2(1080f, 1920f);
            scaler.matchWidthOrHeight = 0.5f;
            return canvas;
        }

        private static void CreateEventSystem()
        {
            new GameObject("EventSystem", typeof(EventSystem), typeof(StandaloneInputModule));
        }

        private static void CreateDirectionalLight()
        {
            GameObject lightObject = new GameObject("Directional Light");
            Light light = lightObject.AddComponent<Light>();
            light.type = LightType.Directional;
            light.intensity = 1.1f;
            lightObject.transform.rotation = Quaternion.Euler(50f, -30f, 0f);
        }

        private static void SetLayerRecursively(GameObject item, int layer)
        {
            item.layer = layer;
            foreach (Transform child in item.transform)
                SetLayerRecursively(child.gameObject, layer);
        }

        private static MobileJoystick CreateJoystick(Transform parent)
        {
            GameObject go = CreateUiObject("Joystick Base", parent);
            RectTransform rect = go.GetComponent<RectTransform>();
            rect.anchorMin = rect.anchorMax = new Vector2(0.16f, 0.19f);
            rect.sizeDelta = new Vector2(230f, 230f);
            go.AddComponent<Image>().color = new Color(0.08f, 0.1f, 0.13f, 0.58f);
            MobileJoystick joystick = go.AddComponent<MobileJoystick>();

            GameObject handle = CreateUiObject("Joystick Handle", go.transform);
            RectTransform handleRect = handle.GetComponent<RectTransform>();
            handleRect.anchorMin = handleRect.anchorMax = new Vector2(0.5f, 0.5f);
            handleRect.sizeDelta = new Vector2(100f, 100f);
            handle.AddComponent<Image>().color = new Color(0.8f, 0.85f, 0.9f, 0.7f);

            SerializedObject data = new SerializedObject(joystick);
            data.FindProperty("background").objectReferenceValue = rect;
            data.FindProperty("handle").objectReferenceValue = handleRect;
            data.ApplyModifiedPropertiesWithoutUndo();
            return joystick;
        }

        private static MobileControlButton CreateHoldButton(Transform parent, string label, Vector2 anchor, bool larger)
        {
            GameObject go = CreateUiObject(label + " Button", parent);
            RectTransform rect = go.GetComponent<RectTransform>();
            rect.anchorMin = rect.anchorMax = anchor;
            rect.sizeDelta = larger ? new Vector2(150f, 110f) : new Vector2(135f, 110f);
            go.AddComponent<Image>().color = new Color(0.06f, 0.08f, 0.12f, 0.72f);
            MobileControlButton button = go.AddComponent<MobileControlButton>();
            CreateText(label, go.transform, 26, TextAnchor.MiddleCenter);
            return button;
        }

        private static MobileCameraInput CreateCameraArea(Transform parent)
        {
            GameObject go = CreateUiObject("Camera Touch Area", parent);
            RectTransform rect = go.GetComponent<RectTransform>();
            rect.anchorMin = new Vector2(0.48f, 0.35f);
            rect.anchorMax = new Vector2(1f, 1f);
            rect.offsetMin = Vector2.zero;
            rect.offsetMax = Vector2.zero;
            Image image = go.AddComponent<Image>();
            image.color = new Color(1f, 1f, 1f, 0.001f);
            image.raycastTarget = true;
            return go.AddComponent<MobileCameraInput>();
        }

        private static void CreateHud(Transform parent, PlayerMovement movement)
        {
            GameObject hud = CreateUiObject("HUD", parent);
            RectTransform rect = hud.GetComponent<RectTransform>();
            rect.anchorMin = rect.anchorMax = new Vector2(0f, 1f);
            rect.pivot = new Vector2(0f, 1f);
            rect.anchoredPosition = new Vector2(24f, -24f);
            rect.sizeDelta = new Vector2(280f, 100f);

            Text fps = CreateText("FPS: --", hud.transform, 26, TextAnchor.UpperLeft);
            RectTransform fpsRect = fps.rectTransform;
            fpsRect.anchorMin = new Vector2(0f, 1f);
            fpsRect.anchorMax = new Vector2(1f, 1f);
            fpsRect.pivot = new Vector2(0f, 1f);
            fpsRect.sizeDelta = new Vector2(280f, 40f);
            hud.AddComponent<FPSCounter>().SetLabel(fps);

            Text state = CreateText("State: Idle", hud.transform, 24, TextAnchor.UpperLeft);
            RectTransform stateRect = state.rectTransform;
            stateRect.anchorMin = new Vector2(0f, 1f);
            stateRect.anchorMax = new Vector2(1f, 1f);
            stateRect.pivot = new Vector2(0f, 1f);
            stateRect.anchoredPosition = new Vector2(0f, -42f);
            stateRect.sizeDelta = new Vector2(280f, 40f);
            PlayerStateHUD stateHud = hud.AddComponent<PlayerStateHUD>();
            SerializedObject stateData = new SerializedObject(stateHud);
            stateData.FindProperty("player").objectReferenceValue = movement;
            stateData.FindProperty("stateLabel").objectReferenceValue = state;
            stateData.ApplyModifiedPropertiesWithoutUndo();

            GameObject pause = CreateUiObject("Pause Button", parent);
            RectTransform pauseRect = pause.GetComponent<RectTransform>();
            pauseRect.anchorMin = pauseRect.anchorMax = new Vector2(0.93f, 0.94f);
            pauseRect.sizeDelta = new Vector2(130f, 76f);
            pause.AddComponent<Image>().color = new Color(0.05f, 0.07f, 0.1f, 0.75f);
            Button pauseButton = pause.AddComponent<Button>();
            CreateText("PAUSE", pause.transform, 22, TextAnchor.MiddleCenter);

            GameObject panel = CreateUiObject("Pause Panel", parent);
            RectTransform panelRect = panel.GetComponent<RectTransform>();
            panelRect.anchorMin = panelRect.anchorMax = new Vector2(0.5f, 0.5f);
            panelRect.sizeDelta = new Vector2(520f, 360f);
            panel.AddComponent<Image>().color = new Color(0.02f, 0.03f, 0.05f, 0.94f);
            Text title = CreateText("PAUSED", panel.transform, 42, TextAnchor.MiddleCenter);
            title.rectTransform.anchoredPosition = new Vector2(0f, 80f);

            GameObject resume = CreateUiObject("Resume Button", panel.transform);
            RectTransform resumeRect = resume.GetComponent<RectTransform>();
            resumeRect.anchorMin = resumeRect.anchorMax = new Vector2(0.5f, 0.5f);
            resumeRect.anchoredPosition = new Vector2(0f, -55f);
            resumeRect.sizeDelta = new Vector2(260f, 90f);
            resume.AddComponent<Image>().color = new Color(0.16f, 0.42f, 0.25f, 1f);
            Button resumeButton = resume.AddComponent<Button>();
            CreateText("RESUME", resume.transform, 28, TextAnchor.MiddleCenter);

            GamePauseController pauseController = new GameObject("Pause Controller").AddComponent<GamePauseController>();
            SerializedObject pauseData = new SerializedObject(pauseController);
            pauseData.FindProperty("pausePanel").objectReferenceValue = panel;
            pauseData.FindProperty("pauseButton").objectReferenceValue = pauseButton;
            pauseData.FindProperty("resumeButton").objectReferenceValue = resumeButton;
            pauseData.ApplyModifiedPropertiesWithoutUndo();
            panel.SetActive(false);
        }

        private static GameObject CreateUiObject(string name, Transform parent)
        {
            GameObject go = new GameObject(name, typeof(RectTransform));
            go.transform.SetParent(parent, false);
            return go;
        }

        private static Text CreateText(string value, Transform parent, int size, TextAnchor alignment)
        {
            GameObject go = CreateUiObject(value + " Text", parent);
            RectTransform rect = go.GetComponent<RectTransform>();
            rect.anchorMin = Vector2.zero;
            rect.anchorMax = Vector2.one;
            rect.offsetMin = Vector2.zero;
            rect.offsetMax = Vector2.zero;
            Text text = go.AddComponent<Text>();
            text.text = value;
            text.font = Resources.GetBuiltinResource<Font>("Arial.ttf");
            text.fontSize = size;
            text.alignment = alignment;
            text.color = Color.white;
            text.raycastTarget = false;
            return text;
        }

        private static GameObject CreateCube(string name, Vector3 position, Vector3 scale, string materialName)
        {
            GameObject cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
            cube.name = name;
            cube.transform.position = position;
            cube.transform.localScale = scale;
            cube.GetComponent<Renderer>().sharedMaterial =
                AssetDatabase.LoadAssetAtPath<Material>("Assets/Settings/" + materialName + ".mat");
            return cube;
        }

        private static void CreateMaterial(string name, Color color)
        {
            string path = "Assets/Settings/" + name + ".mat";
            if (AssetDatabase.LoadAssetAtPath<Material>(path) != null) return;
            Shader shader = Shader.Find("Universal Render Pipeline/Lit");
            if (shader == null) shader = Shader.Find("Standard");
            AssetDatabase.CreateAsset(new Material(shader) { color = color }, path);
        }

        private static void EnsureFolder(string path)
        {
            if (AssetDatabase.IsValidFolder(path)) return;
            string parent = Path.GetDirectoryName(path).Replace("\\", "/");
            string folder = Path.GetFileName(path);
            if (!AssetDatabase.IsValidFolder(parent)) EnsureFolder(parent);
            AssetDatabase.CreateFolder(parent, folder);
        }
    }
}