using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Threading;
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
    // A canvas that changes all the time is shown as it is. Either the graphics chip has it under a name, or here are its
    // dots; with neither it is no longer needed.
    public struct Live { public int id, w, h; public uint name; public IntPtr dots; }
    public sealed class Scene { public Glass.Spot[] spots = new Glass.Spot[0]; public int count; public int[] from = new int[0], many = new int[0]; public readonly List<Quad> quads = new List<Quad>(); public readonly List<Fresh> fresh = new List<Fresh>(); public readonly List<Cell> gone = new List<Cell>(); public readonly List<Live> lives = new List<Live>(); public int width, height; public float ratio; }

    readonly Glass glass; public int width = 1, height = 1; public float ratio = 1; long turn;
    readonly System.Collections.Concurrent.ConcurrentBag<IntPtr> rooms = new System.Collections.Concurrent.ConcurrentBag<IntPtr>(); int made;
    readonly List<Glass.Square> near = new List<Glass.Square>();
    public int painted; public double spent; readonly System.Diagnostics.Stopwatch time = System.Diagnostics.Stopwatch.StartNew();
    /** `hands`: how many threads paint at once, this one among them. */
    public Easel(Glass g, int hands = 1) {
        glass = g; brushes = new Brush[Math.Max(1, hands)]; brushes[0] = g.brush;
        for (var i = 1; i < brushes.Length; i++) { var own = brushes[i] = new Brush(g.brush); var t = new Thread(() => { for (;;) { begin.Wait(); if (closed) return; Work(own); if (Interlocked.Decrement(ref busy) == 0) done.Set(); } }, 1 << 20) { Name = "Brush " + (i + 1), IsBackground = true }; t.Start(); }
    }
    // Squares to paint are shared out one by one.
    struct Job { public Glass.Sheet sheet; public Glass.Square square; public IntPtr dots; public bool plain; public uint one; }
    readonly Brush[] brushes; Job[] jobs = new Job[64]; int many, next, busy; volatile bool closed; Exception broken; readonly SemaphoreSlim begin = new SemaphoreSlim(0); readonly ManualResetEventSlim done = new ManualResetEventSlim();
    void Work(Brush b) { for (;;) { var i = Interlocked.Increment(ref next) - 1; if (i >= many) return; try { Fill(ref jobs[i], b); } catch (Exception e) { broken = e; jobs[i].plain = true; jobs[i].one = 0; } } }
    void Together() {
        next = 0; var more = Math.Min(brushes.Length, many) - 1; if (more > 0) { busy = more; done.Reset(); begin.Release(more); } Work(brushes[0]); if (more > 0) done.Wait(); if (broken != null) { var e = broken; broken = null; throw e; }
    }
    public void Close() { closed = true; if (brushes.Length > 1) begin.Release(brushes.Length - 1); }

    IntPtr Room() { if (rooms.TryTake(out var p)) return p; made++; return Marshal.AllocHGlobal(Bytes); }
    /** The dots of a square were shown and may be written over. From any thread. */
    public void Back(IntPtr dots) { if (rooms.Count > 48) Marshal.FreeHGlobal(dots); else rooms.Add(dots); }

    /** The places of everything as they are now, with the squares that had to be painted. */
    public Scene Paint() {
        var s = new Scene { width = width, height = height, ratio = ratio }; turn++; many = 0; near.Clear(); foreach (var d in glass.dropped) Forget(d, s); glass.dropped.Clear();
        s.count = glass.count; s.spots = new Glass.Spot[s.count]; s.from = new int[s.count]; s.many = new int[s.count]; Array.Copy(glass.spots, s.spots, s.count);
        for (var i = 0; i < s.count; i++) {
            ref var q = ref s.spots[i]; s.from[i] = near.Count; if (q.kind == 5) { Alive(q.id, s); continue; } if (q.kind != 1 || !glass.sheets.TryGetValue(q.id, out var sheet)) continue;
            // from the dots of the sheet to the dots of the screen
            var k = ratio / sheet.scale; float a = q.a * k, b = q.b * k, c = q.c * k, d = q.d * k, e = q.e * ratio, f = q.f * ratio;
            if (!q.floats && b == 0 && c == 0 && Math.Abs(a - 1) < .001f && Math.Abs(d - 1) < .001f) { a = d = 1; e = (float)Math.Round(e); f = (float)Math.Round(f); }
            q.a = a; q.b = b; q.c = c; q.d = d; q.e = e; q.f = f; var det = a * d - b * c; if (Math.Abs(det) < 1e-9f) continue;
            float l = Math.Max(0, q.left * ratio), t = Math.Max(0, q.top * ratio), r = Math.Min(width, q.right * ratio), u = Math.Min(height, q.bottom * ratio); if (r <= l || u <= t) continue;
            float x0 = float.MaxValue, y0 = float.MaxValue, x1 = float.MinValue, y1 = float.MinValue;
            for (var n = 0; n < 4; n++) { float X = ((n & 1) == 0 ? l : r) - e, Y = (n < 2 ? t : u) - f, x = (d * X - c * Y) / det, y = (a * Y - b * X) / det; x0 = Math.Min(x0, x); x1 = Math.Max(x1, x); y0 = Math.Min(y0, y); y1 = Math.Max(y1, y); }
            glass.Within(sheet, x0, y0, x1, y1, near); s.many[i] = near.Count - s.from[i];
            for (var n = s.from[i]; n < near.Count; n++) if (near[n].stale) { near[n].stale = false; if (many == jobs.Length) Array.Resize(ref jobs, many * 2); jobs[many++] = new Job { sheet = sheet, square = near[n], dots = Room() }; }
        }
        if (many > 0) { var start = time.Elapsed.TotalMilliseconds; try { Together(); } finally { for (var i = 0; i < many; i++) { Keep(ref jobs[i], s); jobs[i] = default; } } spent += time.Elapsed.TotalMilliseconds - start; painted += many; }
        for (var i = 0; i < s.count; i++) {
            int from = s.from[i], to = from + s.many[i]; s.from[i] = s.quads.Count;
            for (var n = from; n < to; n++) { var z = near[n]; if (z.picture is Cell cell) { cell.seen = turn; s.quads.Add(new Quad { cell = cell, x = z.x * Size, y = z.y * Size }); } }
            s.many[i] = s.quads.Count - s.from[i];
        }
        foreach (var id in glass.brush.freed) { s.lives.Add(new Live { id = id }); glass.brush.chip?.Drop(id); } glass.brush.freed.Clear();
        if (turn % 120 == 0) Tidy(s); return s;
    }
    unsafe void Alive(int id, Scene s) {
        var b = glass.brush; var q = b.Get(id); if (q == null || q.given == q.version) return; q.given = q.version; var l = new Live { id = id, w = Math.Max(1, q.width), h = Math.Max(1, q.height) };
        if (q.paper != null) l.name = b.chip.Give(id, q.Picture());
        else { var n = (long)l.w * l.h * 4; l.dots = Marshal.AllocHGlobal((IntPtr)n); q.canvas.Flush(); Buffer.MemoryCopy((void*)q.pixels.GetPixels(), (void*)l.dots, n, n); }
        s.lives.Add(l);
    }
    static readonly SKImageInfo info = new SKImageInfo(Size, Size, SKColorType.Rgba8888, SKAlphaType.Premul);
    unsafe void Fill(ref Job j, Brush brush) {
        bool any; using (var c = SKSurface.Create(info, j.dots, Size * 4)) { c.Canvas.Clear(SKColors.Transparent); any = glass.Paint(brush, j.sheet, c.Canvas, j.square.x * Size, j.square.y * Size, Size); c.Canvas.Flush(); }
        var p = (uint*)j.dots; var one = p[0]; j.plain = true; if (any) for (var i = 1; i < Size * Size; i++) if (p[i] != one) { j.plain = false; break; } j.one = any ? one : 0;
    }
    // What a painted square becomes: a colour, a picture or nothing.
    void Keep(ref Job j, Scene s) {
        var z = j.square; var cell = (Cell)z.picture;
        if (j.plain) { Back(j.dots); if (cell != null && !cell.plain) s.gone.Add(cell); z.picture = j.one == 0 ? null : new Cell { plain = true, colour = j.one, square = z }; return; }
        if (cell == null || cell.plain) z.picture = cell = new Cell { square = z }; s.fresh.Add(new Fresh { cell = cell, dots = j.dots });
    }
    void Forget(Glass.Sheet sheet, Scene s) { foreach (var z in sheet.squares.Values) if (z.picture is Cell c && !c.plain) s.gone.Add(c); sheet.squares.Clear(); }
    // Squares that were not in sight for a while are painted again when they come back.
    readonly List<long> old = new List<long>();
    void Tidy(Scene s) { foreach (var sheet in glass.sheets.Values) { old.Clear(); foreach (var p in sheet.squares) if (!(p.Value.picture is Cell c) ? p.Value.blank : c.seen < turn - 600) old.Add(p.Key); foreach (var k in old) { if (sheet.squares[k].picture is Cell c && !c.plain) s.gone.Add(c); sheet.squares.Remove(k); } } }
    /** Everything is painted anew: the graphics chip lost its pictures. */
    public void Lost() { foreach (var sheet in glass.sheets.Values) foreach (var z in sheet.squares.Values) z.stale = true; }
}
