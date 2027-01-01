using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using SkiaSharp;

// The app without Unity: runs the page and its drawing on a computer, to compare it with a browser.
static class Desk {
    static string assets, page;
    static byte[] Asset(string path) { path = path.Split('?')[0]; foreach (var p in new[] { Path.Combine(assets, path), Path.Combine(page, path) }) if (File.Exists(p)) return File.ReadAllBytes(p); return null; }
    // Canvases that change all the time. CHIP lets a graphics chip draw them, here one that is only imitated.
    static readonly Dictionary<int, SKImage> lives = new Dictionary<int, SKImage>();
    static unsafe void Lives(Easel.Scene s) { foreach (var l in s.lives) { if (lives.TryGetValue(l.id, out var was)) { was.Dispose(); lives.Remove(l.id); } if (l.dots != IntPtr.Zero) { lives[l.id] = SKImage.FromPixelCopy(new SKImageInfo(l.w, l.h, SKColorType.Rgba8888, SKAlphaType.Premul), l.dots, l.w * 4); System.Runtime.InteropServices.Marshal.FreeHGlobal(l.dots); } else if (l.name != 0) lives[l.id] = Theirs.Look(l.name, l.w, l.h); } }
    // The other side of Chip.cs: a desk like Unity's, on a thread of its own.
    static unsafe class Theirs {
        const string E = "libEGL.so.1", G = "libGLESv2.so.2";
        [System.Runtime.InteropServices.DllImport(E)] static extern IntPtr eglGetPlatformDisplay(int kind, IntPtr of, IntPtr* wants); [System.Runtime.InteropServices.DllImport(E)] static extern int eglInitialize(IntPtr d, IntPtr a, IntPtr b); [System.Runtime.InteropServices.DllImport(E)] static extern int eglBindAPI(int api);
        [System.Runtime.InteropServices.DllImport(E)] static extern int eglChooseConfig(IntPtr d, int* w, IntPtr* c, int n, int* m); [System.Runtime.InteropServices.DllImport(E)] static extern IntPtr eglCreateContext(IntPtr d, IntPtr c, IntPtr s, int* w); [System.Runtime.InteropServices.DllImport(E)] static extern int eglMakeCurrent(IntPtr d, IntPtr a, IntPtr b, IntPtr c);
        [System.Runtime.InteropServices.DllImport(G)] static extern void glGenFramebuffers(int n, uint* f); [System.Runtime.InteropServices.DllImport(G)] static extern void glBindFramebuffer(int k, uint f); [System.Runtime.InteropServices.DllImport(G)] static extern void glFramebufferTexture2D(int k, int a, int t, uint n, int l); [System.Runtime.InteropServices.DllImport(G)] static extern void glReadPixels(int x, int y, int w, int h, int f, int t, void* p);
        static readonly System.Collections.Concurrent.BlockingCollection<Action> todo = new System.Collections.Concurrent.BlockingCollection<Action>(); static uint frame;
        static void Do(Action f) { using (var e = new System.Threading.ManualResetEventSlim()) { todo.Add(() => { try { f(); } finally { e.Set(); } }); e.Wait(); } }
        public static Chip Open() {
            new System.Threading.Thread(() => { foreach (var f in todo.GetConsumingEnumerable()) f(); }) { IsBackground = true }.Start(); Chip made = null;
            Do(() => { var d = eglGetPlatformDisplay(0x31DD, IntPtr.Zero, null); eglInitialize(d, IntPtr.Zero, IntPtr.Zero); eglBindAPI(0x30A0); var w = stackalloc int[] { 0x3033, 1, 0x3040, 0x40, 0x3038 }; IntPtr c; int n; eglChooseConfig(d, w, &c, 1, &n); var v = stackalloc int[] { 0x3098, 3, 0x3038 }; var x = eglCreateContext(d, c, IntPtr.Zero, v); if (eglMakeCurrent(d, IntPtr.Zero, IntPtr.Zero, x) == 0) Console.Error.WriteLine("no desk"); uint f; glGenFramebuffers(1, &f); frame = f; made = Chip.Beside(); });
            return made;
        }
        public static SKImage Look(uint name, int w, int h) { SKImage im = null; Do(() => { var b = new byte[w * h * 4]; glBindFramebuffer(0x8D40, frame); glFramebufferTexture2D(0x8D40, 0x8CE0, 0x0DE1, name, 0); fixed (byte* p = b) { glReadPixels(0, 0, w, h, 0x1908, 0x1401, p); im = SKImage.FromPixelCopy(new SKImageInfo(w, h, SKColorType.Rgba8888, SKAlphaType.Premul), (IntPtr)p, w * 4); } }); return im; }
    }
    // Everything on one picture, the way the app puts it on the screen (Assets/Game/App.cs).
    static double Seconds;
    static void Shot(Easel g, string path, int w, int h, float ratio, Action<SKCanvas, Glass.Spot> view = null) {
        var clock = Stopwatch.StartNew(); g.width = (int)Math.Round(w * ratio); g.height = (int)Math.Round(h * ratio); g.ratio = ratio; g.painted = 0; g.spent = 0; var s = g.Paint();
        foreach (var f in s.fresh) { (f.cell.shown as SKImage)?.Dispose(); f.cell.shown = SKImage.FromPixelCopy(new SKImageInfo(Easel.Size, Easel.Size, SKColorType.Rgba8888, SKAlphaType.Premul), f.dots, Easel.Size * 4); g.Back(f.dots); } foreach (var c in s.gone) (c.shown as SKImage)?.Dispose(); Lives(s);
        using (var b = new SKBitmap(new SKImageInfo(s.width, s.height, SKColorType.Rgba8888, SKAlphaType.Premul))) using (var c = new SKCanvas(b)) {
            c.Clear(SKColors.White);
            for (var i = 0; i < s.count; i++) {
                var q = s.spots[i]; c.Save(); c.ResetMatrix(); c.ClipRect(new SKRect(q.left * ratio, q.top * ratio, q.right * ratio, q.bottom * ratio), SKClipOperation.Intersect, false);
                if (q.round) { var r = new SKRoundRect(); r.SetRectRadii(new SKRect(q.rl * ratio, q.rt * ratio, q.rr * ratio, q.rb * ratio), new[] { new SKPoint(q.r0 * ratio, q.r0 * ratio), new SKPoint(q.r1 * ratio, q.r1 * ratio), new SKPoint(q.r2 * ratio, q.r2 * ratio), new SKPoint(q.r3 * ratio, q.r3 * ratio) }); c.ClipRoundRect(r, SKClipOperation.Intersect, true); }
                if (q.veil != 0) c.SaveLayer(); c.Save();
                using (var p = new SKPaint { Color = new SKColor(0, 0, 0, (byte)Math.Round(255 * q.fade)) }) {
                    if (q.kind == 1) { c.Concat(new SKMatrix(q.a, q.c, q.e, q.b, q.d, q.f, 0, 0, 1)); for (var k = s.from[i]; k < s.from[i] + s.many[i]; k++) { var z = s.quads[k]; if (z.cell.plain) { var o = z.cell.colour; var al = (byte)(o >> 24); byte U(uint v) => al == 0 ? (byte)0 : (byte)Math.Min(255, (v & 255) * 255 / al); using (var pp = new SKPaint { Color = new SKColor(U(o), U(o >> 8), U(o >> 16), (byte)(al * q.fade)) }) c.DrawRect(new SKRect(z.x, z.y, z.x + Easel.Size, z.y + Easel.Size), pp); } else c.DrawImage((SKImage)z.cell.shown, z.x, z.y, new SKSamplingOptions(SKFilterMode.Linear), p); } }
                    else if (q.kind == 5) { c.Scale(ratio, ratio); q.At(Seconds, out var ex, out var fy); c.Concat(new SKMatrix(q.a, q.c, ex, q.b, q.d, fy, 0, 0, 1)); if (lives.TryGetValue(q.id, out var im)) c.DrawImage(im, new SKRect(q.x, q.y, q.x + q.w, q.y + q.h), new SKSamplingOptions(SKFilterMode.Linear), p); }
                    else if (q.kind == 2) { c.Scale(ratio, ratio); c.Concat(new SKMatrix(q.a, q.c, q.e, q.b, q.d, q.f, 0, 0, 1)); if (view != null) view(c, q); else using (var pp = new SKPaint { Color = new SKColor(90, 150, 200) }) c.DrawRect(new SKRect(q.x, q.y, q.x + q.w, q.y + q.h), pp); }
                }
                c.Restore();
                if (q.veil != 0) { float a = q.t0 * ratio, z = Math.Max(q.t3 * ratio, a + .001f); SKColor K(float v) => new SKColor(0, 0, 0, (byte)Math.Round(v * 255)); using (var sh = SKShader.CreateLinearGradient(q.veil == 1 ? new SKPoint(a, 0) : new SKPoint(0, a), q.veil == 1 ? new SKPoint(z, 0) : new SKPoint(0, z), new[] { K(q.v0), K(q.v1), K(q.v2), K(q.v3) }, new[] { 0, (q.t1 * ratio - a) / (z - a), (q.t2 * ratio - a) / (z - a), 1 }, SKShaderTileMode.Clamp)) using (var p = new SKPaint { Shader = sh, BlendMode = SKBlendMode.DstIn }) c.DrawPaint(p); c.Restore(); }
                c.Restore();
            }
            c.Flush(); using (var im = SKImage.FromBitmap(b)) using (var d = im.Encode(SKEncodedImageFormat.Png, 90)) File.WriteAllBytes(path, d.ToArray());
        }
        Console.Error.WriteLine($"{Path.GetFileName(path)}: {s.count} sheets, {s.quads.Count} squares, {g.painted} painted in {g.spent:F0} ms");
    }

    // The whole app on a computer: `desk play <game> <page> <steps.js> [out]`. The steps drive it like a finger would.
    sealed class Home : Page.Host {
        public string game, page, keep; public bool over; public readonly Dictionary<string, byte[]> had = new Dictionary<string, byte[]>(); public Action<string, string, string, string> asked;
        public override byte[] File(string n) { n = n.Split('?')[0]; foreach (var p in new[] { Path.Combine(page, n), Path.Combine(game, n) }) if (System.IO.File.Exists(p)) return System.IO.File.ReadAllBytes(p); return null; }
        public override string Told(string w) => w == "agent" ? "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 Anh3Unity/2" : w == "rate" ? band == null ? "" : band.rate.ToString() : w == "late" ? ".02" : w == "unity" ? record == null ? "" : "1" : w == "ui" ? ui ? "1" : "" : "8"; static readonly bool ui = Environment.GetEnvironmentVariable("UI") != null; // UI: the screens of Assets/Ui, which are only said here
        public override void Ui(string name, string words) => Console.Error.WriteLine("UI " + name + " " + (words.Length > 60000 ? words.Substring(0, 2500) : words)); public BinaryWriter record;
        public override void Say(string l, bool bad) => Console.Error.WriteLine((bad ? "! " : "  ") + (l.Length > 900 ? l.Substring(0, 900) : l));
        public override void Ask(string what, string a, string b, string c, byte[] d) => asked?.Invoke(what, a, b, c);
        public override string Keep => keep; public Band band; public override Band Band => band;
        public long messages; public override unsafe void Message(byte* d, int n) { messages += n; if (record != null) { record.Write(n); record.Write(new ReadOnlySpan<byte>(d, n)); } }
        public override void Type(int how, string t, int a, int b, string k, int m, string e, string h) => Console.Error.WriteLine($"  keyboard {how} {k} '{t}'");
    }
    static void Play(string[] a) {
        if (Environment.GetEnvironmentVariable("FLAGS") is string flags) Script.Flags(flags); // FLAGS="--prof --logfile=v8.log" and then `node --prof-process v8.log`
        var h = new Home { game = a[1], page = a[2], keep = Environment.GetEnvironmentVariable("KEEP") }; if (Environment.GetEnvironmentVariable("RECORD") is string rec) h.record = new BinaryWriter(File.Create(rec));
        if (Environment.GetEnvironmentVariable("SOUND") is string snd) { var band = h.band = new Band(48000) { Decode = Mp3 }; var raw = File.Create(snd); new System.Threading.Thread(() => { var t = Stopwatch.StartNew(); long n = 0; var part = new float[1024]; var b = new byte[4096]; for (;;) { if (n > t.Elapsed.TotalSeconds * 48000 + 960) { System.Threading.Thread.Sleep(3); continue; } Array.Clear(part, 0, 1024); band.Fill(part, 2); n += 512; Buffer.BlockCopy(part, 0, b, 0, 4096); raw.Write(b, 0, 4096); raw.Flush(); } }) { IsBackground = true }.Start(); } var into = a.Length > 4 ? a[4] : "."; Directory.CreateDirectory(into); var done = false; int w = 412, ht = 915; float ratio = 2;
        var p = new Page(h) { Origin = "https://biti1903.github.io" }; var easel = new Easel(p.glass, int.Parse(Environment.GetEnvironmentVariable("HANDS") ?? "1")); double load = 0, frames = 0; var clock = Stopwatch.StartNew();
        h.asked = (what, x, y, z) => { var q = x.Split('|'); if (what == "copy" && q[0] == "desk-shot") { p.DrawNow(() => Shot(easel, Path.Combine(into, q[1] + ".png"), w, ht, ratio)); } else if (what == "copy" && q[0] == "desk-end") done = true; else if (what == "copy" && q[0] == "desk-size") { w = int.Parse(q[1]); ht = int.Parse(q[2]); ratio = float.Parse(q[3]); p.Tell(7, 0, $"{{\"w\":{w},\"h\":{ht},\"ratio\":{ratio}}}"); } else if (what == "copy" && q[0] == "desk-tell") p.Tell(int.Parse(q[1]), int.Parse(q[2]), string.Join("|", q.Skip(3))); else Console.Error.WriteLine($"  ask {what} {x}"); };
        var steps = File.ReadAllText(a[3]); var m = System.Text.RegularExpressions.Regex.Match(steps, @"^//\s*(\d+)x(\d+)(?:@([\d.]+))?\s*(\S*)"); var search = "?may=1"; if (m.Success) { w = int.Parse(m.Groups[1].Value); ht = int.Parse(m.Groups[2].Value); if (m.Groups[3].Value != "") ratio = float.Parse(m.Groups[3].Value); if (m.Groups[4].Value != "") search = m.Groups[4].Value; }
        p.Run(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "steps.js")), "steps.js"); p.Run("(async()=>{try{await(" + "async()=>{" + steps + "\n})()}catch(x){console.error('steps',x)}__copy('desk-end')})()", Path.GetFileName(a[3]));
        // PAINT: paint after every picture as the app does, and say what took long
        var due_ = false; double brushed = 0, longest = 0, stroked = 0; var strokes = Environment.GetEnvironmentVariable("PAINT") is string pt ? double.Parse(pt) : 0; 
        // The painter has a thread of its own, as in the app: the game goes on while it paints.
        var bench = new System.Collections.Concurrent.ConcurrentQueue<Action>(); var ring = new System.Threading.AutoResetEvent(false);
        if (strokes > 0) {
            p.Ordered = () => due_ = true; p.Draw = f => { bench.Enqueue(f); ring.Set(); }; p.DrawNow = f => { using (var end = new System.Threading.ManualResetEventSlim()) { bench.Enqueue(() => { try { f(); } finally { end.Set(); } }); ring.Set(); end.Wait(); } };
            new System.Threading.Thread(() => { while (!done) { while (bench.TryDequeue(out var f)) { var t0 = p.Now; f(); var ms = p.Now - t0; stroked += ms; if (ms > strokes) Console.Error.WriteLine($"  S {ms:F0} ms for a stroke"); } if (due_) Lay(); else ring.WaitOne(200); } }) { IsBackground = true, Name = "Brush" }.Start();
        }
        if (Environment.GetEnvironmentVariable("CHIP") != null) { var chip = Theirs.Open(); p.Draw(() => { var ok = chip != null && chip.Begin(); if (ok) p.brush.chip = chip; Console.Error.WriteLine("  chip " + ok); }); }
        void Lay() { if (!due_) return; due_ = false; easel.width = (int)Math.Round(w * ratio); easel.height = (int)Math.Round(ht * ratio); easel.ratio = ratio; var t0 = p.Now; var was = easel.painted; var s = easel.Paint(); var ms = p.Now - t0; foreach (var f in s.fresh) { (f.cell.shown as SKImage)?.Dispose(); f.cell.shown = SKImage.FromPixelCopy(new SKImageInfo(Easel.Size, Easel.Size, SKColorType.Rgba8888, SKAlphaType.Premul), f.dots, Easel.Size * 4); easel.Back(f.dots); } Lives(s); brushed += ms; longest = Math.Max(longest, ms); if (ms > strokes) Console.Error.WriteLine($"  P {ms:F0} ms for {easel.painted - was} squares, {s.quads.Count} in sight"); }
        p.Open($"{{\"site\":\"https://biti1903.github.io/game-3-anh-em/\",\"api\":\"{Environment.GetEnvironmentVariable("API") ?? "http://127.0.0.1:9"}\",\"search\":\"{search}\",\"w\":{w},\"h\":{ht},\"ratio\":{ratio},\"env\":{{}}}}");
        double next = p.Now;
        while (!done) {
            var now = p.Now; Seconds = now / 1000; var due = p.wants && now >= next; if (due) { next = Math.Max(next + 16.667, now); frames++; } var t = p.Now; var sleep = p.Turn(due ? now : -1, 2000); load += p.Now - t;
            if (p.wants) sleep = Math.Min(sleep, Math.Max(0, next - p.Now)); if (sleep >= 1) p.bell.WaitOne((int)Math.Min(sleep, 200)); if (clock.Elapsed.TotalSeconds > 170) { Console.Error.WriteLine("too long"); break; }
        }
        Console.Error.WriteLine($"{clock.Elapsed.TotalSeconds:F1} s, busy {load / 1000:F1} s, {frames} pictures, {h.messages / 1e6:F1} MB for the painter"); if (strokes > 0) Console.Error.WriteLine($"painting {brushed / 1000:F1} s, longest {longest:F0} ms, strokes {stroked / 1000:F1} s"); p.Dispose();
    }
    static (float[], int, int) Mp3(byte[] d) { using (var f = new NLayer.MpegFile(new MemoryStream(d))) { var o = new List<float>(); var b = new float[8192]; for (int k; (k = f.ReadSamples(b, 0, b.Length)) > 0;) o.AddRange(new ArraySegment<float>(b, 0, k)); return (o.ToArray(), f.Channels, f.SampleRate); } }
    // `desk sound <game> <page> <script.js> <out.raw> <seconds>`: what a script plays, as plain numbers. The script gets `ctx`.
    static void Sound(string[] a) {
        var h = new Home { game = a[1], page = a[2], band = new Band(48000) { Decode = Mp3 } }; var p = new Page(h); var done = false; h.asked = (what, x, y, z) => { if (x == "done") done = true; };
        p.Run("(async()=>{const ctx=new AudioContext();const load=async n=>__file2(n);try{" + File.ReadAllText(a[3]) + "\n}catch(x){console.error(x)}__copy('done')})()", "sound.js"); var t = Stopwatch.StartNew(); while (!done && t.Elapsed.TotalSeconds < 20) p.Turn(-1); p.Turn(-1);
        var data = new float[(int)(double.Parse(a[5], CultureInfo.InvariantCulture) * 48000) * 2]; t.Restart(); var part = new float[512]; for (var i = 0; i + 512 <= data.Length; i += 512) { Array.Clear(part, 0, 512); h.band.Fill(part, 2); Array.Copy(part, 0, data, i, 512); } Console.Error.WriteLine($"{t.Elapsed.TotalMilliseconds:F0} ms for {a[5]} s"); var b = new byte[data.Length * 4]; Buffer.BlockCopy(data, 0, b, 0, b.Length); File.WriteAllBytes(a[4], b); p.Dispose();
    }
    static unsafe void Main(string[] a) {
        if (a[0] == "sound") { Sound(a); return; }
        if (a[0] == "play") { Play(a); return; }
        assets = a[0]; page = a[1]; var code = a[2]; Script.Failed = m => Console.Error.WriteLine(m);
        var s = new Script(); var letters = new Letters(); string output = null;
        s.Add("print", (ref Script.Call c) => Console.Error.WriteLine(c.Text(0)));
        s.Add("__read", (ref Script.Call c) => c.Return(Encoding.UTF8.GetString(Asset(c.Text(0)) ?? new byte[0])));
        s.Add("__out", (ref Script.Call c) => output = c.Text(0));
        s.Add("__face", (ref Script.Call c) => { var data = Asset(c.Text(1).Replace(".woff2", ".ttf")); if (data == null) { Console.Error.WriteLine("no font " + c.Text(1)); return; } var r = c.Text(4); letters.Add(c.Text(0), data, c.Int(2), c.Int(3), r == "" ? null : r.Split(',').Select(int.Parse).ToArray()); });
        s.Add("__font", (ref Script.Call c) => c.Return(letters.Find(c.Text(0), c.Int(1), c.Int(2), c.Yes(3))));
        s.Add("__fontSize", (ref Script.Call c) => { letters.Size(c.Int(0), out var u, out var d, out var g, out var x); var p = (double*)c.Bytes(1, out _); p[0] = u; p[1] = d; p[2] = g; p[3] = x; });
        s.Add("__wide", (ref Script.Call c) => c.Return(letters.Wide(c.Int(0), c.Text(1))));
        var pictures = new Dictionary<int, SKImage>(); var brush = new Brush(letters, (id, half) => half > 0 ? null : pictures.TryGetValue(id, out var im) ? im : null); var glass = new Glass(brush); var easel = new Easel(glass);
        s.Add("__image", (ref Script.Call c) => { var d = Asset(c.Text(0)); if (d == null) { c.Return(""); return; } var im = SKImage.FromEncodedData(d); if (im == null) { c.Return(""); return; } pictures[pictures.Count + 1] = im; c.Return(pictures.Count + "," + im.Width + "," + im.Height); });
        s.Add("__draw", (ref Script.Call c) => { var p = (int*)c.Bytes(0, out _); glass.Take(p, c.Int(1)); });
        s.Add("__order", (ref Script.Call c) => { var p = (int*)c.Bytes(0, out _); glass.Order(p, c.Int(1)); });
        s.Add("__shot", (ref Script.Call c) => Shot(easel, c.Text(0), c.Int(1), c.Int(2), (float)c.Num(3)));
        s.Run("globalThis.window=globalThis;globalThis.performance={now:()=>Date.now()};globalThis.console={log:(...a)=>print(a.join(' ')),error:(...a)=>print(a.join(' ')),warn:(...a)=>print(a.join(' '))};globalThis.setTimeout=()=>0;", "start.js");
        if (!s.Run(File.ReadAllBytes(code), Path.GetFileName(code))) return;
        for (var i = 3; i < a.Length; i++) { output = null; s.Find("probe").Tell(0, 0, File.ReadAllText(a[i]), null); File.WriteAllText(a[i] + ".out", output ?? "{}"); }
    }
}
