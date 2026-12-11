using System;
using System.IO;
using AshgabatOpenWorld.Core;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace AshgabatOpenWorld.Editor
{
    public static class AshgabatProjectTools
    {
        private const string SceneFolder = "Assets/AshgabatOpenWorld/Scenes";
        private const string ScenePath = SceneFolder + "/Bootstrap.unity";
        private const string OutputPath = "Build/Android/AshgabatOpenWorld.apk";

        [MenuItem("Tools/Ashgabat Open World/Configure URP")]
        public static void ConfigureUrp()
        {
            EnsureFolder("Assets/Settings");

            string[] guids = AssetDatabase.FindAssets("t:UniversalRenderPipelineAsset");
            UniversalRenderPipelineAsset pipeline = null;
            if (guids.Length > 0)
            {
                string assetPath = AssetDatabase.GUIDToAssetPath(guids[0]);
                pipeline = AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>(assetPath);
            }

            if (pipeline == null)
            {
                var rendererData = ScriptableObject.CreateInstance<UniversalRendererData>();
                AssetDatabase.CreateAsset(rendererData, "Assets/Settings/AshgabatRenderer.asset");
                pipeline = UniversalRenderPipelineAsset.Create(rendererData);
                AssetDatabase.CreateAsset(pipeline, "Assets/Settings/AshgabatURP.asset");
            }

            GraphicsSettings.defaultRenderPipeline = pipeline;
            QualitySettings.renderPipeline = pipeline;
            AssetDatabase.SaveAssets();
            Debug.Log("Ashgabat Open World: URP pipeline configured.");
        }

        [MenuItem("Tools/Ashgabat Open World/Create Bootstrap Scene")]
        public static void CreateBootstrapScene()
        {
            EnsureFolder("Assets/AshgabatOpenWorld");
            EnsureFolder(SceneFolder);
            EnsureFolder("Assets/Settings");

            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

            var ground = GameObject.CreatePrimitive(PrimitiveType.Plane);
            ground.name = "Temporary Ground";
            ground.transform.localScale = new Vector3(8f, 1f, 8f);
            ground.GetComponent<Renderer>().sharedMaterial =
                CreateMaterial("Ground_Material", new Color(0.72f, 0.74f, 0.70f));

            var road = GameObject.CreatePrimitive(PrimitiveType.Cube);
            road.name = "Temporary Road";
            road.transform.position = new Vector3(0f, 0.025f, 0f);
            road.transform.localScale = new Vector3(5f, 0.05f, 45f);
            road.GetComponent<Renderer>().sharedMaterial =
                CreateMaterial("Road_Material", new Color(0.18f, 0.19f, 0.20f));

            var playerPlaceholder = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            playerPlaceholder.name = "Player Placeholder";
            playerPlaceholder.transform.position = new Vector3(2f, 1f, -4f);
            playerPlaceholder.GetComponent<Renderer>().sharedMaterial =
                CreateMaterial("Placeholder_Material", new Color(0.2f, 0.55f, 0.85f));

            var cameraObject = new GameObject("Main Camera");
            cameraObject.tag = "MainCamera";
            var camera = cameraObject.AddComponent<Camera>();
            cameraObject.transform.position = new Vector3(10f, 9f, -13f);
            cameraObject.transform.LookAt(Vector3.zero);
            camera.fieldOfView = 60f;
            cameraObject.AddComponent<AudioListener>();

            var lightObject = new GameObject("Directional Light");
            var light = lightObject.AddComponent<Light>();
            light.type = LightType.Directional;
            light.intensity = 1.1f;
            lightObject.transform.rotation = Quaternion.Euler(50f, -30f, 0f);

            var bootstrap = new GameObject("GameBootstrap");
            bootstrap.AddComponent<GameBootstrap>();

            EditorSceneManager.SaveScene(scene, ScenePath);
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(ScenePath, true) };
            AssetDatabase.SaveAssets();
            Debug.Log("Bootstrap scene created at " + ScenePath);
        }

        [MenuItem("Tools/Ashgabat Open World/Build Android ARM64 APK")]
        public static void BuildAndroidArm64()
        {
            if (!File.Exists(ScenePath))
                CreateBootstrapScene();

            ConfigureAndroidPlayerSettings();
            Directory.CreateDirectory("Build/Android");

            var options = new BuildPlayerOptions
            {
                scenes = new[] { ScenePath },
                locationPathName = OutputPath,
                target = BuildTarget.Android,
                options = BuildOptions.None
            };

            BuildReport report = BuildPipeline.BuildPlayer(options);
            if (report.summary.result != BuildResult.Succeeded)
                throw new Exception("Android build failed: " + report.summary.result);

            Debug.Log("Android APK created: " + Path.GetFullPath(OutputPath));
        }

        public static void BuildAndroidArm64ForCI()
        {
            BuildAndroidArm64();
        }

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

        private static Material CreateMaterial(string materialName, Color color)
        {
            string path = "Assets/Settings/" + materialName + ".mat";
            var material = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (material == null)
            {
                Shader shader = Shader.Find("Universal Render Pipeline/Lit");
                if (shader == null) shader = Shader.Find("Standard");
                material = new Material(shader) { color = color };
                AssetDatabase.CreateAsset(material, path);
            }
            return material;
        }

        private static void EnsureFolder(string path)
        {
            if (AssetDatabase.IsValidFolder(path)) return;
            string parent = Path.GetDirectoryName(path).Replace("\\", "/");
            string folder = Path.GetFileName(path);
            if (!AssetDatabase.IsValidFolder(parent))
                EnsureFolder(parent);
            AssetDatabase.CreateFolder(parent, folder);
        }
    }
}
