using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Threading.Tasks;

// What the game sounds like. unity/page/sound.js stands for the Web Audio of a browser there and tells what to
// connect with what and when; here it is worked out, 128 steps at a time, by the thread of the loudspeaker.
public sealed class Band {
    const int N = 128; public readonly int rate; long frame; public double Time => (double)System.Threading.Interlocked.Read(ref frame) / rate;
    public Action<int, string> Say = (id, words) => { }; public Func<byte[], (float[] pcm, int channels, int rate)> Decode; public bool resting;
    public Band(int hz) { rate = hz; }

    // ---- what the game says
    readonly ConcurrentQueue<double[]> heard = new ConcurrentQueue<double[]>(); readonly Dictionary<int, Node> nodes = new Dictionary<int, Node>(); readonly ConcurrentDictionary<int, Sound> sounds = new ConcurrentDictionary<int, Sound>(); readonly List<Speaker> speakers = new List<Speaker>();
    public sealed class Sound { public int id, length, channels, rate; public short[] pcm; public byte[] packed; public long used; public bool busy; }
    /** Orders come in one list: the number of each, then what belongs to it. See `op` in unity/page/sound.js. */
    public void Hear(double[] list) => heard.Enqueue(list);
    /** A sound the game made itself, or null for one it no longer has. */
    public void Put(int id, float[] pcm, int channels, int hz) { if (pcm == null) { sounds.TryRemove(id, out _); return; } sounds[id] = new Sound { id = id, channels = channels, rate = hz, length = pcm.Length / channels, pcm = Small(pcm) }; }
    static short[] Small(float[] f) { var o = new short[f.Length]; for (var i = 0; i < f.Length; i++) o[i] = (short)Math.Max(-32768, Math.Min(32767, Math.Round(f[i] * 32767f))); return o; }
    /** A recording. The answer is said as "decoded|length|rate|channels" or "failed". */
    public void Unpack(int id, byte[] data) => Task.Run(() => { try { var (pcm, ch, hz) = Decode(data); if (pcm.Length == 0) throw new Exception("empty"); var s = new Sound { id = id, channels = ch, rate = hz, length = pcm.Length / ch, pcm = Small(pcm), packed = data }; s.used = System.Threading.Interlocked.Read(ref frame); sounds[id] = s; Say(id, "decoded|" + s.length + "|" + hz + "|" + ch); Trim(); } catch (Exception e) { Say(id, "failed|" + e.Message); } });
    /** One side of a sound as plain numbers. */
    public float[] Read(int id, int channel) { if (!sounds.TryGetValue(id, out var s)) return new float[0]; var p = s.pcm; if (p == null) { var (f, _, _) = Decode(s.packed); p = Small(f); } var o = new float[s.length]; for (var i = 0; i < o.Length; i++) o[i] = p[i * s.channels + Math.Min(channel, s.channels - 1)] / 32767f; return o; }
    // Long recordings are large once unpacked: those not heard for longest are unpacked again when they are wanted.
    public static long Room = 24000000;
    void Trim() { long sum = 0; var list = new List<Sound>(); foreach (var s in sounds.Values) if (s.pcm != null) { sum += s.pcm.Length; if (s.packed != null) list.Add(s); } if (sum <= Room) return; list.Sort((a, b) => a.used.CompareTo(b.used)); var at = System.Threading.Interlocked.Read(ref frame); foreach (var s in list) { if (at - s.used < rate * 4) break; sum -= s.pcm.Length; s.pcm = null; if (sum <= Room * 3 / 4) break; } }
    void Again(Sound s) { if (s.busy) return; s.busy = true; Task.Run(() => { try { s.pcm = Small(Decode(s.packed).pcm); } catch { } s.busy = false; Trim(); }); }

    void Orders() {
        while (heard.TryDequeue(out var l)) for (var i = 0; i < l.Length;) {
            int op = (int)l[i], id = (int)l[i + 1]; nodes.TryGetValue(id, out var n);
            switch (op) {
                case 1: { Node m; switch ((int)l[i + 2]) { case 0: { var s = new Speaker(); speakers.Add(s); m = s; break; } case 1: m = new Gain(); break; case 2: m = new Tape(); break; case 3: m = new Tone(); break; case 4: m = new Filter(); break; case 5: m = new Side(); break; case 6: m = new Hall(); break; default: m = new Press(); break; } m.band = this; m.id = id; nodes[id] = m; i += 3; break; }
                case 2: if (n != null && nodes.TryGetValue((int)l[i + 2], out var to) && !to.from.Contains(n)) { to.from.Add(n); n.to.Add(to); } i += 3; break;
                case 3: if (n != null) { if (l[i + 2] == 0) n.Off(); else if (nodes.TryGetValue((int)l[i + 2], out var t)) { t.from.Remove(n); n.to.Remove(t); } } i += 3; break;
                case 4: { var p = n?.Knob((int)l[i + 2]); var k = (int)l[i + 3]; double v = l[i + 4], a = l[i + 5], b = l[i + 6]; i += 7; float[] curve = null; if (k == 5) { curve = new float[(int)v]; for (var j = 0; j < curve.Length; j++) curve[j] = (float)l[i + j]; i += curve.Length; } p?.Order(k, (float)v, a, b, curve); break; }
                case 5: if (n is Source q) { q.Start(l[i + 2], l[i + 3], l[i + 4]); } i += 5; break;
                case 6: if (n is Source z) z.end = Math.Min(z.end, Math.Max(l[i + 2], 0)); i += 3; break;
                case 7: sounds.TryGetValue((int)l[i + 2], out var sound); if (n is Tape tape) tape.sound = sound; else if (n is Hall h && sound != null) h.Take(sound, rate); i += 3; break;
                case 8: if (n is Tape r) { r.loop = l[i + 2] != 0; r.a = l[i + 3]; r.z = l[i + 4]; } i += 5; break;
                case 9: if (n is Tone o) o.kind = (int)l[i + 2]; else if (n is Filter f) f.kind = (int)l[i + 2]; i += 3; break;
                case 10: if (n is Speaker w) { w.on = l[i + 2] == 1; if (l[i + 2] == 2) { speakers.Remove(w); nodes.Remove(id); } } i += 3; break;
                case 11: if (n != null) { n.Off(); foreach (var g in n.from) g.to.Remove(n); n.from.Clear(); nodes.Remove(id); } i += 2; break;
                default: return;
            }
        }
    }

    // ---- the loudspeaker asks
    readonly float[] left = new float[N], right = new float[N]; int had = N;
    /** Adds the next sound to `data`, whatever length it has. */
    public void Fill(float[] data, int channels) {
        for (var i = 0; i < data.Length / channels; i++) {
            if (had == N) { Step(); had = 0; }
            float l = left[had], r = right[had++]; if (channels == 1) data[i] += (l + r) * .5f; else { data[i * channels] += l; data[i * channels + 1] += r; }
        }
    }
    long turn; readonly List<(int, string)> news = new List<(int, string)>();
    void Step() {
        Array.Clear(left, 0, N); Array.Clear(right, 0, N); Orders(); if (resting) return;
        turn++; var on = false; foreach (var s in speakers) if (s.on) { on = true; s.Pull(turn); if (s.quiet) continue; for (var i = 0; i < N; i++) { left[i] += Clip(s.l[i]); right[i] += Clip(s.r[i]); } }
        if (on || speakers.Count == 0) System.Threading.Interlocked.Add(ref frame, N);
        foreach (var (id, words) in news) Say(id, words); news.Clear();
    }
    static float Clip(float v) => v > 1 ? 1 : v < -1 ? -1 : v;

    // ---- a value that changes with time
    public sealed class Dial {
        struct Mark { public int kind; public float v; public double t, x; public float[] curve; }
        readonly List<Mark> marks = new List<Mark>(); float held, from; double since; Mark now; bool moving; public Band band;
        public Dial(Band b, float v) { band = b; held = v; }
        public void Order(int kind, float v, double t, double x, float[] curve) {
            if (kind == 0) { held = v; moving = false; marks.Clear(); return; }
            if (kind == 6) { marks.RemoveAll(m => m.t >= t); return; }
            var i = marks.Count; while (i > 0 && marks[i - 1].t > t) i--; marks.Insert(i, new Mark { kind = kind, v = v, t = t, x = x, curve = curve });
        }
        public bool Still => !moving && marks.Count == 0; public float Held => held;
        public float At(double t) {
            for (;;) {
                if (marks.Count > 0) {
                    var m = marks[0];
                    // A ramp begins at the mark before it.
                    if (m.kind == 2 || m.kind == 3) { if (t >= m.t) { held = m.v; since = m.t; moving = false; marks.RemoveAt(0); continue; } if (moving) { from = Moving(t); if (now.kind == 4 || now.kind == 5 && t < now.t + now.x) { } } var a = moving ? Settle(ref since) : held; var k = (t - since) / (m.t - since); if (k <= 0) return a; return m.kind == 2 ? (float)(a + (m.v - a) * k) : a * m.v > 0 ? (float)(a * Math.Pow(m.v / a, k)) : a; }
                    if (t >= m.t) { from = moving ? Moving(m.t) : held; marks.RemoveAt(0); since = m.t; if (m.kind == 1) { held = m.v; moving = false; } else { now = m; held = from; moving = true; } continue; }
                }
                return moving ? Moving(t) : held;
            }
        }
        float Settle(ref double at) { var v = Moving(at = Math.Max(now.t, at)); held = v; moving = false; return v; }
        float Moving(double t) {
            if (now.kind == 4) { var v = now.x <= 0 ? now.v : (float)(now.v + (from - now.v) * Math.Exp(-(t - now.t) / now.x)); if (marks.Count == 0 && Math.Abs(v - now.v) < 1e-7) { held = now.v; moving = false; } return v; }
            var c = now.curve; var k = (t - now.t) / now.x * (c.Length - 1); if (k >= c.Length - 1) { held = c[c.Length - 1]; since = now.t + now.x; moving = false; return held; } if (k <= 0) return c[0]; var i = (int)k; return (float)(c[i] + (c[i + 1] - c[i]) * (k - i));
        }
    }

    // ---- the things that are connected
    abstract class Node {
        public Band band; public int id; public readonly List<Node> from = new List<Node>(), to = new List<Node>(); public readonly float[] l = new float[N], r = new float[N]; public bool quiet = true, one = true; long seen;
        public virtual Dial Knob(int k) => null; protected double Start_ => band.Time;
        public void Off() { foreach (var t in to) t.from.Remove(this); to.Clear(); }
        public void Pull(long turn) { if (seen == turn) return; seen = turn; Work(turn); }
        protected abstract void Work(long turn);
        // Everything that comes in, added up.
        protected void Mix(long turn) {
            quiet = true; one = true;
            for (var k = from.Count - 1; k >= 0; k--) {
                if (k >= from.Count) continue; var f = from[k]; f.Pull(turn); if (f.quiet) continue;
                if (quiet) { Array.Copy(f.l, l, N); Array.Copy(f.r, r, N); } else for (var i = 0; i < N; i++) { l[i] += f.l[i]; r[i] += f.r[i]; }
                quiet = false; one &= f.one;
            }
        }
    }
    sealed class Speaker : Node { public bool on; protected override void Work(long turn) => Mix(turn); }
    sealed class Gain : Node {
        Dial dial; public override Dial Knob(int k) => dial ??= new Dial(band, 1);
        protected override void Work(long turn) {
            Mix(turn); var d = Knob(0); double t = Start_, s = 1.0 / band.rate; if (d.Still) { var v = d.Held; if (v == 0) quiet = true; if (quiet || v == 1) return; for (var i = 0; i < N; i++) { l[i] *= v; r[i] *= v; } return; }
            for (var i = 0; i < N; i += 8) { float a = d.At(t + i * s), b = d.At(t + (i + 8) * s), k = (b - a) / 8; if (quiet) continue; for (var j = 0; j < 8; j++) { var v = a + k * j; l[i + j] *= v; r[i + j] *= v; } }
        }
    }
    abstract class Source : Node {
        public double begin = double.MaxValue, end = double.MaxValue; public abstract void Start(double when, double offset, double length);
        protected void Over() { if (begin == double.MaxValue) return; begin = double.MaxValue; quiet = true; band.news.Add((id, "ended")); Off(); band.nodes.Remove(id); }
        protected override void Work(long turn) { quiet = true; var t = Start_; if (begin > t + (double)N / band.rate) return; if (end <= t) { Over(); return; } quiet = false; Play(t); }
        protected abstract void Play(double t);
    }
    sealed class Tape : Source {
        public Sound sound; public bool loop; public double a, z; double at, rest = double.MaxValue; Dial speed; public override Dial Knob(int k) => speed ??= new Dial(band, 1);
        public override void Start(double when, double offset, double length) { begin = Math.Max(when, band.Time); at = offset; if (length >= 0) rest = length; }
        protected override void Play(double t) {
            Array.Clear(l, 0, N); Array.Clear(r, 0, N); if (sound == null) { Over(); return; } sound.used = band.frame; var p = sound.pcm; if (p == null) { band.Again(sound); }
            int i = (int)Math.Max(0, Math.Ceiling((begin - t) * band.rate - 1e-6)), ch = sound.channels, last = sound.length - 1, stop = end == double.MaxValue ? N : (int)Math.Min(N, Math.Ceiling((end - t) * band.rate - 1e-6)); double k = Knob(0).At(t) * sound.rate / band.rate, x = at * sound.rate, A = a * sound.rate, Z = z > a ? Math.Min(z * sound.rate, sound.length) : sound.length; one = ch == 1;
            var over = false;
            for (; i < stop; i++) {
                if (loop) { if (x >= Z) x = A + (x - Z) % Math.Max(1, Z - A); } else if (x > last || rest <= 0) { over = true; break; }
                if (p != null) { var n = (int)x; var f = (float)(x - n); var m = n < last ? n + 1 : loop ? (int)A : n; float u = p[n * ch], v = p[m * ch]; l[i] = (u + (v - u) * f) / 32767f; if (ch > 1) { u = p[n * ch + 1]; v = p[m * ch + 1]; r[i] = (u + (v - u) * f) / 32767f; } else r[i] = l[i]; }
                x += k; rest -= k / sound.rate;
            }
            at = x / sound.rate; if (over) { var had = true; Over(); quiet = !had; }
        }
    }
    sealed class Tone : Source {
        public int kind; double turn; Dial pitch; public override Dial Knob(int k) => pitch ??= new Dial(band, 440);
        public override void Start(double when, double offset, double length) => begin = Math.Max(when, band.Time);
        // The corners of a square or a saw are rounded, or high notes would whistle. Both are a little softer than they could be, as in Chrome.
        static double Soft(double t, double d) { if (t < d) { t /= d; return t + t - t * t - 1; } if (t > 1 - d) { t = (t - 1) / d; return t * t + t + t + 1; } return 0; }
        protected override void Play(double t) {
            int i = (int)Math.Max(0, Math.Ceiling((begin - t) * band.rate - 1e-6)), stop = end == double.MaxValue ? N : (int)Math.Min(N, Math.Ceiling((end - t) * band.rate - 1e-6)); Array.Clear(l, 0, N); one = true; double s = 1.0 / band.rate, d = 0;
            for (; i < stop; i++) {
                if (i % 4 == 0 || d == 0) d = Math.Min(.45, Math.Abs(Knob(0).At(t + ((i & ~3) + 1.5) * s)) * s); double v;
                switch (kind) {
                    case 0: v = Math.Sin(turn * 2 * Math.PI); break;
                    case 1: v = turn < .5 ? 1 : -1; v += Soft(turn, d); v -= Soft((turn + .5) % 1, d); v *= .8484; break;
                    case 2: { var u = (turn + .5) % 1; v = (2 * u - 1 - Soft(u, d)) * .8484; break; }
                    default: v = 1 - 4 * Math.Abs(((turn + .25) % 1) - .5); break;
                }
                l[i] = (float)v; turn += d; if (turn >= 1) turn -= 1;
            }
            Array.Copy(l, r, N);
        }
    }
    sealed class Filter : Node {
        public int kind; Dial hz, q, gain; double b0 = 1, b1, b2, a1, a2, x1, x2, y1, y2, X1, X2, Y1, Y2; float was = -1, wasQ; int wasKind = -1, tail;
        public override Dial Knob(int k) => k == 0 ? hz ??= new Dial(band, 350) : k == 1 ? q ??= new Dial(band, 1) : gain ??= new Dial(band, 0);
        void Tune(float f, float Q) {
            if (f == was && Q == wasQ && kind == wasKind) return; was = f; wasQ = Q; wasKind = kind; double w = 2 * Math.PI * Math.Max(1, Math.Min(f, band.rate * .499)) / band.rate, c = Math.Cos(w), s = Math.Sin(w), a = kind == 2 ? s / (2 * Math.Max(1e-4, Q)) : s / 2 / Math.Pow(10, Q / 20), n = 1 + a;
            if (kind == 0) { b0 = (1 - c) / 2 / n; b1 = (1 - c) / n; b2 = b0; } else if (kind == 1) { b0 = (1 + c) / 2 / n; b1 = -(1 + c) / n; b2 = b0; } else { b0 = a / n; b1 = 0; b2 = -a / n; }
            a1 = -2 * c / n; a2 = (1 - a) / n;
        }
        protected override void Work(long turn) {
            Mix(turn); if (quiet) { if (tail <= 0) return; tail--; Array.Clear(l, 0, N); Array.Clear(r, 0, N); quiet = false; } else tail = 20; var t = Start_; Tune(Knob(0).At(t), Knob(1).At(t));
            for (var i = 0; i < N; i++) { double x = l[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; l[i] = (float)y; if (one) { r[i] = (float)y; continue; } x = r[i]; y = b0 * x + b1 * X1 + b2 * X2 - a1 * Y1 - a2 * Y2; X2 = X1; X1 = x; Y2 = Y1; Y1 = y; r[i] = (float)y; }
        }
    }
    sealed class Side : Node {
        Dial pan; public override Dial Knob(int k) => pan ??= new Dial(band, 0);
        protected override void Work(long turn) {
            Mix(turn); var v = Math.Max(-1, Math.Min(1, Knob(0).At(Start_))); if (quiet) return;
            if (one) { var x = (v + 1) / 2 * Math.PI / 2; float a = (float)Math.Cos(x), b = (float)Math.Sin(x); for (var i = 0; i < N; i++) { r[i] = l[i] * b; l[i] *= a; } }
            else { var x = (v <= 0 ? v + 1 : v) * Math.PI / 2; float a = (float)Math.Cos(x), b = (float)Math.Sin(x); for (var i = 0; i < N; i++) { float L = l[i], R = r[i]; if (v <= 0) { l[i] = L + R * a; r[i] = R * b; } else { l[i] = L * a; r[i] = R + L * b; } } }
            one = false;
        }
    }
    // The echo of a room: every step of the sound rings on as the recording of the room does.
    sealed class Hall : Node {
        const int B = 1024, F = B * 2; float[][] re, im; int parts, at, fill; readonly float[] inL = new float[B], inR = new float[B], outL = new float[B], outR = new float[B], lastL = new float[B], lastR = new float[B]; float[][] sre, sim; bool wide; int tail;
        static float[] cos, sin; static void Tables() { if (cos != null) return; var c = new float[F / 2]; sin = new float[F / 2]; for (var i = 0; i < c.Length; i++) { c[i] = (float)Math.Cos(2 * Math.PI * i / F); sin[i] = (float)Math.Sin(2 * Math.PI * i / F); } cos = c; }
        static void Fft(float[] x, float[] y, bool back) {
            for (int i = 1, j = 0; i < F; i++) { var b = F >> 1; for (; (j & b) != 0; b >>= 1) j ^= b; j ^= b; if (i < j) { var t = x[i]; x[i] = x[j]; x[j] = t; t = y[i]; y[i] = y[j]; y[j] = t; } }
            for (var len = 2; len <= F; len <<= 1) { int h = len / 2, step = F / len; for (var i = 0; i < F; i += len) for (var k = 0; k < h; k++) { float c = cos[k * step], s = back ? sin[k * step] : -sin[k * step]; int a = i + k, b = a + h; float u = x[b] * c - y[b] * s, v = x[b] * s + y[b] * c; x[b] = x[a] - u; y[b] = y[a] - v; x[a] += u; y[a] += v; } }
        }
        public void Take(Sound s, int hz) {
            Tables(); var p = s.pcm; if (p == null) return; int n = s.length, ch = s.channels; wide = ch > 1; double power = 0; foreach (var v in p) power += (v / 32767.0) * (v / 32767.0); power = Math.Sqrt(power / (ch * (double)n)); if (double.IsNaN(power) || power < .000125) power = .000125; var k = (float)(1 / power * .00125 * 44100 / s.rate); if (ch == 4) k *= .5f;
            parts = (n + B - 1) / B; re = new float[parts * 2][]; im = new float[parts * 2][]; for (var c = 0; c < 2; c++) for (var i = 0; i < parts; i++) { float[] x = new float[F], y = new float[F]; for (var j = 0; j < B && i * B + j < n; j++) x[j] = p[(i * B + j) * ch + Math.Min(c, ch - 1)] / 32767f * k; Fft(x, y, false); re[c * parts + i] = x; im[c * parts + i] = y; }
            sre = new float[parts * 2][]; sim = new float[parts * 2][]; for (var i = 0; i < parts * 2; i++) { sre[i] = new float[F]; sim[i] = new float[F]; } at = fill = 0;
        }
        protected override void Work(long turn) {
            Mix(turn); if (parts == 0) { quiet = true; return; } if (quiet) { if (tail <= 0) return; tail--; Array.Clear(l, 0, N); Array.Clear(r, 0, N); } else tail = (parts + 2) * B / N; quiet = false; one = false;
            for (var i = 0; i < N; i++) { inL[fill + i] = l[i]; inR[fill + i] = r[i]; l[i] = outL[fill + i]; r[i] = outR[fill + i]; }
            fill += N; if (fill < B) return; fill = 0; at = (at + parts - 1) % parts; Ring(0, inL, lastL, outL); Ring(1, inR, lastR, outR);
        }
        readonly float[] sx = new float[F], sy = new float[F];
        void Ring(int c, float[] input, float[] last, float[] output) {
            float[] x = sre[c * parts + at], y = sim[c * parts + at]; Array.Clear(y, 0, F); Array.Copy(last, x, B); Array.Copy(input, 0, x, B, B); Array.Copy(input, last, B); Fft(x, y, false); Array.Clear(sx, 0, F); Array.Clear(sy, 0, F);
            for (var p = 0; p < parts; p++) { float[] a = sre[c * parts + (at + p) % parts], b = sim[c * parts + (at + p) % parts], u = re[c * parts + p], v = im[c * parts + p]; for (var i = 0; i < F; i++) { sx[i] += a[i] * u[i] - b[i] * v[i]; sy[i] += a[i] * v[i] + b[i] * u[i]; } }
            Fft(sx, sy, true); for (var i = 0; i < B; i++) output[i] = sx[B + i] / F;
        }
    }
    // Holds back what is too loud, the way Chrome does it.
    sealed class Press : Node {
        Dial threshold, knee, ratio, attack, release; public override Dial Knob(int k) => k == 0 ? threshold ??= new Dial(band, -24) : k == 1 ? knee ??= new Dial(band, 30) : k == 2 ? ratio ??= new Dial(band, 12) : k == 3 ? attack ??= new Dial(band, .003f) : release ??= new Dial(band, .25f);
        double T = 99, K, R = -1, lin, slope, bend, kneeAt, kneeLin, kneeOut, average, gain = 1, most = -1; readonly float[] bl = new float[1024], br = new float[1024]; int read, write = -1, tail;
        static double Db(double v) => v <= 0 ? -1000 : 20 * Math.Log10(v); static double Lin(double d) => Math.Pow(10, d / 20);
        double Curve(double x, double k) => x < lin ? x : lin + (1 - Math.Exp(-k * (x - lin))) / k;
        double Slope(double x, double k) { if (x < lin) return 1; var y = x * 1.001; return (Db(Curve(y, k)) - Db(Curve(x, k))) / (Db(y) - Db(x)); }
        double Hold(double x) => x < kneeLin ? Curve(x, bend) : Lin(kneeOut + slope * (Db(x) - kneeAt));
        void Set(double t, double k, double r) {
            if (t == T && k == K && r == R) return; T = t; K = k; R = r; lin = Lin(t); slope = 1 / r; double x = Lin(t + k), lo = .1, hi = 10000; bend = 5; for (var i = 0; i < 15; i++) { if (Slope(x, bend) < slope) hi = bend; else lo = bend; bend = Math.Sqrt(lo * hi); }
            kneeAt = t + k; kneeLin = Lin(kneeAt); kneeOut = Db(Curve(kneeLin, bend));
        }
        protected override void Work(long turn) {
            Mix(turn); if (quiet) { if (tail <= 0) return; tail--; Array.Clear(l, 0, N); Array.Clear(r, 0, N); quiet = false; } else tail = 40; var at = Start_; int hz = band.rate; if (write < 0) write = Math.Min(1023, (int)(.006 * hz)); Set(Knob(0).At(at), Knob(1).At(at), Knob(2).At(at));
            double makeup = Math.Pow(1 / Hold(1), .6), attackFrames = Math.Max(.001, Knob(3).At(at)) * hz, rel = Knob(4).At(at) * hz, sat = .0025 * hz, y1 = rel * .09, y2 = rel * .16, y3 = rel * .42, y4 = rel * .98;
            double kA = .9999999999999998 * y1 + 1.8432219684323923e-16 * y2 - 1.9373394351676423e-16 * y3 + 8.824516011816245e-18 * y4, kB = -1.5788320352845888 * y1 + 2.3305837032074286 * y2 - .9141194204840429 * y3 + .1623677525612032 * y4, kC = .5334142869106424 * y1 - 1.272736789213631 * y2 + .9258856042207512 * y3 - .18656310191776226 * y4, kD = .08783463138207234 * y1 - .1694162967925622 * y2 + .08588057951595272 * y3 - .00429891410546283 * y4, kE = -.042416883008123074 * y1 + .1115693827987602 * y2 - .09764676325265872 * y3 + .028494263462021576 * y4;
            for (var from = 0; from < N; from += 32) {
                if (double.IsNaN(average)) average = 1; var want = Math.Asin(Math.Max(0, Math.Min(1, average))) / (Math.PI / 2); double pace; var diff = want == 0 ? (want > gain ? -1 : 1) : Db(gain / want);
                if (want > gain) { most = -1; var x = Math.Min(0, Math.Max(-12, diff)); x = .25 * (x + 12); pace = Lin(5 / (kA + kB * x + kC * x * x + kD * x * x * x + kE * x * x * x * x)); }
                else { if (most == -1 || most < diff) most = diff; pace = 1 - Math.Pow(.25 / Math.Max(.5, most), 1 / attackFrames); }
                for (var i = from; i < from + 32; i++) {
                    bl[write] = l[i]; br[write] = r[i]; double a = Math.Max(Math.Abs(l[i]), Math.Abs(r[i])), less = a <= .0001 ? 1 : Hold(a) / a, step = less > average ? Lin(Math.Max(2, -Db(less)) / sat) - 1 : 1;
                    average = Math.Min(1, average + (less - average) * step); if (pace < 1) gain += (want - gain) * pace; else gain = Math.Min(1, gain * pace);
                    var g = (float)(makeup * Math.Sin(Math.PI / 2 * gain)); l[i] = bl[read] * g; r[i] = br[read] * g; read = (read + 1) & 1023; write = (write + 1) & 1023;
                }
            }
        }
    }
}
