using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using SkiaSharp;
using UnityEngine;
using UnityEngine.UIElements;

// Pictures of the game in the screens made by Unity. Each is unpacked away from the screen's own thread and made just as
// large as it is shown, so a picture costs no more memory than its place and stays sharp.
public static class Pics
{
    sealed class One { public Texture2D shown; public readonly List<VisualElement> waits = new List<VisualElement>(); public long used; }
    static readonly Dictionary<string, One> all = new Dictionary<string, One>(); static readonly ConcurrentQueue<Action> ready = new ConcurrentQueue<Action>(); static int busy; static long clock;
    public static bool Busy => Volatile.Read(ref busy) > 0 || !ready.IsEmpty;

    /** `file` is a file of the game, `own:` one of Resources/Ui, `data:` the picture itself. Of a sheet only the piece `at` is taken. `fill`: no empty edge. */
    public static void Show(VisualElement e, string file, float w, float h, int across = 1, int down = 1, int at = 0, bool fill = false)
    {
        if (file != null && file.StartsWith("live:")) { Watch(e, file.Substring(5)); return; }
        int W = Mathf.Max(1, Mathf.RoundToInt(w * Skin.ratio)), H = Mathf.Max(1, Mathf.RoundToInt(h * Skin.ratio)); file ??= ""; string key = $"{(file.Length > 200 ? file.Length + "/" + file.GetHashCode() : file)}|{W}|{H}|{across}|{down}|{at}|{fill}";
        if (Equals(e.userData, key)) return; Change(e, key); if (string.IsNullOrEmpty(file)) { e.style.backgroundImage = StyleKeyword.None; return; }
        if (all.TryGetValue(key, out One o)) { o.used = ++clock; if (o.shown != null) e.style.backgroundImage = Background.FromTexture2D(o.shown); else o.waits.Add(e); return; }
        all[key] = o = new One { used = ++clock }; o.waits.Add(e); byte[] own = file.StartsWith("own:") ? Resources.Load<TextAsset>("Ui/" + file.Substring(4)).bytes : null; Interlocked.Increment(ref busy);
        Task.Run(() =>
        {
            byte[] dots = null;
            try { if (across * down > 1) dots = Cut(Sheet(file, () => Bag.Read(file) ?? throw new Exception("no such file")), W, H, across, down, at, fill); else { byte[] d = own ?? (file.StartsWith("data:") ? Convert.FromBase64String(file.Substring(file.IndexOf(',') + 1)) : Bag.Read(file)) ?? throw new Exception("no such file"); using (SKBitmap b = SKBitmap.Decode(d)) using (SKImage im = SKImage.FromBitmap(b)) dots = Cut(im, W, H, 1, 1, 0, fill); } }
            catch (Exception x) { Debug.LogWarning("UI cannot show " + file.Substring(0, Math.Min(60, file.Length)) + ": " + x.Message); }
            Done(key, o, dots, W, H);
        });
    }
    /** The piece of a file that the page shows as a background: `bw`, `bh` is how large the whole lies there (0: as its shape wants), then where. */
    public static void Piece(VisualElement e, string file, float w, float h, float bw, float bh, float px, float xx, float py, float xy)
    {
        int W = Mathf.Max(1, Mathf.RoundToInt(w * Skin.ratio)), H = Mathf.Max(1, Mathf.RoundToInt(h * Skin.ratio)); string key = $"{(file.Length > 200 ? file.Length + "/" + file.GetHashCode() : file)}|{W}|{H}|{bw:0.#}|{bh:0.#}|{px:0.####}|{xx:0.#}|{py:0.####}|{xy:0.#}"; if (Equals(e.userData, key)) return; Change(e, key);
        if (all.TryGetValue(key, out One o)) { o.used = ++clock; if (o.shown != null) e.style.backgroundImage = Background.FromTexture2D(o.shown); else o.waits.Add(e); return; }
        all[key] = o = new One { used = ++clock }; o.waits.Add(e); Interlocked.Increment(ref busy);
        Task.Run(() =>
        {
            byte[] dots = null; try { dots = Lay(Sheet(file, () => file.StartsWith("data:") ? Convert.FromBase64String(file.Substring(file.IndexOf(',') + 1)) : Bag.Read(file) ?? throw new Exception("no such file")), W, H, w, h, bw, bh, px, xx, py, xy); }
            catch (Exception x) { Debug.LogWarning("UI cannot show " + file.Substring(0, Math.Min(60, file.Length)) + ": " + x.Message); } Done(key, o, dots, W, H);
        });
    }
    static byte[] Lay(SKImage im, int W, int H, float w, float h, float bw, float bh, float px, float xx, float py, float xy)
    {
        float shape = (float)im.Height / im.Width; if (bw <= 0 && bh <= 0) { bw = im.Width; bh = im.Height; } else if (bw <= 0) bw = bh / shape; else if (bh <= 0) bh = bw * shape; float k = W / w, x = (w - bw) * px + xx, y = (h - bh) * py + xy;
        using (var o = new SKBitmap(new SKImageInfo(W, H, SKColorType.Rgba8888, SKAlphaType.Premul))) using (var c = new SKCanvas(o)) using (var p = new SKPaint { IsAntialias = true })
        {
            c.Clear(SKColors.Transparent); float s = im.Width / bw, t = im.Height / bh; var from = new SKRect(Math.Max(0, -x * s), Math.Max(0, -y * t), Math.Min(im.Width, (w - x) * s), Math.Min(im.Height, (h - y) * t)); if (from.Width <= 0 || from.Height <= 0) return Skin.Dots(o);
            c.DrawImage(im, from, new SKRect((from.Left / s + x) * k, (from.Top / t + y) * k, (from.Right / s + x) * k, (from.Bottom / t + y) * k), s > k ? new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear) : new SKSamplingOptions(SKCubicResampler.Mitchell), p); c.Flush(); return Skin.Dots(o);
        }
    }
    static void Done(string key, One o, byte[] dots, int W, int H)
    {
        ready.Enqueue(() => { if (dots == null || !all.TryGetValue(key, out One now) || now != o) return; o.shown = Skin.Texture(dots, W, H); foreach (VisualElement v in o.waits) if (Equals(v.userData, key)) { v.style.backgroundImage = Background.FromTexture2D(o.shown); v.AddToClassList("seen"); } o.waits.Clear(); }); Interlocked.Decrement(ref busy);
    }
    // Pictures the page draws itself: a small portrait, a piece of clothing. They come one by one, whenever one is ready.
    sealed class Drawn { public Texture2D shown; public byte[] dots; public int w, h; public readonly HashSet<VisualElement> on = new HashSet<VisualElement>(); }
    static readonly Dictionary<string, Drawn> drawn = new Dictionary<string, Drawn>();
    /** From any thread: the dots as the page has them, the first row on top. */
    public static void Live(string key, int w, int h, byte[] dots)
    {
        int n = w * 4; var t = new byte[dots.Length]; for (int y = 0; y < h; y++) Buffer.BlockCopy(dots, y * n, t, (h - 1 - y) * n, n); for (int i = 3; i < t.Length; i += 4) { int s = t[i]; if (s > 0 && s < 255) for (int k = i - 3; k < i; k++) t[k] = (byte)Math.Min(255, (t[k] * 255 + s / 2) / s); }
        ready.Enqueue(() => { if (!drawn.TryGetValue(key, out Drawn d)) drawn[key] = d = new Drawn(); Texture2D was = d.shown; d.shown = Skin.Texture(t, w, h); foreach (VisualElement e in d.on) Put(e, d.shown); if (was != null) Painter.Toss(was); });
    }
    static void Put(VisualElement e, Texture2D t) { e.style.backgroundImage = Background.FromTexture2D(t); e.style.backgroundSize = new BackgroundSize(BackgroundSizeType.Contain); e.style.backgroundPositionX = new BackgroundPosition(BackgroundPositionKeyword.Center); e.style.backgroundPositionY = new BackgroundPosition(BackgroundPositionKeyword.Center); e.style.backgroundRepeat = new BackgroundRepeat(Repeat.NoRepeat, Repeat.NoRepeat); e.AddToClassList("seen"); }
    // A whole list can be built before it has a panel. Bind on attachment so even
    // the first copies of a repeated icon receive the most recent texture.
    static void Change(VisualElement e, string next)
    {
        if (e.userData is string old && old.StartsWith("live:"))
        {
            if (drawn.TryGetValue(old.Substring(5), out Drawn d)) d.on.Remove(e);
            e.UnregisterCallback<AttachToPanelEvent>(Attached);
            e.UnregisterCallback<DetachFromPanelEvent>(Detached);
            e.RemoveFromClassList("seen");
        }
        e.userData = next;
        e.style.backgroundImage = StyleKeyword.None;
    }
    static void Attached(AttachToPanelEvent evt)
    {
        if (evt.target is VisualElement e && e.userData is string id && id.StartsWith("live:")) Bind(e, id.Substring(5));
    }
    static void Detached(DetachFromPanelEvent evt)
    {
        if (evt.target is VisualElement e && e.userData is string id && id.StartsWith("live:") &&
            drawn.TryGetValue(id.Substring(5), out Drawn d)) d.on.Remove(e);
    }
    static void Bind(VisualElement e, string key)
    {
        if (!drawn.TryGetValue(key, out Drawn d)) drawn[key] = d = new Drawn();
        d.on.Add(e);
        if (d.shown != null) Put(e, d.shown);
    }
    static void Watch(VisualElement e, string key)
    {
        if (Equals(e.userData, "live:" + key)) return;
        Change(e, "live:" + key);
        e.RegisterCallback<AttachToPanelEvent>(Attached);
        e.RegisterCallback<DetachFromPanelEvent>(Detached);
        if (e.panel != null) Bind(e, key);
    }
    /** Lets go of the drawn pictures whose name begins so: their screen is gone. */
    public static void Drop(string begins) { var gone = new List<string>(); foreach (string k in drawn.Keys) if (k.StartsWith(begins)) gone.Add(k); foreach (string k in gone) { if (drawn[k].shown != null) Painter.Toss(drawn[k].shown); drawn.Remove(k); } }

    // A sheet with many pieces is unpacked once for all of them.
    static readonly Dictionary<string, Lazy<SKImage>> sheets = new Dictionary<string, Lazy<SKImage>>(); static readonly List<string> order = new List<string>();
    static SKImage Sheet(string file, Func<byte[]> read)
    {
        Lazy<SKImage> l; lock (sheets) { if (!sheets.TryGetValue(file, out l)) { if (order.Count > 2) { sheets.Remove(order[0]); order.RemoveAt(0); } order.Add(file); sheets[file] = l = new Lazy<SKImage>(() => { using (SKBitmap b = SKBitmap.Decode(read())) { b.SetImmutable(); return SKImage.FromBitmap(b); } }); } } return l.Value;
    }
    /** The pieces cut from files whose name begins so are not needed for now. */
    public static void Forget(string begins)
    {
        lock (sheets) { order.RemoveAll(f => f.StartsWith(begins)); foreach (string f in new List<string>(sheets.Keys)) if (f.StartsWith(begins)) sheets.Remove(f); }
        foreach (string k in new List<string>(all.Keys)) if (k.StartsWith(begins)) { if (all[k].shown != null) Painter.Toss(all[k].shown); all.Remove(k); }
    }

    static byte[] Cut(SKImage im, int W, int H, int across, int down, int at, bool fill)
    {
        using (var o = new SKBitmap(new SKImageInfo(W, H, SKColorType.Rgba8888, SKAlphaType.Premul)))
        {
            float w = (float)im.Width / across, h = (float)im.Height / down; var from = SKRect.Create(at % across * w, at / across * h, w, h); if (across * down > 1) { float e = across == 4 ? .034f : .012f; from.Inflate(-w * e, -h * e); w = from.Width; h = from.Height; } // nothing of the piece beside it
            float k = fill ? Math.Max(W / w, H / h) : Math.Min(W / w, H / h);
            var to = SKRect.Create((W - w * k) / 2, (H - h * k) / 2, w * k, h * k); using (var c = new SKCanvas(o)) using (var p = new SKPaint { IsAntialias = true }) { c.Clear(SKColors.Transparent); c.DrawImage(im, from, to, k < 1 ? new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear) : new SKSamplingOptions(SKCubicResampler.Mitchell), p); c.Flush(); } return Skin.Dots(o);
        }
    }
    /** Hands over what is ready, a little in every picture. Called by the thread of the screen. */
    public static void Step() { for (int i = 0; i < 4 && ready.TryDequeue(out Action f); i++) f(); }
    /** Lets go of every picture that no screen shows. */
    public static void Tidy(HashSet<Texture2D> shown) { var gone = new List<string>(); foreach (var (k, o) in all) if (o.shown != null && !shown.Contains(o.shown)) gone.Add(k); foreach (string k in gone) { Painter.Toss(all[k].shown); all.Remove(k); } }
}
