using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;

// What the page has told about: the numbers are those of public/unity-view.js.

// Reads one message from front to back.
public ref struct Reader
{
    ReadOnlySpan<byte> all; int at;
    public Reader(ReadOnlySpan<byte> bytes, int from = 0) { all = bytes; at = from; }
    public int At => at;
    public bool More => at < all.Length;
    public int Peek => MemoryMarshal.Read<int>(all.Slice(at));
    public int Int() { int v = MemoryMarshal.Read<int>(all.Slice(at)); at += 4; return v; }
    public float Num() { float v = MemoryMarshal.Read<float>(all.Slice(at)); at += 4; return v; }
    public ReadOnlySpan<T> List<T>(int count) where T : struct { int n = count * Marshal.SizeOf<T>(); var v = MemoryMarshal.Cast<byte, T>(all.Slice(at, n)); at += n; return v; }
    public ReadOnlySpan<byte> Bytes() { int n = Int(); var v = all.Slice(at, n); at += (n + 3) & ~3; return v; }
    public string Text() => System.Text.Encoding.UTF8.GetString(Bytes());
    public Reader Part(int bytes) { var r = new Reader(all.Slice(at, bytes)); at += bytes; return r; }
    // three.js keeps a matrix column by column. The shaders multiply from the other side, so
    // what they get is the turned one: see Turned().
    public Matrix4x4 Matrix() { var m = new Matrix4x4(); for (int i = 0; i < 16; i++) m[i] = Num(); return m; }
}

public abstract class Kept { public virtual void Drop() { } }

public sealed class Picture : Kept
{
    public Texture texture; public bool own; public int width, height;
    /** Where the dots are that the painter of the page has lent: see Page.Lent. */
    public static Func<int, Page.Lent> lender;

    // Some rows of a list of places or bones have changed.
    public static void Rows(ref Reader r, Dictionary<int, Kept> all)
    {
        int id = r.Int(), from = r.Int(), many = r.Int(), one = r.Int(); var data = r.List<float>(many * one);
        if (!all.TryGetValue(id, out Kept k) || !(((Picture)k).texture is Texture2D t) || !t.isReadable) return;
        data.CopyTo(t.GetPixelData<float>(0).AsSpan().Slice(from * one)); t.Apply(false, false);
    }

    public static void Read(ref Reader r, Dictionary<int, Kept> all)
    {
        int id = r.Int(), w = r.Int(), h = r.Int(), kind = r.Int(), marks = r.Int(); var data = r.Bytes(); Page.Lent lent = default;
        if (kind == 6) { lent = lender(MemoryMarshal.Read<int>(data)); unsafe { data = new ReadOnlySpan<byte>((void*)lent.dots, lent.size); } kind = 1; }
        var had = all.TryGetValue(id, out Kept k) ? (Picture)k : null; had ??= new Picture();
        all[id] = had;
        bool srgb = (marks & 1) != 0, flip = (marks & 2) != 0, small = (marks & 16) != 0;
        // A picture from a file stays as it is, so nobody has to keep it a second time.
        bool still = (marks & 64) != 0;
        if (kind >= 4)
        {
            had.Drop();
            var d = new RenderTextureDescriptor(Math.Max(1, w), Math.Max(1, h), GraphicsFormat.R8G8B8A8_UNorm, (marks & 128) != 0 ? 24 : 0) { useMipMap = small, autoGenerateMips = false, msaaSamples = 1, dimension = kind == 5 ? TextureDimension.Cube : TextureDimension.Tex2D };
            var t = new RenderTexture(d); t.Create(); had.own = true; had.texture = t;
        }
        else if (kind == 1 && w > 0 && h > 0 && data.Length > w * h * 4)
        {
            // A box of colours: the clouds inside the animals of the galaxy.
            int deep = data.Length / (w * h * 4); had.Drop();
            var box = new Texture3D(w, h, deep, GraphicsFormat.R8G8B8A8_UNorm, small ? TextureCreationFlags.MipChain : TextureCreationFlags.None) { wrapModeW = TextureWrapMode.Repeat };
            data.Slice(0, w * h * deep * 4).CopyTo(box.GetPixelData<byte>(0).AsSpan()); box.Apply(true, true); had.texture = box;
        }
        else if (w > 0 && h > 0 && data.Length > 0)
        {
            int one = data.Length / (w * h);
            GraphicsFormat f = kind == 3 ? (one == 8 ? GraphicsFormat.R16G16B16A16_SFloat : one == 4 ? GraphicsFormat.R16G16_SFloat : GraphicsFormat.R16_SFloat)
                : kind == 2 ? (one == 16 ? GraphicsFormat.R32G32B32A32_SFloat : one == 8 ? GraphicsFormat.R32G32_SFloat : GraphicsFormat.R32_SFloat)
                : one == 4 ? (srgb ? GraphicsFormat.R8G8B8A8_SRGB : GraphicsFormat.R8G8B8A8_UNorm) : one == 2 ? GraphicsFormat.R8G8_UNorm : GraphicsFormat.R8_UNorm;
            var t = had.texture as Texture2D;
            if (t == null || had.own || !t.isReadable || t.width != w || t.height != h || t.graphicsFormat != f)
            {
                had.Drop();
                had.texture = t = new Texture2D(w, h, f, small && kind == 1 ? TextureCreationFlags.MipChain : TextureCreationFlags.None);
            }
            var to = t.GetPixelData<byte>(0); int row = w * one;
            if (to.Length < h * row) { Debug.LogWarning($"A picture of another size: kind {kind}, {w} x {h}, {data.Length} bytes for {to.Length}, {f}, got {t.graphicsFormat} {t.width} x {t.height}"); h = Math.Min(h, to.Length / row); }
            if (flip) for (int y = 0; y < h; y++) data.Slice(y * row, row).CopyTo(to.AsSpan().Slice((h - 1 - y) * row, row));
            else data.Slice(0, h * row).CopyTo(to.AsSpan());
            t.Apply(true, still);
        }
        if (lent.dots != IntPtr.Zero) Marshal.FreeHGlobal(lent.dots);
        if (had.texture == null) had.texture = Texture2D.blackTexture;
        had.width = w; had.height = h;
        if (had.texture != Texture2D.blackTexture)
        {
            had.texture.wrapModeU = (marks & 4) != 0 ? TextureWrapMode.Repeat : TextureWrapMode.Clamp;
            had.texture.wrapModeV = (marks & 8) != 0 ? TextureWrapMode.Repeat : TextureWrapMode.Clamp;
            // Few phones can blend the dots of a picture with 32 bits in every number: they read nothing from it.
            bool rough = kind == 2 && !SystemInfo.IsFormatSupported(had.texture.graphicsFormat, GraphicsFormatUsage.Linear);
            had.texture.filterMode = (marks & 32) != 0 || rough ? FilterMode.Point : small ? FilterMode.Trilinear : FilterMode.Bilinear;
            had.texture.anisoLevel = small ? 4 : 1;
        }
    }

    public override void Drop()
    {
        if (texture != null && texture != Texture2D.blackTexture) { if (texture is RenderTexture t) t.Release(); Painter.Toss(texture); }
        texture = null; own = false;
    }
}

// The corners of a shape. A shader has its own places for the lists it reads, so a shape may
// be kept in more than one way.
public sealed class Shape : Kept
{
    public sealed class Corners { public float[] of; public int size, count; public bool copies; }
    public struct Run { public int start, count, material; }
    sealed class Way { public Mesh mesh; public Dictionary<string, string> places; public bool points; public Dictionary<(int, int), int> runs = new Dictionary<(int, int), int>(); public List<SubMeshDescriptor> cuts = new List<SubMeshDescriptor>(); public MeshTopology form; }

    public readonly Dictionary<string, Corners> lists = new Dictionary<string, Corners>();
    public readonly Dictionary<string, Texture2D> spread = new Dictionary<string, Texture2D>();
    public int count; public int[] index; public Run[] groups = Array.Empty<Run>(); public Vector4 ball;
    readonly List<Way> ways = new List<Way>(); readonly HashSet<string> stale = new HashSet<string>();
    public int Length => index?.Length ?? count;

    // Says whether anything changed that lies in the corners of a mesh. What only the copies of it read
    // goes to them as a picture, see Spread: a herd changes that in every frame, and its bodies never.
    static bool Lists(ref Reader r, Shape s)
    {
        bool corners = false, moved = false;
        for (int n = r.Int(); n > 0; n--)
        {
            string name = r.Text(); int size = r.Int(); bool copies = r.Int() != 0; int many = r.Int();
            var said = r.List<float>(many * size);
            if (!s.lists.TryGetValue(name, out Corners c) || c.of.Length != said.Length) s.lists[name] = c = new Corners { of = new float[said.Length] };
            c.size = size; c.copies = copies; c.count = many; said.CopyTo(c.of);
            s.stale.Add(name); corners |= !copies; moved |= name == "position";
        }
        if (moved) s.Measure();
        return corners;
    }

    public static void Read(ref Reader r, Dictionary<int, Kept> all)
    {
        int id = r.Int(), count = r.Int(), many = r.Int();
        if (!all.TryGetValue(id, out Kept k)) all[id] = k = new Shape();
        var s = (Shape)k; s.Drop(); s.lists.Clear(); s.count = count;
        Lists(ref r, s);
        s.index = many > 0 ? r.List<int>(many).ToArray() : null;
        s.groups = new Run[r.Int()];
        for (int i = 0; i < s.groups.Length; i++) s.groups[i] = new Run { start = r.Int(), count = r.Int(), material = r.Int() };
    }

    public static void Patch(ref Reader r, Dictionary<int, Kept> all)
    {
        var s = (Shape)all[r.Int()];
        if (Lists(ref r, s)) foreach (Way w in s.ways) s.Fill(w);
    }

    void Measure()
    {
        float[] p = lists["position"].of; int size = lists["position"].size;
        if (size < 3 || p.Length < size) { ball = new Vector4(0, 0, 0, float.MaxValue); return; }
        var a = new Vector3(float.MaxValue, float.MaxValue, float.MaxValue); Vector3 b = -a;
        for (int i = 0; i + 2 < p.Length; i += size) { var v = new Vector3(p[i], p[i + 1], p[i + 2]); a = Vector3.Min(a, v); b = Vector3.Max(b, v); }
        Vector3 c = (a + b) / 2; ball = new Vector4(c.x, c.y, c.z, (b - a).magnitude / 2);
    }

    static VertexAttribute Channel(string s) => s == "POSITION" ? VertexAttribute.Position : s == "NORMAL" ? VertexAttribute.Normal : s == "COLOR" ? VertexAttribute.Color : VertexAttribute.TexCoord0 + (s[s.Length - 1] - '0');
    static readonly float[] cornerX = { -1, 1, 1, -1 }, cornerY = { -1, -1, 1, 1 };

    void Fill(Way w)
    {
        // The lists of one way lie next to each other, corner by corner.
        var use = new List<(VertexAttribute at, Corners of, int size)>();
        foreach (var (name, place) in w.places)
        {
            if (name == "corner") use.Add((Channel(place), null, 2));
            else if (lists.TryGetValue(name, out Corners c) && !c.copies) use.Add((Channel(place), c, Math.Min(4, c.size)));
        }
        use.Sort((a, b) => a.at.CompareTo(b.at));
        var layout = new VertexAttributeDescriptor[use.Count]; int wide = 0;
        for (int i = 0; i < use.Count; i++) { layout[i] = new VertexAttributeDescriptor(use[i].at, VertexAttributeFormat.Float32, use[i].size); wide += use[i].size; }
        int times = w.points ? 4 : 1, total = count * times;
        var to = new Unity.Collections.NativeArray<float>(total * wide, Unity.Collections.Allocator.Temp, Unity.Collections.NativeArrayOptions.ClearMemory);
        Span<float> all = to.AsSpan(); int from = 0;
        foreach (var (_, c, size) in use)
        {
            if (c == null) for (int i = 0; i < total; i++) { all[i * wide + from] = cornerX[i & 3]; all[i * wide + from + 1] = cornerY[i & 3]; }
            else
            {
                float[] of = c.of; int step = c.size, n = Math.Min(total, c.count * times);
                for (int i = 0; i < n; i++) { int q = i / times * step, o = i * wide + from; for (int j = 0; j < size; j++) all[o + j] = of[q + j]; }
            }
            from += size;
        }
        if (w.mesh.vertexCount != total) w.mesh.SetVertexBufferParams(total, layout);
        w.mesh.SetVertexBufferData(to, 0, 0, total * wide, 0, MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices);
        to.Dispose();
    }

    // The mesh for a shader that wants `places`, and the piece of it from `start` on.
    public Mesh Get(Dictionary<string, string> places, MeshTopology form, bool points, int start, int many, out int cut)
    {
        Way way = null;
        foreach (Way w in ways)
        {
            if (w.points != points || w.form != form) continue;
            bool fits = true;
            foreach (var (name, place) in places) if ((name == "corner" || lists.ContainsKey(name)) && !(w.places.TryGetValue(name, out string p) && p == place)) { fits = false; break; }
            if (fits) { way = w; break; }
        }
        if (way == null)
        {
            way = new Way { mesh = new Mesh { indexFormat = IndexFormat.UInt32, hideFlags = HideFlags.HideAndDontSave }, places = places, points = points, form = form };
            way.mesh.MarkDynamic(); Fill(way);
            int[] list = index;
            if (points)
            {
                list = new int[count * 6];
                for (int i = 0; i < count; i++) { int a = i * 4, b = i * 6; list[b] = a; list[b + 1] = a + 1; list[b + 2] = a + 2; list[b + 3] = a; list[b + 4] = a + 2; list[b + 5] = a + 3; }
            }
            else if (list == null) { list = new int[count]; for (int i = 0; i < count; i++) list[i] = i; }
            way.mesh.SetIndexBufferParams(list.Length, IndexFormat.UInt32);
            way.mesh.SetIndexBufferData(list, 0, 0, list.Length, MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices);
            ways.Add(way);
        }
        if (points) { start *= 6; many *= 6; }
        if (!way.runs.TryGetValue((start, many), out cut))
        {
            // Unity takes a list of pieces: the ones in use never move.
            cut = way.cuts.Count; way.runs[(start, many)] = cut;
            way.cuts.Add(new SubMeshDescriptor(start, many, form) { vertexCount = way.mesh.vertexCount, bounds = new Bounds(Vector3.zero, Vector3.one * 1e4f) });
            way.mesh.SetSubMeshes(way.cuts, MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices);
        }
        return way.mesh;
    }

    // A list with one entry for each copy, four numbers wide. It is kept in a picture: the
    // chips of many phones (Mali) let no corner shader read a buffer.
    public Texture2D Spread(string name)
    {
        spread.TryGetValue(name, out Texture2D had); if (had != null && !stale.Contains(name)) return had;
        if (!lists.TryGetValue(name, out Corners c)) return null;
        stale.Remove(name); return spread[name] = Wide(c.of, c.size, c.count, had);
    }

    // How many numbers of four lie in a row, as in unity/tools/translate.mjs and Shade.shader.
    const int Across = 256;
    public static Texture2D Wide(ReadOnlySpan<float> of, int size, int count, Texture2D had = null)
    {
        int need = Math.Max(1, size == 16 ? count * 4 : count), rows = (need + Across - 1) / Across;
        if (had == null || had.height < rows)
        {
            Painter.Toss(had);
            had = new Texture2D(Across, rows, GraphicsFormat.R32G32B32A32_SFloat, TextureCreationFlags.None) { filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.HideAndDontSave };
        }
        Span<float> list = had.GetPixelData<float>(0).AsSpan();
        if (size == 16) of.Slice(0, count * 16).CopyTo(list);
        else for (int i = 0; i < count; i++) for (int j = 0; j < size; j++) list[i * 4 + j] = of[i * size + j];
        had.Apply(false, false); return had;
    }

    public override void Drop()
    {
        foreach (Way w in ways) Painter.Toss(w.mesh);
        ways.Clear();
        foreach (Texture2D t in spread.Values) Painter.Toss(t);
        spread.Clear(); stale.Clear();
    }
}

// The furniture of public/nest-batch.js: many shapes side by side in one mesh. Each corner has the
// number of its part, and a picture holds the place of every part. Only the graphics chip keeps it.
public sealed class Store : Kept
{
    public Mesh mesh; GraphicsBuffer corners, order;
    // position, normal, color, surf and the number of the part: the channels are those of translate.mjs.
    const int Wide = 13;
    static readonly VertexAttributeDescriptor[] layout = {
        new VertexAttributeDescriptor(VertexAttribute.Position, VertexAttributeFormat.Float32, 3), new VertexAttributeDescriptor(VertexAttribute.Normal, VertexAttributeFormat.Float32, 3),
        new VertexAttributeDescriptor(VertexAttribute.Color, VertexAttributeFormat.Float32, 3), new VertexAttributeDescriptor(VertexAttribute.TexCoord6, VertexAttributeFormat.Float32, 3),
        new VertexAttributeDescriptor(VertexAttribute.TexCoord7, VertexAttributeFormat.Float32, 1) };

    public static void Read(ref Reader r, Dictionary<int, Kept> all)
    {
        int id = r.Int(), corners = Math.Max(3, r.Int()), order = Math.Max(3, r.Int()); if (all.TryGetValue(id, out Kept k)) k.Drop();
        var s = new Store(); all[id] = s; const MeshUpdateFlags quiet = MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices;
        var m = s.mesh = new Mesh { indexFormat = IndexFormat.UInt32, hideFlags = HideFlags.HideAndDontSave };
        m.vertexBufferTarget |= GraphicsBuffer.Target.CopyDestination; m.indexBufferTarget |= GraphicsBuffer.Target.CopyDestination;
        m.SetVertexBufferParams(corners, layout); m.SetIndexBufferParams(order, IndexFormat.UInt32);
        m.subMeshCount = 1; m.SetSubMesh(0, new SubMeshDescriptor(0, order) { vertexCount = corners, bounds = new Bounds(Vector3.zero, Vector3.one * 1e4f) }, quiet); m.bounds = new Bounds(Vector3.zero, Vector3.one * 1e4f);
        m.UploadMeshData(true); s.corners = m.GetVertexBuffer(0); s.order = m.GetIndexBuffer();
    }

    public static void Piece(ref Reader r, Dictionary<int, Kept> all)
    {
        var s = (Store)all[r.Int()]; int part = r.Int(), at = r.Int(), n = r.Int(), from = r.Int(), k = r.Int();
        var to = new Unity.Collections.NativeArray<float>(n * Wide, Unity.Collections.Allocator.Temp, Unity.Collections.NativeArrayOptions.UninitializedMemory); Span<float> row = to.AsSpan();
        for (int list = 0; list < 4; list++) { var of = r.List<float>(n * 3); for (int i = 0, a = 0, b = list * 3; i < n; i++, a += 3, b += Wide) { row[b] = of[a]; row[b + 1] = of[a + 1]; row[b + 2] = of[a + 2]; } }
        for (int i = 0; i < n; i++) row[i * Wide + 12] = part;
        if (n > 0) s.corners.SetData(to, 0, at * Wide, n * Wide); to.Dispose();
        var ids = new Unity.Collections.NativeArray<int>(k, Unity.Collections.Allocator.Temp, Unity.Collections.NativeArrayOptions.UninitializedMemory); r.List<int>(k).CopyTo(ids.AsSpan()); s.order.SetData(ids, 0, from, k); ids.Dispose();
    }

    public override void Drop() { corners?.Dispose(); order?.Dispose(); corners = order = null; Painter.Toss(mesh); mesh = null; }
}

public sealed class Thing : Kept
{
    // live: it moves by itself, so its shadow is drawn anew each time. unseen: only its shadow counts.
    public int kind, shape, start, many, copies, count; public bool casts, takes, cull, live, unseen, mirrored; public float order; public int[] looks = Array.Empty<int>(); public Vector3 mid;
    public Matrix4x4 at = Matrix4x4.identity; public Texture2D places, tints; public string name;
    // Runs of a Store: those that are seen, then those with a still shadow, then those with a moving one.
    public GraphicsBuffer calls; public readonly int[] runs = new int[3];
    public readonly MaterialPropertyBlock block = new MaterialPropertyBlock();

    public static Thing Read(ref Reader r, Dictionary<int, Kept> all)
    {
        int id = r.Int();
        if (!all.TryGetValue(id, out Kept k)) all[id] = k = new Thing();
        var t = (Thing)k; t.kind = r.Int(); t.shape = r.Int();
        int marks = r.Int(); t.casts = (marks & 1) != 0; t.takes = (marks & 2) != 0; t.cull = (marks & 4) != 0; t.live = (marks & 8) != 0; t.unseen = (marks & 16) != 0;
        t.start = r.Int(); t.many = r.Int(); t.copies = r.Int(); t.order = r.Num(); t.mid = new Vector3(r.Num(), r.Num(), r.Num());
        var looks = r.List<int>(r.Int()); if (t.looks.Length != looks.Length) t.looks = new int[looks.Length]; looks.CopyTo(t.looks); t.name = r.Text(); return t;
    }

    public static void Crowd(ref Reader r, Dictionary<int, Kept> all)
    {
        var t = (Thing)all[r.Int()]; t.count = r.Int(); bool tinted = r.Int() != 0;
        t.places = Shape.Wide(r.List<float>(t.count * 16), 16, t.count, t.places);
        if (tinted) t.tints = Shape.Wide(r.List<float>(t.count * 3), 3, t.count, t.tints);
    }

    static GraphicsBuffer.IndirectDrawIndexedArgs[] orders = new GraphicsBuffer.IndirectDrawIndexedArgs[64];
    public static void Runs(ref Reader r, Dictionary<int, Kept> all)
    {
        var t = (Thing)all[r.Int()]; int n = 0; for (int i = 0; i < 3; i++) n += t.runs[i] = r.Int(); if (n == 0) return;
        if (orders.Length < n) orders = new GraphicsBuffer.IndirectDrawIndexedArgs[n * 2];
        for (int i = 0; i < n; i++) orders[i] = new GraphicsBuffer.IndirectDrawIndexedArgs { startIndex = (uint)r.Int(), indexCountPerInstance = (uint)r.Int(), instanceCount = 1 };
        if (t.calls == null || t.calls.count < n) { t.calls?.Dispose(); t.calls = new GraphicsBuffer(GraphicsBuffer.Target.IndirectArguments, Mathf.NextPowerOfTwo(n), GraphicsBuffer.IndirectDrawIndexedArgs.size); }
        t.calls.SetData(orders, 0, 0, n);
    }

    public override void Drop() { Painter.Toss(places); Painter.Toss(tints); places = tints = null; calls?.Dispose(); calls = null; }
}

public sealed class Lamp
{
    public int kind; public bool casts; public Vector4 color, ground; public Vector3 at, to; public float reach, decay, angle, soft, size, bias, push, blur; public Matrix4x4 see;
}

public sealed class Stage : Kept
{
    public readonly HashSet<int> shown = new HashSet<int>();
    public bool told; public readonly List<Lamp> lamps = new List<Lamp>(); public int lit; public float exposure = 1;
    public bool fog; public Vector4 fogInk, back; public float near, far, thick; public int behind, backPicture;
    // still: the depths of all that stands still. now: with what moves, and the one that is looked up.
    public RenderTexture shade, still, now; public Matrix4x4 stillSee;
    /** The hour of its native models, if it has any. */
    public KitMesh.Mood mood;
    /** Its animals with bones. */
    public Beast.Pack pack;

    public void Light(ref Reader r)
    {
        lit = (int)r.Num(); told = true;
        for (int i = 0; i < lit; i++)
        {
            if (lamps.Count <= i) lamps.Add(new Lamp()); Lamp l = lamps[i];
            l.kind = (int)r.Num(); l.casts = r.Num() != 0; l.color = Three(ref r); l.at = Three(ref r); l.to = Three(ref r); l.ground = Three(ref r); l.reach = r.Num(); l.decay = r.Num(); l.angle = r.Num(); l.soft = r.Num();
            if (l.casts) { l.size = r.Num(); l.bias = r.Num(); l.push = r.Num(); l.blur = r.Num(); l.see = r.Matrix(); }
        }
        exposure = r.Num(); fog = r.Num() != 0; if (fog) { fogInk = Three(ref r); near = r.Num(); far = r.Num(); thick = r.Num(); }
        behind = (int)r.Num(); if (behind == 1) back = Three(ref r); else if (behind == 2) backPicture = (int)r.Num();
    }
    static Vector4 Three(ref Reader r) => new Vector4(r.Num(), r.Num(), r.Num(), 0);
    static void Free(ref RenderTexture t) { if (t != null) { t.Release(); Painter.Toss(t); t = null; } }
    public override void Drop() { Free(ref shade); Free(ref still); now = null; pack?.Drop(); }
}
