using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Net.WebSockets;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using SkiaSharp;

// The page of the game: its rules (Script), its words and pictures (Letters, Brush, Glass) and what they need from the
// phone. Nothing here belongs to Unity, so the same page also runs on a computer without it (unity/desk).
// `Turn` runs everything on the thread that made the page; `glass` and `brush` belong to whoever runs `Draw`.
public sealed unsafe partial class Page : IDisposable {
    // What the app around the page can do. Any of these may be left as it is.
    public class Host {
        public virtual byte[] File(string name) => null;                    // a file of the game that lies in the app
        public virtual string Told(string what) => "";                       // agent, cores, memory
        public virtual void Say(string line, bool bad) { }
        public virtual void Ask(string what, string a, string b, string c, byte[] data) { }   // open, reload, leave, shake, copy, share, save, turn
        public virtual void Type(int how, string text, int from, int to, string kind, int most, string enter, string hint) { }
        public virtual void Message(byte* data, int size) { }                // a message for the painter of 3D views
        public virtual bool Look(int view, int w, int h, byte* to) => false; // what that painter makes of a view, as plain dots
        public virtual void Ui(string name, string words) { }                // what a screen that the app itself puts up shows
        public virtual void UiPicture(string key, int w, int h, byte[] dots) { } // a canvas of the page for such a screen, told by the thread that draws
        public virtual string Keep => null;                                 // the file everything the game remembers is kept in
        public virtual Band Band => null;                                    // the loudspeaker, if there is one
    }
    public sealed class Picture { public int id; public byte[] data; public SKImage image; public SKImage[] less; public long used; public int width, height; }

    readonly Script script = new Script(); readonly Script.Door door; public readonly Host host;
    public readonly Letters letters = new Letters(); public readonly Brush brush; public readonly Glass glass;
    readonly ConcurrentQueue<Action> inbox = new ConcurrentQueue<Action>(); public readonly AutoResetEvent bell = new AutoResetEvent(false);
    readonly Stopwatch time = Stopwatch.StartNew(); readonly Dictionary<string, string> kept = new Dictionary<string, string>(); bool keptChanged; double keptAt;
    readonly ConcurrentDictionary<int, Picture> pictures = new ConcurrentDictionary<int, Picture>(); int pictureNames; long clock;
    public Action<Action> Draw = f => f();       // hands work over to the thread that draws
    public Action<Action> DrawNow = f => f();    // the same, and waits for it
    public Action Ordered = () => { };           // everything has its place: a new picture may be painted, said by the thread that draws
    // A sheet that a 3D view shows. The game does not wait for its dots, as it has to when it reads them itself: the painter
    // hands them on, and what the game says next to the 3D views waits there until they have come.
    public struct Lent { public IntPtr dots; public int size; }
    readonly ConcurrentDictionary<int, Lent> lent = new ConcurrentDictionary<int, Lent>(); volatile int lentDone; public int Lends { get; private set; }
    public bool Came(int n) => lentDone >= n; public Lent Borrow(int n) => lent.TryRemove(n, out var l) ? l : default;
    public double Now => time.Elapsed.TotalMilliseconds;
    bool closed;

    public Page(Host h) {
        host = h; Script.Failed = m => host.Say(m, true); brush = new Brush(letters, Shown); glass = new Glass(brush);
        void Add(string n, Script.Native f) => script.Add(n, f);
        Add("print", (ref Script.Call c) => host.Say(c.Text(0), false)); Add("__cry", (ref Script.Call c) => host.Say(c.Text(0), true));
        Add("__now", (ref Script.Call c) => c.Return(Now));
        Add("__told", (ref Script.Call c) => c.Return(host.Told(c.Text(0)) ?? ""));
        Add("__read", (ref Script.Call c) => { var d = host.File(c.Text(0)); if (d == null) { host.Say("no file " + c.Text(0), true); c.Return(""); } else c.Return(Encoding.UTF8.GetString(d)); });
        // ---- letters
        Add("__face", (ref Script.Call c) => { var d = host.File(c.Text(1).Replace(".woff2", ".ttf")); if (d == null) { host.Say("no font " + c.Text(1), true); return; } var r = c.Text(4); letters.Add(c.Text(0), d, c.Int(2), c.Int(3), r == "" ? null : r.Split(',').Select(int.Parse).ToArray()); });
        Add("__font", (ref Script.Call c) => c.Return(letters.Find(c.Text(0), c.Int(1), c.Int(2), c.Yes(3))));
        Add("__fontSize", (ref Script.Call c) => { letters.Size(c.Int(0), out var u, out var d, out var g, out var x); var p = (double*)c.Bytes(1, out _); p[0] = u; p[1] = d; p[2] = g; p[3] = x; });
        Add("__wide", (ref Script.Call c) => c.Return(letters.Wide(c.Int(0), c.Text(1))));
        // ---- drawing
        Add("__pen", (ref Script.Call c) => { var w = Words(ref c, out var n); Draw(() => { fixed (int* p = w) brush.Run(p, n); Free(w); }); });
        Add("__draw", (ref Script.Call c) => { var w = Words(ref c, out var n); Draw(() => { fixed (int* p = w) glass.Take(p, n); Free(w); }); });
        Add("__order", (ref Script.Call c) => { var w = Words(ref c, out var n); Draw(() => { fixed (int* p = w) glass.Order(p, n); Free(w); Ordered(); }); });
        Add("__dots", (ref Script.Call c) => { int id = c.Int(0), x = c.Int(1), y = c.Int(2), w = c.Int(3), h = c.Int(4); var to = c.Bytes(5, out _); DrawNow(() => { var s = brush.Get(id); if (s != null) brush.Read(s, x, y, w, h, to); }); });
        Add("__lend", (ref Script.Call c) => {
            int id = c.Int(0), w = c.Int(1), h = c.Int(2), n = ++Lends; Draw(() => { var l = new Lent { size = w * h * 4 }; l.dots = System.Runtime.InteropServices.Marshal.AllocHGlobal(l.size); try { var s = brush.Get(id); if (s != null) brush.Read(s, 0, 0, w, h, (byte*)l.dots); else new Span<byte>((void*)l.dots, l.size).Clear(); } finally { lent[n] = l; lentDone = n; } }); c.Return(n);
        });
        Add("__pack", (ref Script.Call c) => { int id = c.Int(0), kind = c.Int(1), q = c.Int(2); byte[] back = null; DrawNow(() => { var s = brush.Get(id); if (s != null) using (var d = s.Picture().Encode(kind == 1 ? SKEncodedImageFormat.Jpeg : kind == 2 ? SKEncodedImageFormat.Webp : SKEncodedImageFormat.Png, q)) back = d.ToArray(); }); c.Return(back ?? new byte[0]); });
        Add("__picture", (ref Script.Call c) => { var id = c.Int(0); var name = c.Text(1); var data = c.Count > 2 ? c.Copy(2) : null; if (data != null && data.Length == 0) data = null; Load(id, name, data); });
        Add("__forget", (ref Script.Call c) => { if (pictures.TryRemove(c.Int(0), out var p)) Draw(() => { Toss(p); }); });
        // ---- kept on the phone
        Read(); Add("__kept", (ref Script.Call c) => c.Return(Json(kept)));
        Add("__keep", (ref Script.Call c) => { var k = c.Text(0); if (c.Nothing(1)) kept.Remove(k); else kept[k] = c.Text(1); keptChanged = true; });
        // ---- the net
        Add("__fetch", (ref Script.Call c) => Fetch(c.Int(0), c.Text(1), c.Text(2), c.Text(3), c.Nothing(4) ? null : c.Copy(4)));
        Add("__file", (ref Script.Call c) => { int id = c.Int(0); string name = c.Text(1), url = c.Text(2); Task.Run(() => { byte[] d = null; try { d = host.File(name); } catch (Exception e) { host.Say("no file " + name + " " + e.Message, true); } if (d != null) Tell(3, id, "200|OK\n{}", d); else Fetch(id, "GET", url, "{}", null); }); });
        Add("__drop", (ref Script.Call c) => { if (going.TryRemove(c.Int(0), out var s)) s.Cancel(); });
        Add("__line", (ref Script.Call c) => Line(c.Int(0), c.Text(1), c.Text(2)));
        Add("__say", (ref Script.Call c) => { if (lines.TryGetValue(c.Int(0), out var l)) l.out_.Enqueue(c.Nothing(1) ? (WebSocketMessageType.Binary, c.Copy(2)) : (WebSocketMessageType.Text, Encoding.UTF8.GetBytes(c.Text(1)))); if (l != null) l.more.Release(); });
        Add("__hang", (ref Script.Call c) => { if (lines.TryGetValue(c.Int(0), out var l)) { l.code = c.Int(1); l.why = c.Text(2); l.shut = true; l.more.Release(); } });
        // ---- the phone
        Add("__random", (ref Script.Call c) => { var b = new byte[c.Int(0)]; using (var r = RandomNumberGenerator.Create()) r.GetBytes(b); c.Return(b); });
        Add("__sum", (ref Script.Call c) => { using (var s = SHA256.Create()) c.Return(s.ComputeHash(c.Copy(0))); });
        Add("__normal", (ref Script.Call c) => c.Return(c.Text(1).Normalize(c.Text(0) == "NFD" ? NormalizationForm.FormD : c.Text(0) == "NFKD" ? NormalizationForm.FormKD : c.Text(0) == "NFKC" ? NormalizationForm.FormKC : NormalizationForm.FormC)));
        foreach (var n in new[] { "open", "reload", "leave", "shake", "copy", "turn" }) { var what = n; Add("__" + n, (ref Script.Call c) => host.Ask(what, c.Count > 0 ? c.Text(0) : "", "", "", null)); }
        Add("__share", (ref Script.Call c) => host.Ask("share", c.Text(0), c.Text(1), c.Text(2), c.Nothing(3) ? null : c.Copy(3)));
        Add("__save", (ref Script.Call c) => host.Ask("save", c.Text(0), "", "", c.Copy(1)));
        Add("__type", (ref Script.Call c) => host.Type(c.Int(0), c.Text(1), c.Int(2), c.Int(3), c.Text(4), c.Int(5), c.Text(6), c.Text(7)));
        Add("__unity", (ref Script.Call c) => { var p = c.Bytes(0, out var n); host.Message(p, n); });
        Add("__ui", (ref Script.Call c) => host.Ui(c.Text(0), c.Text(1)));
        Add("__uiPicture", (ref Script.Call c) => { string key = c.Text(0); int id = c.Int(1), w = c.Int(2), h = c.Int(3); Draw(() => { var s = brush.Get(id); if (s == null) return; var b = new byte[w * h * 4]; fixed (byte* p = b) brush.Read(s, 0, 0, w, h, p); host.UiPicture(key, w, h, b); }); });
        Add("__look", (ref Script.Call c) => { var p = c.Bytes(3, out var n); int w = c.Int(1), h = c.Int(2); c.Return(n >= w * h * 4 && host.Look(c.Int(0), w, h, p) ? 1 : 0); });
        // ---- sound
        Add("__clock", (ref Script.Call c) => c.Return(host.Band?.Time ?? 0));
        Add("__samples", (ref Script.Call c) => { var f = host.Band?.Read(c.Int(0), c.Int(1)) ?? new float[0]; var b = new byte[f.Length * 4]; Buffer.BlockCopy(f, 0, b, 0, b.Length); c.Return(b); });
        Add("__sound", (ref Script.Call c) => {
            var band = host.Band; if (band == null) return; var w = c.Text(0).Split('|'); var d = c.Nothing(1) ? null : c.Copy(1);
            if (w[0] == "do") { var l = new double[d.Length / 8]; Buffer.BlockCopy(d, 0, l, 0, d.Length); band.Hear(l); }
            else if (w[0] == "put") { var f = new float[d.Length / 4]; Buffer.BlockCopy(d, 0, f, 0, d.Length); band.Put(int.Parse(w[1]), f, int.Parse(w[2]), (int)double.Parse(w[3], CultureInfo.InvariantCulture)); }
            else if (w[0] == "unpack") band.Unpack(int.Parse(w[1]), d); else if (w[0] == "drop") band.Put(int.Parse(w[1]), null, 1, 1);
        });
        if (host.Band != null) host.Band.Say = (id, words) => Tell(16, id, words);
        script.Run("globalThis.console={log:(...a)=>print(a.map(String).join(' ')),info(){},debug(){},warn:(...a)=>print(a.map(String).join(' ')),error:(...a)=>__cry(a.map(x=>x&&x.stack||String(x)).join(' ')),table(){},group(){},groupEnd(){},time(){},timeEnd(){},trace(){},assert(){}};", "console.js");
        if (!script.Run(host.File("page.js"), "page.js")) throw new InvalidOperationException("page.js"); door = script.Find("anh3");
    }
    /** Opens the game. `words` is what app.js `open` wants to know. */
    public void Open(string words) { door.Tell(2, 0, words, null); script.Run(host.File("main.js"), "main.js"); }
    public bool Run(string code, string name) => script.Run(code, name);

    static readonly ConcurrentBag<int[]> spare = new ConcurrentBag<int[]>();
    static int[] Words(ref Script.Call c, out int n) { var p = (int*)c.Bytes(0, out _); n = c.Int(1); int[] w = null; if (!spare.TryTake(out w) || w.Length < n) w = new int[Math.Max(n, 16384)]; System.Runtime.InteropServices.Marshal.Copy((IntPtr)p, w, 0, n); return w; }
    static void Free(int[] w) { if (w.Length < 1 << 20 && spare.Count < 8) spare.Add(w); }

    // ---- the thread of the game
    /** Something happened, from any thread. See `anh3` in unity/page/app.js. */
    public void Tell(int kind, int id = 0, string words = null, byte[] bytes = null) { inbox.Enqueue(() => door.Tell(kind, id, words, bytes)); bell.Set(); }
    public bool wants; // a picture is wanted at the next beat
    /** Does what there is to do. The answer is how many milliseconds it may sleep. `beat` is the time of a new picture or below zero. */
    public double Turn(double beat, double most = 1e9) {
        var start = Now; if (beat >= 0) door.Tell(1, beat, null, null);
        for (;;) {
            while (inbox.TryDequeue(out var f)) f();
            var v = door.Call(0, 0);
            if (v != 0) { wants = v < 0; v = Math.Abs(v); if (!inbox.IsEmpty) continue; if (keptChanged && Now - keptAt > 700) Write(); return keptChanged ? Math.Min(v, 700) : v; }
            if (Now - start > most) return 0;
        }
    }
    public void Tidy() => script.Tidy();
    public void Rest(double seconds) => script.Rest(seconds);
    public void Dispose() { if (closed) return; closed = true; Write(); foreach (var l in lines.Values) l.stop.Cancel(); foreach (var g in going.Values) g.Cancel(); foreach (var n in lent.Keys) if (lent.TryRemove(n, out var l)) System.Runtime.InteropServices.Marshal.FreeHGlobal(l.dots); }

    // ---- pictures
    // A picture, or the same one made half as large again and again. Several threads may paint and ask at once, so nothing
    // is given back while they do: `Trim` waits for the next stroke that runs alone.
    SKImage Shown(int id, int half) {
        if (!pictures.TryGetValue(id, out var p)) return null; p.used = Interlocked.Increment(ref clock);
        if (p.image == null && p.data != null) lock (p) if (p.image == null) { var im = Decode(p.data); if (im != null) { p.less = Halves(im); p.image = im; Draw(() => Trim(p)); } }
        return half <= 0 || p.less == null || p.less.Length == 0 ? p.image : p.less[Math.Min(half, p.less.Length) - 1];
    }
    static void Toss(Picture p) { p.image?.Dispose(); if (p.less != null) foreach (var l in p.less) l.Dispose(); p.image = null; p.less = null; }
    // Made where pictures are unpacked, away from the thread that paints: a large picture shown small would hold that up.
    static SKImage[] Halves(SKImage im) {
        var l = new List<SKImage>(); var from = im; if (Math.Max(im.Width, im.Height) <= 64) return null;
        using (var p = new SKPaint { BlendMode = SKBlendMode.Src }) while (Math.Max(from.Width, from.Height) > 24 && Math.Min(from.Width, from.Height) > 1) {
            var b = new SKBitmap(new SKImageInfo(Math.Max(1, from.Width / 2), Math.Max(1, from.Height / 2), SKColorType.Rgba8888, SKAlphaType.Premul)); using (var c = new SKCanvas(b)) { c.DrawImage(from, new SKRect(0, 0, from.Width, from.Height), new SKRect(0, 0, b.Width, b.Height), new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.None), p); c.Flush(); }
            b.SetImmutable(); l.Add(from = SKImage.FromBitmap(b));
        }
        return l.ToArray();
    }
    static SKImage Decode(byte[] d) { using (var data = SKData.CreateCopy(d)) using (var codec = SKCodec.Create(data)) { if (codec == null) return null; var info = new SKImageInfo(codec.Info.Width, codec.Info.Height, SKColorType.Rgba8888, SKAlphaType.Premul); var b = new SKBitmap(info); var r = codec.GetPixels(info, b.GetPixels()); if (r != SKCodecResult.Success && r != SKCodecResult.IncompleteInput) { b.Dispose(); return null; } b.SetImmutable(); return SKImage.FromBitmap(b); } }
    public static long Room = 160L << 20;
    // Pictures not used for longest are unpacked again when they are needed.
    void Trim(Picture keep) { long sum = 0; foreach (var q in pictures.Values) if (q.image != null) sum += q.width * q.height * 5L; if (sum <= Room) return; foreach (var q in pictures.Values.Where(q => q.image != null && q != keep).OrderBy(q => q.used)) { Toss(q); sum -= q.width * q.height * 5L; if (sum <= Room * 3 / 4) break; } }

    // ---- what the game remembers
    void Read() {
        if (host.Keep == null) return; foreach (var f in new[] { host.Keep, host.Keep + ".new" }) try { if (!File.Exists(f)) continue; using (var r = new BinaryReader(File.OpenRead(f), Encoding.UTF8)) { var n = r.ReadInt32(); for (var i = 0; i < n; i++) { var k = r.ReadString(); kept[k] = r.ReadString(); } } return; } catch (Exception e) { kept.Clear(); host.Say("kept: " + e.Message, true); }
    }
    readonly object writing = new object();
    /** Writes it down now. Called by itself soon after a change, and by the app before it goes to sleep. */
    public void Write() {
        if (!keptChanged || host.Keep == null) { keptChanged = false; return; } keptChanged = false; keptAt = Now; var m = new MemoryStream();
        using (var w = new BinaryWriter(m, Encoding.UTF8, true)) { w.Write(kept.Count); foreach (var p in kept) { w.Write(p.Key); w.Write(p.Value); } }
        var data = m.ToArray(); void Go() { lock (writing) try { var t = host.Keep + ".new"; File.WriteAllBytes(t, data); if (File.Exists(host.Keep)) File.Replace(t, host.Keep, null); else File.Move(t, host.Keep); } catch (Exception e) { host.Say("keep: " + e.Message, true); } }
        if (closed) Go(); else Task.Run(Go);
    }
    public static string Json(IEnumerable<KeyValuePair<string, string>> l) { var s = new StringBuilder("{"); foreach (var p in l) { if (s.Length > 1) s.Append(','); Quote(s, p.Key); s.Append(':'); Quote(s, p.Value); } return s.Append('}').ToString(); }
    public static void Quote(StringBuilder s, string t) { s.Append('"'); foreach (var c in t) if (c == '"' || c == '\\') s.Append('\\').Append(c); else if (c < 32 || c == 0x2028 || c == 0x2029) s.Append("\\u").Append(((int)c).ToString("x4")); else s.Append(c); s.Append('"'); }
}
