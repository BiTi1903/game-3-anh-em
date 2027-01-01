using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;

// An animal the page has named, see public/native-beasts.js.
public sealed class Beast : Kept
{
    public BeastModel model;
    // It stays once it is there: a herd comes by again and again.
    static readonly Dictionary<string, BeastModel> had = new Dictionary<string, BeastModel>();

    public static void Read(ref Reader r, Dictionary<int, Kept> all)
    {
        int id = r.Int(); string name = r.Text(); if (!had.TryGetValue(name, out BeastModel m) || m == null) had[name] = m = Resources.Load<BeastModel>("Kit/" + name);
        all[id] = new Beast { model = m }; if (m == null || m.bones > Pack.Most) Debug.LogWarning("No animal " + name);
    }

    /** All the animals of one scene at this moment. */
    public sealed class Pack
    {
        public const int Most = 31; const int Across = (Most + 1) * 3, Row = Across * 4;
        struct One { public BeastModel model; public float phase, shown, who, day; public int joints, from, step; public bool seen; }
        struct Group { public BeastModel model; public int step, from, many; public bool dusty; public MaterialPropertyBlock block; }
        One[] ones = new One[32]; int count; float[] said = new float[2048]; float time, coarse = 1;
        readonly List<Group> groups = new List<Group>(); readonly List<MaterialPropertyBlock> blocks = new List<MaterialPropertyBlock>();
        // The chip may still read the last picture's moves while the next are written, so there are three.
        readonly Texture2D[] moves = new Texture2D[3]; int turn;

        public void Read(ref Reader r, Dictionary<int, Kept> all)
        {
            int n = r.Int(), at = 0; time = r.Num(); coarse = r.Num(); count = 0; if (ones.Length < n) ones = new One[n * 2];
            for (int i = 0; i < n; i++)
            {
                var o = new One { model = all.TryGetValue(r.Int(), out Kept k) && k is Beast b ? b.model : null, phase = r.Num(), shown = r.Num(), who = r.Num(), day = r.Num(), joints = (int)r.Num(), from = at };
                int many = 12 * Math.Max(1, o.joints); if (said.Length < at + many) Array.Resize(ref said, (at + many) * 2); r.List<float>(many).CopyTo(said.AsSpan(at)); at += many;
                if (o.model != null && o.model.bones <= Most && (o.joints == 0 ? o.model.frames > 0 : o.joints == o.model.bones)) ones[count++] = o;
            }
        }

        static int Id(string s) => Shader.PropertyToID(s);
        static readonly int see = Id("beastSee"), eye = Id("beastEye"), clock = Id("beastTime"), bones = Id("beastBones"), from = Id("beastFrom");
        static Material way; static Material Way { get { if (way == null) way = new Material(Resources.Load<Shader>("Kit/Beast")) { hideFlags = HideFlags.HideAndDontSave }; return way; } }

        /** Draws those that are in the picture. Says how many times it drew. */
        public int Draw(CommandBuffer c, in Painter.Frame f, Matrix4x4 view, Plane[] walls, int high)
        {
            groups.Clear(); if (count == 0) return 0;
            Vector3 at = f.eye.GetColumn(3); int rows = 0;
            for (int i = 0; i < count; i++)
            {
                ref One o = ref ones[i]; Vector4 ball = o.model.ball; int k = o.from + (o.joints == 0 ? 0 : 12 * (o.joints / 3));
                var mid = new Vector3(said[k] * ball.x + said[k + 3] * ball.y + said[k + 6] * ball.z + said[k + 9], said[k + 1] * ball.x + said[k + 4] * ball.y + said[k + 7] * ball.z + said[k + 10], said[k + 2] * ball.x + said[k + 5] * ball.y + said[k + 8] * ball.z + said[k + 11]);
                float wide = ball.w * new Vector3(said[k], said[k + 1], said[k + 2]).magnitude; o.seen = o.shown > .01f; foreach (Plane p in walls) if (p.GetDistanceToPoint(mid) < -wide) o.seen = false;
                if (!o.seen) continue; rows++;
                // So many dots from its middle to its edge. An animal that fills the screen gets all of its corners, a long one later.
                float dots = f.flat ? high : f.lens.m11 * wide / Mathf.Max(.1f, Vector3.Distance(mid, at)) * high * .5f / coarse; Mesh m = o.model.mesh; o.step = 0;
                while (o.step + 1 < m.subMeshCount && m.GetSubMesh(o.step).indexCount > dots * dots * (o.step == 0 ? .9f : 2.7f)) o.step++;
            }
            if (rows == 0) return 0;
            turn = (turn + 1) % moves.Length; ref Texture2D t = ref moves[turn];
            if (t == null || t.height < rows) { Painter.Toss(t); t = new Texture2D(Across, Mathf.NextPowerOfTwo(Math.Max(8, rows)), GraphicsFormat.R32G32B32A32_SFloat, TextureCreationFlags.None) { filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.HideAndDontSave }; }
            Span<float> list = t.GetPixelData<float>(0).AsSpan(); int row = 0;
            // Alike ones are drawn in one go.
            for (int i = 0; i < count; i++)
            {
                if (!ones[i].seen) continue; var g = new Group { model = ones[i].model, step = ones[i].step, dusty = ones[i].shown < .995f, from = row };
                for (int j = i; j < count; j++) if (ones[j].seen && ones[j].model == g.model && ones[j].step == g.step && ones[j].shown < .995f == g.dusty) { Write(list.Slice(row++ * Row, Row), ones[j]); ones[j].seen = false; }
                g.many = row - g.from; if (blocks.Count == groups.Count) blocks.Add(new MaterialPropertyBlock()); g.block = blocks[groups.Count]; g.block.SetTexture(bones, t); g.block.SetFloat(from, g.from); groups.Add(g);
            }
            t.Apply(false, false);
            c.SetGlobalMatrix(see, f.lens * view); c.SetGlobalVector(eye, at); c.SetGlobalFloat(clock, time);
            foreach (Group g in groups) c.DrawMeshInstancedProcedural(g.model.mesh, g.step, Way, g.dusty ? 1 : 0, g.many, g.block);
            return groups.Count;
        }

        /** The same ones once more, only how far away they are: see Painter.Near. */
        public void Near(CommandBuffer c) { foreach (Group g in groups) c.DrawMeshInstancedProcedural(g.model.mesh, g.step, Way, 2, g.many, g.block); }
        public bool Any => groups.Count > 0;

        // One row: three rows of a matrix for each bone, and at the end what the whole animal has.
        void Write(Span<float> to, in One o)
        {
            int n = o.model.bones; ReadOnlySpan<float> m = said.AsSpan(o.from);
            if (o.joints > 0) for (int b = 0; b < n; b++) for (int i = 0; i < 3; i++) for (int j = 0; j < 4; j++) to[b * 12 + i * 4 + j] = m[b * 12 + j * 3 + i];
            else
            {
                // Between two moments of the run.
                float[] run = o.model.run; float x = o.phase * o.model.frames; int a = (int)x % o.model.frames, z = (a + 1) % o.model.frames; float k = x - Mathf.Floor(x), l = 1 - k; a *= n * 12; z *= n * 12;
                for (int b = 0; b < n * 12; b += 12) for (int j = 0; j < 4; j++)
                {
                    float p = run[a + b + j] * l + run[z + b + j] * k, q = run[a + b + j + 4] * l + run[z + b + j + 4] * k, s = run[a + b + j + 8] * l + run[z + b + j + 8] * k;
                    for (int i = 0; i < 3; i++) to[b + i * 4 + j] = m[i] * p + m[3 + i] * q + m[6 + i] * s + (j == 3 ? m[9 + i] : 0);
                }
            }
            int end = Row - 4; to[end] = o.shown; to[end + 1] = o.who; to[end + 2] = o.day; to[end + 3] = 0;
        }

        public void Drop() { for (int i = 0; i < moves.Length; i++) { Painter.Toss(moves[i]); moves[i] = null; } count = 0; groups.Clear(); }

        /** Each way to draw once, without anything to see: see Painter.Warm. */
        public static void Warm(CommandBuffer c, Mesh dot)
        {
            var b = new MaterialPropertyBlock(); b.SetTexture(bones, Texture2D.blackTexture); for (int i = 0; i < 3; i++) c.DrawMeshInstancedProcedural(dot, 0, Way, i, 1, b);
        }
    }
}
