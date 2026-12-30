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
    static unsafe void Main(string[] a) {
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
