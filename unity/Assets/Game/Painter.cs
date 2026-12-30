using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

// A way to draw, as unity/tools/translate.mjs wrote it into looks.json.
public sealed class Recipe
{
    public Shader shader; public string key, type, name; public bool points; public string[] copies, words;
    public Dictionary<string, string> places = new Dictionary<string, string>(), uniforms = new Dictionary<string, string>();
    // The value `diffuse` of the page may be called `diffuse`, `diffuse_1` or `diffuse_4` here.
    public readonly Dictionary<string, (int id, string type, int size, string how)> names = new Dictionary<string, (int, string, int, string)>();

    public void Name()
    {
        foreach (var (full, kind) in uniforms)
        {
            int bow = kind.IndexOf('['); int size = bow < 0 ? 0 : int.Parse(kind.Substring(bow + 1, kind.Length - bow - 2)); string type = bow < 0 ? kind : kind.Substring(0, bow);
            string plain = full.EndsWith("_1") || full.EndsWith("_4") ? full.Substring(0, full.Length - 2) : full;
            names[plain] = (Shader.PropertyToID(full), type, size, full);
        }
    }
}

public sealed class Look : Kept
{
    public Recipe recipe; public Material front, back; public bool see, both; public string side = "front"; public int id;
    public readonly Dictionary<string, object> values = new Dictionary<string, object>();
    public Texture mask; public float cut;
    public override void Drop() { if (front != null) Painter.Toss(front); if (back != null) Painter.Toss(back); front = back = null; }
}

// Draws the scenes the page has told about. Everything stays in the numbers of three.js: its
// axes, its matrices, its corners. Only the last step of a corner shader turns to Unity.
public sealed class Painter
{
    public struct Frame { public int view, turn, stage, into, side, w, h; public bool flat, shade, shades, clear; public Rect place; public Matrix4x4 lens, eye; public float near, far; }

    readonly Dictionary<int, Kept> all = new Dictionary<int, Kept>();
    readonly Dictionary<string, Recipe> recipes = new Dictionary<string, Recipe>();
    readonly Dictionary<string, Recipe> near = new Dictionary<string, Recipe>();
    public readonly Dictionary<int, Frame> views = new Dictionary<int, Frame>();
    // The picture of the page that lies behind a view.
    readonly Dictionary<int, int> backs = new Dictionary<int, int>();
    public Texture Back(int view) => backs.TryGetValue(view, out int id) && all.TryGetValue(id, out Kept k) ? ((Picture)k).texture : null;
    public readonly HashSet<string> missing = new HashSet<string>();
    public int last, drawn, failed; public bool fresh; public Rect page = new Rect(0, 0, 1, 1);
    readonly Material shadeOne, sky;
    static int Id(string s) => Shader.PropertyToID(s);
    static readonly int modelMatrix = Id("modelMatrix"), modelView = Id("modelViewMatrix"), normalMatrix = Id("normalMatrix_4"), takes = Id("receiveShadow_1"), clipFix = Id("clipFix"), pictureSize = Id("pictureSize");
    static readonly bool top = SystemInfo.graphicsUVStartsAtTop, turned = SystemInfo.usesReversedZBuffer;
    // The graphics chip of WebGL counts depth from -1 to 1 and has the first row at the bottom.
    public static Vector4 Clip(bool flip) => SystemInfo.graphicsDeviceType == GraphicsDeviceType.OpenGLCore || SystemInfo.graphicsDeviceType == GraphicsDeviceType.OpenGLES3
        ? new Vector4(flip ? -1 : 1, 1, 0, 0) : new Vector4(flip ? -1 : 1, turned ? -.5f : .5f, .5f, 0);

    public Painter(string table, Func<string, Shader> find)
    {
        foreach (var (key, o) in Json.Read(table).Map())
        {
            var row = o.Map(); var r = new Recipe { key = key, shader = find(key), type = (string)row.At("type"), name = row.At("name") as string, points = row.At("points").Yes(), words = (row.At("words") as string ?? "").Split('|') };
            foreach (var (k, v) in row.At("places").Map()) r.places[k] = (string)v;
            foreach (var (k, v) in row.At("uniforms").Map()) r.uniforms[k] = (string)v;
            r.copies = row.At("copies").List().ConvertAll(x => (string)x).ToArray();
            if (r.shader == null || !r.shader.isSupported) { Debug.LogWarning("No way to draw " + key); continue; }
            r.Name(); recipes[key] = r;
        }
        shadeOne = new Material(Resources.Load<Shader>("Tools/Shade")); sky = new Material(Resources.Load<Shader>("Tools/Copy"));
        Debug.Log($"{recipes.Count} ways to draw, on {SystemInfo.graphicsDeviceType}, {SystemInfo.graphicsDeviceName}, {SystemInfo.graphicsDeviceVersion}, buffers for corners: {SystemInfo.maxComputeBufferInputsVertex}");
    }

    public static void Toss(UnityEngine.Object o) { if (o == null) return; if (Application.isPlaying) UnityEngine.Object.Destroy(o); else UnityEngine.Object.DestroyImmediate(o); }

    // ---- What the page says ----------------------------------------------------------------
    public void Hear(ReadOnlySpan<byte> bytes)
    {
        var r = new Reader(bytes);
        while (r.More)
        {
            int kind = r.Int(), length = r.Int(); Reader part = r.Part(length);
            // One thing that cannot be read must not take the rest with it.
            try { Hear(kind, ref part); } catch (Exception e) { if (failed++ < 20) Debug.LogException(e); }
        }
    }

    void Hear(int kind, ref Reader r)
    {
        switch (kind)
        {
            case 1: Shape.Read(ref r, all); break;
            case 2: Shape.Patch(ref r, all); break;
            case 3: ReadLook(ref r); break;
            case 4:
                int name = r.Peek; Texture old = all.TryGetValue(name, out Kept past) ? ((Picture)past).texture : null; Picture.Read(ref r, all);
                Texture anew = ((Picture)all[name]).texture; if (old is null || ReferenceEquals(old, anew)) break;
                // Another size means another texture: whoever used the old one takes the new one.
                foreach (Kept o in all.Values)
                    if (o is Look u) foreach (var (what, v) in u.values) if (v.Map().At("picture") is double d && (int)d == name)
                    {
                        if (what == "map") u.mask = anew; if (u.front != null) Set(u.recipe, u.front, what, v); if (u.back != null) Set(u.recipe, u.back, what, v);
                    }
                break;
            case 5: Thing.Read(ref r, all); break;
            case 6:
                for (int n = r.Int(); n > 0; n--)
                {
                    int id = r.Int(); var m = Matrix4x4.identity;
                    for (int c = 0; c < 4; c++) for (int i = 0; i < 3; i++) m[i, c] = r.Num();
                    if (all.TryGetValue(id, out Kept k)) ((Thing)k).at = m;
                }
                break;
            case 7:
                Stage s = StageOf(r.Int());
                for (int n = r.Int(); n > 0; n--) s.shown.Add(r.Int());
                for (int n = r.Int(); n > 0; n--) s.shown.Remove(r.Int());
                break;
            case 8: Thing.Crowd(ref r, all); break;
            case 9: StageOf(r.Int()).light = Json.Read(r.Text()).Map(); break;
            case 10: ReadFrame(ref r); break;
            case 13: backs[r.Int()] = r.Int(); break;
            // The page starts anew and counts from one again.
            case 14: foreach (Kept o in all.Values) o.Drop(); all.Clear(); views.Clear(); backs.Clear(); shadeLooks.Clear(); last = 0; fresh = true; break;
            case 12: page = new Rect(r.Num(), r.Num(), r.Num(), r.Num()); break;
            case 11: while (r.More) { int id = r.Int(); if (all.Remove(id, out Kept k)) k.Drop(); } break;
        }
    }

    Stage StageOf(int id) { if (!all.TryGetValue(id, out Kept k)) all[id] = k = new Stage(); return (Stage)k; }

    void ReadFrame(ref Reader r)
    {
        var f = new Frame { view = r.Int(), turn = r.Int() }; int marks = r.Int();
        f.flat = (marks & 1) != 0; f.shade = (marks & 2) != 0; f.shades = (marks & 4) != 0; f.clear = (marks & 8) != 0;
        f.stage = r.Int(); f.into = r.Int(); f.side = r.Int(); f.w = r.Int(); f.h = r.Int();
        if (f.turn == 0) { views.Remove(f.view); backs.Remove(f.view); if (last == f.view) last = 0; return; }
        f.place = new Rect(r.Num(), r.Num(), r.Num(), r.Num()); f.near = r.Num(); f.far = r.Num(); f.lens = r.Matrix(); f.eye = r.Matrix();
        if (f.into != 0) { Aside(f); return; }
        // A shadow that was asked for by a frame nobody saw is still due.
        if (views.TryGetValue(f.view, out Frame had) && had.shade) f.shade = true;
        views[f.view] = f; last = f.view; fresh = true;
    }

    Recipe Nearest(string key, string type, string name, string[] words)
    {
        if (recipes.TryGetValue(key, out Recipe r)) return r;
        if (near.TryGetValue(key, out r)) return r;
        missing.Add(type + " " + name + " " + key); Debug.LogWarning("Unknown way to draw: " + type + " " + name + " " + key);
        // A shader the game wrote for one thing fits nothing else.
        int best = int.MinValue;
        foreach (Recipe q in recipes.Values)
        {
            // The words are those of programOf in public/unity-view.js. 1: whose own shader,
            // 4 to 6: copies, points and bones, which no other shader can stand in for.
            if (q.words.Length != words.Length || q.words[1] != words[1]) continue;
            if (q.words[4] != words[4] || q.words[5] != words[5] || q.words[6] != words[6]) continue;
            int score = q.type == type ? 20 : 0; for (int i = 2; i < words.Length; i++) if (q.words[i] == words[i]) score += i == 3 || i == 7 || i == 17 ? 4 : 1;
            if (score > best) { best = score; r = q; }
        }
        return near[key] = r;
    }

    // ---- Materials -------------------------------------------------------------------------
    static readonly Dictionary<int, BlendMode> factors = new Dictionary<int, BlendMode> { { 200, BlendMode.Zero }, { 201, BlendMode.One }, { 202, BlendMode.SrcColor }, { 203, BlendMode.OneMinusSrcColor }, { 204, BlendMode.SrcAlpha }, { 205, BlendMode.OneMinusSrcAlpha }, { 206, BlendMode.DstAlpha }, { 207, BlendMode.OneMinusDstAlpha }, { 208, BlendMode.DstColor }, { 209, BlendMode.OneMinusDstColor }, { 210, BlendMode.SrcAlphaSaturate } };

    void ReadLook(ref Reader r)
    {
        int id = r.Int(); var o = Json.Read(r.Text()).Map();
        if (!all.TryGetValue(id, out Kept k)) all[id] = k = new Look { id = id };
        var l = (Look)k; var head = o.At("head").Map(); var values = o.At("values").Map();
        if (head != null)
        {
            Recipe recipe = Nearest((string)head.At("shader"), (string)head.At("type"), head.At("name") as string, (head.At("words") as string ?? "").Split('|'));
            if (recipe != l.recipe || l.front == null)
            {
                l.Drop(); l.recipe = recipe;
                if (recipe == null) return;
                l.front = New(recipe);
                // All that was said before is said again to the new one.
                var before = new Dictionary<string, object>(l.values); foreach (var (n, v) in values) before[n] = v; values = before;
            }
            l.see = head.At("see").Yes(); l.side = (string)head.At("side"); l.both = l.see && l.side == "both";
            if (l.both && l.back == null) l.back = new Material(l.front) { hideFlags = HideFlags.HideAndDontSave };
            State(l.front, head, l.both ? CullMode.Back : l.side == "front" ? CullMode.Back : l.side == "back" ? CullMode.Front : CullMode.Off);
            if (l.back != null) State(l.back, head, CullMode.Front);
        }
        foreach (var (name, v) in values)
        {
            l.values[name] = v;
            if (name == "alphaTest") l.cut = v.Num();
            if (name == "map" && v.Map() != null) l.mask = TextureOf(v);
            if (l.front != null) Set(l.recipe, l.front, name, v);
            if (l.back != null) Set(l.recipe, l.back, name, v);
        }
    }

    static Material New(Recipe r)
    {
        var m = new Material(r.shader) { hideFlags = HideFlags.HideAndDontSave };
        foreach (var (_, q) in r.names)
        {
            // What a material has itself hides what all share, so the picture of the sun is left out.
            if (q.type == "Texture2D" && q.size == 0 && !q.how.Contains("ShadowMap")) m.SetTexture(q.id, Texture2D.blackTexture);
            if (q.type == "TextureCube") m.SetTexture(q.id, Dark);
            if (q.type == "Texture3D") m.SetTexture(q.id, Clear);
        }
        return m;
    }
    static Texture3D clear3;
    static Texture3D Clear { get { if (clear3 == null) { clear3 = new Texture3D(1, 1, 1, TextureFormat.RGBA32, false) { hideFlags = HideFlags.HideAndDontSave }; clear3.SetPixels(new Color[1]); clear3.Apply(); } return clear3; } }
    static Cubemap dark;
    static Cubemap Dark { get { if (dark == null) { dark = new Cubemap(4, TextureFormat.RGBA32, false) { hideFlags = HideFlags.HideAndDontSave }; for (int i = 0; i < 6; i++) dark.SetPixels(new Color[16], (CubemapFace)i); dark.Apply(); } return dark; } }

    static void State(Material m, Dictionary<string, object> head, CullMode cull)
    {
        BlendMode a = BlendMode.One, b = BlendMode.Zero, c = BlendMode.One, d = BlendMode.Zero; bool early = head.At("early").Yes(); BlendMode src = early ? BlendMode.One : BlendMode.SrcAlpha;
        switch ((string)head.At("blend"))
        {
            case "over": a = src; b = d = BlendMode.OneMinusSrcAlpha; break;
            case "add": a = c = src; b = d = BlendMode.One; break;
            case "sub": a = c = BlendMode.Zero; b = d = BlendMode.OneMinusSrcColor; break;
            case "times": a = c = BlendMode.Zero; b = d = BlendMode.SrcColor; break;
            case "own": a = c = factors[(int)head.At("src").Num()]; b = d = factors[(int)head.At("dst").Num()]; break;
        }
        // The alpha of a factor of colours is that of alpha.
        if (d == BlendMode.OneMinusSrcColor) d = BlendMode.OneMinusSrcAlpha; if (d == BlendMode.SrcColor) d = BlendMode.SrcAlpha;
        m.SetFloat("_Src", (float)a); m.SetFloat("_Dst", (float)b); m.SetFloat("_SrcA", (float)c); m.SetFloat("_DstA", (float)d);
        m.SetFloat("_Cull", (float)cull); m.SetFloat("_Write", head.At("write").Yes() ? 1 : 0); m.SetFloat("_Test", (float)(head.At("test").Yes() ? CompareFunction.LessEqual : CompareFunction.Always));
        m.SetFloat("_Ink", head.At("ink").Yes() ? 15 : 0);
        List<object> push = head.At("offset").List(); m.SetFloat("_Push", push == null ? 0 : push[0].Num()); m.SetFloat("_PushMore", push == null ? 0 : push[1].Num());
    }

    Texture TextureOf(object v) => v.Map().At("picture") is double d && all.TryGetValue((int)d, out Kept k) ? ((Picture)k).texture : null;

    static Vector4 Vec(object o) { var l = o.List(); if (l == null) return new Vector4(o.Num(), 0, 0, 0); var v = Vector4.zero; for (int i = 0; i < l.Count && i < 4; i++) v[i] = l[i].Num(); return v; }

    // The turned matrix, as the shaders want it.
    static Matrix4x4 Turned(List<object> l)
    {
        var m = Matrix4x4.identity; int n = l.Count == 9 ? 3 : 4;
        for (int i = 0; i < n * n; i++) m[i / n, i % n] = l[i].Num();
        return m;
    }

    void Set(Recipe r, Material m, string name, object v)
    {
        if (!r.names.TryGetValue(name, out var q)) return;
        if (v is Dictionary<string, object>) { Texture t = TextureOf(v); if (t != null) m.SetTexture(q.id, t); return; }
        if (q.size > 0)
        {
            var from = v.List(); if (from == null) return; var list = new Vector4[q.size];
            bool rows = from.Count > 0 && from[0].List() != null; int wide = rows ? 0 : Math.Max(1, from.Count / q.size);
            for (int i = 0; i < q.size; i++)
                if (rows) { if (i < from.Count) list[i] = Vec(from[i]); }
                else for (int j = 0; j < wide && j < 4 && i * wide + j < from.Count; j++) list[i][j] = from[i * wide + j].Num();
            m.SetVectorArray(q.id, list); return;
        }
        switch (q.type)
        {
            case "float": m.SetFloat(q.id, v.Num()); break;
            case "float4x4": if (v.List() != null) m.SetMatrix(q.id, Turned(v.List())); break;
            case "float2": case "float3": case "float4": m.SetVector(q.id, Vec(v)); break;
        }
    }

    // ---- Lights ----------------------------------------------------------------------------
    static readonly Dictionary<(string, int), Vector4[]> rows = new Dictionary<(string, int), Vector4[]>();
    static Vector4[] Row(string name, int n) { if (!rows.TryGetValue((name, n), out var a)) rows[(name, n)] = a = new Vector4[n]; Array.Clear(a, 0, n); return a; }

    static void Spread(CommandBuffer c, string name, int most, Func<int, Vector4> of, int have)
    {
        // The size of a list of uniforms is fixed the first time it is set, so it is always the largest.
        var a = Row(name, most); for (int i = 0; i < have && i < most; i++) a[i] = of(i); c.SetGlobalVectorArray(name, a);
    }

    void Lights(CommandBuffer c, Stage s, Matrix4x4 view)
    {
        var light = s.light; var dirs = new List<Dictionary<string, object>>(); var skies = new List<Dictionary<string, object>>(); var points = new List<Dictionary<string, object>>(); var spots = new List<Dictionary<string, object>>(); var over = Vector4.zero;
        foreach (object o in light.At("list").List())
        {
            var l = o.Map();
            switch ((string)l.At("kind"))
            {
                case "DirectionalLight": if (l.At("shadow") != null) dirs.Insert(0, l); else dirs.Add(l); break;
                case "HemisphereLight": skies.Add(l); break;
                case "PointLight": points.Add(l); break;
                case "SpotLight": spots.Add(l); break;
                case "AmbientLight": over += Vec(l.At("color")) * l.At("power").Num(); break;
            }
        }
        Vector4 Ink(Dictionary<string, object> l, string k = "color") => Vec(l.At(k)) * l.At("power").Num();
        Vector4 Way(Vector3 v) => view.MultiplyVector(v).normalized;
        c.SetGlobalVector("ambientLightColor", over);
        Spread(c, "directionalLights_direction", 4, i => Way((Vector3)Vec(dirs[i].At("at")) - (Vector3)Vec(dirs[i].At("to"))), dirs.Count);
        Spread(c, "directionalLights_color", 4, i => Ink(dirs[i]), dirs.Count);
        Spread(c, "hemisphereLights_direction", 2, i => Way(Vec(skies[i].At("at"))), skies.Count);
        Spread(c, "hemisphereLights_skyColor", 2, i => Ink(skies[i]), skies.Count);
        Spread(c, "hemisphereLights_groundColor", 2, i => Ink(skies[i], "ground"), skies.Count);
        Spread(c, "pointLights_position", 8, i => view.MultiplyPoint3x4(Vec(points[i].At("at"))), points.Count);
        Spread(c, "pointLights_color", 8, i => Ink(points[i]), points.Count);
        Spread(c, "pointLights_distance", 8, i => Vec(points[i].At("reach")), points.Count);
        Spread(c, "pointLights_decay", 8, i => Vec(points[i].At("decay")), points.Count);
        Spread(c, "spotLights_position", 4, i => view.MultiplyPoint3x4(Vec(spots[i].At("at"))), spots.Count);
        Spread(c, "spotLights_direction", 4, i => Way((Vector3)Vec(spots[i].At("at")) - (Vector3)Vec(spots[i].At("to"))), spots.Count);
        Spread(c, "spotLights_color", 4, i => Ink(spots[i]), spots.Count);
        Spread(c, "spotLights_distance", 4, i => Vec(spots[i].At("reach")), spots.Count);
        Spread(c, "spotLights_decay", 4, i => Vec(spots[i].At("decay")), spots.Count);
        Spread(c, "spotLights_coneCos", 4, i => new Vector4(Mathf.Cos(spots[i].At("angle").Num()), 0), spots.Count);
        Spread(c, "spotLights_penumbraCos", 4, i => new Vector4(Mathf.Cos(spots[i].At("angle").Num() * (1 - spots[i].At("soft").Num())), 0), spots.Count);
        c.SetGlobalFloat("toneMappingExposure", light.At("exposure").Num(1));
        c.SetGlobalFloat("flipEnvMap", 1); c.SetGlobalMatrix("envMapRotation_4", Matrix4x4.identity); c.SetGlobalMatrix("backgroundRotation_4", Matrix4x4.identity); c.SetGlobalFloat("backgroundIntensity", 1);
        var fog = light.At("fog").Map();
        if (fog != null)
        {
            c.SetGlobalVector("fogColor", Vec(fog.At("color"))); c.SetGlobalFloat("fogNear", fog.At("near").Num(1)); c.SetGlobalFloat("fogFar", fog.At("far").Num(1000)); c.SetGlobalFloat("fogDensity", fog.At("density").Num());
        }
        if (dirs.Count > 0 && dirs[0].At("shadow") is List<object> sh)
        {
            float size = sh[0].Num();
            Spread(c, "directionalLightShadows_shadowBias", 1, _ => Vec(sh[1]), 1); Spread(c, "directionalLightShadows_shadowNormalBias", 1, _ => Vec(sh[2]), 1);
            Spread(c, "directionalLightShadows_shadowRadius", 1, _ => Vec(sh[3]), 1); Spread(c, "directionalLightShadows_shadowMapSize", 1, _ => new Vector4(size, size), 1);
            // From the clip of the lamp to a place in its picture.
            Matrix4x4 bias = Matrix4x4.Translate(Vector3.one * .5f) * Matrix4x4.Scale(Vector3.one * .5f);
            lamp[0] = (bias * Turned(dirs[0].At("see").List()).transpose).transpose; c.SetGlobalMatrixArray("directionalShadowMatrix", lamp);
        }
        c.SetGlobalTexture("directionalShadowMap_0", s.shade != null ? (Texture)s.shade : Texture2D.whiteTexture);
    }
    static readonly Matrix4x4[] lamp = new Matrix4x4[1];

    // ---- Drawing ---------------------------------------------------------------------------
    struct Job { public Thing thing; public Look look; public Shape shape; public int start, many; public float far; }
    readonly List<Job> solid = new List<Job>(), clear = new List<Job>();
    readonly Plane[] walls = new Plane[6];

    IEnumerable<(int look, int start, int many)> Runs(Thing t, Shape s)
    {
        int total = s.Length, a = Math.Max(0, t.start), b = t.many == -1 ? total : Math.Min(total, a + t.many);
        if (t.looks.Length == 1 || s.groups.Length == 0) { if (b > a) yield return (t.looks[0], a, b - a); yield break; }
        foreach (Shape.Run g in s.groups)
        {
            int x = Math.Max(a, g.start), y = g.count == -1 ? b : Math.Min(b, g.start + g.count);
            if (y > x && g.material < t.looks.Length) yield return (t.looks[g.material], x, y - x);
        }
    }

    static bool Outside(Plane[] walls, Matrix4x4 at, Vector4 ball)
    {
        if (ball.w == float.MaxValue) return false;
        Vector3 c = at.MultiplyPoint3x4(ball); float grown = Mathf.Sqrt(Mathf.Max(((Vector3)at.GetColumn(0)).sqrMagnitude, Mathf.Max(((Vector3)at.GetColumn(1)).sqrMagnitude, ((Vector3)at.GetColumn(2)).sqrMagnitude))) * ball.w;
        foreach (Plane p in walls) if (p.GetDistanceToPoint(c) < -grown) return true;
        return false;
    }

    void Issue(CommandBuffer c, Thing t, Look look, Shape s, Material m, Recipe r, int start, int many)
    {
        MeshTopology form = t.kind == 4 ? MeshTopology.Lines : t.kind == 5 ? MeshTopology.LineStrip : MeshTopology.Triangles;
        Mesh mesh = s.Get(r.places, form, r.points, start, many, out int cut);
        int times = t.kind == 1 ? t.count : t.copies;
        if (t.kind != 1 && times == 0) { c.DrawMesh(mesh, Matrix4x4.identity, m, cut, 0, t.block); drawn++; return; }
        if (times == 0) return;
        if (times == -1) { times = int.MaxValue; foreach (var q in s.lists.Values) if (q.copies) times = Math.Min(times, q.count); if (times < 1 || times == int.MaxValue) return; }
        foreach (string name in r.copies)
        {
            Texture2D b = name == "instanceMatrix" ? t.places : name == "instanceColor" ? t.tints : s.Spread(name);
            if (b == null) return;
            t.block.SetTexture("copies_" + name, b);
        }
        c.DrawMeshInstancedProcedural(mesh, cut, m, 0, times, t.block); drawn++;
    }

    void Shade(CommandBuffer c, Stage s)
    {
        Dictionary<string, object> sun = null;
        foreach (object o in s.light.At("list").List()) if (o.Map().At("shadow") != null && (string)o.Map().At("kind") == "DirectionalLight") { sun = o.Map(); break; }
        if (sun == null) return;
        int size = Math.Min(4096, (int)sun.At("shadow").List()[0].Num());
        if (s.shade == null || s.shade.width != size)
        {
            s.Drop(); s.shade = new RenderTexture(size, size, 24, RenderTextureFormat.RFloat, RenderTextureReadWrite.Linear) { filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Clamp }; s.shade.Create();
        }
        Matrix4x4 see = Turned(sun.At("see").List()).transpose; GeometryUtility.CalculateFrustumPlanes(see, walls);
        c.SetRenderTarget(s.shade); c.ClearRenderTarget(true, true, Color.white);
        c.SetInvertCulling(!top); c.SetGlobalMatrix("shadeSee", see); c.SetGlobalVector(clipFix, Clip(top));
        foreach (int id in s.shown)
        {
            if (!all.TryGetValue(id, out Kept k) || !(k is Thing t) || !t.casts || t.kind > 1 || !all.TryGetValue(t.shape, out Kept q)) continue;
            var shape = (Shape)q; if (t.cull && Outside(walls, t.at, shape.ball)) continue;
            foreach (var (l, start, many) in Runs(t, shape))
            {
                if (!all.TryGetValue(l, out Kept w)) continue; var look = (Look)w; if (look.front == null) continue;
                bool bones = look.values.ContainsKey("boneTexture");
                int way = (bones ? 1 : t.kind == 1 ? 2 : 0) * 2 + (look.cut > 0 && look.mask != null ? 1 : 0);
                Recipe r = shades[way] ??= ShadeWay(way);
                Material m = ShadeLook(look, way);
                t.block.SetMatrix("shadeAt", t.at); Issue(c, t, look, shape, m, r, start, many);
            }
        }
        c.SetInvertCulling(false); s.shaded = true;
    }
    readonly Recipe[] shades = new Recipe[6]; readonly Dictionary<(int, int), Material> shadeLooks = new Dictionary<(int, int), Material>();
    static Recipe ShadeWay(int way)
    {
        var r = new Recipe { copies = way >> 1 == 2 ? new[] { "instanceMatrix" } : Array.Empty<string>() }; r.places["position"] = "POSITION"; r.places["uv"] = "TEXCOORD0";
        if (way >> 1 == 1) { r.places["skinIndex"] = "TEXCOORD1"; r.places["skinWeight"] = "TEXCOORD2"; }
        return r;
    }
    Material ShadeLook(Look l, int way)
    {
        bool own = way != 0 && way != 4; int cull = l.side == "front" ? (int)CullMode.Front : l.side == "back" ? (int)CullMode.Back : 0;
        var key = (own ? l.id : -cull, way);
        if (!shadeLooks.TryGetValue(key, out Material m)) { shadeLooks[key] = m = new Material(shadeOne) { hideFlags = HideFlags.HideAndDontSave }; if (way >> 1 == 1) m.EnableKeyword("BONES"); if (way >> 1 == 2) m.EnableKeyword("CROWD"); if ((way & 1) != 0) m.EnableKeyword("HOLES"); }
        m.SetFloat("_Cull", cull);
        if ((way & 1) != 0) { m.SetTexture("holes", l.mask); m.SetFloat("cut", l.cut); }
        if (way >> 1 == 1) { m.SetTexture("boneTexture", TextureOf(l.values["boneTexture"])); m.SetMatrix("bindMatrix", Turned(l.values["bindMatrix"].List()).transpose); m.SetMatrix("bindMatrixInverse", Turned(l.values["bindMatrixInverse"].List()).transpose); }
        return m;
    }

    // Draws one frame into `to`. A picture for the game itself keeps the first row at the bottom.
    public void Draw(CommandBuffer c, ref Frame f, RenderTargetIdentifier to, int w, int h, bool aside)
    {
        if (!all.TryGetValue(f.stage, out Kept k) || !(k is Stage s) || s.light == null) return;
        Matrix4x4 view = f.eye.inverse, see = f.lens * view;
        if (f.shade) { Shade(c, s); f.shade = false; }
        GeometryUtility.CalculateFrustumPlanes(see, walls);
        solid.Clear(); clear.Clear();
        foreach (int id in s.shown)
        {
            if (!all.TryGetValue(id, out Kept q) || !(q is Thing t) || !all.TryGetValue(t.shape, out Kept p)) continue;
            var shape = (Shape)p; if (t.cull && t.kind != 3 && Outside(walls, t.at, shape.ball)) continue;
            Vector4 spot = see * new Vector4(t.at.m03, t.at.m13, t.at.m23, 1); float far = spot.w != 0 ? spot.z / spot.w : 0;
            foreach (var (l, start, many) in Runs(t, shape))
                if (all.TryGetValue(l, out Kept v) && ((Look)v).front != null)
                    (((Look)v).see ? clear : solid).Add(new Job { thing = t, look = (Look)v, shape = shape, start = start, many = many, far = far });
        }
        solid.Sort((a, b) => a.thing.order != b.thing.order ? a.thing.order.CompareTo(b.thing.order) : a.look.id != b.look.id ? a.look.id.CompareTo(b.look.id) : a.far.CompareTo(b.far));
        // List.Sort keeps no order among equals, so what was told first is drawn first.
        clear.Sort((a, b) => a.thing.order != b.thing.order ? a.thing.order.CompareTo(b.thing.order) : a.far != b.far ? b.far.CompareTo(a.far) : a.look.id.CompareTo(b.look.id));

        Lights(c, s, view);
        c.SetGlobalMatrix("viewMatrix", view.transpose); c.SetGlobalMatrix("projectionMatrix", f.lens.transpose); c.SetGlobalVector("cameraPosition", f.eye.GetColumn(3));
        c.SetGlobalFloat("isOrthographic_1", f.flat ? 1 : 0); c.SetGlobalVector(clipFix, Clip(aside ? top : true)); c.SetGlobalVector(pictureSize, new Vector4(f.w, f.h)); c.SetGlobalFloat("scale", f.h * .5f);
        c.SetRenderTarget(to, 0, aside && all.TryGetValue(f.into, out Kept o) && ((Picture)o).texture is Texture box && box.dimension == TextureDimension.Cube ? (CubemapFace)f.side : CubemapFace.Unknown); c.SetViewport(new Rect(0, 0, w, h));
        var back = s.light.At("back"); Vector4 ink = back.List() != null ? Vec(back) : Vector4.zero;
        // The colours of a scene are linear, the picture is not.
        var paper = back.List() != null ? new Color(Mathf.LinearToGammaSpace(ink.x), Mathf.LinearToGammaSpace(ink.y), Mathf.LinearToGammaSpace(ink.z), 1) : new Color(0, 0, 0, f.clear || aside ? 0 : 1);
        c.ClearRenderTarget(true, true, paper);
        if (back.Map() != null && TextureOf(back) is Texture t2) { sky.SetTexture("picture", t2); sky.SetVector("clip", Clip(true)); c.DrawMesh(Sheet, Matrix4x4.identity, sky, 0, 1); }
        c.SetInvertCulling(aside && !top); foreach (Job j in solid) Do(c, j, view); foreach (Job j in clear) Do(c, j, view); c.SetInvertCulling(false);
    }

    static Mesh sheet;
    // One triangle over the whole picture.
    public static Mesh Sheet { get { if (sheet == null) { sheet = new Mesh { hideFlags = HideFlags.HideAndDontSave, vertices = new[] { new Vector3(-1, -1, 0), new Vector3(3, -1, 0), new Vector3(-1, 3, 0) }, triangles = new[] { 0, 1, 2 } }; } return sheet; } }

    void Do(CommandBuffer c, Job j, Matrix4x4 view)
    {
        Thing t = j.thing; Matrix4x4 both = view * t.at;
        t.block.SetMatrix(modelMatrix, t.at.transpose); t.block.SetMatrix(modelView, both.transpose);
        // The normal matrix is the turned inverse, and the shaders want it turned once more.
        var small = both; small.SetColumn(3, new Vector4(0, 0, 0, 1)); small.SetRow(3, new Vector4(0, 0, 0, 1)); t.block.SetMatrix(normalMatrix, small.inverse);
        t.block.SetFloat(takes, t.takes ? 1 : 0);
        if (j.look.both) Issue(c, t, j.look, j.shape, j.look.back, j.look.recipe, j.start, j.many);
        Issue(c, t, j.look, j.shape, j.look.front, j.look.recipe, j.start, j.many);
    }

    // The pictures the game draws for itself come first, in the order it asked for them.
    void Aside(Frame f)
    {
        // At once: by the next picture the game may have changed what is in it, or thrown it away.
        if (!all.TryGetValue(f.into, out Kept k) || !(((Picture)k).texture is RenderTexture t)) return;
        aside ??= new CommandBuffer(); aside.Clear(); Draw(aside, ref f, t, t.width, t.height, true); if (t.useMipMap) aside.GenerateMips(t);
        Graphics.ExecuteCommandBuffer(aside);
    }
    CommandBuffer aside;
}
