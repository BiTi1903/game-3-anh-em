using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using SkiaSharp;

// Paints the squares of the page that are in sight and says where each one stands. The app paints on a thread of its own
// and gives the finished squares to the graphics chip on another; everything goes over in one Scene, so a picture is never
// half new and half old.
public sealed class Easel {
    public const int Size = Glass.Tile, Bytes = Size * Size * 4;
    // One square. `name` is given by whoever shows it, `plain` says that all of it has one colour.
    public sealed class Cell { public object shown; public bool plain; public uint colour; internal Glass.Square square; internal long seen; }
    public struct Quad { public Cell cell; public int x, y; }
    public struct Fresh { public Cell cell; public IntPtr dots; }
    public sealed class Scene { public Glass.Spot[] spots = new Glass.Spot[0]; public int count; public int[] from = new int[0], many = new int[0]; public readonly List<Quad> quads = new List<Quad>(); public readonly List<Fresh> fresh = new List<Fresh>(); public readonly List<Cell> gone = new List<Cell>(); public int width, height; public float ratio; }

    readonly Glass glass; public int width = 1, height = 1; public float ratio = 1; long turn;
    readonly System.Collections.Concurrent.ConcurrentBag<IntPtr> rooms = new System.Collections.Concurrent.ConcurrentBag<IntPtr>(); int made;
    readonly List<Glass.Square> near = new List<Glass.Square>(); readonly List<Glass.Sheet> known = new List<Glass.Sheet>();
    public int painted; public double spent; readonly System.Diagnostics.Stopwatch time = System.Diagnostics.Stopwatch.StartNew();
    public Easel(Glass g) { glass = g; }

    IntPtr Room() { if (rooms.TryTake(out var p)) return p; made++; return Marshal.AllocHGlobal(Bytes); }
    /** The dots of a square were shown and may be written over. From any thread. */
    public void Back(IntPtr dots) { if (rooms.Count > 48) Marshal.FreeHGlobal(dots); else rooms.Add(dots); }

    /** The places of everything as they are now, with the squares that had to be painted. */
    public Scene Paint() {
        var s = new Scene { width = width, height = height, ratio = ratio }; turn++; foreach (var d in glass.dropped) Forget(d, s); glass.dropped.Clear();
        s.count = glass.count; s.spots = new Glass.Spot[s.count]; s.from = new int[s.count]; s.many = new int[s.count]; Array.Copy(glass.spots, s.spots, s.count);
        for (var i = 0; i < s.count; i++) {
            ref var q = ref s.spots[i]; s.from[i] = s.quads.Count; if (q.kind != 1 || !glass.sheets.TryGetValue(q.id, out var sheet)) continue;
            // from the dots of the sheet to the dots of the screen
            var k = ratio / sheet.scale; float a = q.a * k, b = q.b * k, c = q.c * k, d = q.d * k, e = q.e * ratio, f = q.f * ratio;
            if (!q.floats && b == 0 && c == 0 && Math.Abs(a - 1) < .001f && Math.Abs(d - 1) < .001f) { a = d = 1; e = (float)Math.Round(e); f = (float)Math.Round(f); }
            q.a = a; q.b = b; q.c = c; q.d = d; q.e = e; q.f = f; var det = a * d - b * c; if (Math.Abs(det) < 1e-9f) continue;
            float l = Math.Max(0, q.left * ratio), t = Math.Max(0, q.top * ratio), r = Math.Min(width, q.right * ratio), u = Math.Min(height, q.bottom * ratio); if (r <= l || u <= t) continue;
            float x0 = float.MaxValue, y0 = float.MaxValue, x1 = float.MinValue, y1 = float.MinValue;
            for (var n = 0; n < 4; n++) { float X = ((n & 1) == 0 ? l : r) - e, Y = (n < 2 ? t : u) - f, x = (d * X - c * Y) / det, y = (a * Y - b * X) / det; x0 = Math.Min(x0, x); x1 = Math.Max(x1, x); y0 = Math.Min(y0, y); y1 = Math.Max(y1, y); }
            near.Clear(); glass.Within(sheet, x0, y0, x1, y1, near);
            foreach (var z in near) {
                var cell = (Cell)z.picture; if (z.stale) cell = Fill(sheet, z, cell, s); if (cell != null) { cell.seen = turn; s.quads.Add(new Quad { cell = cell, x = z.x * Size, y = z.y * Size }); }
            }
            s.many[i] = s.quads.Count - s.from[i];
        }
        if (turn % 120 == 0) Tidy(s); return s;
    }
    static readonly SKImageInfo info = new SKImageInfo(Size, Size, SKColorType.Rgba8888, SKAlphaType.Premul);
    unsafe Cell Fill(Glass.Sheet sheet, Glass.Square z, Cell cell, Scene s) {
        var start = time.Elapsed.TotalMilliseconds; var dots = Room(); bool any; using (var c = SKSurface.Create(info, dots, Size * 4)) { c.Canvas.Clear(SKColors.Transparent); any = glass.Paint(sheet, c.Canvas, z.x * Size, z.y * Size, Size); c.Canvas.Flush(); }
        z.stale = false; painted++;
        var p = (uint*)dots; var one = p[0]; var plain = true; if (any) for (var i = 1; i < Size * Size; i++) if (p[i] != one) { plain = false; break; } if (!any) one = 0;
        spent += time.Elapsed.TotalMilliseconds - start;
        if (plain) { Back(dots); if (cell != null && !cell.plain) { s.gone.Add(cell); } if (one == 0) { z.picture = null; return null; } cell = new Cell { plain = true, colour = one, square = z }; z.picture = cell; return cell; }
        if (cell == null || cell.plain) { cell = new Cell { square = z }; z.picture = cell; }
        s.fresh.Add(new Fresh { cell = cell, dots = dots }); return cell;
    }
    void Forget(Glass.Sheet sheet, Scene s) { foreach (var z in sheet.squares.Values) if (z.picture is Cell c && !c.plain) s.gone.Add(c); sheet.squares.Clear(); }
    // Squares that were not in sight for a while are painted again when they come back.
    readonly List<long> old = new List<long>();
    void Tidy(Scene s) { foreach (var sheet in glass.sheets.Values) { old.Clear(); foreach (var p in sheet.squares) if (!(p.Value.picture is Cell c) ? p.Value.blank : c.seen < turn - 600) old.Add(p.Key); foreach (var k in old) { if (sheet.squares[k].picture is Cell c && !c.plain) s.gone.Add(c); sheet.squares.Remove(k); } } }
    /** Everything is painted anew: the graphics chip lost its pictures. */
    public void Lost() { foreach (var sheet in glass.sheets.Values) foreach (var z in sheet.squares.Values) z.stale = true; }
}
