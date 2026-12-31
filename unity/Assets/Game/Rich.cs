using System;
using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;

// What only the app has: laid over a finished picture of a home, never drawn by a browser. The page asks for it
// frame by frame (`rich` in public/unity-view.js): 1 gives lamps that shine, stars on jewels and the colours of a film,
// 2 also what needs to know how far everything is: shades where things touch, colour that falls from one thing on
// another, and polished floors that mirror the room. From afar (`near` is 0) the second drawing of the
// scene that this takes is left out: there it cost most and showed least. The picture itself stays as it is, so a phone
// that leaves all this out, by its level or because it was late, loses nothing it had.
public sealed class Rich
{
    static int Id(string s) => Shader.PropertyToID(s);
    static readonly int picture = Id("picture"), near = Id("near_"), soft = Id("soft"), mirror = Id("mirror"), small = Id("small"), stars = Id("stars"), glow = Id("glow"), wide = Id("wide"), grid = Id("grid"), lens = Id("lens"), dot = Id("dot_"), mood = Id("mood"), tone = Id("tone"), flip = Id("flip"), eye = Id("eye");
    // The pictures in between.
    static readonly int isNear = Id("richNear"), isSmall = Id("richSmall"), isRaw = Id("richRaw"), isSoft = Id("richSoft"), isMirror = Id("richMirror"), isStars = Id("richStars"); static readonly int[] between = { isNear, isSmall, isRaw, isSoft, isMirror };
    static readonly int[] glows = { Id("rich1"), Id("rich2"), Id("rich3"), Id("rich4"), Id("rich5") };
    const GraphicsFormat Light = GraphicsFormat.B10G11R11_UFloatPack32, Far = GraphicsFormat.R32G32_SFloat;
    static bool Can(GraphicsFormat f) => SystemInfo.IsFormatSupported(f, GraphicsFormatUsage.Render);
    readonly bool deep = Can(Far) && Can(GraphicsFormat.R16G16B16A16_SFloat);
    readonly Material rich = new Material(Resources.Load<Shader>("Tools/Rich")), copy; readonly MaterialPropertyBlock b = new MaterialPropertyBlock();
    public Rich(Material copy) { this.copy = copy; if (!deep) Debug.Log("This phone cannot keep how far things are: no shades and mirrors"); }

    void Lay(CommandBuffer c, RenderTargetIdentifier to, Material m, int pass, RenderBufferLoadAction load = RenderBufferLoadAction.DontCare)
    {
        c.SetRenderTarget(to, load, RenderBufferStoreAction.Store); c.DrawMesh(Painter.Sheet, Matrix4x4.identity, m, 0, pass, b);
    }
    static void Room(CommandBuffer c, int name, int w, int h, GraphicsFormat f, FilterMode filter = FilterMode.Bilinear, int depth = 0) => c.GetTemporaryRT(name, Math.Max(1, w), Math.Max(1, h), depth, filter, f);
    static void Step(CommandBuffer c, int w, int h) => c.SetGlobalVector(dot, new Vector4(1f / Math.Max(1, w), 1f / Math.Max(1, h)));

    /** Right after `painter` has drawn `f` into `from`: the same picture, richer, in `to`. */
    public void Draw(CommandBuffer c, Painter painter, in Painter.Frame f, RenderTexture from, RenderTexture to)
    {
        int w = from.width, h = from.height, x = Math.Max(1, w / 2), y = Math.Max(1, h / 2); bool far = f.rich > 1 && f.near > .02f && deep && !f.flat; float dusk = Mathf.Clamp01(f.dusk);
        b.SetVector("clip", Painter.Clip(SystemInfo.graphicsUVStartsAtTop));
        if (far)
        {
            Room(c, isNear, x, y, Far, FilterMode.Point, 24); painter.Near(c, f, isNear, x, y); c.SetGlobalTexture(near, isNear);
            c.SetGlobalVector(grid, new Vector4(x, y, 1f / x, 1f / y)); c.SetGlobalVector(lens, new Vector4(1 / f.lens.m00, 1 / f.lens.m11, f.lens.m02, f.lens.m12)); c.SetGlobalMatrix(eye, f.eye); c.SetGlobalVector(flip, new Vector4(SystemInfo.graphicsUVStartsAtTop ? 0 : 1, 0));
            c.SetGlobalTexture(picture, from); Step(c, w, h); Room(c, isSmall, w / 4, h / 4, Light); Lay(c, isSmall, rich, 5); c.SetGlobalTexture(small, isSmall);
            Room(c, isRaw, x, y, GraphicsFormat.R8G8B8A8_UNorm); Lay(c, isRaw, rich, 0); c.SetGlobalTexture(soft, isRaw);
            Room(c, isSoft, x, y, GraphicsFormat.R8G8B8A8_UNorm); Lay(c, isSoft, rich, 1); c.SetGlobalTexture(soft, isSoft);
            Room(c, isMirror, x, y, GraphicsFormat.R16G16B16A16_SFloat); Lay(c, isMirror, rich, 2); c.SetGlobalTexture(mirror, isMirror);
        }
        else { c.SetGlobalTexture(soft, Texture2D.whiteTexture); c.SetGlobalTexture(mirror, Texture2D.blackTexture); }
        // What shines, smaller and smaller, then all of it together again.
        int n = 0;
        for (int p = w, q = h; n < glows.Length && Math.Min(p, q) > 8; n++)
        {
            c.SetGlobalTexture(picture, n == 0 ? from : (RenderTargetIdentifier)glows[n - 1]); Step(c, p, q); p /= 2; q /= 2; Room(c, glows[n], p, q, Light); Lay(c, glows[n], copy, n == 0 ? 1 : 2);
        }
        bool shines = n == glows.Length;
        if (shines)
        {
            Room(c, isStars, w >> 2, h >> 2, Light); c.SetGlobalTexture(glow, glows[1]); c.SetGlobalTexture(wide, glows[3]); Step(c, w >> 2, h >> 2); Lay(c, isStars, rich, 3);
        }
        for (int i = n - 1; i > 0; i--) { c.SetGlobalTexture(picture, glows[i]); Step(c, w >> (i + 1), h >> (i + 1)); Lay(c, glows[i - 1], copy, 3, RenderBufferLoadAction.Load); }
        c.SetGlobalTexture(glow, shines ? (RenderTargetIdentifier)glows[0] : Texture2D.blackTexture); c.SetGlobalTexture(stars, shines ? (RenderTargetIdentifier)isStars : Texture2D.blackTexture); c.SetGlobalTexture(picture, from);
        c.SetGlobalVector(mood, new Vector4(Mathf.Lerp(.02f, .06f, dusk), Mathf.Lerp(.06f, .24f, dusk), Mathf.Lerp(1.2f, 1.6f, dusk), far ? Mathf.Clamp01(f.near) : 0)); c.SetGlobalVector(tone, Vector4.Lerp(new Vector4(.13f, .08f, .22f, 1), new Vector4(.1f, .06f, .25f, 1), dusk));
        Lay(c, to, rich, 4);
        for (int i = 0; i < n; i++) c.ReleaseTemporaryRT(glows[i]); if (shines) c.ReleaseTemporaryRT(isStars); if (far) foreach (int r in between) c.ReleaseTemporaryRT(r);
    }
}
