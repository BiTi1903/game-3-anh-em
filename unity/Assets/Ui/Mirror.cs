using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text;
using UnityEngine;
using UnityEngine.UIElements;

// A screen whose parts the page names one by one: where a plate, a word, a sign, a picture or a list stands and what it
// is for (unity/page/mirror.js). Everything that is seen is made here, from the same materials as the other screens: see
// Skin.cs. What did not change is kept, and of a long list only what is in sight exists. Filled by public/unity-nest.js.
public sealed class Mirror : Ui.Face
{
    const char Field = '\x1f', Row = '\x1e', Region_ = '\x1d';
    sealed class Node { public char kind; public float x, y, w, h; public string[] f; public readonly List<Node> kids = new List<Node>(); public string sign; }
    sealed class Part : VisualElement { public string sign; public Node node; public VisualElement inside; public float up; }
    sealed class Region { public VisualElement box; public Part all; public VisualElement veil; public string look, from; public int z; }
    readonly Dictionary<string, Region> regions = new Dictionary<string, Region>(); float w, h;

    public override void Lay(float w, float h, Phone.Room safe) { this.w = w; this.h = h; }
    public override void Gone() { Clear(); regions.Clear(); }
    public override void Tell(string words)
    {
        foreach (string one in words.Split(Region_))
        {
            int cut = one.IndexOf(Row); string[] q = (cut < 0 ? one : one.Substring(0, cut)).Split(Field); string name = q[0];
            if (q.Length < 10) { Leave(name); continue; }
            // name, height among the others, where from, kind, plate, corners, place
            string kind = q[3]; float x = N(q[6]), y = N(q[7]), W = N(q[8]), H = N(q[9]); bool coat = q[4] == "1";
            if (!regions.TryGetValue(name, out Region r))
            {
                regions[name] = r = new Region { box = new VisualElement { pickingMode = PickingMode.Ignore }, all = new Part { pickingMode = PickingMode.Ignore }, z = (int)N(q[1]), from = q[2] };
                int at = 0; foreach (Region o in regions.Values) if (o != r && o.z < r.z) at = Mathf.Max(at, root.IndexOf(o.box) + 1);
                if (kind == "v" || kind == "w") { r.veil = new VisualElement { name = "veil" }; r.veil.At(0, 0, 0, 0); r.veil.style.backgroundColor = new Color(.05f, .03f, .16f, .62f); r.veil.AddToClassList("slip"); if (kind == "v") r.veil.AddManipulator(new Clickable(() => Say("veil"))); else r.veil.pickingMode = PickingMode.Ignore; root.Insert(at, r.box); r.box.At(0, 0, 0, 0); r.box.Add(r.veil); } else root.Insert(at, r.box);
                r.box.Add(r.all); r.all.AddToClassList("slip"); if (r.from != "pop") r.all.AddToClassList(r.from); VisualElement a = r.all, v = r.veil; a.schedule.Execute(() => { a.AddToClassList("now"); v?.AddToClassList("now"); }).StartingIn(30);
            }
            bool low = (kind == "v" || kind == "w" || kind == "g" || kind == "d" && W > H) && y + H > h - 3; float more = low ? 26 : 0; r.all.At(x, y, w: W, h: H + more);
            if (r.look != q[4] + q[5] + low) { r.look = q[4] + q[5] + low; r.all.Q("coat")?.RemoveFromHierarchy(); if (coat && kind != "h") { VisualElement c = Skin.Under(r.all, kind == "n" ? Skin.Pill : Skin.Cut(kind == "d" ? Skin.Glass : Skin.Panel, kind == "d" ? 20 : Mathf.Clamp(N(q[5]), 14, 24))); c.name = "coat"; r.all.pickingMode = kind == "n" ? PickingMode.Ignore : PickingMode.Position; } }
            if (r.all.inside == null) { r.all.inside = new VisualElement { pickingMode = PickingMode.Ignore }; r.all.inside.At(0, 0, 0, 0); r.all.Add(r.all.inside); }
            if (cut >= 0) Sync(r.all.inside, Read(one, cut + 1), false);
        }
    }
    void Leave(string name)
    {
        if (!regions.TryGetValue(name, out Region r)) return; regions.Remove(name); r.all.RemoveFromClassList("now"); r.veil?.RemoveFromClassList("now"); r.box.pickingMode = PickingMode.Ignore; r.box.SetEnabled(false); r.all.pickingMode = PickingMode.Ignore; if (r.veil != null) r.veil.pickingMode = PickingMode.Ignore; VisualElement b = r.box; b.schedule.Execute(() => b.RemoveFromHierarchy()).StartingIn(240);
    }

    // ---- reading
    static float N(string s) => float.TryParse(s, NumberStyles.Float, CultureInfo.InvariantCulture, out float v) ? v : 0;
    static List<Node> Read(string t, int at)
    {
        var top = new List<Node>(); var open = new List<Node>(); if (at >= t.Length) return top;
        foreach (string row in t.Substring(at).Split(Row))
        {
            string[] f = row.Split(Field); if (f.Length < 7) continue; int d = Mathf.Min((int)N(f[0]), open.Count); var n = new Node { kind = f[1][0], x = N(f[2]), y = N(f[3]), w = N(f[4]), h = N(f[5]), f = f }; open.RemoveRange(d, open.Count - d); (d == 0 ? top : open[d - 1].kids).Add(n); open.Add(n);
        }
        var b = new StringBuilder(); foreach (Node n in top) Sign(n, b); return top;
    }
    // What a part says and shows, without where it stands: two that say the same are the same part.
    static string Sign(Node n, StringBuilder b)
    {
        foreach (Node k in n.kids) Sign(k, b); b.Clear(); b.Append(n.kind); int last = n.kind == 's' ? 9 : n.kind == 'r' ? 7 : n.f.Length; for (int i = 4; i < last; i++) b.Append(n.f[i]).Append('|'); if (n.kind != 's') foreach (Node k in n.kids) b.Append(k.f[2]).Append(',').Append(k.f[3]).Append(',').Append(k.sign).Append(';'); return n.sign = b.ToString();
    }

    // ---- putting up
    void Sync(VisualElement into, List<Node> now, bool light)
    {
        var old = new Dictionary<string, Queue<Part>>(); var lists = new Dictionary<string, Part>(); var gone = new HashSet<VisualElement>();
        foreach (VisualElement e in into.Children()) if (e is Part p) { gone.Add(p); if (p.node.kind == 's') lists[p.node.f[6]] = p; else { if (!old.TryGetValue(p.sign, out Queue<Part> q)) old[p.sign] = q = new Queue<Part>(); q.Enqueue(p); } }
        int at = 0; foreach (Node n in now)
        {
            Part p = null; if (n.kind == 's') { if (lists.TryGetValue(n.f[6], out p)) lists.Remove(n.f[6]); } else if (old.TryGetValue(n.sign, out Queue<Part> q) && q.Count > 0) p = q.Dequeue();
            if (p != null) { gone.Remove(p); p.node = n; if (n.kind == 's') List(p, light); } else { p = Build(n, light); p.sign = n.sign; p.node = n; }
            Put(p, n); if (at >= into.childCount || into[at] != p) into.Insert(Mathf.Min(at, into.childCount), p); at++;
        }
        foreach (VisualElement e in gone) e.RemoveFromHierarchy();
    }
    static void Put(Part p, Node n) { p.style.left = n.kind == 't' && n.f[9] == "0" ? n.x - 14 : n.x; p.style.top = n.y; }
    static bool Tight(Node n) => n.f[9] == "1";

    Part Build(Node n, bool light)
    {
        var p = new Part { pickingMode = PickingMode.Ignore }; p.style.position = Position.Absolute; p.style.width = n.w; p.style.height = n.h;
        switch (n.kind) { case 'b': Plate(p, n, light); break; case 't': Word(p, n, light); break; case 'g': Sign(p, n, light); break; case 'p': Picture(p, n); break; case 'c': Pics.Show(p, "live:" + name + "/" + n.f[6], n.w, n.h); p.style.borderTopLeftRadius = p.style.borderTopRightRadius = p.style.borderBottomLeftRadius = p.style.borderBottomRightRadius = 12; break; case 'i': Written(p, n); break; case 'r': Slider(p, n); break; case 'k': Tick(p, n); break; case 's': p.node = n; List(p, light); break; }
        return p;
    }

    static Skin.Look Of(string n)
    {
        switch (n) { case "gold": return Skin.Gold; case "chosen": return Skin.Chosen; case "rose": return Skin.Rose; case "jade": return Skin.Jade; case "plum": return Skin.Plum; case "card": return Skin.Card; case "cardOn": return Skin.CardOn; case "pill": return Skin.Pill; case "dot": return Skin.Dot; case "spark": return Skin.Spark; case "leaf": return Skin.Leaf; case "dark": return Skin.Dark; case "bar": return Skin.Bar; default: return Skin.Well; }
    }
    static bool Bright(string look) => look == "gold" || look == "chosen" || look == "card" || look == "cardOn" || look == "spark";
    // depth, kind, place, plate, name to press, corners, state, how solid
    void Plate(Part p, Node n, bool light)
    {
        string look = n.f[6], key = n.f[7], state = n.f[9]; bool press = key.Length > 0, shut = state.Contains("d"); float round = N(n.f[8]), solid = N(n.f[10]);
        // The small sign that something is new: too small for a plate.
        if ((look == "dot" || look == "spark") && n.h < 15 && n.w < 15) { p.style.backgroundColor = Skin.Hue(look == "dot" ? 0xFFFF4D74 : 0xFFFFC23D); p.style.borderTopLeftRadius = p.style.borderTopRightRadius = p.style.borderBottomLeftRadius = p.style.borderBottomRightRadius = n.h / 2; p.style.borderLeftWidth = p.style.borderRightWidth = p.style.borderTopWidth = p.style.borderBottomWidth = 1.5f; p.style.borderLeftColor = p.style.borderRightColor = p.style.borderTopColor = p.style.borderBottomColor = Color.white; }
        else if (look.Length > 0)
        {
            bool tint = look.StartsWith("tint"); Skin.Look k = tint ? Skin.Tint(uint.Parse(look.Substring(4))) : Of(look); bool small = n.h < 31; float most = (n.h - (small ? 0 : k.thick)) / 2 - .5f, r = look == "bar" || look == "dark" ? n.h / 2 : small ? most : look == "pill" && press ? Mathf.Clamp(round, 15, 23) : Mathf.Clamp(round < 3 ? 12 : round, 9, 18); float thick = small ? 0 : k.thick;
            Skin.Under(p, Skin.Cut(k, Mathf.Min(r, most), thick)); p.up = thick / 2; light = Bright(look);
        }
        if (press) { p.name = key; p.pickingMode = PickingMode.Position; p.AddToClassList("press"); if (n.w > 250 && n.h > 90) p.AddToClassList("still"); if (!shut) p.AddManipulator(new Clickable(() => { if (p.enabledInHierarchy) Say(p.name); })); }
        if (shut) p.AddToClassList("off"); else if (solid < .97f) p.style.opacity = solid;
        p.inside = new VisualElement { pickingMode = PickingMode.Ignore }; p.inside.At(0, -p.up, w: n.w, h: n.h); if (press && state.Contains("c")) p.inside.style.overflow = Overflow.Hidden; p.Add(p.inside); Sync(p.inside, n.kids, light);
    }

    // The page says a colour for its own grounds. Here grounds are others, so of a colour only its kind is kept: plain words,
    // quiet words, or a word that is green, red or gold on purpose.
    static Color Hue(uint c, bool light, bool strong)
    {
        Color v = Skin.Hue(c | 0xFF000000); Color.RGBToHSV(v, out float h, out float s, out float l); bool plain = s < .3f || h > .6f && h < .86f || l < .25f || s < .5f && h < .16f;
        if (plain) return Skin.Hue(light ? strong || l < .42f ? Make.Ink : 0xFF6A4FA8 : strong ? Make.Cream : Make.Soft);
        return light ? Color.HSVToRGB(h, Mathf.Max(s, .75f), Mathf.Min(l, .58f)) : Color.HSVToRGB(h, Mathf.Min(s, .48f), 1);
    }
    // depth, kind, place, size, weight, colour, whether it is cut, words
    void Word(Part p, Node n, bool light)
    {
        float size = N(n.f[6]), weight = N(n.f[7]); uint.TryParse(n.f[8], out uint c); bool tight = Tight(n), head = size >= 18.5f; Label l = Make.Text(n.f[10], size, Make.Ink, head ? Make.title : weight >= 650 ? Make.strong : Make.words, tight || n.f[9] == "2" ? TextAnchor.MiddleLeft : TextAnchor.MiddleCenter); l.At(0, 0, 0, 0); l.style.color = Hue(c, light, weight >= 750 || size >= 16);
        if (!light) l.style.textShadow = new TextShadow { offset = new Vector2(0, 1), blurRadius = 1.5f, color = new Color(.08f, .04f, .22f, .75f) }; if (tight) l.Dots(); else p.style.width = n.w + 28; p.Add(l);
    }
    void Sign(Part p, Node n, bool light) { Pics.Show(p, n.f[6], n.w, n.h); uint.TryParse(n.f[7], out uint c); if (c != 0) p.style.unityBackgroundImageTintColor = Hue(c, light, true); }
    // depth, kind, place, file, how it fits, size of the whole, where it lies, corners
    static void Picture(Part p, Node n)
    {
        string file = n.f[6], fit = n.f[7]; if (file.Length == 0) return; p.AddToClassList("fade"); float r = Mathf.Min(N(n.f[14]), n.w / 2, n.h / 2); p.style.borderTopLeftRadius = p.style.borderTopRightRadius = p.style.borderBottomLeftRadius = p.style.borderBottomRightRadius = r;
        if (fit == "size") Pics.Piece(p, file, n.w, n.h, N(n.f[8]), N(n.f[9]), N(n.f[10]), N(n.f[11]), N(n.f[12]), N(n.f[13])); else Pics.Show(p, file, n.w, n.h, 1, 1, 0, fit == "cover"); if (p.style.backgroundImage.keyword == StyleKeyword.Undefined && p.style.backgroundImage.value.texture != null) p.AddToClassList("seen");
    }
    // depth, kind, place, name, size, whether it is being written in, what stands there, what it asks for
    void Written(Part p, Node n)
    {
        VisualElement f = Make.Field(new Make.Line { key = n.f[6], value = n.f[9], hint = n.f[10], on = n.f[8] == "1" }, Say, n.h < 47); f.At(0, 0, 0, 0); p.Add(f);
    }

    // depth, kind, place, name, how far from 0 to 1
    void Slider(Part p, Node n)
    {
        string key = n.f[6]; float at = N(n.f[7]); p.pickingMode = PickingMode.Position; var bar = new Make.Bar(10); bar.At(4, n.h / 2 - 5, 4, h: 10); p.Add(bar); VisualElement knob = Make.Box(); knob.style.position = Position.Absolute; knob.style.width = knob.style.height = 28; knob.style.top = n.h / 2 - 14; Skin.Under(knob, Skin.Cut(Skin.Gold, 13, 2)); p.Add(knob); bool held = false;
        void Set(float v) { at = Mathf.Clamp01(v); bar.Set(at); knob.style.left = at * (n.w - 28); } Set(at);
        void To(Vector2 o, bool end) { Set((o.x - 14) / (n.w - 28)); Say("value:" + key + ":" + at.ToString("0.###", CultureInfo.InvariantCulture) + ":" + (end ? "1" : "0")); }
        p.RegisterCallback<PointerDownEvent>(e => { held = true; p.CapturePointer(e.pointerId); To(e.localPosition, false); e.StopPropagation(); }); p.RegisterCallback<PointerMoveEvent>(e => { if (held) { To(e.localPosition, false); e.StopPropagation(); } }); p.RegisterCallback<PointerUpEvent>(e => { if (!held) return; held = false; p.ReleasePointer(e.pointerId); To(e.localPosition, true); });
    }
    void Tick(Part p, Node n)
    {
        bool on = n.f[7] == "1"; p.name = n.f[6]; p.pickingMode = PickingMode.Position; p.AddToClassList("press"); p.AddManipulator(new Clickable(() => Say(p.name))); float z = Mathf.Min(26, Mathf.Max(20, n.h)); VisualElement box = Make.Box().At(0, (n.h - z) / 2, w: z, h: z); box.style.alignItems = Align.Center; box.style.justifyContent = Justify.Center; Skin.Under(box, on ? Skin.Chosen : Skin.Well); if (on) Skin.Sign("tick", z * .75f, 0xFF4A2704).In(box); p.Add(box);
    }

    // ---- a list that is pulled: only what is near the eye exists
    sealed class Long { public ScrollView view; public readonly Dictionary<Node, Part> up = new Dictionary<Node, Part>(); public List<Node> all; public bool light; public Vector2 told, asked; public bool due; }
    void List(Part p, bool light)
    {
        // depth, kind, place, name, size of what is in it, how far it is pulled
        Node n = p.node; float cw = N(n.f[7]), ch = N(n.f[8]); var ask = new Vector2(N(n.f[9]), N(n.f[10])); p.style.width = n.w; p.style.height = n.h; var l = p.userData as Long;
        if (l == null)
        {
            l = new Long { view = Make.Scroll(cw > n.w + 1 && ch <= n.h + 1), told = ask, asked = ask }; if (cw > n.w + 1 && ch > n.h + 1) l.view.mode = ScrollViewMode.VerticalAndHorizontal; p.userData = l; l.view.At(0, 0, 0, 0); p.Add(l.view); l.view.contentContainer.pickingMode = PickingMode.Position; Long me = l; Part on = p;
            void Moved(float v) { InSight(on, me); if (me.due) return; me.due = true; me.view.schedule.Execute(() => { me.due = false; Vector2 o = me.view.scrollOffset; if ((o - me.told).sqrMagnitude < .5f) return; me.told = o; Say("scroll:" + on.node.f[6] + ":" + S(o.x) + ":" + S(o.y)); }).StartingIn(140); }
            l.view.verticalScroller.valueChanged += Moved; l.view.horizontalScroller.valueChanged += Moved; if (ask != Vector2.zero) me.view.schedule.Execute(() => { me.view.scrollOffset = ask; InSight(on, me); }).StartingIn(30);
        }
        // The page moved the list itself, for instance to what was just chosen.
        else if ((ask - l.asked).sqrMagnitude > 1) { l.asked = ask; if ((ask - l.told).sqrMagnitude > 4) { l.told = ask; Long me = l; me.view.schedule.Execute(() => me.view.scrollOffset = ask).StartingIn(20); } }
        l.view.contentContainer.style.width = cw; l.view.contentContainer.style.height = ch; l.light = light;
        // What is the same stays up.
        var had = new Dictionary<string, Queue<Part>>(); foreach (Part o in l.up.Values) { if (!had.TryGetValue(o.sign, out Queue<Part> q)) had[o.sign] = q = new Queue<Part>(); q.Enqueue(o); } l.up.Clear(); l.all = n.kids;
        foreach (Node k in n.kids) if (k.kind != 's' && had.TryGetValue(k.sign, out Queue<Part> q) && q.Count > 0) { Part o = q.Dequeue(); o.node = k; l.up[k] = o; Put(o, k); }
        foreach (Queue<Part> q in had.Values) foreach (Part o in q) { Node same = o.node.kind == 's' ? n.kids.Find(k => k.kind == 's' && k.f[6] == o.node.f[6]) : null; if (same != null && !l.up.ContainsKey(same)) { o.node = same; l.up[same] = o; Put(o, same); List(o, light); } else o.RemoveFromHierarchy(); }
        InSight(p, l);
    }
    static string S(float v) => v.ToString("0.#", CultureInfo.InvariantCulture);
    void InSight(Part p, Long l)
    {
        Vector2 o = l.view.scrollOffset; if (float.IsNaN(o.x) || float.IsNaN(o.y)) o = Vector2.zero; Node n = p.node; float far = Mathf.Max(n.h, 320); int at = 0;
        foreach (Node k in l.all)
        {
            bool near = k.y < o.y + n.h + far && k.y + k.h > o.y - far && k.x < o.x + n.w + 240 && k.x + k.w > o.x - 240; l.up.TryGetValue(k, out Part e);
            if (near && e == null) { l.up[k] = e = Build(k, l.light); e.sign = k.sign; e.node = k; Put(e, k); l.view.contentContainer.Insert(Mathf.Min(at, l.view.contentContainer.childCount), e); } else if (!near && e != null && (k.y > o.y + n.h + far * 3 || k.y + k.h < o.y - far * 3)) { l.up.Remove(k); e.RemoveFromHierarchy(); e = null; }
            if (e != null) at++;
        }
    }
}
