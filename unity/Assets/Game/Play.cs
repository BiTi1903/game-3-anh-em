using System;
using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;

// The app: the page of the game lies clear on top, and what it asks to be drawn is drawn here.
public sealed class Play : MonoBehaviour
{
    public static Painter painter;
    // How sharp and how smooth: the page says so when the player changes the graphics.
    public float more = 1.6f; float sharp = 1; public int smooth = 4; public float glow = .5f;
    Material copy; RenderTexture sheet; readonly Overlay page = new Overlay();

    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
    static void Begin()
    {
        if (FindFirstObjectByType<Play>() != null) return;
        var camera = new GameObject("Eye").AddComponent<Camera>(); camera.clearFlags = CameraClearFlags.Nothing; camera.cullingMask = 0; camera.useOcclusionCulling = false;
        camera.gameObject.AddComponent<Play>();
    }

    public static Painter Make() => new Painter(Resources.Load<TextAsset>("Looks/looks").text, key => Resources.Load<Shader>("Looks/" + key));

    void Awake()
    {
        Application.targetFrameRate = (int)Math.Round(Screen.currentResolution.refreshRateRatio.value); QualitySettings.vSyncCount = 0;
        Screen.sleepTimeout = SleepTimeout.SystemSetting;
        painter = Make(); copy = new Material(Resources.Load<Shader>("Tools/Copy")); Pipe.draw = Draw;
        page.Open();
    }
    // Beside the camera of a phone, where the page does not reach.
    static readonly Color dusk = new Color(.129f, .106f, .302f).linear;
    void OnDestroy() { Pipe.draw = null; }

    void Update()
    {
        // A home that opens is told in one long breath: it may take several pictures to hear it.
        float until = Time.realtimeSinceStartup + .012f;
        do { byte[] m = page.Take(); if (m == null) break; painter.Hear(m); } while (Time.realtimeSinceStartup < until);
    }

    void Draw(CommandBuffer c, Camera camera)
    {
        painter.drawn = 0;
        int W = camera.pixelWidth, H = camera.pixelHeight;
        if (!painter.views.TryGetValue(painter.last, out Painter.Frame f)) { c.SetRenderTarget(BuiltinRenderTextureType.CameraTarget); c.ClearRenderTarget(true, true, dusk); return; }
        Rect o = painter.page; f.place = new Rect(o.x + f.place.x * o.width, o.y + f.place.y * o.height, f.place.width * o.width, f.place.height * o.height); Rect lies = f.place;
        // The page picks how many dots it can afford by the level of graphics. Unity draws some
        // more of them, up to all there are, and does not follow every small change.
        float want = Mathf.Min(1, Mathf.Sqrt(more * f.w * f.h / Mathf.Max(1, f.place.width * W * f.place.height * H))); if (sheet == null || Mathf.Abs(want - sharp) > .12f || want == 1) sharp = want;
        int w = Mathf.Clamp(Mathf.RoundToInt(f.place.width * W * sharp), 1, 4096), h = Mathf.Clamp(Mathf.RoundToInt(f.place.height * H * sharp), 1, 4096);
        bool anew = sheet == null || sheet.width != w || sheet.height != h;
        if (sheet == null || sheet.width != w || sheet.height != h || sheet.antiAliasing != smooth)
        {
            if (sheet != null) { sheet.Release(); Destroy(sheet); }
            sheet = new RenderTexture(new RenderTextureDescriptor(w, h, GraphicsFormat.R8G8B8A8_UNorm, 24) { msaaSamples = smooth }) { filterMode = FilterMode.Bilinear, wrapMode = TextureWrapMode.Clamp }; sheet.Create();
        }
        // Nothing new was said: the last picture still stands.
        if (!painter.fresh && !anew) { Finish(c, sheet, BuiltinRenderTextureType.CameraTarget, new Rect(lies.x * W, (1 - lies.yMax) * H, lies.width * W, lies.height * H), painter.Back(painter.last), new Rect(o.x * W, (1 - o.yMax) * H, o.width * W, o.height * H)); return; }
        painter.fresh = false; bool due = f.shade; painter.Draw(c, ref f, sheet, w, h, false);
        if (due && !f.shade) { var kept = painter.views[painter.last]; kept.shade = false; painter.views[painter.last] = kept; }
        Finish(c, sheet, BuiltinRenderTextureType.CameraTarget, new Rect(lies.x * W, (1 - lies.yMax) * H, lies.width * W, lies.height * H), painter.Back(painter.last), new Rect(o.x * W, (1 - o.yMax) * H, o.width * W, o.height * H));
    }

    static readonly int[] steps = { Shader.PropertyToID("glow1"), Shader.PropertyToID("glow2"), Shader.PropertyToID("glow3"), Shader.PropertyToID("glow4"), Shader.PropertyToID("glow5") };
    MaterialPropertyBlock b;
    void Lay(CommandBuffer c, RenderTargetIdentifier from, RenderTargetIdentifier to, int pass, float x, float y, RenderBufferLoadAction load)
    {
        c.SetRenderTarget(to, load, RenderBufferStoreAction.Store); c.SetGlobalTexture("picture", from); c.SetGlobalVector("dot_", new Vector4(x, y)); c.DrawMesh(Painter.Sheet, Matrix4x4.identity, copy, 0, pass, b);
    }

    // The glow around lamps and stars, then the picture goes to its place on the screen.
    public void Finish(CommandBuffer c, RenderTexture from, RenderTargetIdentifier to, Rect place, Texture back, Rect whole)
    {
        copy ??= new Material(Resources.Load<Shader>("Tools/Copy"));
        b ??= new MaterialPropertyBlock(); int w = from.width, h = from.height, n = 0;
        b.SetVector("clip", Painter.Clip(SystemInfo.graphicsUVStartsAtTop));
        if (glow > 0)
        {
            for (int i = 0; i < steps.Length && Math.Min(w, h) > 8; i++, n++)
            {
                float x = 1f / w, y = 1f / h; w /= 2; h /= 2;
                c.GetTemporaryRT(steps[i], w, h, 0, FilterMode.Bilinear, GraphicsFormat.B10G11R11_UFloatPack32);
                Lay(c, i == 0 ? from : (RenderTargetIdentifier)steps[i - 1], steps[i], i == 0 ? 2 : 3, x, y, RenderBufferLoadAction.DontCare);
            }
            for (int i = n - 1; i > 0; i--) Lay(c, steps[i], steps[i - 1], 4, 1f / Math.Max(1, from.width >> (i + 1)), 1f / Math.Max(1, from.height >> (i + 1)), RenderBufferLoadAction.Load);
        }
        var last = new MaterialPropertyBlock(); last.SetVector("clip", Painter.Clip(!SystemInfo.graphicsUVStartsAtTop));
        c.SetRenderTarget(to); c.ClearRenderTarget(true, true, dusk);
        if (back != null) { c.SetViewport(whole); c.SetGlobalTexture("picture", back); c.SetGlobalTexture("glow", Texture2D.blackTexture); c.SetGlobalFloat("shine", 0); b.SetVector("clip", Painter.Clip(false)); c.DrawMesh(Painter.Sheet, Matrix4x4.identity, copy, 0, 5, b); }
        c.SetViewport(place);
        c.SetGlobalTexture("picture", from); if (n > 0) c.SetGlobalTexture("glow", steps[0]); else c.SetGlobalTexture("glow", Texture2D.blackTexture);
        c.SetGlobalFloat("shine", glow * .16f);
        c.DrawMesh(Painter.Sheet, Matrix4x4.identity, copy, 0, 0, last);
        for (int i = 0; i < n; i++) c.ReleaseTemporaryRT(steps[i]);
    }
}
