using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.Android;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;

// Builds the app. unity/tools/translate.mjs must have written Assets/Resources/Looks first.
public static class Build
{
    const string Made = "Assets/Made";

    static string Arg(string name, string other) { string[] a = Environment.GetCommandLineArgs(); int i = Array.IndexOf(a, name); return i >= 0 && i + 1 < a.Length ? a[i + 1] : other; }

    public static void Android()
    {
        try
        {
            Prepare();
            string path = Arg("-customBuildPath", "build/dao-bi-an.apk"); Directory.CreateDirectory(Path.GetDirectoryName(Path.GetFullPath(path)));
            int bad = 0;
            foreach (string f in Directory.GetFiles("Assets/Resources", "*.shader", SearchOption.AllDirectories))
            {
                var s = AssetDatabase.LoadAssetAtPath<Shader>(f);
                foreach (var m in ShaderUtil.GetShaderMessages(s)) if (m.severity == UnityEditor.Rendering.ShaderCompilerMessageSeverity.Error && bad++ < 30) Debug.Log($"SHADER {f} {m.message} {m.line} {m.platform}");
            }
            Debug.Log("Shader errors: " + bad);
            try { Phone(); } catch (Exception e) { Debug.LogException(e); }
            try { Check(Path.Combine(Path.GetDirectoryName(Path.GetFullPath(path)), "../Look")); } catch (Exception e) { Debug.LogException(e); }
            // An emulator reaches the computer it runs on without https.
            const string manifest = "Assets/Plugins/Android/AndroidManifest.xml"; if (Arg("-testServer", "") != "") { File.WriteAllText(manifest, File.ReadAllText(manifest).Replace("usesCleartextTraffic=\"false\"", "usesCleartextTraffic=\"true\"")); AssetDatabase.Refresh(); }
            if (Arg("-only", "") == "look") { EditorApplication.Exit(0); return; }
            PlayerSettings.companyName = "Dao Bi An"; PlayerSettings.productName = "Đảo Bí Ẩn"; PlayerSettings.bundleVersion = Arg("-gameVersion", "4.0.0"); PlayerSettings.Android.bundleVersionCode = int.Parse(Arg("-gameCode", "40"));
            // Another id than the game in the store, so that the two can stand on one phone while this one is tried.
            PlayerSettings.SetApplicationIdentifier(NamedBuildTarget.Android, Arg("-gameId", "vn.biti1903.daobian.unity"));
            PlayerSettings.SetScriptingBackend(NamedBuildTarget.Android, ScriptingImplementation.IL2CPP);
            PlayerSettings.Android.targetArchitectures = Arg("-testServer", "") == "" ? AndroidArchitecture.ARM64 | AndroidArchitecture.X86_64 : AndroidArchitecture.X86_64;
            PlayerSettings.Android.applicationEntry = AndroidApplicationEntry.Activity;
            PlayerSettings.Android.minSdkVersion = (AndroidSdkVersions)26; PlayerSettings.Android.targetSdkVersion = (AndroidSdkVersions)36;
            PlayerSettings.Android.useCustomKeystore = false; PlayerSettings.Android.renderOutsideSafeArea = true; PlayerSettings.Android.startInFullscreen = true;
            PlayerSettings.defaultInterfaceOrientation = UIOrientation.AutoRotation;
            PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.Android, false); PlayerSettings.SetGraphicsAPIs(BuildTarget.Android, new[] { GraphicsDeviceType.OpenGLES3 }); PlayerSettings.openGLRequireES31 = true;
            PlayerSettings.SplashScreen.show = false;
            EditorUserBuildSettings.buildAppBundle = path.EndsWith(".aab");
            BuildReport report = BuildPipeline.BuildPlayer(new BuildPlayerOptions { scenes = new[] { Made + "/Game.unity" }, locationPathName = path, target = BuildTarget.Android, targetGroup = BuildTargetGroup.Android });
            Debug.Log($"Build: {report.summary.result}, {report.summary.totalSize / 1e6:0} MB, errors {report.summary.totalErrors}");
            EditorApplication.Exit(report.summary.result == BuildResult.Succeeded ? 0 : 1);
        }
        catch (Exception e) { Debug.LogException(e); EditorApplication.Exit(2); }
    }

    [MenuItem("Đảo Bí Ẩn/Chuẩn bị")]
    public static void Prepare()
    {
        AssetDatabase.DeleteAsset(Made); AssetDatabase.CreateFolder("Assets", "Made");
        // Pictures of the game carry their own kind of colour, and only a linear project heeds it.
        PlayerSettings.colorSpace = ColorSpace.Linear;
        var pipe = ScriptableObject.CreateInstance<PipeAsset>(); AssetDatabase.CreateAsset(pipe, Made + "/Pipe.asset");
        GraphicsSettings.defaultRenderPipeline = pipe;
        for (int i = 0; i < QualitySettings.names.Length; i++) { QualitySettings.SetQualityLevel(i, false); QualitySettings.renderPipeline = pipe; }
        EditorSceneManager.SaveScene(EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single), Made + "/Game.unity");
        Shell(); AssetDatabase.SaveAssets(); AssetDatabase.Refresh();
    }

    // What the Java side needs: where the game lives, and the pictures of the first screen.
    static void Shell()
    {
        string root = Path.GetFullPath("../"), plugins = "Assets/Plugins/Android/";
        // The page of the game is not where its server is: the server answers only what the page asks it.
        var page = new Uri(System.Text.RegularExpressions.Regex.Match(File.ReadAllText(root + "public/index.html"), "rel=\"canonical\" href=\"([^\"]+)\"").Groups[1].Value); string host = page.Host, home = Arg("-testServer", "") == "" ? page.AbsolutePath : "/";
        File.WriteAllText(plugins + "ReleaseHost.java", $"package vn.game3anhem.anh3; final class ReleaseHost {{ static final String VALUE = \"{host}\"; static final String PATH = \"{home}\"; static final String EXTRA = \"\"; static final String TEST = \"{Arg("-testServer", "")}\"; }}\n");
        string lib = plugins + "Game.androidlib/", res = lib + "src/main/res/";
        Directory.CreateDirectory(res + "drawable"); Directory.CreateDirectory(res + "drawable-nodpi");
        foreach (string f in new[] { "drawable/dawn.xml", "drawable/star_gate.xml", "drawable-nodpi/icon.png" }) File.Copy(root + "android/res/" + f, res + f, true);
        Debug.Log("Opens https://" + host + home);
        File.WriteAllText(lib + "src/main/AndroidManifest.xml", "<manifest xmlns:android=\"http://schemas.android.com/apk/res/android\"/>\n");
        File.WriteAllText(lib + "build.gradle", "apply plugin: 'com.android.library'\nandroid { namespace 'vn.game3anhem.shell'; compileSdk 36; defaultConfig { minSdk 26 } }\n");
    }

    // The chip of a build server forgives what a phone does not, so the words of the shaders for
    // phones are read: no buffer for the corners, and every digit of a place, a bone or a depth.
    static void Phone()
    {
        int read = 0, bad = 0;
        foreach (string f in Directory.GetFiles("Assets/Resources", "*.shader", SearchOption.AllDirectories))
        {
            string own = File.ReadAllText(f); if (!own.Contains("DEEP copies_") && (!own.Contains("DEEP ") || read > 60)) continue;
            var pass = ShaderUtil.GetShaderData(AssetDatabase.LoadAssetAtPath<Shader>(f)).GetSubshader(0).GetPass(0);
            foreach (string word in f.EndsWith("Shade.shader") ? new[] { "CROWD", "BONES", "PARTS" } : new[] { "" })
            {
                var v = pass.CompileVariant(UnityEditor.Rendering.ShaderType.Vertex, word == "" ? new string[0] : new[] { word }, UnityEditor.Rendering.ShaderCompilerPlatform.GLES3x, BuildTarget.Android); read++;
                string text = System.Text.Encoding.ASCII.GetString(v.ShaderData ?? new byte[0]);
                string[] lines = text.Split('\n').Where(l => System.Text.RegularExpressions.Regex.IsMatch(l, @"\bbuffer\b|sampler2D.*(copies_|boneTexture|ShadowMap)")).Select(l => l.Trim()).Distinct().ToArray();
                if (read <= 3 || word != "") Debug.Log($"PHONE {Path.GetFileName(f)} {word} {v.Success} {text.Length}: {string.Join(" / ", lines)}");
                if ((!v.Success || lines.Any(l => !l.Contains("highp"))) && bad++ < 10) Debug.LogError($"PHONE cannot draw {f} {word}: {string.Join(" / ", lines)} {string.Join(" / ", v.Messages.Select(m => m.message).Take(3))}");
            }
        }
        Debug.Log($"Shaders for phones: {read} read, {bad} bad");
    }

    // Draws what unity/tools/record.mjs kept of the game, as no emulator of a build server can.
    static void Check(string folder)
    {
        Directory.CreateDirectory(folder); ShaderUtil.allowAsyncCompilation = false;
        Debug.Log("Pictures by " + SystemInfo.graphicsDeviceType + ", " + SystemInfo.graphicsDeviceName);
        if (!Directory.Exists("Record")) return;
        const int W = 824, H = 1784; var play = new GameObject("Check").AddComponent<Play>(); play.enabled = false;
        foreach (string file in Directory.GetFiles("Record", "*.rec"))
        {
            Painter painter = Play.Make(); using var r = new BinaryReader(File.OpenRead(file)); double spent = 0; int heard = 0;
            while (r.BaseStream.Position < r.BaseStream.Length)
            {
                uint n = r.ReadUInt32();
                if (n != 0xffffffff) { byte[] m = r.ReadBytes((int)n); var t = System.Diagnostics.Stopwatch.StartNew(); painter.Hear(m); spent += t.Elapsed.TotalMilliseconds; heard++; continue; }
                string name = System.Text.Encoding.UTF8.GetString(r.ReadBytes((int)r.ReadUInt32()));
                Painter.Frame f = painter.views[painter.last]; f.shade |= f.shades; int w = Mathf.RoundToInt(f.place.width * W), h = Mathf.RoundToInt(f.place.height * H);
                var sheet = new RenderTexture(new RenderTextureDescriptor(w, h, GraphicsFormat.R8G8B8A8_UNorm, 24) { msaaSamples = 4 }) { wrapMode = TextureWrapMode.Clamp }; sheet.Create();
                var screen = new RenderTexture(new RenderTextureDescriptor(W, H, GraphicsFormat.R8G8B8A8_SRGB, 24)); screen.Create();
                var c = new CommandBuffer(); painter.drawn = 0; painter.Draw(c, ref f, sheet, w, h, false); play.Finish(c, sheet, screen, new Rect(f.place.x * W, (1 - f.place.yMax) * H, w, h), painter.Back(painter.last), new Rect(0, 0, W, H)); Graphics.ExecuteCommandBuffer(c); c.Release();
                RenderTexture.active = screen; var p = new Texture2D(W, H, TextureFormat.RGB24, false); p.ReadPixels(new Rect(0, 0, W, H), 0, 0); p.Apply(); RenderTexture.active = null;
                File.WriteAllBytes(Path.Combine(folder, name + ".jpg"), p.EncodeToJPG(72)); sheet.Release(); screen.Release();
                Debug.Log($"{name}: {painter.drawn} draws, {heard} messages in {spent:0} ms, {painter.failed} failed, {painter.missing.Count} unknown {string.Join("; ", painter.missing.Take(12))}");
            }
        }
        UnityEngine.Object.DestroyImmediate(play.gameObject);
    }
}

// The page speaks through androidx.webkit.
public sealed class Gradle : IPostGenerateGradleAndroidProject
{
    public int callbackOrder => 1;
    public void OnPostGenerateGradleAndroidProject(string path)
    {
        string f = Path.Combine(path, "build.gradle"), s = File.ReadAllText(f); int i = s.IndexOf("dependencies {", StringComparison.Ordinal) + "dependencies {".Length;
        File.WriteAllText(f, s.Insert(i, "\n    implementation 'androidx.webkit:webkit:1.12.1'"));
    }
}
