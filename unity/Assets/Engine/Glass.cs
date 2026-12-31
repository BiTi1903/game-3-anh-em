using System;
using System.Collections.Generic;
using SkiaSharp;

// The sheets of glass the page is painted on, and where each stands right now. unity/page/paint.js writes to it.
// Painting happens in square tiles, and only the squares that changed are painted again.
public sealed unsafe class Glass {
    public const int Tile = 256;
    public sealed class Square { public int x, y; public bool stale = true, blank; public object picture; public long seen; }
    public sealed class Sheet { public int id; public float scale; public int left, top, right, bottom; public int[] words; public readonly Dictionary<long, Square> squares = new Dictionary<long, Square>(); public bool gone; }
    public struct Spot { public int kind, id; public float a, b, c, d, e, f, x, y, w, h, blur, fade; public float left, top, right, bottom; public bool round, floats; public float rl, rt, rr, rb; public float r0, r1, r2, r3; public int veil; public float t0, t1, t2, t3, v0, v1, v2, v3; public float dx, dy, since, time;
        // An endless even motion goes on by itself: the page may be busy, the light on the screen does not stop. now: seconds on the clock of the page.
        public bool drifts => time > 0;
        public void At(double now, out float x, out float y) { x = e; y = f; if (time <= 0) return; double p = (now - since) / time; float q = (float)(p - Math.Floor(p)); x += dx * q; y += dy * q; } }
    readonly Dictionary<int, int[]> pieces = new Dictionary<int, int[]>(); public readonly Dictionary<int, Sheet> sheets = new Dictionary<int, Sheet>();
    public readonly List<Sheet> dropped = new List<Sheet>(); public Spot[] spots = new Spot[0]; public int count;
    public readonly Brush brush; public Glass(Brush b) { brush = b; }

    static float F(int v) => BitConverter.Int32BitsToSingle(v);
    static long Key(int x, int y) => ((long)x << 32) ^ (uint)y;
    static int Floor(int v) => v >= 0 ? v / Tile : -((-v + Tile - 1) / Tile);

    public void Take(int* w, int n) {
        var i = 0;
        while (i < n) switch (w[i++]) {
            case 1: { var id = w[i++]; var k = w[i++]; var p = new int[k]; for (var j = 0; j < k; j++) p[j] = w[i + j]; pieces[id] = p; i += k; break; }
            case 2: pieces.Remove(w[i++]); break;
            case 4: { var id = w[i++]; if (sheets.TryGetValue(id, out var s)) { s.gone = true; dropped.Add(s); sheets.Remove(id); } break; }
            case 3: {
                var id = w[i++]; if (!sheets.TryGetValue(id, out var s)) sheets[id] = s = new Sheet { id = id }; var scale = F(w[i++]); s.scale = scale; s.left = w[i++]; s.top = w[i++]; s.right = w[i++]; s.bottom = w[i++];
                var k = w[i++]; if (s.words == null || s.words.Length != k) s.words = new int[k]; for (var j = 0; j < k; j++) s.words[j] = w[i + j]; i += k;
                var m = w[i++]; for (var j = 0; j < m; j++, i += 4) Spoil(s, w[i], w[i + 1], w[i + 2], w[i + 3]);
                break;
            }
            default: throw new InvalidOperationException("glass " + w[i - 1]);
        }
    }
    static void Spoil(Sheet s, int l, int t, int r, int b) {
        // one dot more on each side: soft edges reach a little over
        foreach (var q in s.squares.Values) if (q.x * Tile < r + 1 && (q.x + 1) * Tile > l - 1 && q.y * Tile < b + 1 && (q.y + 1) * Tile > t - 1) q.stale = true;
    }
    // Squares of a sheet inside a part of it, made when needed.
    public void Within(Sheet s, float l, float t, float r, float b, List<Square> into) {
        int x0 = Floor((int)Math.Floor(Math.Max(l, s.left))), y0 = Floor((int)Math.Floor(Math.Max(t, s.top))), x1 = Floor((int)Math.Ceiling(Math.Min(r, s.right)) - 1), y1 = Floor((int)Math.Ceiling(Math.Min(b, s.bottom)) - 1);
        for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { if (!s.squares.TryGetValue(Key(x, y), out var q)) s.squares[Key(x, y)] = q = new Square { x = x, y = y }; into.Add(q); }
    }
    // Paints everything of a sheet that touches the square whose corner is at x,y. Says false when nothing does. Several
    // threads may do this at once, each with a brush of its own.
    public bool Paint(Brush brush, Sheet s, SKCanvas c, int x, int y, int size) {
        var w = s.words; int i = 0, r = x + size, b = y + size; var any = false; var start = SKMatrix.CreateScale(s.scale, s.scale); start.TransX = -x; start.TransY = -y;
        SKMatrix At(int k) => SKMatrix.Concat(start, new SKMatrix(F(w[k]), F(w[k + 2]), F(w[k + 4]), F(w[k + 1]), F(w[k + 3]), F(w[k + 5]), 0, 0, 1));
        void Set(int k) { var m = At(k); c.SetMatrix(in m); }
        var home = c.Save();
        fixed (int* p = w) while (i < w.Length) {
            var op = w[i++];
            if (op == 9) break;
            switch (op) {
                case 0: { var id = w[i]; if (w[i + 7] < r && w[i + 9] > x && w[i + 8] < b && w[i + 10] > y && pieces.TryGetValue(id, out var q)) { c.Save(); Set(i + 1); fixed (int* z = q) brush.Run(z, q.Length, c); c.Restore(); any = true; } i += 11; break; }
                case 1: { // things that are faded, blurred or cut together, and the box they stay in
                    var n = w[i]; int l = w[i + 7], t = w[i + 8], e = w[i + 9], u = w[i + 10]; if (l >= r || e <= x || t >= b || u <= y) { i = Past(w, i + 11 + n); break; }
                    c.Save(); c.ResetMatrix(); c.ClipRect(new SKRect(l - x, t - y, e - x, u - y), SKClipOperation.Intersect, false); Set(i + 1); brush.Run(p + i + 11, n, c); i += 11 + n; break;
                }
                case 2: { var n = w[i++]; if (n > 0) { Set(i); brush.Run(p + i + 6, n, c); i += 6 + n; } c.Restore(); c.Restore(); break; }
                case 3: { c.Save(); Set(i); var n = w[i + 6]; brush.Run(p + i + 7, n, c); i += 7 + n; break; }
                case 4: c.Restore(); break;
                default: throw new InvalidOperationException("sheet " + op);
            }
        }
        c.RestoreToCount(home); return any;
    }
    // The place behind the end of a group.
    static int Past(int[] w, int i) {
        for (var deep = 1; ;) switch (w[i++]) {
            case 0: i += 11; break; case 1: deep++; i += 11 + w[i]; break; case 2: { var n = w[i++]; if (n > 0) i += 6 + n; if (--deep == 0) return i; break; } case 3: i += 7 + w[i + 6]; break; case 4: break; default: throw new InvalidOperationException("group " + w[i - 1]);
        }
    }
    // Where every sheet stands, back to front.
    public void Order(int* w, int n) {
        count = 0; var i = 0;
        while (i < n && w[i] != 0) {
            if (count == spots.Length) Array.Resize(ref spots, Math.Max(32, count * 2)); var s = new Spot { kind = w[i], id = w[i + 1] }; i += 2; if (s.kind == 4) { s.kind = 1; s.floats = true; }
            s.a = F(w[i]); s.b = F(w[i + 1]); s.c = F(w[i + 2]); s.d = F(w[i + 3]); s.e = F(w[i + 4]); s.f = F(w[i + 5]); i += 6;
            if (s.kind != 1) { s.x = F(w[i]); s.y = F(w[i + 1]); s.w = F(w[i + 2]); s.h = F(w[i + 3]); i += 4; if (s.kind == 3) s.blur = F(w[i++]); if (s.kind == 6) { s.kind = 5; s.dx = F(w[i]); s.dy = F(w[i + 1]); s.since = F(w[i + 2]); s.time = F(w[i + 3]); i += 4; } }
            s.fade = F(w[i++]); s.left = F(w[i]); s.top = F(w[i + 1]); s.right = F(w[i + 2]); s.bottom = F(w[i + 3]); i += 4;
            if (w[i++] == 1) { s.round = true; s.rl = F(w[i]); s.rt = F(w[i + 1]); s.rr = F(w[i + 2]); s.rb = F(w[i + 3]); s.r0 = F(w[i + 4]); s.r1 = F(w[i + 6]); s.r2 = F(w[i + 8]); s.r3 = F(w[i + 10]); i += 12; }
            s.veil = w[i++]; if (s.veil != 0) { s.t0 = F(w[i]); s.t1 = F(w[i + 1]); s.t2 = F(w[i + 2]); s.t3 = F(w[i + 3]); s.v0 = F(w[i + 4]); s.v1 = F(w[i + 5]); s.v2 = F(w[i + 6]); s.v3 = F(w[i + 7]); i += 8; }
            spots[count++] = s;
        }
    }
}
