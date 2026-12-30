using System;
using System.Collections.Generic;
using HarfBuzzSharp;
using System.Runtime.InteropServices;
using SkiaSharp;

// Words on the page: the game's own fonts first, then the phone's for signs and emoji.
public sealed class Letters {
    sealed class Face { public SKTypeface type; public Font shaper; public List<(int from, int to)> ranges; public int low, high; public object[] keep; public Dictionary<int, Face> cut; public Dictionary<int, bool> has = new Dictionary<int, bool>();
        public bool Has(int c) { if (!has.TryGetValue(c, out var v)) has[c] = v = type.ToFont(16).ContainsGlyph(c); return v; } }
    public sealed class Words { public float width; public SKTypeface[] types; public ushort[][] glyphs; public SKPoint[][] at; public int[][] letters; public Dictionary<(float, float), SKTextBlob> drawn; }
    sealed class Stack { public Face[] faces; public int weight, slant; public bool figures; public Dictionary<string, Words> known = new Dictionary<string, Words>(); public float up, down, gap, x; }
    readonly Dictionary<string, List<Face>> families = new Dictionary<string, List<Face>>();
    readonly List<Stack> stacks = new List<Stack>(); readonly Dictionary<int, Face> others = new Dictionary<int, Face>(); readonly Dictionary<string, Face> system = new Dictionary<string, Face>();
    readonly object gate = new object();
    const float Em = 65536;

    static Face Make(SKTypeface t, float weight) {
        var stream = t.OpenStream(out var index); if (stream == null) return null;
        var size = (int)stream.Length; var bytes = Marshal.AllocHGlobal(size); stream.Read(bytes, size); stream.Dispose();
        var blob = new Blob(bytes, size, MemoryMode.ReadOnly); // read for as long as the app runs, so never freed
        var face = new HarfBuzzSharp.Face(blob, index); var font = new Font(face); font.SetScale((int)Em, (int)Em); font.SetFunctionsOpenType();
        if (weight > 0) font.SetVariations(new[] { new Variation { Tag = Tag.Parse("wght"), Value = weight } });
        return new Face { type = t, shaper = font, keep = new object[] { blob, face } };
    }

    // One @font-face: ranges are pairs of first and last letter, none means all.
    public void Add(string family, byte[] data, int low, int high, int[] ranges) {
        lock (gate) {
            var type = SKTypeface.FromData(SKData.CreateCopy(data)); if (type == null) return;
            var list = ranges == null || ranges.Length == 0 ? null : new List<(int, int)>(); if (list != null) for (var i = 0; i + 1 < ranges.Length; i += 2) list.Add((ranges[i], ranges[i + 1]));
            if (!families.TryGetValue(family.ToLowerInvariant(), out var all)) families[family.ToLowerInvariant()] = all = new List<Face>();
            all.Insert(0, new Face { type = type, ranges = list, low = low, high = high, cut = new Dictionary<int, Face>() });
        }
    }
    // The same letters at another weight.
    static Face At(Face f, int weight) {
        if (f.type.VariationDesignParameterCount == 0) { if (f.shaper == null) f.shaper = Make(f.type, 0).shaper; return f; }
        var w = Math.Max(f.low, Math.Min(f.high, weight)); if (f.cut.TryGetValue(w, out var c)) return c;
        var axis = f.type.VariationDesignParameters[0]; var v = Math.Max(axis.Min, Math.Min(axis.Max, w));
        var type = f.type.Clone(new[] { new SKFontVariationPositionCoordinate { Axis = axis.Tag, Value = v } });
        c = Make(type, v); c.ranges = f.ranges; return f.cut[w] = c;
    }
    Face System(string family, int weight, int slant) {
        var key = family + weight + slant; if (system.TryGetValue(key, out var f)) return f;
        var type = SKFontManager.Default.MatchFamily(family, new SKFontStyle(weight, 5, slant != 0 ? SKFontStyleSlant.Italic : SKFontStyleSlant.Upright)) ?? SKTypeface.FromFamilyName(family, weight, 5, SKFontStyleSlant.Upright) ?? SKTypeface.Default;
        return system[key] = Make(type, 0);
    }

    public int Find(string names, int weight, int slant, bool figures) {
        lock (gate) {
            var list = new List<Face>();
            foreach (var n in names.Split(',')) { var k = n.Trim().ToLowerInvariant(); if (families.TryGetValue(k, out var l)) foreach (var f in l) list.Add(At(f, weight)); else if (k == "sans-serif" || k == "system-ui" || k == "serif" || k == "monospace") { var s = System(k == "system-ui" ? "sans-serif" : k, weight, slant); if (s != null) list.Add(s); } }
            if (list.Count == 0) { var s = System("sans-serif", weight, slant); if (s != null) list.Add(s); }
            var st = new Stack { faces = list.ToArray(), weight = weight, slant = slant, figures = figures };
            Face first = null; foreach (var f in list) if (f.ranges == null) { first = f; break; }
            using (var font = new SKFont((first ?? list[0]).type, 1000)) { font.Hinting = SKFontHinting.None; font.Subpixel = true; font.LinearMetrics = true; var m = font.Metrics; st.up = -m.Ascent / 1000; st.down = m.Descent / 1000; st.gap = m.Leading / 1000; st.x = m.XHeight / 1000; }
            stacks.Add(st); return stacks.Count - 1;
        }
    }
    public void Size(int id, out float up, out float down, out float gap, out float x) { lock (gate) { var s = stacks[id]; up = s.up; down = s.down; gap = s.gap; x = s.x; } }

    static bool Rides(int c) => c == 0x200d || c == 0xfe0f || c == 0xfe0e || c >= 0x300 && c < 0x370 || c >= 0x1f3fb && c <= 0x1f3ff || c >= 0xe0020 && c <= 0xe007f;
    Face For(Stack s, int c, int next) {
        var picture = next == 0xfe0f || c >= 0x1f000;
        if (!picture) foreach (var f in s.faces) { if (f.ranges != null) { var inside = false; foreach (var (a, b) in f.ranges) if (c >= a && c <= b) { inside = true; break; } if (!inside) continue; } if (f.Has(c)) return f; }
        if (others.TryGetValue(picture ? -c : c, out var o)) return o;
        var t = SKFontManager.Default.MatchCharacter(null, new SKFontStyle(s.weight, 5, SKFontStyleSlant.Upright), picture ? new[] { "und-Zsye" } : null, c); var made = t == null ? s.faces[s.faces.Length - 1] : Make(t, 0) ?? s.faces[0];
        return others[picture ? -c : c] = made;
    }

    // Glyphs and places of a text, one em tall.
    public Words Shape(int id, string text) {
        lock (gate) {
            var s = stacks[id]; if (s.known.TryGetValue(text, out var w)) return w; if (s.known.Count > 6000) s.known.Clear();
            var types = new List<SKTypeface>(); var glyphs = new List<ushort[]>(); var at = new List<SKPoint[]>(); var letters = new List<int[]>(); float x = 0; int i = 0, n = text.Length;
            while (i < n) {
                int C(int k) => k >= n ? 0 : char.IsHighSurrogate(text[k]) && k + 1 < n ? char.ConvertToUtf32(text[k], text[k + 1]) : text[k];
                var c = C(i); var step = c > 0xffff ? 2 : 1; var face = For(s, c, C(i + step)); var j = i + step;
                while (j < n) { var d = C(j); var e = d > 0xffff ? 2 : 1; if (!Rides(d) && !(j > 0 && text[j - 1] == '\u200d') && For(s, d, C(j + e)) != face) break; j += e; }
                using (var b = new HarfBuzzSharp.Buffer()) {
                    b.AddUtf16(text, i, j - i); b.GuessSegmentProperties(); b.Direction = Direction.LeftToRight;
                    if (s.figures) face.shaper.Shape(b, new[] { new Feature(Tag.Parse("tnum")) }); else face.shaper.Shape(b);
                    var info = b.GlyphInfos; var pos = b.GlyphPositions; var g = new ushort[info.Length]; var p = new SKPoint[info.Length]; var l = new int[info.Length];
                    for (var k = 0; k < info.Length; k++) { g[k] = (ushort)info[k].Codepoint; p[k] = new SKPoint(x + pos[k].XOffset / Em, -pos[k].YOffset / Em); l[k] = (int)info[k].Cluster; x += pos[k].XAdvance / Em; }
                    types.Add(face.type); glyphs.Add(g); at.Add(p); letters.Add(l);
                }
                i = j;
            }
            return s.known[text] = new Words { width = x, types = types.ToArray(), glyphs = glyphs.ToArray(), at = at.ToArray(), letters = letters.ToArray() };
        }
    }
    public float Wide(int id, string text) => Shape(id, text).width;

    // The text ready to draw at one size, `apart` pixels between letters.
    public SKTextBlob Draw(int id, string text, float size, float apart) {
        var w = Shape(id, text);
        lock (w) {
            if (w.drawn == null) w.drawn = new Dictionary<(float, float), SKTextBlob>(); if (w.drawn.TryGetValue((size, apart), out var blob)) return blob; if (w.drawn.Count > 6) w.drawn.Clear();
            using (var b = new SKTextBlobBuilder()) {
                var count = 0; var last = -1;
                for (var r = 0; r < w.types.Length; r++) {
                    if (w.glyphs[r].Length == 0) continue;
                    using (var font = new SKFont(w.types[r], size) { Subpixel = true, Hinting = SKFontHinting.None, LinearMetrics = true, Edging = SKFontEdging.Antialias, EmbeddedBitmaps = true }) {
                        var p = new SKPoint[w.glyphs[r].Length];
                        for (var k = 0; k < p.Length; k++) { if (w.letters[r][k] != last) { if (last >= 0) count++; last = w.letters[r][k]; } p[k] = new SKPoint(w.at[r][k].X * size + count * apart, w.at[r][k].Y * size); }
                        b.AddPositionedRun(w.glyphs[r], font, p);
                    }
                }
                return w.drawn[(size, apart)] = b.Build();
            }
        }
    }
}
