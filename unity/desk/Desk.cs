using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using SkiaSharp;

// The app without Unity: runs the page and its drawing on a computer, to compare it with a browser.
static class Desk {
    static string assets, page;
    static byte[] Asset(string path) { path = path.Split('?')[0]; foreach (var p in new[] { Path.Combine(assets, path), Path.Combine(page, path) }) if (File.Exists(p)) return File.ReadAllBytes(p); return null; }
    // Everything on one picture, the way the app puts it on the screen.
    static unsafe void Shot(Glass g, string path, int w, int h, float ratio) {
        var time = System.Diagnostics.Stopwatch.StartNew(); int painted = 0; double paint = 0;
        using (var b = new SKBitmap(new SKImageInfo((int)(w * ratio), (int)(h * ratio), SKColorType.Rgba8888, SKAlphaType.Premul))) using (var c = new SKCanvas(b)) {
            c.Clear(SKColors.White); var list = new List<Glass.Square>();
            for (var i = 0; i < g.count; i++) {
                var s = g.spots[i]; c.Save(); c.ResetMatrix(); c.Scale(ratio, ratio); c.ClipRect(new SKRect(s.left, s.top, s.right, s.bottom), SKClipOperation.Intersect, false);
                if (s.round) { var r = new SKRoundRect(); r.SetRectRadii(new SKRect(s.rl, s.rt, s.rr, s.rb), new[] { new SKPoint(s.r0, s.r0), new SKPoint(s.r1, s.r1), new SKPoint(s.r2, s.r2), new SKPoint(s.r3, s.r3) }); c.ClipRoundRect(r, SKClipOperation.Intersect, true); }
                if (s.veil != 0) c.SaveLayer(); c.Save();
                c.Concat(new SKMatrix(s.a, s.c, s.e, s.b, s.d, s.f, 0, 0, 1));
                if (s.kind == 1 && g.sheets.TryGetValue(s.id, out var sheet)) {
                    var m = c.TotalMatrix; if (!m.TryInvert(out var inv)) { c.Restore(); if (s.veil != 0) c.Restore(); c.Restore(); continue; } var see = inv.MapRect(c.DeviceClipBounds); list.Clear(); g.Within(sheet, see.Left * sheet.scale, see.Top * sheet.scale, see.Right * sheet.scale, see.Bottom * sheet.scale, list); c.Scale(1 / sheet.scale, 1 / sheet.scale);
                    if (s.b == 0 && s.c == 0) { var q = c.TotalMatrix; if (Math.Abs(q.ScaleX - 1) < .001f) { q.ScaleX = q.ScaleY = 1; q.TransX = (float)Math.Round(q.TransX); q.TransY = (float)Math.Round(q.TransY); c.SetMatrix(q); } }
                    foreach (var q in list) {
                        if (q.stale) { var t0 = time.Elapsed.TotalMilliseconds; var pic = (SKBitmap)q.picture ?? new SKBitmap(new SKImageInfo(Glass.Tile, Glass.Tile, SKColorType.Rgba8888, SKAlphaType.Premul)); using (var cc = new SKCanvas(pic)) { cc.Clear(SKColors.Transparent); q.blank = !g.Paint(sheet, cc, q.x * Glass.Tile, q.y * Glass.Tile, Glass.Tile); } q.picture = pic; q.stale = false; painted++; paint += time.Elapsed.TotalMilliseconds - t0; }
                        if (!q.blank) using (var p = new SKPaint { Color = new SKColor(0, 0, 0, (byte)Math.Round(255 * s.fade)) }) using (var im = SKImage.FromBitmap((SKBitmap)q.picture)) c.DrawImage(im, q.x * Glass.Tile, q.y * Glass.Tile, new SKSamplingOptions(SKFilterMode.Linear), p);
                    }
                } else if (s.kind == 2) using (var p = new SKPaint { Color = new SKColor(90, 150, 200) }) c.DrawRect(new SKRect(s.x, s.y, s.x + s.w, s.y + s.h), p);
                c.Restore();
                if (s.veil != 0) { float a = s.t0, z = Math.Max(s.t3, a + .001f); SKColor K(float v) => new SKColor(0, 0, 0, (byte)Math.Round(v * 255)); using (var sh = SKShader.CreateLinearGradient(s.veil == 1 ? new SKPoint(a, 0) : new SKPoint(0, a), s.veil == 1 ? new SKPoint(z, 0) : new SKPoint(0, z), new[] { K(s.v0), K(s.v1), K(s.v2), K(s.v3) }, new[] { 0, (s.t1 - a) / (z - a), (s.t2 - a) / (z - a), 1 }, SKShaderTileMode.Clamp)) using (var p = new SKPaint { Shader = sh, BlendMode = SKBlendMode.DstIn }) c.DrawPaint(p); c.Restore(); }
                c.Restore();
            }
            c.Flush(); using (var im = SKImage.FromBitmap(b)) using (var d = im.Encode(SKEncodedImageFormat.Png, 90)) File.WriteAllBytes(path, d.ToArray());
        }
        Console.Error.WriteLine($"{Path.GetFileName(path)}: {g.count} sheets, {painted} squares, {paint:F0} ms");
    }
    // The whole app on a computer: `desk play <game> <page> <steps.js> [out]`. The steps drive it like a finger would.
    sealed class Home : Page.Host {
        public string game, page, keep; public bool over; public readonly Dictionary<string, byte[]> had = new Dictionary<string, byte[]>(); public Action<string, string, string, string> asked;
        public override byte[] File(string n) { n = n.Split('?')[0]; foreach (var p in new[] { Path.Combine(page, n), Path.Combine(game, n) }) if (System.IO.File.Exists(p)) return System.IO.File.ReadAllBytes(p); return null; }
        public override string Told(string w) => w == "agent" ? "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 Anh3Unity/2" : w == "cores" ? "8" : "8";
        public override void Say(string l, bool bad) => Console.Error.WriteLine((bad ? "! " : "  ") + (l.Length > 900 ? l.Substring(0, 900) : l));
        public override void Ask(string what, string a, string b, string c, byte[] d) => asked?.Invoke(what, a, b, c);
        public override string Keep => keep;
        public long messages; public override unsafe void Message(byte* d, int n) { messages += n; }
        public override void Type(int how, string t, int a, int b, string k, int m, string e, string h) => Console.Error.WriteLine($"  keyboard {how} {k} '{t}'");
    }
    static void Play(string[] a) {
        var h = new Home { game = a[1], page = a[2], keep = null }; var into = a.Length > 4 ? a[4] : "."; Directory.CreateDirectory(into); var done = false; int w = 412, ht = 915; float ratio = 2;
        var p = new Page(h) { Origin = "https://biti1903.github.io" }; double load = 0, frames = 0; var clock = Stopwatch.StartNew();
        h.asked = (what, x, y, z) => { var q = x.Split('|'); if (what == "copy" && q[0] == "desk-shot") { Shot(p.glass, Path.Combine(into, q[1] + ".png"), w, ht, ratio); } else if (what == "copy" && q[0] == "desk-end") done = true; else if (what == "copy" && q[0] == "desk-size") { w = int.Parse(q[1]); ht = int.Parse(q[2]); ratio = float.Parse(q[3]); p.Tell(7, 0, $"{{\"w\":{w},\"h\":{ht},\"ratio\":{ratio}}}"); } else if (what == "copy" && q[0] == "desk-tell") p.Tell(int.Parse(q[1]), int.Parse(q[2]), string.Join("|", q.Skip(3))); else Console.Error.WriteLine($"  ask {what} {x}"); };
        var steps = File.ReadAllText(a[3]); var m = System.Text.RegularExpressions.Regex.Match(steps, @"^//\s*(\d+)x(\d+)(?:@([\d.]+))?\s*(\S*)"); var search = "?may=1"; if (m.Success) { w = int.Parse(m.Groups[1].Value); ht = int.Parse(m.Groups[2].Value); if (m.Groups[3].Value != "") ratio = float.Parse(m.Groups[3].Value); if (m.Groups[4].Value != "") search = m.Groups[4].Value; }
        p.Run(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "steps.js")), "steps.js"); p.Run("(async()=>{try{await(" + "async()=>{" + steps + "\n})()}catch(x){console.error('steps',x)}__copy('desk-end')})()", Path.GetFileName(a[3]));
        p.Open($"{{\"site\":\"https://biti1903.github.io/game-3-anh-em/\",\"api\":\"{Environment.GetEnvironmentVariable("API") ?? "http://127.0.0.1:9"}\",\"search\":\"{search}\",\"w\":{w},\"h\":{ht},\"ratio\":{ratio},\"env\":{{}}}}");
        double next = p.Now;
        while (!done) {
            var now = p.Now; var due = p.wants && now >= next; if (due) { next = Math.Max(next + 16.667, now); frames++; } var t = p.Now; var sleep = p.Turn(due ? now : -1, 2000); load += p.Now - t;
            if (p.wants) sleep = Math.Min(sleep, Math.Max(0, next - p.Now)); if (sleep >= 1) p.bell.WaitOne((int)Math.Min(sleep, 200)); if (clock.Elapsed.TotalSeconds > 170) { Console.Error.WriteLine("too long"); break; }
        }
        Console.Error.WriteLine($"{clock.Elapsed.TotalSeconds:F1} s, busy {load / 1000:F1} s, {frames} pictures, {h.messages / 1e6:F1} MB for the painter"); p.Dispose();
    }
    static unsafe void Main(string[] a) {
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
        var pictures = new Dictionary<int, SKImage>(); var brush = new Brush(letters, id => pictures.TryGetValue(id, out var im) ? im : null); var glass = new Glass(brush);
        s.Add("__image", (ref Script.Call c) => { var d = Asset(c.Text(0)); if (d == null) { c.Return(""); return; } var im = SKImage.FromEncodedData(d); if (im == null) { c.Return(""); return; } pictures[pictures.Count + 1] = im; c.Return(pictures.Count + "," + im.Width + "," + im.Height); });
        s.Add("__draw", (ref Script.Call c) => { var p = (int*)c.Bytes(0, out _); glass.Take(p, c.Int(1)); });
        s.Add("__order", (ref Script.Call c) => { var p = (int*)c.Bytes(0, out _); glass.Order(p, c.Int(1)); });
        s.Add("__shot", (ref Script.Call c) => Shot(glass, c.Text(0), c.Int(1), c.Int(2), (float)c.Num(3)));
        s.Run("globalThis.window=globalThis;globalThis.performance={now:()=>Date.now()};globalThis.console={log:(...a)=>print(a.join(' ')),error:(...a)=>print(a.join(' ')),warn:(...a)=>print(a.join(' '))};globalThis.setTimeout=()=>0;", "start.js");
        if (!s.Run(File.ReadAllBytes(code), Path.GetFileName(code))) return;
        for (var i = 3; i < a.Length; i++) { output = null; s.Find("probe").Tell(0, 0, File.ReadAllText(a[i]), null); File.WriteAllText(a[i] + ".out", output ?? "{}"); }
    }
}
