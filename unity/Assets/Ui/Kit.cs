using System;
using UnityEngine;
using UnityEngine.UIElements;

// The parts every screen is put together from. One look for all of them: see Skin.cs.
public static class Kit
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
    public static Label Mark(VisualElement on, float right = -5, float top = -5) { Label l = Text("", 12); l.name = "mark"; l.At(right: right, top: top, h: 20).Pad(5); l.style.minWidth = 20; Skin.Under(l, Skin.Dot); l.style.textShadow = StyleKeyword.None; on.Add(l); l.Shows(false); return l; }
    public static void Set(this Label mark, string t, bool gold = false) { mark.Shows(!string.IsNullOrEmpty(t)); mark.text = t; Skin.Wear(mark.Q("skin"), gold ? Skin.Spark : Skin.Dot); mark.style.color = Skin.Hue(gold ? 0xFF4A2704 : Cream); }
    /** How far something is, from 0 to 1. */
    public sealed class Bar : VisualElement
    {
        readonly VisualElement full; float at;
        public Bar(float high) { pickingMode = PickingMode.Ignore; style.height = high; Skin.Under(this, Skin.Dark); full = Box(); full.style.height = high; full.style.minWidth = high; full.In(this); Skin.Under(full, Skin.Bar); Set(0); }
        public void Set(float v) { at = Mathf.Clamp01(v); full.Shows(at > 0); full.style.width = Length.Percent(at * 100); }
    }
    /** A list of any length: only the rows in sight exist. */
    public static ListView Rows(System.Collections.IList of, float high, Func<VisualElement> make, Action<VisualElement, int> fill) { var l = new ListView(of, high, make, fill) { selectionType = SelectionType.None, virtualizationMethod = CollectionVirtualizationMethod.FixedHeight }; l.AddToClassList("list"); l.style.flexGrow = 1; l.style.minHeight = 0; return l; }
    /** A window over the whole screen: title, way out and room for what belongs in it. */
    public static VisualElement Window(string title, Action<string> say, out VisualElement body)
    {
        VisualElement w = Box("fromLow"); w.pickingMode = PickingMode.Position; Skin.Under(w, Skin.Glass); VisualElement head = Box(null, true).In(w); head.style.height = 54; head.style.flexShrink = 0; head.Pad(16); Label t = Text(title, 20, Cream, Kit.title, TextAnchor.MiddleLeft).Dots(); t.name = "title"; t.style.flexGrow = 1; t.In(head); Round("close", "close", say, 42).In(head);
        body = Box().In(w); body.style.flexGrow = 1; body.style.minHeight = 0; body.Pad(12, 0); body.style.paddingBottom = 14; return w;
    }
}
