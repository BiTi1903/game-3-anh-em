using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

// Puts the scene together from Assets/Home (made by unity/tools/export.mjs) and builds it.
// In the editor: menu Đảo Bí Ẩn > Dựng cảnh, then press Play.
public static class Trial
{
    const string Made = "Assets/Made", Home = "Assets/Home/";
    [Serializable] class Spot { public float[] at, rgb, size, box, color; public float power, weight; }
    [Serializable] class Plan { public Spot sun, moon; public Spot[] lights, worlds; }

    // glTF looks along the other x than Unity.
    static Vector3 Turned(float[] a) => new Vector3(-a[0], a[1], a[2]);

    public static void Android()
    {
        try
        {
            Prepare();
            string[] args = Environment.GetCommandLineArgs();
            int i = Array.IndexOf(args, "-customBuildPath");
            string path = i >= 0 && i + 1 < args.Length ? args[i + 1] : "build/to-am-unity.apk";
            Directory.CreateDirectory(Path.GetDirectoryName(Path.GetFullPath(path)));
            try { Look(Path.Combine(Path.GetDirectoryName(Path.GetFullPath(path)), "../Look")); }
            catch (Exception e) { Debug.LogWarning("No pictures: " + e); }
            PlayerSettings.companyName = "Dao Bi An";
            PlayerSettings.productName = "Tổ Ấm Unity";
            PlayerSettings.bundleVersion = "0.1";
            // Another id than the game, so that the two can be compared on one phone.
            PlayerSettings.SetApplicationIdentifier(NamedBuildTarget.Android, "vn.biti1903.daobian.unity");
            PlayerSettings.SetScriptingBackend(NamedBuildTarget.Android, ScriptingImplementation.IL2CPP);
            // x86-64 is for the emulator that takes the pictures.
            PlayerSettings.Android.targetArchitectures = AndroidArchitecture.ARM64 | AndroidArchitecture.X86_64;
            PlayerSettings.Android.minSdkVersion = (AndroidSdkVersions)26;
            PlayerSettings.Android.useCustomKeystore = false;
            PlayerSettings.defaultInterfaceOrientation = UIOrientation.AutoRotation;
            PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.Android, false);
            PlayerSettings.SetGraphicsAPIs(BuildTarget.Android, new[] { GraphicsDeviceType.Vulkan, GraphicsDeviceType.OpenGLES3 });
            EditorUserBuildSettings.buildAppBundle = false;
            BuildReport report = BuildPipeline.BuildPlayer(new BuildPlayerOptions
            {
                scenes = new[] { Made + "/Home.unity" }, locationPathName = path, target = BuildTarget.Android, targetGroup = BuildTargetGroup.Android
            });
            Debug.Log($"Build: {report.summary.result}, {report.summary.totalSize / 1e6:0} MB, errors {report.summary.totalErrors}");
            EditorApplication.Exit(report.summary.result == BuildResult.Succeeded ? 0 : 1);
        }
        catch (Exception e) { Debug.LogException(e); EditorApplication.Exit(2); }
    }

    // Pictures of the scene from the editor, as the emulator has no Vulkan to draw it with.
    static void Look(string folder)
    {
        Directory.CreateDirectory(folder);
        ShaderUtil.allowAsyncCompilation = false;
        var show = UnityEngine.Object.FindFirstObjectByType<Show>();
        Orbit orbit = show.orbit; Camera camera = orbit.GetComponent<Camera>();
        Debug.Log("Pictures by " + SystemInfo.graphicsDeviceType + ", " + SystemInfo.graphicsDeviceName);
        foreach (var (name, dark, distance, wide) in new[] { ("ngay", false, 58f, true), ("dem", true, 58f, true), ("gan", false, 24f, true), ("dem-gan", true, 24f, true), ("doc", false, 58f, false) })
        {
            var target = new RenderTexture(wide ? 960 : 440, wide ? 540 : 920, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.sRGB) { antiAliasing = 4 };
            camera.targetTexture = target; camera.aspect = (float)target.width / target.height;
            orbit.distance = distance; orbit.Place();
            show.Hour(dark); show.LateUpdate();
            camera.Render(); camera.Render();
            RenderTexture.active = target;
            var picture = new Texture2D(target.width, target.height, TextureFormat.RGB24, false);
            picture.ReadPixels(new Rect(0, 0, target.width, target.height), 0, 0); picture.Apply();
            File.WriteAllBytes(Path.Combine(folder, name + ".jpg"), picture.EncodeToJPG(70));
            RenderTexture.active = null; camera.targetTexture = null; target.Release();
        }
        EditorSceneManager.OpenScene(Made + "/Home.unity");
    }

    [MenuItem("Đảo Bí Ẩn/Dựng cảnh")]
    public static void Prepare()
    {
        AssetDatabase.DeleteAsset(Made);
        AssetDatabase.CreateFolder("Assets", "Made");
        PlayerSettings.colorSpace = ColorSpace.Linear;
        Pictures();
        Pipeline();
        // glTFast picks its shaders by the pipeline at the first import, and URP draws none of the built-in ones.
        File.Copy(Home + "home.glb~", Home + "home.glb", true);
        AssetDatabase.ImportAsset(Home + "home.glb", ImportAssetOptions.ForceSynchronousImport | ImportAssetOptions.ForceUpdate);
        Scene();
        AssetDatabase.SaveAssets();
    }

    static void Pictures()
    {
        foreach (string name in new[] { "sky_day.jpg", "sky_night.jpg", "worlds.png" })
        {
            var t = (TextureImporter)AssetImporter.GetAtPath(Home + name);
            t.mipmapEnabled = name == "worlds.png"; t.wrapMode = name == "worlds.png" ? TextureWrapMode.Clamp : TextureWrapMode.Repeat;
            t.alphaIsTransparency = name == "worlds.png"; t.maxTextureSize = 4096; t.npotScale = TextureImporterNPOTScale.None;
            t.SetPlatformTextureSettings(new TextureImporterPlatformSettings { name = "Android", overridden = true, maxTextureSize = 4096, format = TextureImporterFormat.ASTC_4x4 });
            t.SaveAndReimport();
        }
    }

    static void Pipeline()
    {
        var data = ScriptableObject.CreateInstance<UniversalRendererData>();
        data.postProcessData = AssetDatabase.LoadAssetAtPath<PostProcessData>("Packages/com.unity.render-pipelines.universal/Runtime/Data/PostProcessData.asset");
        // A house with all its furniture is one mesh, so lamps are sorted by place on the screen.
        data.renderingMode = RenderingMode.ForwardPlus;
        AssetDatabase.CreateAsset(data, Made + "/Renderer.asset");
        UniversalRenderPipelineAsset pipe = UniversalRenderPipelineAsset.Create(data);
        AssetDatabase.CreateAsset(pipe, Made + "/Pipeline.asset");
        pipe.supportsHDR = true; pipe.msaaSampleCount = 4; pipe.shadowDistance = 150; pipe.shadowCascadeCount = 2;
        pipe.shadowDepthBias = .6f; pipe.shadowNormalBias = .5f; pipe.maxAdditionalLightsCount = 32;
        var o = new SerializedObject(pipe);
        Set(o, "m_MainLightShadowmapResolution", 4096); Set(o, "m_SoftShadowsSupported", 1); Set(o, "m_AdditionalLightsRenderingMode", 1);
        o.ApplyModifiedPropertiesWithoutUndo();
        EditorUtility.SetDirty(pipe);
        GraphicsSettings.defaultRenderPipeline = pipe;
        int was = QualitySettings.GetQualityLevel();
        for (int i = 0; i < QualitySettings.names.Length; i++) { QualitySettings.SetQualityLevel(i, false); QualitySettings.renderPipeline = pipe; }
        QualitySettings.SetQualityLevel(was, false);
        AssetDatabase.SaveAssets();
    }

    static void Set(SerializedObject o, string name, int value)
    {
        SerializedProperty p = o.FindProperty(name);
        if (p == null) { Debug.LogWarning("No setting " + name); return; }
        if (p.propertyType == SerializedPropertyType.Boolean) p.boolValue = value != 0; else p.intValue = value;
    }

    static Material Keep(Material m, string name) { AssetDatabase.CreateAsset(m, $"{Made}/{name}.mat"); return m; }

    static Material Room(string name)
    {
        var m = new Material(Shader.Find("Skybox/Panoramic"));
        m.SetTexture("_MainTex", AssetDatabase.LoadAssetAtPath<Texture2D>(Home + name + ".jpg"));
        m.SetFloat("_Exposure", 1);
        return Keep(m, name);
    }

    static Material Clear(string name, Texture picture)
    {
        var m = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
        m.SetTexture("_BaseMap", picture);
        m.SetFloat("_Surface", 1); m.SetFloat("_SrcBlend", (float)BlendMode.SrcAlpha); m.SetFloat("_DstBlend", (float)BlendMode.OneMinusSrcAlpha);
        m.SetFloat("_ZWrite", 0); m.SetFloat("_Cull", 0); m.EnableKeyword("_SURFACE_TYPE_TRANSPARENT"); m.SetOverrideTag("RenderType", "Transparent");
        m.renderQueue = (int)RenderQueue.Transparent;
        return Keep(m, name);
    }

    static void Scene()
    {
        Plan plan = JsonUtility.FromJson<Plan>(File.ReadAllText(Home + "home.json"));
        var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
        var prefab = AssetDatabase.LoadAssetAtPath<GameObject>(Home + "home.glb") ?? throw new Exception("home.glb was not read");
        var home = (GameObject)PrefabUtility.InstantiatePrefab(prefab);
        var glowing = new List<Renderer>();
        var shaders = new HashSet<string>();
        int tris = 0;
        foreach (MeshRenderer r in home.GetComponentsInChildren<MeshRenderer>())
        {
            bool clear = r.name.StartsWith("glass"), lamp = r.name.StartsWith("lamp");
            r.shadowCastingMode = clear ? ShadowCastingMode.Off : ShadowCastingMode.On;
            if (lamp) glowing.Add(r);
            foreach (Material m in r.sharedMaterials) shaders.Add(m.shader.name);
            tris += (int)r.GetComponent<MeshFilter>().sharedMesh.GetIndexCount(0) / 3;
        }
        if (tris < 1000000 || glowing.Count == 0) throw new Exception("The home is not complete: " + tris);
        Debug.Log("Shaders: " + string.Join(", ", shaders));
        if (shaders.Any(n => !n.StartsWith("Shader Graphs/"))) throw new Exception("URP cannot draw the home with " + string.Join(", ", shaders));
        Debug.Log($"Home: {tris} triangles, {home.GetComponentsInChildren<MeshRenderer>().Length} meshes");

        var sun = new GameObject("Sun").AddComponent<Light>();
        sun.type = LightType.Directional; sun.shadows = LightShadows.Soft; sun.shadowStrength = .82f;

        var lamps = new List<Light>();
        foreach (Spot q in plan.lights.Take(28))
        {
            var l = new GameObject("Lamp").AddComponent<Light>();
            l.transform.position = Turned(q.at) + Vector3.up * .9f;
            l.type = LightType.Point; l.range = 7.5f; l.intensity = 2.4f; l.shadows = LightShadows.None;
            l.color = Color.Lerp(new Color(q.rgb[0], q.rgb[1], q.rgb[2]), new Color(1, .82f, .55f), .45f);
            lamps.Add(l);
        }

        var worldPicture = AssetDatabase.LoadAssetAtPath<Texture2D>(Home + "worlds.png");
        var worlds = new List<Transform>();
        foreach (Spot q in plan.worlds)
        {
            GameObject g = GameObject.CreatePrimitive(PrimitiveType.Quad);
            UnityEngine.Object.DestroyImmediate(g.GetComponent<Collider>());
            g.name = "World"; g.transform.localScale = new Vector3(q.size[0], q.size[1], 1);
            Material m = Clear("World" + worlds.Count, worldPicture);
            m.SetTextureOffset("_BaseMap", new Vector2(q.box[0], q.box[1])); m.SetTextureScale("_BaseMap", new Vector2(q.box[2], q.box[3]));
            var r = g.GetComponent<MeshRenderer>(); r.sharedMaterial = m; r.shadowCastingMode = ShadowCastingMode.Off;
            worlds.Add(g.transform);
        }

        var camera = new GameObject("Camera") { tag = "MainCamera" }.AddComponent<Camera>();
        camera.gameObject.AddComponent<AudioListener>();
        camera.fieldOfView = 35; camera.nearClipPlane = .3f; camera.farClipPlane = 500; camera.allowHDR = true;
        camera.GetUniversalAdditionalCameraData().renderPostProcessing = true;
        Orbit orbit = camera.gameObject.AddComponent<Orbit>();

        var mirror = new GameObject("Mirror").AddComponent<ReflectionProbe>();
        mirror.mode = ReflectionProbeMode.Realtime; mirror.refreshMode = ReflectionProbeRefreshMode.ViaScripting;
        mirror.cullingMask = 0; mirror.resolution = 256; mirror.hdr = true; mirror.size = new Vector3(120, 120, 120); mirror.farClipPlane = 10;

        var profile = ScriptableObject.CreateInstance<VolumeProfile>();
        AssetDatabase.CreateAsset(profile, Made + "/Look.asset");
        var bloom = profile.Add<Bloom>(true); bloom.threshold.value = 1.05f; bloom.intensity.value = .55f; bloom.scatter.value = .62f;
        var tone = profile.Add<Tonemapping>(true); tone.mode.value = TonemappingMode.Neutral;
        var color = profile.Add<ColorAdjustments>(true); color.postExposure.value = .05f; color.contrast.value = 9; color.saturation.value = 9;
        var edge = profile.Add<Vignette>(true); edge.intensity.value = .16f; edge.smoothness.value = .5f;
        foreach (VolumeComponent c in profile.components) AssetDatabase.AddObjectToAsset(c, profile);
        EditorUtility.SetDirty(profile);
        var volume = new GameObject("Look").AddComponent<Volume>(); volume.isGlobal = true; volume.sharedProfile = profile;

        Petals();

        var show = new GameObject("Show").AddComponent<Show>();
        show.sun = sun; show.lamps = lamps.ToArray(); show.worlds = worlds.ToArray(); show.worldAt = plan.worlds.Select(q => Turned(q.at)).ToArray();
        show.glowing = glowing.ToArray(); show.mirror = mirror; show.orbit = orbit;
        show.dayRoom = Room("sky_day"); show.nightRoom = Room("sky_night");
        show.sunFrom = Turned(plan.sun.at); show.moonFrom = Turned(plan.moon.at);
        show.sunColor = Shade(plan.sun.color); show.moonColor = Shade(plan.moon.color);
        RenderSettings.skybox = show.dayRoom; RenderSettings.sun = sun; RenderSettings.fog = false;
        EditorSceneManager.SaveScene(scene, Made + "/Home.unity");
    }

    // The colours of the game are linear, those of a Light are not.
    static Color Shade(float[] c) => new Color(c[0], c[1], c[2]).gamma;

    // Petals that drift over the island.
    static void Petals()
    {
        const int n = 32;
        var t = new Texture2D(n, n, TextureFormat.RGBA32, true);
        for (int y = 0; y < n; y++) for (int x = 0; x < n; x++)
        {
            float a = (x + .5f) / n * 2 - 1, b = (y + .5f) / n * 2 - 1, d = Mathf.Sqrt(a * a * 2.6f + b * b);
            t.SetPixel(x, y, new Color(1, 1, 1, Mathf.Clamp01((.92f - d) * 9)));
        }
        t.Apply(); AssetDatabase.CreateAsset(t, Made + "/Petal.asset");
        var p = new GameObject("Petals").AddComponent<ParticleSystem>();
        p.transform.position = new Vector3(0, 11, 0);
        var main = p.main; main.startLifetime = 14; main.startSpeed = 0; main.startSize = new ParticleSystem.MinMaxCurve(.07f, .16f); main.maxParticles = 260;
        main.startColor = new ParticleSystem.MinMaxGradient(new Color(1, .78f, .87f), new Color(1, .94f, .9f)); main.startRotation = new ParticleSystem.MinMaxCurve(0, 6.28f); main.prewarm = true;
        var shape = p.shape; shape.shapeType = ParticleSystemShapeType.Box; shape.scale = new Vector3(38, 8, 38);
        var emission = p.emission; emission.rateOverTime = 16;
        var speed = p.velocityOverLifetime; speed.enabled = true; speed.x = new ParticleSystem.MinMaxCurve(.25f, .7f); speed.y = new ParticleSystem.MinMaxCurve(-.9f, -.5f); speed.z = new ParticleSystem.MinMaxCurve(-.2f, .3f);
        var turn = p.rotationOverLifetime; turn.enabled = true; turn.z = new ParticleSystem.MinMaxCurve(-1.4f, 1.4f);
        var r = p.GetComponent<ParticleSystemRenderer>(); r.sharedMaterial = Clear("Petal", t); r.shadowCastingMode = ShadowCastingMode.Off;
    }
}
