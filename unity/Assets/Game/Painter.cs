using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;

// A way to draw, as unity/tools/translate.mjs wrote it into looks.json.
public sealed class Recipe
{
    public Shader shader; public string key, type, name; public bool points; public string[] copies, words; public int[] copyIds;
    public Dictionary<string, string> places = new Dictionary<string, string>(), uniforms = new Dictionary<string, string>();
    public sealed class Slot { public int id, size; public string type, how; public Vector4[] list; }
    // The value `diffuse` of the page may be called `diffuse`, `diffuse_1` or `diffuse_4` here.
    public readonly Dictionary<string, Slot> names = new Dictionary<string, Slot>();

    public void Name()
    {
        foreach (var (full, kind) in uniforms)
        {
            int bow = kind.IndexOf('['); int size = bow < 0 ? 0 : int.Parse(kind.Substring(bow + 1, kind.Length - bow - 2)); string type = bow < 0 ? kind : kind.Substring(0, bow);
            string plain = full.EndsWith("_1") || full.EndsWith("_4") ? full.Substring(0, full.Length - 2) : full;
            names[plain] = new Slot { id = Shader.PropertyToID(full), type = type, size = size, how = full, list = size > 0 ? new Vector4[size] : null };
        }
        copyIds = Array.ConvertAll(copies, n => Shader.PropertyToID("copies_" + n));
    }
}

// What the page has said about one value of a shader: plain numbers, or a picture.
public sealed class Value { public float[] of; public int wide, picture; }

public sealed class Look : Kept
{
    public Recipe recipe; public Material front, back; public bool see, both, solid; public string side = "front"; public int id;
    public readonly Dictionary<string, Value> values = new Dictionary<string, Value>();
    public int mask; public float cut;
    public override void Drop() { if (front != null) Painter.Toss(front); if (back != null) Painter.Toss(back); front = back = null; }
}

// Draws the scenes the page has told about. Everything stays in the numbers of three.js: its
// axes, its matrices, its corners. Only the last step of a corner shader turns to Unity.
public sealed class Painter
{
    public struct Frame { public int view, turn, stage, into, side, w, h; public bool flat, shade, shades, clear, anew, layered, smooth, white, drawn; public Matrix4x4 lens, eye; public float more, glow, dusk, near; public int rich; }

    readonly Dictionary<int, Kept> all = new Dictionary<int, Kept>();
    readonly Dictionary<int, string> words = new Dictionary<int, string>();
    readonly Dictionary<string, Recipe> recipes = new Dictionary<string, Recipe>();
    readonly Dictionary<string, Recipe> near = new Dictionary<string, Recipe>();
    public readonly Dictionary<int, Frame> views = new Dictionary<int, Frame>();
    public readonly HashSet<string> missing = new HashSet<string>();
    public int drawn, failed; public bool fresh;
    readonly Material shadeOne, layer, sky;
    static int Id(string s) => Shader.PropertyToID(s);
    static readonly int modelMatrix = Id("modelMatrix"), modelView = Id("modelViewMatrix"), normalMatrix = Id("normalMatrix_4"), takes = Id("receiveShadow_1"), clipFix = Id("clipFix"), pictureSize = Id("pictureSize"), fragFix = Id("fragFix"), shadeAt = Id("shadeAt"), shadeSee = Id("shadeSee"), batches = Id("batchingTexture"), pictureId = Id("picture");
    static readonly bool top = SystemInfo.graphicsUVStartsAtTop, turned = SystemInfo.usesReversedZBuffer, open = SystemInfo.graphicsDeviceType == GraphicsDeviceType.OpenGLCore || SystemInfo.graphicsDeviceType == GraphicsDeviceType.OpenGLES3;
    // The graphics chip of WebGL counts depth from -1 to 1 and has the first row at the bottom.
    public static Vector4 Clip(bool flip) => open ? new Vector4(flip ? -1 : 1, 1, 0, 0) : new Vector4(flip ? -1 : 1, turned ? -.5f : .5f, .5f, 0);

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
        shadeOne = new Material(Resources.Load<Shader>("Tools/Shade")); layer = new Material(Resources.Load<Shader>("Tools/Layer")); sky = new Material(Resources.Load<Shader>("Tools/Copy"));
        Debug.Log($"{recipes.Count} ways to draw, on {SystemInfo.graphicsDeviceType}, {SystemInfo.graphicsDeviceName}, {SystemInfo.graphicsDeviceVersion}, buffers for corners: {SystemInfo.maxComputeBufferInputsVertex}");
    }

    public static void Toss(UnityEngine.Object o) { if (o == null) return; if (Application.isPlaying) UnityEngine.Object.Destroy(o); else UnityEngine.Object.DestroyImmediate(o); }

    // ---- What the page says ----------------------------------------------------------------
    // What a test build says about its speed: which kind of word took how many milliseconds, and how often it came.
    readonly long[] spent = new long[32]; readonly int[] many = new int[32];
    public string Spent()
    {
        var said = new System.Text.StringBuilder(); double ms = 1000.0 / System.Diagnostics.Stopwatch.Frequency;
        for (int i = 0; i < spent.Length; i++) { if (spent[i] * ms > 4) said.Append($"{i}: {spent[i] * ms:0}/{many[i]} "); spent[i] = 0; many[i] = 0; }
        return said.ToString().Trim();
    }
    /** In the middle of a long message: the 3D views keep the picture they have. */
    public bool mid { get; private set; } public void Halt() { mid = false; }
    /** Hears a message from `at` on until the time is up. Says whether that was all of it. */
    public bool Hear(ReadOnlySpan<byte> bytes, ref int at, double until)
    {
        var r = new Reader(bytes, at);
        while (r.More)
        {
            if (Time.realtimeSinceStartupAsDouble > until) { at = r.At; return !(mid = true); }
            int kind = r.Int(), length = r.Int(); Reader part = r.Part(length);
            // One thing that cannot be read must not take the rest with it.
            long from = System.Diagnostics.Stopwatch.GetTimestamp();
            try { Hear(kind, ref part); } catch (Exception e) { if (failed++ < 20) Debug.LogException(e); }
            if (kind >= 0 && kind < spent.Length) { spent[kind] += System.Diagnostics.Stopwatch.GetTimestamp() - from; many[kind]++; }
        }
        at = 0; mid = false; return true;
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
                    if (o is Look u && u.recipe != null) foreach (var (what, v) in u.values) if (v.picture == name && u.recipe.names.TryGetValue(what, out Recipe.Slot q))
                    {
                        if (u.front != null) Set(u.front, q, v); if (u.back != null) Set(u.back, q, v);
                    }
                break;
            case 5: Early(Thing.Read(ref r, all)); break;
            case 6:
                for (int n = r.Int(); n > 0; n--)
                {
                    int id = r.Int(); var m = Matrix4x4.identity;
                    for (int c = 0; c < 4; c++) for (int i = 0; i < 3; i++) m[i, c] = r.Num();
                    if (all.TryGetValue(id, out Kept k)) { var t = (Thing)k; t.at = m; t.mirrored = m.determinant < 0; }
                }
                break;
            case 7:
                Stage s = StageOf(r.Int());
                for (int n = r.Int(); n > 0; n--) s.shown.Add(r.Int());
                for (int n = r.Int(); n > 0; n--) s.shown.Remove(r.Int());
                break;
            case 8: Thing.Crowd(ref r, all); break;
            case 9: StageOf(r.Int()).Light(ref r); break;
            case 10: ReadFrame(ref r); break;
            case 11: while (r.More) { int id = r.Int(); if (all.Remove(id, out Kept k)) k.Drop(); } break;
            case 16: int word = r.Int(); words[word] = r.Text(); break;
            case 17: Picture.Rows(ref r, all); break;
            case 18: Store.Read(ref r, all); break;
            case 19: Store.Piece(ref r, all); break;
            case 20: Thing.Runs(ref r, all); break;
            case 21: KitMesh.Read(ref r, all); break;
            case 22: Stage of = StageOf(r.Int()); (of.mood ??= new KitMesh.Mood()).Read(ref r); break;
            case 24: Beast.Read(ref r, all); break;
            case 25: Stage den = StageOf(r.Int()); (den.pack ??= new Beast.Pack()).Read(ref r, all); break;
        }
    }

    // Its corners go to the graphics chip while the message is heard, which has a limit for every picture. When it is first
    // drawn they are there: a herd of eight million bytes would stop the game otherwise.
    void Early(Thing t)
    {
        if (t.kind >= 6 || !all.TryGetValue(t.shape, out Kept k)) return; var s = (Shape)k; Pieces(t, s);
        foreach (var (l, start, many) in pieces) if (all.TryGetValue(l, out Kept q) && ((Look)q).recipe is Recipe r) s.Get(r.places, FormOf(t), r.points, start, many, out _);
    }
    static MeshTopology FormOf(Thing t) => t.kind == 4 ? MeshTopology.Lines : t.kind == 5 ? MeshTopology.LineStrip : MeshTopology.Triangles;

    /** The page starts anew and counts from one again. */
    public void Forget() { foreach (Kept o in all.Values) o.Drop(); all.Clear(); words.Clear(); views.Clear(); foreach (Material m in shadeLooks.Values) Toss(m); shadeLooks.Clear(); fresh = true; }

    Stage StageOf(int id) { if (!all.TryGetValue(id, out Kept k)) all[id] = k = new Stage(); return (Stage)k; }

    void ReadFrame(ref Reader r)
    {
        var f = new Frame { view = r.Int(), turn = r.Int() }; int marks = r.Int();
        f.flat = (marks & 1) != 0; f.shade = (marks & 2) != 0; f.shades = (marks & 4) != 0; f.clear = (marks & 8) != 0; f.anew = (marks & 16) != 0; f.layered = (marks & 32) != 0; f.smooth = (marks & 64) != 0; f.white = (marks & 128) != 0;
        f.stage = r.Int(); f.into = r.Int(); f.side = r.Int(); f.w = r.Int(); f.h = r.Int();
        if (f.turn == 0) { views.Remove(f.view); fresh = true; return; }
        f.more = r.Num(); f.glow = r.Num(); f.lens = r.Matrix(); f.eye = r.Matrix(); f.rich = marks >> 8 & 3; if (f.rich > 0) { f.dusk = r.Num(); f.near = r.Num(); }
        if (f.into != 0) { Aside(f); return; }
        // A shadow that was asked for by a frame nobody saw is still due.
        if (views.TryGetValue(f.view, out Frame had) && had.shade) { if (!f.shade) f.layered = had.layered; f.shade = true; f.anew |= had.anew; }
        views[f.view] = f; fresh = true;
    }

    // An app may be older than the page. Then the nearest thing it knows stands in.
    Recipe Nearest(string key, string type, string name, string[] words, Dictionary<string, Value> values)
    {
        if (recipes.TryGetValue(key, out Recipe r)) return r;
        if (near.TryGetValue(key, out r)) return r;
        missing.Add(type + " " + name + " " + key); float best = float.MinValue; bool own = words.Length > 1 && words[1] != "";
        foreach (Recipe q in recipes.Values)
        {
            // The words are those of programOf in public/unity-view.js. 1: whose own shader,
            // 4 to 6: copies, points and bones, which no other shader can stand in for.
            if (q.words.Length != words.Length || q.words[1] != "" != own) continue;
            if (q.words[4] != words[4] || q.words[5] != words[5] || q.words[6] != words[6]) continue;
            float score = q.type == type ? 20 : 0; for (int i = 2; i < words.Length; i++) if (q.words[i] == words[i]) score += i == 3 || i == 7 || i == 17 ? 4 : 1;
            if (own && q.words[1] != words[1])
            {
                // A shader the game wrote for one thing: only an earlier or later one of the same thing
                // will do, and that one reads nearly the same values.
                int same = 0, most = 0; foreach (string v in values.Keys) if (v != "opacity") { most++; if (q.names.ContainsKey(v)) same++; }
                float alike = most == 0 ? 0 : (float)same / most; bool named = !string.IsNullOrEmpty(name) && q.name == name;
                if (alike < (named ? .5f : .8f) || !named && same < 3) continue;
                score = alike * 100 + (named ? 50 : 0);
            }
            if (score > best) { best = score; r = q; }
        }
        Debug.LogWarning($"Unknown way to draw: {type} {name} {key}, instead {(r == null ? "nothing" : r.type + " " + r.name + " " + r.key)}");
        return near[key] = r;
    }

    // ---- Materials -------------------------------------------------------------------------
    static readonly Dictionary<int, BlendMode> factors = new Dictionary<int, BlendMode> { { 200, BlendMode.Zero }, { 201, BlendMode.One }, { 202, BlendMode.SrcColor }, { 203, BlendMode.OneMinusSrcColor }, { 204, BlendMode.SrcAlpha }, { 205, BlendMode.OneMinusSrcAlpha }, { 206, BlendMode.DstAlpha }, { 207, BlendMode.OneMinusDstAlpha }, { 208, BlendMode.DstColor }, { 209, BlendMode.OneMinusDstColor }, { 210, BlendMode.SrcAlphaSaturate } };
    readonly List<string> heard = new List<string>();

    void ReadLook(ref Reader r)
    {
        int id = r.Int(); string said = r.Text();
        if (!all.TryGetValue(id, out Kept k)) all[id] = k = new Look { id = id };
        var l = (Look)k; heard.Clear();
        for (int n = r.Int(); n > 0; n--)
        {
            string name = words[r.Int()]; int size = r.Int(), wide = r.Int(); if (!l.values.TryGetValue(name, out Value v)) l.values[name] = v = new Value();
            if (size < 0) { v.picture = wide; v.of = null; }
            else { var list = r.List<float>(size); if (v.of == null || v.of.Length != size) v.of = list.ToArray(); else list.CopyTo(v.of); v.wide = wide; v.picture = 0; }
            if (name == "alphaTest") l.cut = v.of[0]; else if (name == "map") l.mask = v.picture;
            heard.Add(name);
        }
        bool everything = false;
        if (said.Length > 0)
        {
            var head = Json.Read(said).Map(); Recipe recipe = Nearest((string)head.At("shader"), (string)head.At("type"), head.At("name") as string, (head.At("words") as string ?? "").Split('|'), l.values);
            if (recipe != l.recipe || l.front == null) { l.Drop(); l.recipe = recipe; if (recipe == null) return; l.front = New(recipe); everything = true; }
            l.see = head.At("see").Yes(); l.side = (string)head.At("side"); l.both = l.see && l.side == "both"; l.solid = !l.see && head.At("write").Yes() && recipe.type != "ShaderMaterial" && recipe.type != "RawShaderMaterial";
            if (l.both && l.back == null) { l.back = new Material(l.front) { hideFlags = HideFlags.HideAndDontSave }; everything = true; }
            State(l.front, head, l.both ? CullMode.Back : l.side == "front" ? CullMode.Back : l.side == "back" ? CullMode.Front : CullMode.Off);
            if (l.back != null) State(l.back, head, CullMode.Front);
        }
        if (l.front == null) return;
        // All that was said before is said again to a new material.
        if (everything) { heard.Clear(); heard.AddRange(l.values.Keys); }
        foreach (string name in heard) if (l.recipe.names.TryGetValue(name, out Recipe.Slot q)) { Value v = l.values[name]; Set(l.front, q, v); if (l.back != null) Set(l.back, q, v); }
    }

    static Material New(Recipe r)
    {
        var m = new Material(r.shader) { hideFlags = HideFlags.HideAndDontSave };
        foreach (Recipe.Slot q in r.names.Values)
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

    Texture TextureOf(int id) => id != 0 && all.TryGetValue(id, out Kept k) ? ((Picture)k).texture : null;

    // The turned matrix, as the shaders want it.
    static Matrix4x4 Turned(float[] l)
    {
        var m = Matrix4x4.identity; int n = l.Length == 9 ? 3 : 4; if (l.Length < n * n) return m;
        for (int i = 0; i < n * n; i++) m[i / n, i % n] = l[i];
        return m;
    }

    void Set(Material m, Recipe.Slot q, Value v)
    {
        if (v.picture != 0) { Texture t = TextureOf(v.picture); if (t != null) m.SetTexture(q.id, t); return; }
        float[] of = v.of; if (of == null) return;
        if (q.size > 0)
        {
            var list = q.list; Array.Clear(list, 0, list.Length); int wide = v.wide > 0 ? v.wide : Math.Max(1, of.Length / q.size);
            for (int i = 0; i < q.size; i++) for (int j = 0; j < wide && j < 4 && i * wide + j < of.Length; j++) list[i][j] = of[i * wide + j];
            m.SetVectorArray(q.id, list); return;
        }
        switch (q.type)
        {
            case "float": m.SetFloat(q.id, of[0]); break;
            case "float4x4": if (of.Length >= 9) m.SetMatrix(q.id, Turned(of)); break;
            case "float2": case "float3": case "float4": m.SetVector(q.id, new Vector4(of[0], of.Length > 1 ? of[1] : 0, of.Length > 2 ? of[2] : 0, of.Length > 3 ? of[3] : 0)); break;
        }
    }

    // ---- Lights ----------------------------------------------------------------------------
    // One list of a shader. Its size is fixed the first time it is set, so it is always the largest.
    sealed class Row { readonly int id; public readonly Vector4[] of; public Row(string name, int n) { id = Id(name); of = new Vector4[n]; } public void Set(CommandBuffer c) => c.SetGlobalVectorArray(id, of); }
    static readonly Row dirWay = new Row("directionalLights_direction", 4), dirInk = new Row("directionalLights_color", 4), skyWay = new Row("hemisphereLights_direction", 2), skyInk = new Row("hemisphereLights_skyColor", 2), skyGround = new Row("hemisphereLights_groundColor", 2),
        dotAt = new Row("pointLights_position", 8), dotInk = new Row("pointLights_color", 8), dotReach = new Row("pointLights_distance", 8), dotDecay = new Row("pointLights_decay", 8),
        spotAt = new Row("spotLights_position", 4), spotWay = new Row("spotLights_direction", 4), spotInk = new Row("spotLights_color", 4), spotReach = new Row("spotLights_distance", 4), spotDecay = new Row("spotLights_decay", 4), spotCos = new Row("spotLights_coneCos", 4), spotSoft = new Row("spotLights_penumbraCos", 4),
        sunBias = new Row("directionalLightShadows_shadowBias", 1), sunPush = new Row("directionalLightShadows_shadowNormalBias", 1), sunBlur = new Row("directionalLightShadows_shadowRadius", 1), sunSize = new Row("directionalLightShadows_shadowMapSize", 1);
    static readonly Row[] everyRow = { dirWay, dirInk, skyWay, skyInk, skyGround, dotAt, dotInk, dotReach, dotDecay, spotAt, spotWay, spotInk, spotReach, spotDecay, spotCos, spotSoft };
    static readonly int over = Id("ambientLightColor"), exposure = Id("toneMappingExposure"), flipEnv = Id("flipEnvMap"), envTurn = Id("envMapRotation_4"), backTurn = Id("backgroundRotation_4"), backPower = Id("backgroundIntensity"), fogInk = Id("fogColor"), fogNear = Id("fogNear"), fogFar = Id("fogFar"), fogThick = Id("fogDensity"), sunMatrix = Id("directionalShadowMatrix"), sunMap = Id("directionalShadowMap_0");
    static readonly int viewMatrix = Id("viewMatrix"), projectionMatrix = Id("projectionMatrix"), cameraPosition = Id("cameraPosition"), isFlat = Id("isOrthographic_1"), scale = Id("scale");

    static Lamp Sun(Stage s) { for (int i = 0; i < s.lit; i++) if (s.lamps[i].casts) return s.lamps[i]; return null; }

    void Lights(CommandBuffer c, Stage s, Matrix4x4 view)
    {
        int dirs = 0, skies = 0, dots = 0, spots = 0; Vector4 around = Vector4.zero; Lamp sun = Sun(s);
        foreach (Row w in everyRow) Array.Clear(w.of, 0, w.of.Length);
        Vector4 Way(Vector3 v) => view.MultiplyVector(v).normalized;
        void Dir(Lamp l) { if (dirs >= dirWay.of.Length) return; dirWay.of[dirs] = Way(l.at - l.to); dirInk.of[dirs++] = l.color; }
        // The one with a shadow comes first.
        if (sun != null && sun.kind == 1) Dir(sun);
        for (int i = 0; i < s.lit; i++)
        {
            Lamp l = s.lamps[i];
            if (l.kind == 1) { if (l != sun) Dir(l); }
            else if (l.kind == 2 && skies < skyWay.of.Length) { skyWay.of[skies] = Way(l.at); skyInk.of[skies] = l.color; skyGround.of[skies++] = l.ground; }
            else if (l.kind == 3 && dots < dotAt.of.Length) { dotAt.of[dots] = view.MultiplyPoint3x4(l.at); dotInk.of[dots] = l.color; dotReach.of[dots].x = l.reach; dotDecay.of[dots++].x = l.decay; }
            else if (l.kind == 4 && spots < spotAt.of.Length) { spotAt.of[spots] = view.MultiplyPoint3x4(l.at); spotWay.of[spots] = Way(l.at - l.to); spotInk.of[spots] = l.color; spotReach.of[spots].x = l.reach; spotDecay.of[spots].x = l.decay; spotCos.of[spots].x = Mathf.Cos(l.angle); spotSoft.of[spots++].x = Mathf.Cos(l.angle * (1 - l.soft)); }
            else if (l.kind == 5) around += l.color;
        }
        foreach (Row w in everyRow) w.Set(c);
        c.SetGlobalVector(over, around); c.SetGlobalFloat(exposure, s.exposure);
        c.SetGlobalFloat(flipEnv, 1); c.SetGlobalMatrix(envTurn, Matrix4x4.identity); c.SetGlobalMatrix(backTurn, Matrix4x4.identity); c.SetGlobalFloat(backPower, 1);
        if (s.fog) { c.SetGlobalVector(fogInk, s.fogInk); c.SetGlobalFloat(fogNear, s.near); c.SetGlobalFloat(fogFar, s.far); c.SetGlobalFloat(fogThick, s.thick); }
        if (sun != null)
        {
            sunBias.of[0].x = sun.bias; sunPush.of[0].x = sun.push; sunBlur.of[0].x = sun.blur; sunSize.of[0] = new Vector4(sun.size, sun.size); sunBias.Set(c); sunPush.Set(c); sunBlur.Set(c); sunSize.Set(c);
            // From the clip of the lamp to a place in its picture.
            lamp[0] = (half * sun.see).transpose; c.SetGlobalMatrixArray(sunMatrix, lamp);
        }
        c.SetGlobalTexture(sunMap, s.now != null ? (Texture)s.now : Texture2D.whiteTexture);
    }
    static readonly Matrix4x4[] lamp = new Matrix4x4[1];
    static readonly Matrix4x4 half = Matrix4x4.Translate(Vector3.one * .5f) * Matrix4x4.Scale(Vector3.one * .5f);

    // ---- Drawing ---------------------------------------------------------------------------
    struct Job { public Thing thing; public Look look; public Shape shape; public int start, many; public float far; }
    readonly List<Job> solid = new List<Job>(), clear = new List<Job>();
    readonly List<(int look, int start, int many)> pieces = new List<(int, int, int)>();
    readonly Plane[] walls = new Plane[6]; readonly KitMesh.Brush brush = new KitMesh.Brush();

    // Which part of a shape is drawn with which look.
    void Pieces(Thing t, Shape s)
    {
        pieces.Clear(); int total = s.Length, a = Math.Max(0, t.start), b = t.many == -1 ? total : Math.Min(total, a + t.many);
        if (t.looks.Length == 1 || s.groups.Length == 0) { if (b > a) pieces.Add((t.looks[0], a, b - a)); return; }
        foreach (Shape.Run g in s.groups)
        {
            int x = Math.Max(a, g.start), y = g.count == -1 ? b : Math.Min(b, g.start + g.count);
            if (y > x && g.material < t.looks.Length) pieces.Add((t.looks[g.material], x, y - x));
        }
    }

    public static bool Outside(Plane[] walls, Matrix4x4 at, Vector4 ball)
    {
        if (ball.w == float.MaxValue) return false;
        Vector3 c = at.MultiplyPoint3x4(ball); float grown = Mathf.Sqrt(Mathf.Max(((Vector3)at.GetColumn(0)).sqrMagnitude, Mathf.Max(((Vector3)at.GetColumn(1)).sqrMagnitude, ((Vector3)at.GetColumn(2)).sqrMagnitude))) * ball.w;
        foreach (Plane p in walls) if (p.GetDistanceToPoint(c) < -grown) return true;
        return false;
    }

    void Issue(CommandBuffer c, Thing t, Shape s, Material m, Recipe r, int start, int many)
    {
        MeshTopology form = FormOf(t);
        Mesh mesh = s.Get(r.places, form, r.points, start, many, out int cut);
        int times = t.kind == 1 ? t.count : t.copies;
        if (t.kind != 1 && times == 0) { c.DrawMesh(mesh, Matrix4x4.identity, m, cut, pass, t.block); drawn++; return; }
        if (times == 0) return;
        if (times == -1) { times = int.MaxValue; foreach (var q in s.lists.Values) if (q.copies) times = Math.Min(times, q.count); if (times < 1 || times == int.MaxValue) return; }
        for (int i = 0; i < r.copies.Length; i++)
        {
            string name = r.copies[i]; Texture2D b = name == "instanceMatrix" ? t.places : name == "instanceColor" ? t.tints : s.Spread(name);
            if (b == null) return;
            t.block.SetTexture(r.copyIds[i], b);
        }
        c.DrawMeshInstancedProcedural(mesh, cut, m, pass, times, t.block); drawn++;
    }

    // The phone makes a program out of every look the first time it draws one, and that takes long enough to see the game stop.
    // So each is drawn once, as a triangle without a size, while the opening picture still stands. Android keeps the programs,
    // which makes this short from the second time on.
    List<Recipe> cold; readonly List<Material> trial = new List<Material>(); int warmed; Mesh dot; RenderTexture bench; public bool warm { get; private set; }
    /** Makes the next two of them. Says whether it did. */
    public bool Warm(CommandBuffer c)
    {
        if (warm) return false;
        if (cold == null)
        {
            cold = new List<Recipe>(recipes.Values);
            dot = new Mesh { hideFlags = HideFlags.HideAndDontSave, vertices = new Vector3[3], normals = new Vector3[3], tangents = new Vector4[3], uv = new Vector2[3], uv2 = new Vector2[3], colors = new Color[3], triangles = new[] { 0, 1, 2 } };
            bench = new RenderTexture(new RenderTextureDescriptor(4, 4, GraphicsFormat.R8G8B8A8_UNorm, 24) { msaaSamples = 4 }) { hideFlags = HideFlags.HideAndDontSave }; bench.Create();
        }
        foreach (Material m in trial) Toss(m); trial.Clear(); int all = cold.Count + 16;
        if (warmed == all) { warm = true; Toss(dot); bench.Release(); Toss(bench); Debug.Log($"{all} ways to draw are ready after {Time.realtimeSinceStartup:0.0} s"); return true; }
        c.SetRenderTarget(bench); if (warmed == 0) { brush.Warm(c, dot); Beast.Pack.Warm(c, dot); }
        for (int n = 0; n < 2 && warmed < all; n++, warmed++) { Material m = warmed < cold.Count ? New(cold[warmed]) : Shading(warmed - cold.Count & 7); trial.Add(m); c.DrawMesh(dot, Matrix4x4.identity, m, 0, warmed < cold.Count + 8 ? 0 : 1); }
        return true;
    }

    // Some runs of the furniture: 0 those that are seen, 1 those with a still shadow, 2 those with a moving one.
    void Issue(CommandBuffer c, Thing t, Store s, Material m, int which)
    {
        int from = 0; for (int i = 0; i < which; i++) from += t.runs[i]; if (t.calls == null || s.mesh == null) return;
        for (int i = 0; i < t.runs[which]; i++, drawn++) c.DrawMeshInstancedIndirect(s.mesh, 0, m, pass, t.calls, (from + i) * GraphicsBuffer.IndirectDrawIndexedArgs.size, t.block);
    }

    static void Aim(CommandBuffer c, RenderTexture t) => c.SetRenderTarget(t, RenderBufferLoadAction.DontCare, RenderBufferStoreAction.Store, RenderBufferLoadAction.DontCare, RenderBufferStoreAction.DontCare);
    static void Depths(ref RenderTexture t, int size)
    {
        if (t != null && t.width == size) return; if (t != null) { t.Release(); Toss(t); }
        t = new RenderTexture(size, size, 24, RenderTextureFormat.RFloat, RenderTextureReadWrite.Linear) { filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.HideAndDontSave }; t.Create();
    }

    // The shadow picture of public/nest-shade.js: what stands still is drawn once and kept, what
    // moves is drawn over a copy of it.
    void Shade(CommandBuffer c, Stage s, bool layered, bool anew)
    {
        Lamp sun = Sun(s); if (sun == null) return;
        int size = Math.Min(4096, (int)sun.size); GeometryUtility.CalculateFrustumPlanes(sun.see, walls);
        c.SetGlobalMatrix(shadeSee, sun.see); c.SetGlobalVector(clipFix, Clip(top));
        if (!layered) { Depths(ref s.shade, size); Aim(c, s.shade); c.ClearRenderTarget(true, true, Color.white); Cast(c, s, 3); s.now = s.shade; return; }
        if (s.still == null || s.still.width != size || anew || s.stillSee != sun.see)
        {
            Depths(ref s.still, size); Aim(c, s.still); c.ClearRenderTarget(true, true, Color.white); Cast(c, s, 1); s.stillSee = sun.see;
        }
        bool moves = false;
        foreach (int id in s.shown) if (all.TryGetValue(id, out Kept k) && k is Thing t && t.casts && (t.kind == 6 ? t.runs[2] > 0 : t.live)) { moves = true; break; }
        s.now = s.still; if (!moves) return;
        Depths(ref s.shade, size); s.now = s.shade; Aim(c, s.shade); c.SetGlobalTexture(pictureId, s.still); c.SetGlobalVector("way", new Vector4(top ? 0 : 1, !open && turned ? 1 : 0, size)); c.DrawMesh(Sheet, Matrix4x4.identity, layer, 0, 0); Cast(c, s, 2);
    }

    // which: 1 what stands still, 2 what moves, 3 both.
    void Cast(CommandBuffer c, Stage s, int which)
    {
        bool turnedOver = !top; c.SetInvertCulling(turnedOver);
        foreach (int id in s.shown)
        {
            if (!all.TryGetValue(id, out Kept k) || !(k is Thing t) || !t.casts || !all.TryGetValue(t.shape, out Kept q)) continue;
            if (t.kind == 6)
            {
                if (!all.TryGetValue(t.looks[0], out Kept v) || !((Look)v).values.TryGetValue("batchingTexture", out Value places)) continue;
                if (turnedOver != !top) c.SetInvertCulling(turnedOver = !top);
                Texture at = TextureOf(places.picture); if (at == null) continue; Material parts = ShadeLook((Look)v, 6); t.block.SetTexture(batches, at); t.block.SetMatrix(shadeAt, t.at);
                if ((which & 1) != 0) Issue(c, t, (Store)q, parts, 1); if ((which & 2) != 0) Issue(c, t, (Store)q, parts, 2); continue;
            }
            if (t.kind > 1 || (which & (t.live ? 2 : 1)) == 0) continue;
            var shape = (Shape)q; if (t.cull && Outside(walls, t.at, shape.ball)) continue;
            Pieces(t, shape); if (turnedOver != (!top != t.mirrored)) c.SetInvertCulling(turnedOver = !top != t.mirrored);
            foreach (var (l, start, many) in pieces)
            {
                if (!all.TryGetValue(l, out Kept w)) continue; var look = (Look)w; if (look.front == null) continue;
                bool bones = look.values.ContainsKey("boneTexture");
                int way = (bones ? 1 : t.kind == 1 ? 2 : 0) * 2 + (look.cut > 0 && look.mask != 0 ? 1 : 0);
                Recipe r = shades[way] ??= ShadeWay(way);
                Material m = ShadeLook(look, way);
                t.block.SetMatrix(shadeAt, t.at); Issue(c, t, shape, m, r, start, many);
            }
        }
        c.SetInvertCulling(false);
    }
    Material Shading(int way) { var m = new Material(shadeOne) { hideFlags = HideFlags.HideAndDontSave }; if (way >> 1 == 1) m.EnableKeyword("BONES"); if (way >> 1 == 2) m.EnableKeyword("CROWD"); if (way >> 1 == 3) m.EnableKeyword("PARTS"); if ((way & 1) != 0) m.EnableKeyword("HOLES"); return m; }
    readonly Recipe[] shades = new Recipe[8]; readonly Dictionary<(int, int), Material> shadeLooks = new Dictionary<(int, int), Material>();
    // 0 a plain thing, 2 with bones, 4 many copies, 6 furniture. One more: with holes.
    static Recipe ShadeWay(int way)
    {
        var r = new Recipe { copies = way >> 1 == 2 ? new[] { "instanceMatrix" } : Array.Empty<string>() }; r.places["position"] = "POSITION"; r.places["uv"] = "TEXCOORD0"; r.places["surf"] = "TEXCOORD6";
        if (way >> 1 == 1) { r.places["skinIndex"] = "TEXCOORD1"; r.places["skinWeight"] = "TEXCOORD2"; }
        r.Name(); return r;
    }
    Material ShadeLook(Look l, int way, bool seen = false)
    {
        // The sun sees the backs of things, the eye their fronts.
        bool own = way != 0 && way != 4 && way != 6; int cull = l.side == (seen ? "back" : "front") ? (int)CullMode.Front : l.side == (seen ? "front" : "back") ? (int)CullMode.Back : 0;
        var key = (own ? l.id : -cull, seen ? way + 8 : way);
        if (!shadeLooks.TryGetValue(key, out Material m)) { shadeLooks[key] = m = Shading(way); m.SetFloat("_Cull", cull); }
        if (!own) return m;
        m.SetFloat("_Cull", cull);
        if ((way & 1) != 0) { m.SetTexture("holes", TextureOf(l.mask)); m.SetFloat("cut", l.cut); }
        if (way >> 1 == 1) { m.SetTexture("boneTexture", TextureOf(l.values["boneTexture"].picture)); m.SetMatrix("bindMatrix", Turned(l.values["bindMatrix"].of).transpose); m.SetMatrix("bindMatrixInverse", Turned(l.values["bindMatrixInverse"].of).transpose); }
        return m;
    }

    static readonly Comparison<Job> bySolid = (a, b) => a.thing.order != b.thing.order ? a.thing.order.CompareTo(b.thing.order) : a.look.id != b.look.id ? a.look.id.CompareTo(b.look.id) : a.far.CompareTo(b.far),
        // List.Sort keeps no order among equals, so what was told first is drawn first.
        byClear = (a, b) => a.thing.order != b.thing.order ? a.thing.order.CompareTo(b.thing.order) : a.far != b.far ? b.far.CompareTo(a.far) : a.look.id.CompareTo(b.look.id);

    // Draws one frame into `to`. A picture for the game itself keeps the first row at the bottom.
    public void Draw(CommandBuffer c, ref Frame f, RenderTargetIdentifier to, int w, int h, bool aside)
    {
        if (!all.TryGetValue(f.stage, out Kept k) || !(k is Stage s) || !s.told) return;
        Matrix4x4 view = f.eye.inverse, see = f.lens * view;
        if (f.shade) { Shade(c, s, f.layered, f.anew); f.shade = f.anew = false; }
        GeometryUtility.CalculateFrustumPlanes(see, walls);
        solid.Clear(); clear.Clear(); brush.Clear();
        foreach (int id in s.shown)
        {
            if (!all.TryGetValue(id, out Kept q) || !(q is Thing t) || t.unseen || !all.TryGetValue(t.shape, out Kept p)) continue;
            if (t.kind == 7) { if (s.mood != null) brush.Add(t, (KitMesh)p, walls, f.eye.GetColumn(3)); continue; }
            // three.js goes by the middle of a thing, not by where it is held.
            Vector3 mid = t.at.MultiplyPoint3x4(t.mid); Vector4 spot = see * new Vector4(mid.x, mid.y, mid.z, 1); float far = spot.w != 0 ? spot.z / spot.w : 0; Kept v;
            if (t.kind == 6) { if (t.runs[0] > 0 && all.TryGetValue(t.looks[0], out v) && ((Look)v).front != null) (((Look)v).see ? clear : solid).Add(new Job { thing = t, look = (Look)v, far = far }); continue; }
            var shape = (Shape)p; if (t.cull && t.kind != 3 && Outside(walls, t.at, shape.ball)) continue;
            Pieces(t, shape);
            foreach (var (l, start, many) in pieces)
                if (all.TryGetValue(l, out v) && ((Look)v).front != null)
                    (((Look)v).see ? clear : solid).Add(new Job { thing = t, look = (Look)v, shape = shape, start = start, many = many, far = far });
        }
        solid.Sort(bySolid); clear.Sort(byClear);

        Lights(c, s, view);
        c.SetGlobalMatrix(viewMatrix, view.transpose); c.SetGlobalMatrix(projectionMatrix, f.lens.transpose); c.SetGlobalVector(cameraPosition, f.eye.GetColumn(3));
        c.SetGlobalFloat(isFlat, f.flat ? 1 : 0); c.SetGlobalVector(clipFix, Clip(aside ? top : true)); c.SetGlobalVector(pictureSize, new Vector4(f.w, f.h));
        // The chip counts its own dots, the game those of its page, and from the bottom.
        bool below = (aside ? top : true) == open; c.SetGlobalVector(fragFix, new Vector4((float)f.w / w, (below ? -1f : 1f) * f.h / h, below ? f.h : 0)); c.SetGlobalFloat(scale, f.h * .5f);
        // Nobody reads the depths of a finished picture, so the chip need not write them down.
        if (aside) c.SetRenderTarget(to, 0, TextureOf(f.into) is Texture box && box.dimension == TextureDimension.Cube ? (CubemapFace)f.side : CubemapFace.Unknown);
        else c.SetRenderTarget(to, RenderBufferLoadAction.DontCare, RenderBufferStoreAction.Store, RenderBufferLoadAction.DontCare, RenderBufferStoreAction.DontCare);
        c.SetViewport(new Rect(0, 0, w, h));
        // The colours of a scene are linear, the picture is not.
        var paper = s.behind == 1 ? new Color(Mathf.LinearToGammaSpace(s.back.x), Mathf.LinearToGammaSpace(s.back.y), Mathf.LinearToGammaSpace(s.back.z), 1) : f.white ? Color.white : new Color(0, 0, 0, f.clear || aside ? 0 : 1);
        c.ClearRenderTarget(true, true, paper);
        if (s.behind == 2 && TextureOf(s.backPicture) is Texture t2) { sky.SetTexture(pictureId, t2); sky.SetVector("clip", Clip(true)); c.DrawMesh(Sheet, Matrix4x4.identity, sky, 0, 0); }
        inside = aside && !top; c.SetInvertCulling(inside); foreach (Job j in solid) Do(c, j, view, aside && !top);
        if (brush.Count > 0) { if (inside != (aside && !top)) c.SetInvertCulling(inside = !inside); drawn += brush.Draw(c, s.mood, f, view, Sun(s), s.now); }
        if (s.pack != null) { if (inside != (aside && !top)) c.SetInvertCulling(inside = !inside); drawn += s.pack.Draw(c, f, view, walls, h); }
        foreach (Job j in clear) Do(c, j, view, aside && !top); c.SetInvertCulling(false);
    }
    bool inside;

    // How far the eye sees at each dot of the picture that was just drawn, and how polished that place is: see Rich.cs.
    int pass; static readonly int polish = Id("polish"), snowDeep = Id("snowDeep"), snowBox = Id("snowBox"), snowRows = Id("snowRows"), snowRoof = Id("snowRoof");
    // Snow on a floor takes its mirror away, see the second pass of Shade.shader. Furniture keeps what it has.
    void Snow(Thing t, Look l)
    {
        float Of(string name) => l.values.TryGetValue(name, out Value v) && v.of != null ? v.of[0] : 0;
        float deep = Of("airCover"); Texture roof = deep > 0 && l.values.TryGetValue("roofMap", out Value map) ? TextureOf(map.picture) : null;
        if (roof == null || !l.values.TryGetValue("lampBox", out Value box) || box.of == null || box.of.Length < 4 || Of("lampStorey") <= 0) { t.block.SetFloat(snowDeep, 0); return; }
        t.block.SetFloat(snowDeep, deep); t.block.SetVector(snowBox, new Vector4(box.of[0], box.of[1], box.of[2], box.of[3])); t.block.SetVector(snowRows, new Vector4(Of("lampRows"), Of("lampStorey"))); t.block.SetTexture(snowRoof, roof);
    }
    public void Near(CommandBuffer c, in Frame f, RenderTargetIdentifier to, int w, int h)
    {
        c.SetRenderTarget(to, RenderBufferLoadAction.DontCare, RenderBufferStoreAction.Store, RenderBufferLoadAction.DontCare, RenderBufferStoreAction.DontCare); c.SetViewport(new Rect(0, 0, w, h)); c.ClearRenderTarget(true, true, new Color(1000, 0, 0, 0));
        c.SetGlobalMatrix(shadeSee, f.lens * f.eye.inverse); c.SetGlobalVector(clipFix, Clip(top)); bool turnedOver = !top; c.SetInvertCulling(turnedOver); pass = 1;
        foreach (Job j in solid)
        {
            Thing t = j.thing; Look l = j.look; if (!l.solid || t.kind > 1 && t.kind != 6) continue; t.block.SetMatrix(shadeAt, t.at);
            if (t.kind == 6)
            {
                if (!l.values.TryGetValue("batchingTexture", out Value places)) continue; Texture at = TextureOf(places.picture); if (at == null) continue; if (turnedOver != !top) c.SetInvertCulling(turnedOver = !top);
                t.block.SetTexture(batches, at); t.block.SetFloat(polish, -1); t.block.SetFloat(snowDeep, 0); Issue(c, t, (Store)all[t.shape], ShadeLook(l, 6, true), 0); continue;
            }
            if (turnedOver != (!top != t.mirrored)) c.SetInvertCulling(turnedOver = !top != t.mirrored);
            int way = (l.values.ContainsKey("boneTexture") ? 1 : t.kind == 1 ? 2 : 0) * 2 + (l.cut > 0 && l.mask != 0 ? 1 : 0);
            // A shape may say for each corner how rough it is. If neither does, nothing is polished.
            t.block.SetFloat(polish, j.shape.lists.ContainsKey("surf") ? -1 : l.values.TryGetValue("roughness", out Value v) && v.of != null ? 1 - v.of[0] : 0); Snow(t, l);
            Issue(c, t, j.shape, ShadeLook(l, way, true), shades[way] ??= ShadeWay(way), j.start, j.many);
        }
        if (all.TryGetValue(f.stage, out Kept k) && k is Stage { pack: { Any: true } } s) { c.SetInvertCulling(!top); s.pack.Near(c); }
        pass = 0; c.SetInvertCulling(false);
    }

    static Mesh sheet;
    // One triangle over the whole picture.
    public static Mesh Sheet { get { if (sheet == null) { sheet = new Mesh { hideFlags = HideFlags.HideAndDontSave, vertices = new[] { new Vector3(-1, -1, 0), new Vector3(3, -1, 0), new Vector3(-1, 3, 0) }, triangles = new[] { 0, 1, 2 } }; } return sheet; } }

    void Do(CommandBuffer c, Job j, Matrix4x4 view, bool turnedOver)
    {
        Thing t = j.thing; Matrix4x4 both = view * t.at; if (inside != (turnedOver != t.mirrored)) c.SetInvertCulling(inside = !inside);
        t.block.SetMatrix(modelMatrix, t.at.transpose); t.block.SetMatrix(modelView, both.transpose);
        // The normal matrix is the turned inverse, and the shaders want it turned once more.
        var small = both; small.SetColumn(3, new Vector4(0, 0, 0, 1)); small.SetRow(3, new Vector4(0, 0, 0, 1)); t.block.SetMatrix(normalMatrix, small.inverse);
        t.block.SetFloat(takes, t.takes ? 1 : 0); if (j.look.both) One(c, j, j.look.back); One(c, j, j.look.front);
    }
    void One(CommandBuffer c, Job j, Material m) { if (j.shape == null) Issue(c, j.thing, (Store)all[j.thing.shape], m, 0); else Issue(c, j.thing, j.shape, m, j.look.recipe, j.start, j.many); }

    // The pictures the game draws for itself come first, in the order it asked for them.
    void Aside(Frame f)
    {
        // At once: by the next picture the game may have changed what is in it, or thrown it away.
        if (!(TextureOf(f.into) is RenderTexture t)) return;
        aside ??= new CommandBuffer(); aside.Clear(); Draw(aside, ref f, t, t.width, t.height, true); if (t.useMipMap) aside.GenerateMips(t);
        Graphics.ExecuteCommandBuffer(aside);
    }
    CommandBuffer aside;
}
