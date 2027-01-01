using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;

// Builds the app. Three scripts in unity/tools go first: libs.mjs fetches the libraries, pack.mjs the game itself and
// translate.mjs its ways to draw.
public static class Build
{
    const string Made = "Assets/Made";

    static string Arg(string name, string other) { string[] a = Environment.GetCommandLineArgs(); int i = Array.IndexOf(a, name); return i >= 0 && i + 1 < a.Length ? a[i + 1] : other; }

    public static void Android()
    {
        try
        {
            Application.SetStackTraceLogType(LogType.Log, StackTraceLogType.None); Application.SetStackTraceLogType(LogType.Warning, StackTraceLogType.None); Prepare();
            string path = Arg("-customBuildPath", "build/dao-bi-an.apk"); Directory.CreateDirectory(Path.GetDirectoryName(Path.GetFullPath(path)));
            int bad = 0;
            foreach (string f in Directory.GetFiles("Assets/Resources", "*.shader", SearchOption.AllDirectories))
            {
                var s = AssetDatabase.LoadAssetAtPath<Shader>(f);
                foreach (var m in ShaderUtil.GetShaderMessages(s)) if (m.severity == UnityEditor.Rendering.ShaderCompilerMessageSeverity.Error && bad++ < 30) Debug.Log($"SHADER {f} {m.message} {m.line} {m.platform}");
            }
            Debug.Log("Shader errors: " + bad);
            try { Phone(); } catch (Exception e) { Debug.LogException(e); }
            if (Arg("-only", "") != "apk" && Arg("-testServer", "") == "") try { Check(Path.Combine(Path.GetDirectoryName(Path.GetFullPath(path)), "../Look")); } catch (Exception e) { Debug.LogException(e); }
            // An emulator reaches the computer it runs on without https.
            const string manifest = "Assets/Plugins/Android/AndroidManifest.xml"; if (Arg("-testServer", "") != "") { File.WriteAllText(manifest, File.ReadAllText(manifest).Replace("usesCleartextTraffic=\"false\"", "usesCleartextTraffic=\"true\"")); AssetDatabase.Refresh(); }
            if (Arg("-only", "") == "look") { EditorApplication.Exit(0); return; }
            PlayerSettings.companyName = "Dao Bi An"; PlayerSettings.productName = "Đảo Bí Ẩn"; PlayerSettings.bundleVersion = Arg("-gameVersion", "4.0.0"); PlayerSettings.Android.bundleVersionCode = int.Parse(Arg("-gameCode", "40"));
            // Another id than the game in the store, so that the two can stand on one phone while this one is tried.
            PlayerSettings.SetApplicationIdentifier(NamedBuildTarget.Android, Arg("-gameId", "vn.biti1903.daobian.unity"));
            PlayerSettings.SetScriptingBackend(NamedBuildTarget.Android, ScriptingImplementation.IL2CPP);
            PlayerSettings.Android.targetArchitectures = Arg("-testServer", "") == "" ? AndroidArchitecture.ARM64 | AndroidArchitecture.X86_64 : Arg("-chip", "") == "arm64" ? AndroidArchitecture.ARM64 : AndroidArchitecture.X86_64;
            // Phones get a file of their own, half the size; the other one is for an emulator.
            PlayerSettings.Android.buildApkPerCpuArchitecture = true;
            PlayerSettings.Android.applicationEntry = AndroidApplicationEntry.Activity;
            PlayerSettings.Android.minSdkVersion = (AndroidSdkVersions)26; PlayerSettings.Android.targetSdkVersion = (AndroidSdkVersions)36;
            PlayerSettings.Android.useCustomKeystore = false; PlayerSettings.Android.renderOutsideSafeArea = true; PlayerSettings.Android.startInFullscreen = true;
            PlayerSettings.defaultInterfaceOrientation = UIOrientation.AutoRotation;
            // Any way up, unless the player has locked the screen.
            PlayerSettings.allowedAutorotateToPortrait = PlayerSettings.allowedAutorotateToPortraitUpsideDown = PlayerSettings.allowedAutorotateToLandscapeLeft = PlayerSettings.allowedAutorotateToLandscapeRight = true;
            PlayerSettings.Android.autoRotationBehavior = AndroidAutoRotationBehavior.User;
            PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.Android, false); PlayerSettings.SetGraphicsAPIs(BuildTarget.Android, new[] { GraphicsDeviceType.OpenGLES3 }); PlayerSettings.openGLRequireES31 = true;
            PlayerSettings.SplashScreen.show = false;
            // Drawing has a thread of its own and memory is tidied in small steps. Frame pacing stays off: with a wanted number of
            // pictures it makes the pace of phones with a changing screen worse, and App keeps the rhythm itself.
            PlayerSettings.SetMobileMTRendering(NamedBuildTarget.Android, true); PlayerSettings.gcIncremental = true; PlayerSettings.Android.optimizedFramePacing = false;
            Debug.Log($"Rhythm: own thread to draw {PlayerSettings.GetMobileMTRendering(NamedBuildTarget.Android)}, memory in steps {PlayerSettings.gcIncremental}, frame pacing {PlayerSettings.Android.optimizedFramePacing}");
            EditorUserBuildSettings.buildAppBundle = path.EndsWith(".aab");
            // What Gradle downloads stays in Library, which the workflow keeps. Its server turns away who asks too much: once more, then.
            Environment.SetEnvironmentVariable("GRADLE_USER_HOME", Path.GetFullPath("Library/GradleHome"));
            BuildReport Make() => BuildPipeline.BuildPlayer(new BuildPlayerOptions { scenes = new[] { Made + "/Game.unity" }, locationPathName = path, target = BuildTarget.Android, targetGroup = BuildTargetGroup.Android });
            BuildReport report = Make(); if (report.summary.result == BuildResult.Failed && report.steps.Any(s => s.messages.Any(m => m.content.Contains("Received status code")))) { System.Threading.Thread.Sleep(60000); report = Make(); }
            Debug.Log($"Build: {report.summary.result}, {report.summary.totalSize / 1e6:0} MB, errors {report.summary.totalErrors}");
            if (report.summary.result != BuildResult.Succeeded)
            {
                // Only a short compiler diagnostic. Never publish the command line or environment.
                var errors = report.steps.SelectMany(s => s.messages.Where(m => m.type == LogType.Error || m.type == LogType.Exception)
                    .Select(m => s.name + " | " + m.content.Split('\n')[0])).Distinct().Take(16);
                File.WriteAllLines("AndroidBuildErrors.txt", errors);
            }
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
        // The sheet the screens of Assets/Ui lie on.
        AssetDatabase.CreateFolder(Made, "Resources"); var panel = ScriptableObject.CreateInstance<UnityEngine.UIElements.PanelSettings>(); panel.themeStyleSheet = AssetDatabase.LoadAssetAtPath<UnityEngine.UIElements.ThemeStyleSheet>("Assets/Ui/Theme.tss"); AssetDatabase.CreateAsset(panel, Made + "/Resources/UiPanel.asset"); Debug.Log("Ui: theme " + (panel.themeStyleSheet != null));
        Shell(); AssetDatabase.SaveAssets(); AssetDatabase.Refresh();
    }

    // The icon of the app: the same picture as before, cut by the phone to the shape of its other icons.
    sealed class Icon : UnityEditor.Android.IPostGenerateGradleAndroidProject
    {
        public int callbackOrder => 1;
        public void OnPostGenerateGradleAndroidProject(string library)
        {
            string res = Path.Combine(library, "../launcher/src/main/res/"), to = "xmlns:android=\"http://schemas.android.com/apk/res/android\"";
            foreach (string f in new[] { "drawable", "mipmap-anydpi-v26" }) Directory.CreateDirectory(res + f);
            File.WriteAllText(res + "drawable/icon_front.xml", $"<inset {to} android:drawable=\"@drawable/icon\" android:inset=\"15%\"/>\n");
            File.WriteAllText(res + "drawable/icon_back.xml", $"<shape {to}><solid android:color=\"#3A2D7A\"/></shape>\n");
            foreach (string f in Directory.GetFiles(res + "mipmap-anydpi-v26").Append(res + "mipmap-anydpi-v26/app_icon.xml").Distinct().ToArray())
                File.WriteAllText(f, $"<adaptive-icon {to}><background android:drawable=\"@drawable/icon_back\"/><foreground android:drawable=\"@drawable/icon_front\"/></adaptive-icon>\n");
            Debug.Log("Icons: " + string.Join(" ", Directory.GetFiles(res, "*", SearchOption.AllDirectories).Select(f => f.Substring(res.Length))));
        }
    }

    // The pictures of the first screen.
    static void Shell()
    {
        string root = Path.GetFullPath("../"), lib = "Assets/Plugins/Android/Game.androidlib/", res = lib + "src/main/res/";
        Directory.CreateDirectory(res + "drawable"); Directory.CreateDirectory(res + "drawable-nodpi");
        foreach (string f in new[] { "drawable/dawn.xml", "drawable/star_gate.xml", "drawable-nodpi/icon.png" }) File.Copy(root + "android/res/" + f, res + f, true);
        File.WriteAllText(lib + "src/main/AndroidManifest.xml", "<manifest xmlns:android=\"http://schemas.android.com/apk/res/android\"/>\n");
        File.WriteAllText(lib + "build.gradle", "apply plugin: 'com.android.library'\nandroid { namespace 'vn.game3anhem.shell'; compileSdk 36; defaultConfig { minSdk 26 } }\n");
        Debug.Log("Plays " + File.ReadAllText("Assets/StreamingAssets/game/app.json"));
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
        // What Rich.cs lays over a picture: every step of it, corners and dots.
        var rich = ShaderUtil.GetShaderData(AssetDatabase.LoadAssetAtPath<Shader>("Assets/Resources/Tools/Rich.shader")).GetSubshader(0);
        for (int i = 0; i < rich.PassCount; i++)
        {
            var v = rich.GetPass(i).CompileVariant(UnityEditor.Rendering.ShaderType.Fragment, new string[0], UnityEditor.Rendering.ShaderCompilerPlatform.GLES3x, BuildTarget.Android); read++; string text = System.Text.Encoding.ASCII.GetString(v.ShaderData ?? new byte[0]);
            if (!v.Success || text.Contains("sampler2D near_") && !text.Contains("highp sampler2D near_")) { bad++; Debug.LogError($"PHONE cannot draw step {i} of Rich: {string.Join(" / ", v.Messages.Select(m => m.message).Take(3))}"); }
        }
        Debug.Log($"Shaders for phones: {read} read, {bad} bad");
    }

    // Plays the whole game right here, as unity/tools/look.mjs says, and takes pictures of it.
    static void Check(string folder)
    {
        Directory.CreateDirectory(folder); ShaderUtil.allowAsyncCompilation = false;
        Debug.Log("Pictures by " + SystemInfo.graphicsDeviceType + ", " + SystemInfo.graphicsDeviceName);
        if (!Directory.Exists("Look")) return;
        // V8 looks for its sister library by name, so that one has to be there already. The editor's image has no libatomic:
        // the workflow puts one into Look.
        foreach (string f in new[] { "/usr/lib/x86_64-linux-gnu/libatomic.so.1", "Look/libatomic.so.1" }) if (File.Exists(f) && dlopen(Path.GetFullPath(f), 0x102) != IntPtr.Zero) break;
        if (dlopen(Path.GetFullPath("Assets/Plugins/x86_64/libPuertsCore.so"), 0x102) == IntPtr.Zero) Debug.LogWarning("No PuertsCore");
        // On newer Intel processors V8 locks its memory by thread: only the thread that starts V8 first, and threads made by
        // that one, may write there. Each play below has a thread of its own, all made here, so V8 starts here.
        new Script();
        foreach (string file in Directory.GetFiles("Look", "steps-*.js").OrderBy(f => f))
        {
            string steps = File.ReadAllText(file), wanted = null; var m = System.Text.RegularExpressions.Regex.Match(steps, @"^//\s*(\d+)x(\d+)@([\d.]+)\s+(\S*)\s+(\d+)"); float ratio = float.Parse(m.Groups[3].Value, System.Globalization.CultureInfo.InvariantCulture); int W = 0, H = 0;
            var taken = new System.Threading.AutoResetEvent(false); var app = new GameObject("Check").AddComponent<App>(); app.enabled = false; double spent = 0; int steps_ = 0;
            app.Open(new App.Test { w = Mathf.RoundToInt(int.Parse(m.Groups[1].Value) * ratio), h = Mathf.RoundToInt(int.Parse(m.Groups[2].Value) * ratio), ratio = ratio, search = m.Groups[4].Value, steps = steps, shot = n => { wanted = n; taken.WaitOne(120000); } });
            var clock = System.Diagnostics.Stopwatch.StartNew(); double calm = 0;
            while (!app.ended && !app.closed && app.broken == null && clock.Elapsed.TotalSeconds < int.Parse(m.Groups[5].Value))
            {
                var t = System.Diagnostics.Stopwatch.StartNew(); app.Step(); spent += t.Elapsed.TotalMilliseconds; steps_++;
                if (wanted == null || !app.Calm) { calm = clock.Elapsed.TotalSeconds; System.Threading.Thread.Sleep(4); continue; }
                if (clock.Elapsed.TotalSeconds - calm < .1) { System.Threading.Thread.Sleep(4); continue; }
                W = app.width; H = app.height; var screen = new RenderTexture(new RenderTextureDescriptor(W, H, GraphicsFormat.R8G8B8A8_SRGB, 24)); screen.Create(); t.Restart();
                var c = new CommandBuffer(); app.Compose(c, screen, W, H); Graphics.ExecuteCommandBuffer(c); c.Release();
                RenderTexture.active = screen; var p = new Texture2D(W, H, TextureFormat.RGB24, false); p.ReadPixels(new Rect(0, 0, W, H), 0, 0); p.Apply(); RenderTexture.active = null;
                File.WriteAllBytes(Path.Combine(folder, wanted + ".jpg"), p.EncodeToJPG(80)); screen.Release(); UnityEngine.Object.DestroyImmediate(p);
                Debug.Log($"{wanted}: {clock.Elapsed.TotalSeconds:0.0} s, drawn in {t.Elapsed.TotalMilliseconds:0} ms, {app.painter.drawn} draws, {app.painter.failed} failed, {app.painter.missing.Count} unknown {string.Join("; ", app.painter.missing.Take(12))}");
                wanted = null; taken.Set();
            }
            Debug.Log($"{Path.GetFileName(file)}: {(app.ended ? "done" : "NOT DONE")} after {clock.Elapsed.TotalSeconds:0} s, heard the page in {spent:0} ms over {steps_} turns"); taken.Set(); app.Shut(); UnityEngine.Object.DestroyImmediate(app.gameObject);
        }
    }
    [System.Runtime.InteropServices.DllImport("libdl.so.2")] static extern IntPtr dlopen(string name, int how);
}
