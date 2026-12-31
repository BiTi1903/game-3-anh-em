using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using SkiaSharp;

// Draws what the page asks for, word by word from a list of numbers (see unity/page/pen.js for the writing side).
// A sheet is a picture that can be drawn on: a canvas of the game or a piece of the page.
public sealed unsafe class Brush : IDisposable {
    // `paper` is there when the graphics chip draws it (Chip.cs), otherwise the dots lie in `pixels`.
    public sealed class Sheet { public SKBitmap pixels; public SKSurface paper; public SKCanvas canvas; public int width, height, version, given = -1; public bool live; public SKImage picture; public volatile int pictured = -1;
        public Sheet(int w, int h, Chip chip = null) { width = w; height = h; if (chip != null) { paper = chip.Paper(Math.Max(1, w), Math.Max(1, h)); if (paper != null) { canvas = paper.Canvas; canvas.Clear(SKColors.Transparent); return; } } pixels = new SKBitmap(new SKImageInfo(Math.Max(1, w), Math.Max(1, h), SKColorType.Rgba8888, SKAlphaType.Premul)); pixels.Erase(SKColors.Transparent); canvas = new SKCanvas(pixels); }
        public SKImage Picture() { if (pictured != version || picture == null) lock (this) if (pictured != version || picture == null) { picture?.Dispose(); if (paper != null) picture = paper.Snapshot(); else { canvas.Flush(); picture = SKImage.FromPixels(pixels.Info, pixels.GetPixels(), pixels.RowBytes); } pictured = version; } return picture; }
        // The chip copies a picture somebody still holds before it draws on.
        public void Touch() { version++; if (paper != null && picture != null) { picture.Dispose(); picture = null; } }
        public void Free() { picture?.Dispose(); if (paper != null) paper.Dispose(); else { canvas.Dispose(); pixels.Dispose(); } } }
    public Chip chip; public readonly List<int> freed = new List<int>();
    Sheet New(int id, int w, int h, bool live) { if (sheets.TryGetValue(id, out var was)) was.Free(); return sheets[id] = new Sheet(w, h, live ? chip : null) { live = live, version = was == null ? 0 : was.version }; }
    /** The chip is gone: what it drew is lost, and the processor goes on. */
    public void Lose() { chip = null; foreach (var id in new List<int>(sheets.Keys)) { var s = sheets[id]; if (s.paper != null) { New(id, s.width, s.height, true); sheets[id].version++; } } }
    public readonly Dictionary<int, Sheet> sheets = new Dictionary<int, Sheet>();
    public readonly Letters letters; public readonly Func<int, int, SKImage> images; // the second number: how often made half as large
    public Brush(Letters l, Func<int, int, SKImage> i) { letters = l; images = i; }
    /** Another brush that shows the same sheets and pictures, for a second thread. It may paint squares, never the sheets themselves. */
    public Brush(Brush b) { letters = b.letters; images = b.images; sheets = b.sheets; }
    public void Dispose() { foreach (var s in sheets.Values) s.Free(); sheets.Clear(); }

    sealed class Ink { public SKPaint paint = new SKPaint { IsAntialias = true }; public SKColor color = SKColors.Black; public SKShader shader; }
    readonly Ink fill = new Ink(), line = new Ink();
    readonly SKPaint copy = new SKPaint { IsAntialias = true };
    float alpha = 1; SKBlendMode blend = SKBlendMode.SrcOver; SKColor shade; bool shadeOnly; float shadeBlur, shadeX, shadeY; SKImageFilter filter; SKPathEffect dash; int smooth = 1;
    SKPathBuilder path = new SKPathBuilder(); SKPath made; bool open;
    SKPath Path() { if (made == null) made = path.Snapshot(); return made; }
    void Changed() { made?.Dispose(); made = null; }

    static SKColor Color(int c) => new SKColor((uint)c);
    static readonly SKSamplingOptions Near = new SKSamplingOptions(SKFilterMode.Nearest, SKMipmapMode.None), Linear = new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.None), Fine = new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear), Best = new SKSamplingOptions(SKCubicResampler.Mitchell);
    SKSamplingOptions Sampling(float scale) => smooth == 0 ? Near : scale < .99f ? Fine : smooth >= 2 && scale > 1.01f ? Best : Linear;

    // Everything drawn passes here: how see-through, how it mixes, its shadow and its filters.
    void Dress(SKPaint p, SKCanvas c) {
        p.BlendMode = blend; SKImageFilter f = filter;
        if (shade.Alpha != 0 && (shadeOnly || shadeBlur > 0 || shadeX != 0 || shadeY != 0)) {
            var m = c.TotalMatrix; var s = (float)Math.Sqrt(Math.Abs(m.ScaleX * m.ScaleY - m.SkewX * m.SkewY)); if (s < 1e-6f) s = 1; float dx = shadeX, dy = shadeY;
            if (m.TryInvert(out var inv)) { var v = inv.MapVector(shadeX, shadeY); dx = v.X; dy = v.Y; }
            var sig = shadeBlur / 2 / s; var a = (byte)(shade.Alpha * alpha); f = shadeOnly ? SKImageFilter.CreateDropShadowOnly(dx, dy, sig, sig, shade.WithAlpha(a), f) : SKImageFilter.CreateDropShadow(dx, dy, sig, sig, shade.WithAlpha(a), f);
        }
        p.ImageFilter = f;
    }
    SKPaint Ready(Ink k, SKCanvas c) { var p = k.paint; p.Shader = k.shader; p.Color = k.shader != null ? new SKColor(0, 0, 0, (byte)Math.Round(255 * alpha)) : k.color.WithAlpha((byte)Math.Round(k.color.Alpha * alpha)); Dress(p, c); return p; }

    static float F(int v) => BitConverter.Int32BitsToSingle(v);
    static SKShaderTileMode Tile(int t) => t == 0 ? SKShaderTileMode.Clamp : t == 1 ? SKShaderTileMode.Repeat : t == 2 ? SKShaderTileMode.Mirror : SKShaderTileMode.Decal;
    static readonly SKColorSpace space = SKColorSpace.CreateSrgb();

    // n stops as colour and place, mixed the way pages do: see-through colours do not turn grey.
    static void Stops(int* w, int n, bool plain, out SKColor[] colors, out float[] at) {
        var c = new List<SKColor>(n); var p = new List<float>(n);
        for (var i = 0; i < n; i++) {
            var a = Color(w[i * 2]); var x = F(w[i * 2 + 1]);
            if (i > 0 && !plain) { var b = Color(w[i * 2 - 2]); var y = F(w[i * 2 - 1]);
                if (b.Alpha != a.Alpha && x - y > 1e-5f) { if (b.Alpha == 0) c[c.Count - 1] = c[c.Count - 1]; for (var k = b.Alpha == 0 || a.Alpha == 0 ? 0 : 1; k < 8; k++) { var t = k / 8f; if (k == 0 && b.Alpha != 0) continue; var al = b.Alpha + (a.Alpha - b.Alpha) * t; SKColor q; if (b.Alpha == 0) q = a.WithAlpha((byte)Math.Round(al)); else if (a.Alpha == 0) q = b.WithAlpha((byte)Math.Round(al)); else { var u = a.Alpha * t / al; q = new SKColor((byte)(b.Red + (a.Red - b.Red) * u), (byte)(b.Green + (a.Green - b.Green) * u), (byte)(b.Blue + (a.Blue - b.Blue) * u), (byte)Math.Round(al)); } c.Add(q); p.Add(y + (x - y) * t); if (b.Alpha == 0 || a.Alpha == 0) { if (k == 0) { continue; } break; } }
                    if (a.Alpha == 0) { c.Add(b.WithAlpha(0)); p.Add(x); } } }
            c.Add(a); p.Add(x);
        }
        colors = c.ToArray(); at = p.ToArray();
    }
    SKImage Source(int kind, int id) => kind == 0 ? images(id, 0) : sheets.TryGetValue(id, out var s) ? s.Picture() : null;
    // The picture in the size next to the one it is shown in, and how to look at it.
    SKSamplingOptions Fit(int kind, int id, float scale, ref SKImage im, out float x, out float y) {
        x = y = 1; if (kind != 0 || smooth == 0 || scale >= .99f || scale <= 0) return Sampling(scale); var full = im; var half = (int)Math.Round(-Math.Log(scale, 2)); var l = images(id, Math.Max(1, half)); if (l == null || l == full) return Sampling(scale);
        if (half > 0) { im = l; x = l.Width / (float)full.Width; y = l.Height / (float)full.Height; } return Linear;
    }
    static SKMatrix Matrix(int* w) => new SKMatrix(F(w[0]), F(w[2]), F(w[4]), F(w[1]), F(w[3]), F(w[5]), 0, 0, 1);

    public static SKImageFilter Filters(int* w, ref int i) {
        var n = w[i++]; SKImageFilter f = null;
        for (var k = 0; k < n; k++) {
            var kind = w[i++];
            if (kind == 0) { var s = F(w[i++]); if (s > 0) f = SKImageFilter.CreateBlur(s, s, f); }
            else if (kind == 1) { f = SKImageFilter.CreateDropShadow(F(w[i]), F(w[i + 1]), F(w[i + 2]), F(w[i + 2]), Color(w[i + 3]), f); i += 4; }
            else { var m = new float[20]; for (var j = 0; j < 20; j++) m[j] = F(w[i++]); f = SKImageFilter.CreateColorFilter(SKColorFilter.CreateColorMatrix(m), f); }
        }
        return f;
    }

    void Arc(float cx, float cy, float rx, float ry, float turn, float a, float b, bool back) {
        Changed(); const float D = (float)(180 / Math.PI), Full = (float)(Math.PI * 2);
        var sweep = b - a; if (!back) { if (sweep >= Full) sweep = Full; else { sweep %= Full; if (sweep < 0) sweep += Full; } } else { if (sweep <= -Full) sweep = -Full; else { sweep %= Full; if (sweep > 0) sweep -= Full; } }
        if (rx <= 0 || ry <= 0) { var p = new SKPoint(cx + rx * (float)Math.Cos(a), cy + ry * (float)Math.Sin(a)); if (open) path.LineTo(p); else path.MoveTo(p); open = true; return; }
        var oval = new SKRect(cx - rx, cy - ry, cx + rx, cy + ry);
        if (turn != 0) { using (var t = new SKPathBuilder()) { Sweep(t, oval, a * D, sweep * D, true); using (var q = t.Detach()) { var m = SKMatrix.CreateRotation(turn, cx, cy); path.AddPath(q, m, open ? SKPathAddMode.Extend : SKPathAddMode.Append); } } }
        else Sweep(path, oval, a * D, sweep * D, !open);
        open = true;
    }
    static void Sweep(SKPathBuilder p, SKRect oval, float from, float sweep, bool move) {
        if (Math.Abs(sweep) >= 359.99f) { p.ArcTo(oval, from, sweep / 2, move); p.ArcTo(oval, from + sweep / 2, sweep / 2, false); } else p.ArcTo(oval, from, sweep, move);
    }
    static SKRoundRect Round(int* w) { var r = new SKRoundRect(); r.SetRectRadii(new SKRect(F(w[0]), F(w[1]), F(w[0]) + F(w[2]), F(w[1]) + F(w[3])), new[] { new SKPoint(F(w[4]), F(w[5])), new SKPoint(F(w[6]), F(w[7])), new SKPoint(F(w[8]), F(w[9])), new SKPoint(F(w[10]), F(w[11])) }); return r; }
    static string Text(int* w, ref int i) { var n = w[i++]; var s = new string((char*)(w + i), 0, n); i += (n + 1) / 2; return s; }

    static readonly Dictionary<string, SKPath> drawn = new Dictionary<string, SKPath>();
    static SKPath Drawn(string d) { lock (drawn) { if (!drawn.TryGetValue(d, out var p)) { if (drawn.Count > 3000) drawn.Clear(); drawn[d] = p = SKPath.ParseSvgPathData(d) ?? new SKPath(); _ = p.Bounds; } return p; } }

    public Sheet Get(int id) => sheets.TryGetValue(id, out var s) ? s : null;

    // Goes through a list. `on` is the sheet to start on when the list does not say.
    public void Run(int* w, int count, SKCanvas onto = null) {
        SKCanvas c = onto; Sheet sheet = null; int i = 0; fill.shader = line.shader = null; filter = null; alpha = 1; blend = SKBlendMode.SrcOver; shade = SKColors.Transparent; shadeOnly = false; dash = null; line.paint.PathEffect = null; smooth = 1; Changed(); path.Reset(); open = false;
        while (i < count) {
            var op = w[i++];
            switch (op) {
                case 0: i = count; break;
                case 1: { int id = w[i++], sw = w[i++], sh = w[i++]; if (!sheets.TryGetValue(id, out sheet) || sheet.width != sw || sheet.height != sh) { sheet = New(id, sw, sh, sheet != null && sheet.live); } c = sheet.canvas; sheet.Touch(); break; }
                case 2: { var id = w[i++]; if (sheets.TryGetValue(id, out var old)) { if (old.live) freed.Add(id); old.Free(); sheets.Remove(id); } break; }
                case 3: c.Save(); break;
                case 4: c.Restore(); break;
                case 5: { var m = Matrix(w + i); c.SetMatrix(in m); } i += 6; break;
                case 6: c.Concat(Matrix(w + i)); i += 6; break;
                case 7: c.RestoreToCount(1); c.ResetMatrix(); c.Clear(SKColors.Transparent); break;
                case 8: { // from here on it changes in every picture
                    var id = w[i++]; if (sheets.TryGetValue(id, out var s) && !s.live) { s.live = true; if (chip != null) { New(id, s.width, s.height, true); if (sheet == s) { sheet = sheets[id]; c = sheet.canvas; } } } break; }
                case 10: Changed(); path.Reset(); open = false; break;
                case 11: Changed(); path.MoveTo(F(w[i]), F(w[i + 1])); open = true; i += 2; break;
                case 12: Changed(); if (open) path.LineTo(F(w[i]), F(w[i + 1])); else path.MoveTo(F(w[i]), F(w[i + 1])); open = true; i += 2; break;
                case 13: Changed(); if (!open) path.MoveTo(F(w[i]), F(w[i + 1])); path.QuadTo(F(w[i]), F(w[i + 1]), F(w[i + 2]), F(w[i + 3])); open = true; i += 4; break;
                case 14: Changed(); if (!open) path.MoveTo(F(w[i]), F(w[i + 1])); path.CubicTo(F(w[i]), F(w[i + 1]), F(w[i + 2]), F(w[i + 3]), F(w[i + 4]), F(w[i + 5])); open = true; i += 6; break;
                case 15: Arc(F(w[i]), F(w[i + 1]), F(w[i + 2]), F(w[i + 3]), F(w[i + 4]), F(w[i + 5]), F(w[i + 6]), w[i + 7] != 0); i += 8; break;
                case 16: { Changed(); float x = F(w[i]), y = F(w[i + 1]), rw = F(w[i + 2]), rh = F(w[i + 3]); path.MoveTo(x, y); path.LineTo(x + rw, y); path.LineTo(x + rw, y + rh); path.LineTo(x, y + rh); path.Close(); open = true; i += 4; break; }
                case 17: Changed(); path.AddRoundRect(Round(w + i), SKPathDirection.Clockwise); open = true; i += 12; break;
                case 18: Changed(); if (open) path.Close(); break;
                case 19: { Changed(); path.AddPath(Drawn(Text(w, ref i)), SKPathAddMode.Append); open = true; break; }
                case 13 + 100: Changed(); if (!open) path.MoveTo(F(w[i]), F(w[i + 1])); path.ArcTo(F(w[i]), F(w[i + 1]), F(w[i + 2]), F(w[i + 3]), F(w[i + 4])); open = true; i += 5; break;
                case 20: { path.FillType = w[i++] == 1 ? SKPathFillType.EvenOdd : SKPathFillType.Winding; Changed(); c.ClipPath(Path(), SKClipOperation.Intersect, true); break; }
                case 21: { path.FillType = w[i++] == 1 ? SKPathFillType.EvenOdd : SKPathFillType.Winding; Changed(); var p = Ready(fill, c); p.Style = SKPaintStyle.Fill; c.DrawPath(Path(), p); break; }
                case 22: { var p = Ready(line, c); p.Style = SKPaintStyle.Stroke; c.DrawPath(Path(), p); break; }
                case 23: { i += 4; c.ClipRect(new SKRect(F(w[i - 4]), F(w[i - 3]), F(w[i - 4]) + F(w[i - 2]), F(w[i - 3]) + F(w[i - 1])), SKClipOperation.Intersect, false); break; }
                case 24: c.ClipRoundRect(Round(w + i), w[i + 12] == 1 ? SKClipOperation.Difference : SKClipOperation.Intersect, true); i += 13; break;
                case 25: { using (var p = new SKPath(Path())) { var m = Matrix(w + i); p.Transform(in m); Changed(); path.Reset(); path.AddPath(p, SKPathAddMode.Append); } i += 6; break; }
                case 30: { var k = w[i++] == 0 ? fill : line; k.shader = null; k.color = Color(w[i++]); break; }
                case 31: {
                    var k = w[i++] == 0 ? fill : line; int kind = w[i++], tile = w[i++], plain = w[i++]; var g = w + i; i += 6; SKMatrix? m = null; if (w[i++] == 1) { m = Matrix(w + i); i += 6; } var n = w[i++]; Stops(w + i, n, plain == 1, out var cs, out var at); i += n * 2;
                    if (cs.Length == 0) { k.shader = null; k.color = SKColors.Transparent; break; } if (cs.Length == 1) { k.shader = null; k.color = cs[0]; break; }
                    var mm = m ?? SKMatrix.Identity;
                    k.shader = kind == 0 ? SKShader.CreateLinearGradient(new SKPoint(F(g[0]), F(g[1])), new SKPoint(F(g[2]), F(g[3])), cs, at, Tile(tile), mm)
                        : kind == 1 ? SKShader.CreateTwoPointConicalGradient(new SKPoint(F(g[0]), F(g[1])), F(g[2]), new SKPoint(F(g[3]), F(g[4])), F(g[5]), cs, at, Tile(tile), mm)
                        : SKShader.CreateSweepGradient(new SKPoint(F(g[0]), F(g[1])), cs, at, Tile(tile), 0, F(g[2]), SKMatrix.Concat(mm, SKMatrix.CreateRotationDegrees(F(g[3]), F(g[0]), F(g[1]))));
                    if (k.shader == null) k.color = cs[cs.Length - 1]; break;
                }
                case 32: { var k = w[i++] == 0 ? fill : line; int kind = w[i++], id = w[i++], tx = w[i++], ty = w[i++]; var m = Matrix(w + i); i += 6; var im = Source(kind, id); if (im == null) { k.shader = null; k.color = SKColors.Transparent; } else { var sc = (float)Math.Sqrt(Math.Abs(m.ScaleX * m.ScaleY - m.SkewX * m.SkewY)); var how = Fit(kind, id, sc, ref im, out var fx, out var fy); k.shader = im.ToShader(Tile(tx), Tile(ty), how, fx == 1 && fy == 1 ? m : SKMatrix.Concat(m, SKMatrix.CreateScale(1 / fx, 1 / fy))); } break; }
                case 36: alpha = F(w[i++]); break;
                case 37: blend = (SKBlendMode)w[i++]; break;
                case 38: case 43: shadeOnly = op == 43; shade = Color(w[i]); shadeBlur = F(w[i + 1]); shadeX = F(w[i + 2]); shadeY = F(w[i + 3]); i += 4; break;
                case 39: filter = Filters(w, ref i); break;
                case 40: line.paint.StrokeWidth = F(w[i]); line.paint.StrokeCap = (SKStrokeCap)w[i + 1]; line.paint.StrokeJoin = (SKStrokeJoin)w[i + 2]; line.paint.StrokeMiter = F(w[i + 3]); i += 4; break;
                case 41: { var off = F(w[i++]); var n = w[i++]; if (n == 0) dash = null; else { var d = new float[n % 2 == 0 ? n : n * 2]; for (var k = 0; k < d.Length; k++) d[k] = F(w[i + k % n]); dash = SKPathEffect.CreateDash(d, off); } i += n; line.paint.PathEffect = dash; break; }
                case 42: smooth = w[i++]; break;
                case 50: case 51: {
                    int font = w[i++]; float size = F(w[i++]), apart = F(w[i++]), x = F(w[i++]), y = F(w[i++]); var t = Text(w, ref i); var blob = letters.Draw(font, t, size, apart); if (blob == null) break;
                    var p = Ready(op == 50 ? fill : line, c); p.Style = op == 50 ? SKPaintStyle.Fill : SKPaintStyle.Stroke; c.DrawText(blob, x, y, p); break;
                }
                case 60: {
                    int kind = w[i++], id = w[i++]; var im = Source(kind, id); var s = new SKRect(F(w[i]), F(w[i + 1]), F(w[i]) + F(w[i + 2]), F(w[i + 1]) + F(w[i + 3])); var d = new SKRect(F(w[i + 4]), F(w[i + 5]), F(w[i + 4]) + F(w[i + 6]), F(w[i + 5]) + F(w[i + 7])); i += 8; if (im == null || s.Width == 0 || s.Height == 0) break;
                    if (d.Width < 0 || d.Height < 0) { d = new SKRect(Math.Min(d.Left, d.Right), Math.Min(d.Top, d.Bottom), Math.Max(d.Left, d.Right), Math.Max(d.Top, d.Bottom)); }
                    var m = c.TotalMatrix; var scale = (float)Math.Sqrt(Math.Abs(m.ScaleX * m.ScaleY - m.SkewX * m.SkewY)) * Math.Min(d.Width / s.Width, d.Height / s.Height);
                    copy.Color = new SKColor(0, 0, 0, (byte)Math.Round(255 * alpha)); Dress(copy, c); var how = Fit(kind, id, scale, ref im, out var fx, out var fy); if (fx != 1 || fy != 1) s = new SKRect(s.Left * fx, s.Top * fy, s.Right * fx, s.Bottom * fy); c.DrawImage(im, s, d, how, copy); break;
                }
                case 61: { var r = new SKRect(F(w[i]), F(w[i + 1]), F(w[i]) + F(w[i + 2]), F(w[i + 1]) + F(w[i + 3])); i += 4; using (var p = new SKPaint { BlendMode = SKBlendMode.Clear }) c.DrawRect(r, p); break; }
                case 62: { var r = new SKRect(F(w[i]), F(w[i + 1]), F(w[i]) + F(w[i + 2]), F(w[i + 1]) + F(w[i + 3])); i += 4; var p = Ready(fill, c); p.Style = SKPaintStyle.Fill; c.DrawRect(r, p); break; }
                case 63: { var r = new SKRect(F(w[i]), F(w[i + 1]), F(w[i]) + F(w[i + 2]), F(w[i + 1]) + F(w[i + 3])); i += 4; var p = Ready(line, c); p.Style = SKPaintStyle.Stroke; c.DrawRect(r, p); break; }
                case 64: {
                    // plain pixels, straight onto the sheet
                    int x = w[i++], y = w[i++], pw = w[i++], ph = w[i++]; var from = (byte*)(w + i); i += pw * ph;
                    if (sheet.paper != null) { using (var im = SKImage.FromPixelCopy(new SKImageInfo(pw, ph, SKColorType.Rgba8888, SKAlphaType.Unpremul), (IntPtr)from, pw * 4)) using (var p = new SKPaint { BlendMode = SKBlendMode.Src }) { c.Save(); c.ResetMatrix(); c.DrawImage(im, x, y, p); c.Restore(); } break; }
                    var to = (byte*)sheet.pixels.GetPixels(); var row = sheet.pixels.RowBytes;
                    for (var r = Math.Max(0, -y); r < ph && y + r < sheet.height; r++) for (var k = Math.Max(0, -x); k < pw && x + k < sheet.width; k++) { var a = from + (r * pw + k) * 4; var b = to + (y + r) * row + (x + k) * 4; int al = a[3]; if (al == 255) *(int*)b = *(int*)a; else { b[0] = (byte)((a[0] * al + 127) / 255); b[1] = (byte)((a[1] * al + 127) / 255); b[2] = (byte)((a[2] * al + 127) / 255); b[3] = (byte)al; } }
                    sheet.pixels.NotifyPixelsChanged(); break;
                }
                case 70: { var a = F(w[i++]); var bl = (SKBlendMode)w[i++]; var f = Filters(w, ref i); using (var p = new SKPaint { Color = new SKColor(0, 0, 0, (byte)Math.Round(255 * a)), BlendMode = bl, ImageFilter = f }) c.SaveLayer(p); break; }
                case 72: {
                    // a soft shadow of a rounded box; around it, or inside
                    var r = Round(w + i); i += 12; var col = Color(w[i]); float blur = F(w[i + 1]), dx = F(w[i + 2]), dy = F(w[i + 3]), grow = F(w[i + 4]); var inside = w[i + 5] == 1; i += 6;
                    using (var p = new SKPaint { IsAntialias = true, Color = col.WithAlpha((byte)Math.Round(col.Alpha * alpha)), MaskFilter = blur > 0 ? SKMaskFilter.CreateBlur(SKBlurStyle.Normal, blur / 2) : null }) {
                        c.Save();
                        if (!inside) { c.ClipRoundRect(r, SKClipOperation.Difference, true); var q = new SKRoundRect(r); Grow(q, grow); q.Offset(dx, dy); c.DrawRoundRect(q, p); }
                        else { c.ClipRoundRect(r, SKClipOperation.Intersect, true); var q = new SKRoundRect(r); Grow(q, -grow); q.Offset(dx, dy); var o = r.Rect; o.Union(q.Rect); o.Inflate(blur * 2 + Math.Abs(dx) + 4, blur * 2 + Math.Abs(dy) + 4); c.DrawRoundRectDifference(new SKRoundRect(o), q, p); }
                        c.Restore();
                    }
                    break;
                }
                case 73: { // the ring between two rounded boxes
                    var o = Round(w + i); var n = Round(w + i + 12); i += 24; var p = Ready(fill, c); p.Style = SKPaintStyle.Fill; c.DrawRoundRectDifference(o, n, p); break; }
                case 74: { var r = Round(w + i); i += 12; var p = Ready(fill, c); p.Style = SKPaintStyle.Fill; c.DrawRoundRect(r, p); break; }
                default: throw new InvalidOperationException("brush " + op + " at " + (i - 1));
            }
        }
        if (chip != null && sheet?.paper != null) chip.Go();
    }
    static void Grow(SKRoundRect r, float by) {
        if (by == 0) return; var b = r.Rect; var k = r.Radii; b.Inflate(by, by); if (b.Width < 0 || b.Height < 0) b = SKRect.Create(b.MidX, b.MidY, 0, 0);
        for (var i = 0; i < 4; i++) k[i] = new SKPoint(k[i].X <= 0 ? 0 : Math.Max(0, k[i].X + by), k[i].Y <= 0 ? 0 : Math.Max(0, k[i].Y + by)); r.SetRectRadii(b, k);
    }

    // Pixels of a sheet as the game reads them: colours not multiplied by how solid they are.
    public void Read(Sheet s, int x, int y, int w, int h, byte* into) {
        if (s.paper != null) { new Span<byte>(into, w * h * 4).Clear(); s.paper.ReadPixels(new SKImageInfo(w, h, SKColorType.Rgba8888, SKAlphaType.Unpremul), (IntPtr)into, w * 4, x, y); return; }
        s.canvas.Flush(); var from = (byte*)s.pixels.GetPixels(); var row = s.pixels.RowBytes;
        for (var r = 0; r < h; r++) for (var k = 0; k < w; k++) { var b = into + (r * w + k) * 4; int px = x + k, py = y + r; if (px < 0 || py < 0 || px >= s.width || py >= s.height) { *(int*)b = 0; continue; } var a = from + py * row + px * 4; int al = a[3]; if (al == 255 || al == 0) *(int*)b = *(int*)a; else { b[0] = (byte)Math.Min(255, (a[0] * 255 + al / 2) / al); b[1] = (byte)Math.Min(255, (a[1] * 255 + al / 2) / al); b[2] = (byte)Math.Min(255, (a[2] * 255 + al / 2) / al); b[3] = (byte)al; } }
    }
}
