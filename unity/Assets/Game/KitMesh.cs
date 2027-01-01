using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

// A native model the page has named: see `kit` in public/unity-view.js. `sky` and `sea` are names too, without a file.
public sealed class KitMesh : Kept
{
    public string name; public KitModel model; public int sheet;
    // A model stays once it is there: the lobby comes back again and again.
    static readonly Dictionary<string, KitModel> had = new Dictionary<string, KitModel>();

    public static void Read(ref Reader r, Dictionary<int, Kept> all)
    {
        int id = r.Int(); string name = r.Text(); var k = new KitMesh { name = name, sheet = name == "sea" ? 1 : name == "sky" ? 2 : 0 }; all[id] = k; if (k.sheet > 0) return;
        if (!had.TryGetValue(name, out k.model) || k.model == null) had[name] = k.model = Resources.Load<KitModel>("Kit/" + name);
        if (k.model == null) Debug.LogWarning("No native model " + name);
    }

    /** The hour of a scene, as `mood` in public/unity-view.js says it. */
    public sealed class Mood
    {
        public readonly Vector4[] air = new Vector4[5]; public float time, coarse = 1;
        public void Read(ref Reader r) { for (int i = 0; i < 5; i++) for (int j = 0; j < 4; j++) air[i][j] = r.Num(); time = r.Num(); coarse = r.Num(); }
    }

    static int Id(string s) => Shader.PropertyToID(s);
    static readonly int[] airs = { Id("kitSun"), Id("kitInk"), Id("kitHigh"), Id("kitSide"), Id("kitLow") };
    static readonly int time = Id("kitTime"), see = Id("kitSee"), at = Id("kitAt"), eye = Id("kitEye"), lens = Id("kitLens"), from = Id("kitFrom"), shade = Id("kitShade"), shadeSee = Id("kitShadeSee"), shadeFix = Id("kitShadeFix"), takes = Id("kitTakes");

    // Draws the models of one picture. The page's own solid things are there already, its clear ones come after.
    public sealed class Brush
    {
        readonly Material solid, leaves; readonly List<(Thing thing, KitMesh kit, float far)> jobs = new List<(Thing, KitMesh, float)>();
        public Brush() { var s = Resources.Load<Shader>("Kit/Kit"); solid = new Material(s) { hideFlags = HideFlags.HideAndDontSave }; leaves = new Material(solid) { hideFlags = HideFlags.HideAndDontSave }; leaves.SetFloat("_Cull", (float)CullMode.Off); }
        public int Count => jobs.Count;
        public void Clear() => jobs.Clear();

        public void Add(Thing t, KitMesh k, Plane[] walls, Vector3 from)
        {
            if (k.sheet > 0) { jobs.Add((t, k, k.sheet * 1e6f)); return; }
            if (k.model == null || Painter.Outside(walls, t.at, k.model.ball)) return;
            jobs.Add((t, k, Mathf.Max(0, Vector3.Distance(t.at.MultiplyPoint3x4(k.model.ball), from) - k.model.ball.w * Size(t))));
        }
        static float Size(Thing t) => ((Vector3)t.at.GetColumn(0)).magnitude;

        /** Says how many times it drew. */
        public int Draw(CommandBuffer c, Mood mood, in Painter.Frame f, Matrix4x4 view, Lamp sun, Texture shadow)
        {
            for (int i = 0; i < airs.Length; i++) c.SetGlobalVector(airs[i], mood.air[i]);
            c.SetGlobalFloat(time, mood.time); c.SetGlobalMatrix(see, f.lens * view); c.SetGlobalMatrix(eye, f.eye); c.SetGlobalVector(from, f.eye.GetColumn(3));
            c.SetGlobalVector(lens, new Vector4(1 / f.lens.m00, 1 / f.lens.m11, f.lens.m02, f.lens.m12));
            bool dark = sun != null && shadow != null; c.SetGlobalTexture(shade, dark ? shadow : Texture2D.whiteTexture); c.SetGlobalVector(shadeFix, dark ? new Vector4(shadow.width, -sun.bias) : Vector4.zero); if (dark) c.SetGlobalMatrix(shadeSee, sun.see);
            // What is near hides what is far, and the sky comes last of all.
            jobs.Sort((a, b) => a.far.CompareTo(b.far)); int drawn = 0;
            foreach (var (t, k, far) in jobs)
            {
                t.block.SetMatrix(at, t.at); t.block.SetFloat(takes, t.takes ? 1 : 0);
                if (k.sheet > 0) { c.DrawMesh(k.sheet == 1 ? Water : Painter.Sheet, Matrix4x4.identity, solid, 0, k.sheet, t.block); drawn++; continue; }
                float[] reach = k.model.reach; // The lowest picture level starts one step down.
                int step = mood.coarse >= 3 && reach.Length > 1 ? 1 : 0; float size = Mathf.Max(1e-4f, Size(t)); while (step + 1 < reach.Length && far * mood.coarse > reach[step + 1] * size) step++;
                for (int i = 0; i < 2; i++) if (k.model.mesh.GetSubMesh(step * 2 + i).indexCount > 0) { c.DrawMesh(k.model.mesh, Matrix4x4.identity, i == 0 ? solid : leaves, step * 2 + i, 0, t.block); drawn++; }
            }
            return drawn;
        }

        /** Each way to draw once, without anything to see: see Painter.Warm. */
        public void Warm(CommandBuffer c, Mesh dot) { for (int i = 0; i < 3; i++) c.DrawMesh(dot, Matrix4x4.identity, solid, 0, i); c.DrawMesh(dot, Matrix4x4.identity, leaves, 0, 0); }
    }

    static Mesh water;
    static Mesh Water { get { if (water == null) water = new Mesh { hideFlags = HideFlags.HideAndDontSave, vertices = new[] { new Vector3(-200, -200), new Vector3(200, -200), new Vector3(200, 200), new Vector3(-200, 200) }, triangles = new[] { 0, 1, 2, 0, 2, 3 } }; return water; } }
}
