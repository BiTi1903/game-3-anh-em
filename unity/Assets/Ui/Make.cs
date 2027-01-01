using System;
using UnityEngine;
using UnityEngine.UIElements;

// The parts every screen is put together from. One look for all of them: see Skin.cs.
public static class Make
{
    public static FontDefinition words, strong, title;
    public static void Open() { if (words.font != null) return; words = FontDefinition.FromFont(Resources.Load<Font>("Ui/Words")); strong = FontDefinition.FromFont(Resources.Load<Font>("Ui/Strong")); title = FontDefinition.FromFont(Resources.Load<Font>("Ui/Title")); }
    public const uint Cream = 0xFFFFFDF5, Sand = 0xFFFFE6A8, Ink = 0xFF2F1D66, Soft = 0xFFD8CCFF;

    /** A box that never takes a finger by itself. */
    public static VisualElement Box(string cls = null, bool row = false) { var b = new VisualElement { pickingMode = PickingMode.Ignore }; if (row) { b.style.flexDirection = FlexDirection.Row; b.style.alignItems = Align.Center; } if (cls != null) foreach (string c in cls.Split(' ')) b.AddToClassList(c); return b; }
    public static T At<T>(this T e, float? left = null, float? top = null, float? right = null, float? bottom = null, float? w = null, float? h = null) where T : VisualElement
    {
        StyleLength L(float? v) => v.HasValue ? new StyleLength(v.Value) : new StyleLength(StyleKeyword.Auto); IStyle s = e.style; s.position = Position.Absolute; s.left = L(left); s.top = L(top); s.right = L(right); s.bottom = L(bottom); s.width = L(w); s.height = L(h); return e;
    }
    public static T In<T>(this T e, VisualElement into) where T : VisualElement { into.Add(e); return e; }
    public static T Pad<T>(this T e, float across, float along = 0) where T : VisualElement { e.style.paddingLeft = e.style.paddingRight = across; e.style.paddingTop = e.style.paddingBottom = along; return e; }
    public static void Shows(this VisualElement e, bool yes) => e.style.display = yes ? DisplayStyle.Flex : DisplayStyle.None;

    /** Words. Dark ones on light ground need no shade; light ones get a soft one, so that they read on any picture. */
    public static Label Text(string t, float size, uint colour = Cream, FontDefinition? font = null, TextAnchor at = TextAnchor.MiddleCenter)
    {
        var l = new Label(t) { pickingMode = PickingMode.Ignore, enableRichText = false }; IStyle s = l.style; s.fontSize = size; s.color = Skin.Hue(colour); s.unityFontDefinition = font ?? strong; s.unityTextAlign = at; s.paddingLeft = s.paddingRight = s.paddingTop = s.paddingBottom = 0; s.marginLeft = s.marginRight = s.marginTop = s.marginBottom = 0; s.whiteSpace = WhiteSpace.NoWrap;
        if ((colour >> 8 & 255) > 150) s.textShadow = new TextShadow { offset = new Vector2(0, 1), blurRadius = 1.5f, color = new Color(.08f, .04f, .22f, .75f) }; return l;
    }
    /** Words that end in dots when there is no room for all of them. */
    public static Label Dots(this Label l) { l.style.overflow = Overflow.Hidden; l.style.textOverflow = TextOverflow.Ellipsis; l.style.flexShrink = 1; l.style.minWidth = 0; return l; }
    public static Label Wraps(this Label l) { l.style.whiteSpace = WhiteSpace.Normal; return l; }

    /** Anything that can be pressed. `name` is what the page is told. */
    public static VisualElement Press(string name, Action<string> say) { var b = new VisualElement { name = name, pickingMode = PickingMode.Position }; b.AddToClassList("press"); b.AddManipulator(new Clickable(() => { if (b.enabledInHierarchy) say(b.name); })); return b; }
    public static VisualElement Button(string name, string text, Skin.Look look, Action<string> say, float size = 16, float high = 44)
    {
        VisualElement b = Press(name, say); b.style.height = high; b.style.flexDirection = FlexDirection.Row; b.style.alignItems = Align.Center; b.style.justifyContent = Justify.Center; b.style.flexShrink = 0; b.Pad(16); b.style.paddingBottom = look.thick; Skin.Under(b, look);
        bool light = look == Skin.Gold || look == Skin.Milk; Text(text, size, light ? 0xFF4A2704 : Cream).In(b).name = "text"; return b;
    }
    /** A round sign. */
    public static VisualElement Round(string name, string sign, Action<string> say, float size = 46) { VisualElement b = Press(name, say); b.style.width = b.style.height = size; b.style.alignItems = Align.Center; b.style.justifyContent = Justify.Center; b.style.paddingBottom = 3; b.style.flexShrink = 0; Skin.Under(b, Skin.Round); if (sign != null) Skin.Sign(sign, size * .5f).In(b); return b; }
    /** The small count on a corner. */
    public static VisualElement Mark(VisualElement on, float right = -5, float top = -5) { VisualElement l = Box(); l.name = "mark"; l.At(right: right, top: top, h: 21).Pad(5); l.style.minWidth = 21; l.style.alignItems = Align.Center; l.style.justifyContent = Justify.Center; Skin.Under(l, Skin.Dot); Label t = Text("", 12.5f).In(l); t.name = "count"; t.style.textShadow = StyleKeyword.None; on.Add(l); l.Shows(false); return l; }
    public static void Set(this VisualElement mark, string t, bool gold = false) { mark.Shows(!string.IsNullOrEmpty(t)); Label l = mark.Q<Label>("count"); l.text = t; Skin.Wear(mark.Q("skin"), gold ? Skin.Spark : Skin.Dot); l.style.color = Skin.Hue(gold ? 0xFF4A2704 : Cream); }
    /** How far something is, from 0 to 1. */
    public sealed class Bar : VisualElement
    {
        readonly VisualElement full; float at;
        public Bar(float high) { pickingMode = PickingMode.Ignore; style.height = high; Skin.Under(this, Skin.Dark); full = Box(); full.style.height = high; full.style.minWidth = high; full.In(this); Skin.Under(full, Skin.Bar); Set(0); }
        public void Set(float v) { at = Mathf.Clamp01(v); full.Shows(at > 0); full.style.width = Length.Percent(at * 100); }
    }
    /** A list of any length: only the rows in sight exist. */
    public static ListView Rows(System.Collections.IList of, float high, Func<VisualElement> make, Action<VisualElement, int> fill) { var l = new ListView(of, high, make, fill) { selectionType = SelectionType.None, virtualizationMethod = CollectionVirtualizationMethod.FixedHeight }; l.AddToClassList("list"); ScrollView pull = l.Q<ScrollView>(); pull.verticalScrollerVisibility = pull.horizontalScrollerVisibility = ScrollerVisibility.Hidden; pull.touchScrollBehavior = ScrollView.TouchScrollBehavior.Elastic; l.style.flexGrow = 1; l.style.minHeight = 0; return l; }
    /** A window over the whole screen: title, way out and room for what belongs in it. */
    public static VisualElement Window(string title, Action<string> say, out VisualElement body)
    {
        VisualElement w = Box("fromLow"); w.pickingMode = PickingMode.Position; Skin.Under(w, Skin.Glass); VisualElement head = Box(null, true).In(w); head.style.height = 54; head.style.flexShrink = 0; head.Pad(16); Label t = Text(title, 20, Cream, Make.title, TextAnchor.MiddleLeft).Dots(); t.name = "title"; t.style.flexGrow = 1; t.In(head); Round("close", "close", say, 42).In(head);
        body = Box().In(w); body.style.flexGrow = 1; body.style.minHeight = 0; body.Pad(12, 0); body.style.paddingBottom = 14; return w;
    }

    // ---- where something is written -----------------------------------------------------------
    /** One line the player writes. The keyboard writes into a field of the page; this shows what stands there. */
    [Serializable] public class Line { public string key, label, value, hint; public int count, caret; public bool pin, shown, on, eye; }
    /** Lays out a line: words in one box, a number of six digits in six. */
    public static VisualElement Field(Line f, Action<string> say, bool low = false)
    {
        VisualElement all = Box(); all.name = "line-" + f.key; if (!string.IsNullOrEmpty(f.label)) { Label t = Text(f.label, 14, Soft, words, TextAnchor.MiddleLeft).In(all); t.style.marginBottom = low ? 3 : 5; t.style.marginLeft = 4; }
        VisualElement box = Press(f.key, say).In(all); box.RemoveFromClassList("press"); box.AddToClassList("press"); box.AddToClassList("still"); float high = low ? 42 : 48; box.style.height = high; box.style.flexDirection = FlexDirection.Row; box.style.alignItems = Align.Center;
        if (!f.pin) { Skin.Under(box, f.on ? Skin.WellOn : Skin.Well); box.Pad(14); Label t = Text(f.value, 17, Cream, null, TextAnchor.MiddleLeft).Dots().In(box); t.name = "text"; if (string.IsNullOrEmpty(f.value) && !f.on) { t.text = f.hint ?? ""; t.style.color = Skin.Hue(0xFF9C8CCB); } if (f.on) Caret(box); return all; }
        for (int i = 0; i < 6; i++) { VisualElement one = Box().In(box); one.style.flexGrow = 1; one.style.flexBasis = 0; one.style.height = high; one.style.marginRight = i < 5 ? 7 : 0; one.style.alignItems = Align.Center; one.style.justifyContent = Justify.Center; bool here = f.on && i == Mathf.Min(f.count, 5); Skin.Under(one, here ? Skin.WellOn : Skin.Well); if (i < f.count) { if (f.shown && i < f.value.Length) Text(f.value[i].ToString(), 20).In(one); else { VisualElement dot = Box().In(one); dot.style.width = dot.style.height = 13; Skin.Under(dot, Skin.Bead); } } else if (here) Caret(one); }
        if (f.eye) { VisualElement eye = Press("eye:" + f.key, say).In(box); eye.style.width = 44; eye.style.height = high; eye.style.marginLeft = 2; eye.style.marginRight = -8; eye.style.alignItems = Align.Center; eye.style.justifyContent = Justify.Center; Skin.Sign(f.shown ? "hide" : "show", 24, Sand).In(eye); } return all;
    }
    static void Caret(VisualElement on) { VisualElement c = Box().In(on); c.style.width = 2; c.style.height = 22; c.style.marginLeft = 1; c.style.backgroundColor = Skin.Hue(Sand); c.schedule.Execute(() => c.style.opacity = c.style.opacity.value > .5f || c.style.opacity.keyword == StyleKeyword.Null ? 0 : 1).Every(530); }
    public static VisualElement Tick(string name, string text, bool on, Action<string> say) { VisualElement b = Press(name, say); b.style.flexDirection = FlexDirection.Row; b.style.alignItems = Align.Center; b.style.height = 44; VisualElement box = Box().In(b); box.style.width = box.style.height = 24; box.style.alignItems = Align.Center; box.style.justifyContent = Justify.Center; Skin.Under(box, on ? Skin.Chosen : Skin.Well); if (on) Skin.Sign("tick", 18, 0xFF4A2704).In(box); Label t = Text(text, 14.5f, Cream, words).In(b); t.style.marginLeft = 9; return b; }
    /** Words that can be pressed. */
    public static VisualElement Link(string name, string text, Action<string> say, uint colour = Sand, float size = 14.5f) { VisualElement b = Press(name, say); b.style.height = 44; b.style.justifyContent = Justify.Center; b.style.alignItems = Align.Center; b.Pad(4); Text(text, size, colour).In(b); return b; }

    /** A choice among a few: a picture over a word, side by side. */
    [Serializable] public class Choice { public string key, text, pic; public int at = -1; public bool on; }
    public static VisualElement Tabs(Choice[] of, Action<string> say, float high = 56, float pic = 26, float size = 12.5f, bool beside = false)
    {
        VisualElement bar = Box(null, true); bar.style.height = high; bar.style.flexShrink = 0; Skin.Under(bar, Skin.Well); bar.Pad(3);
        foreach (Choice c in of)
        {
            VisualElement b = Press(c.key, say).In(bar); b.style.flexGrow = 1; if (of.Length < 6) b.style.flexBasis = 0; b.style.height = high - 6; b.style.alignItems = Align.Center; b.style.justifyContent = Justify.Center; if (beside) b.style.flexDirection = FlexDirection.Row; if (c.on) { Skin.Under(b, Skin.Chosen); b.style.marginTop = -1; }
            if (!string.IsNullOrEmpty(c.pic)) { VisualElement p = Box().In(b); p.style.width = p.style.height = pic; if (beside) p.style.marginRight = 5; Pics.Show(p, c.pic, pic, pic, c.at >= 0 ? 4 : 1, c.at >= 0 ? 4 : 1, Mathf.Max(0, c.at)); } Label t = Text(c.text, size, c.on ? 0xFF4A2704 : Cream).In(b); if (c.on) t.style.textShadow = StyleKeyword.None;
        }
        return bar;
    }
    /** What does not fit is pulled along. */
    public static ScrollView Scroll(bool across = false) { var s = new ScrollView(across ? ScrollViewMode.Horizontal : ScrollViewMode.Vertical) { touchScrollBehavior = ScrollView.TouchScrollBehavior.Elastic, horizontalScrollerVisibility = ScrollerVisibility.Hidden, verticalScrollerVisibility = ScrollerVisibility.Hidden }; s.style.minHeight = 0; return s; }
}
