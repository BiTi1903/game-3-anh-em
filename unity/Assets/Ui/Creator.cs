using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UIElements;

// Making a player. The character is a 3D view of the page behind this screen: what nobody presses here turns it.
// public/unity-gate.js fills it.
public sealed class Creator : Ui.Face
{
    [Serializable] class Thing { public string key, text, pic, paint; public bool on; }
    [Serializable] class Part { public string title, value, kind; public Thing[] things; }
    [Serializable] class State { public string title, step, warn, next, shown; public bool back; public Make.Line name; public Make.Choice[] who, tabs, views; public Part[] parts; }
    State now; float w, h; Phone.Room safe; VisualElement panel; ScrollView list; string listed;

    public override void Lay(float w, float h, Phone.Room safe) { this.w = w; this.h = h; this.safe = safe; listed = null; if (now != null) Build(); }
    public override void Tell(string t) { now = JsonUtility.FromJson<State>(t); Build(); }

    /** How much of a tall screen the panel takes. The page keeps the rest for the character, see unity-gate.js. */
    public const float Share = .47f;
    void Build()
    {
        bool tall = h > w; float at = list?.scrollOffset.y ?? 0; string what = ""; foreach (Make.Choice c in now.tabs) if (c.on) what = c.key; foreach (Make.Choice c in now.who) if (c.on) what += c.key; bool same = what == listed; listed = what;
        Clear(); VisualElement head = Make.Box("fromTop", true).At(safe.left + 12, safe.top + 8, tall ? safe.right + 12 : w * .46f).In(root); if (now.back) Make.Round("back", "back", Say, 46).In(head); Label title = Make.Text(now.title, 23, font: Make.title, at: TextAnchor.MiddleLeft).In(head); title.style.marginLeft = now.back ? 12 : 4; title.style.flexGrow = 1; if (!string.IsNullOrEmpty(now.step)) { VisualElement step = Make.Box().In(head); step.Pad(12, 5); Skin.Under(step, Skin.Pill); Make.Text(now.step, 14, Make.Sand).In(step); }
        // ---- from where one looks
        float up = safe.top + 74; for (int i = 0; i < now.views.Length; i++) { Make.Choice v = now.views[i]; bool left = i < 3; VisualElement b = Make.Round(v.key, null, Say, 44); b.AddToClassList(left ? "fromLeft" : "fromRight"); if (v.on) Skin.Wear(b.Q("skin"), Skin.RoundOn); VisualElement p = Make.Box().In(b); p.style.width = p.style.height = 25; Pics.Show(p, v.pic, 25, 25); if (left) b.At(safe.left + 12, up + i * 54, w: 44, h: 44); else b.At(tall ? null : w * .46f - 56, up + (i - 3) * 54, tall ? safe.right + 12 : null, w: 44, h: 44); b.In(root); }
        // ---- what can be chosen
        float low = Mathf.Max(board, safe.bottom) + 8; bool types = board > 0; panel = Make.Box("fromLow").In(root); panel.pickingMode = PickingMode.Position; Skin.Under(panel, Skin.Glass); panel.Pad(13, 12); if (tall) panel.At(safe.left + 8, types ? null : h * (1 - Share), safe.right + 8, low); else panel.At(w * .48f, safe.top + 8, safe.right + 10, low);
        VisualElement first = Make.Box(null, true).In(panel); first.style.flexShrink = 0; VisualElement name = Make.Field(now.name, Say, true).In(first); name.style.flexGrow = 1; name.style.flexBasis = 0; VisualElement who = Make.Tabs(now.who, Say, 44, 26, 14.5f, true).In(first); who.style.width = 168; who.style.marginLeft = 10;
        if (!string.IsNullOrEmpty(now.warn)) { Label warn = Make.Text(now.warn, 14, 0xFFFFC2CF).Wraps().In(panel); warn.style.marginTop = 6; } if (types) return;
        VisualElement tabs = Make.Tabs(now.tabs, Say, tall ? 56 : 50, 25, w < 372 ? 11.5f : 12.5f).In(panel); tabs.style.marginTop = 9; tabs.style.marginBottom = 7;
        list = Make.Scroll().In(panel); list.style.flexGrow = 1; float room = (tall ? w - safe.left - safe.right - 16 : w * .52f - safe.right - 10) - 26;
        foreach (Part p in now.parts)
        {
            VisualElement line = Make.Box(null, true).In(list); line.style.marginTop = 3; line.style.marginBottom = 4; line.Pad(3); Make.Text(p.title, 14.5f, Make.Cream, at: TextAnchor.MiddleLeft).In(line).style.flexGrow = 1; Make.Text(p.value, 14, Make.Sand, Make.words).In(line);
            VisualElement grid = Make.Box(null, true).In(list); grid.style.flexWrap = Wrap.Wrap; grid.style.marginBottom = 8; bool ink = p.kind == "ink"; int across = ink ? Mathf.FloorToInt(room / 50) : p.kind == "skin" ? 4 : Mathf.Max(4, Mathf.FloorToInt(room / 86)); float one = Mathf.Floor(room / across * 10) / 10;
            foreach (Thing t in p.things)
            {
                VisualElement b = Make.Press(t.key, Say).In(grid); b.style.width = one - 6; b.style.marginLeft = b.style.marginRight = 3; b.style.marginBottom = 7; b.style.alignItems = Align.Center; b.style.justifyContent = Justify.Center;
                if (ink) { b.style.height = 42; VisualElement o = Make.Box().In(b); o.style.width = o.style.height = 38; Ink(o, t.paint, t.on, 19); continue; }
                Skin.Under(b, t.on ? Skin.CardOn : Skin.Card); if (p.kind == "skin") { b.style.height = 54; b.style.paddingBottom = 3; VisualElement o = Make.Box().In(b); o.style.width = one - 20; o.style.height = 22; Ink(o, t.paint, t.on, 8); Label l = Make.Text(t.text, 13, Make.Ink, Make.words).In(b); l.style.marginTop = 2; continue; }
                b.style.height = one - 6; VisualElement pic = Make.Box("fade").In(b); pic.style.width = pic.style.height = one - 16; Pics.Show(pic, t.pic, one, one);
            }
        }
        if (same && at > 0) { ScrollView l = list; l.schedule.Execute(() => l.scrollOffset = new Vector2(0, at)).StartingIn(1); }
        VisualElement go = Make.Button("next", now.next, Skin.Gold, Say, 19, 52).In(panel); go.style.marginTop = 8;
    }
    public static void Ink(VisualElement o, string paint, bool on, float r)
    {
        IStyle s = o.style; s.borderTopLeftRadius = s.borderTopRightRadius = s.borderBottomLeftRadius = s.borderBottomRightRadius = r; s.borderTopWidth = s.borderBottomWidth = s.borderLeftWidth = s.borderRightWidth = on && r > 10 ? 4 : 2; Color edge = Skin.Hue(on ? 0xFFFFC94A : 0xCCFFFFFF); s.borderTopColor = s.borderBottomColor = s.borderLeftColor = s.borderRightColor = edge;
        if (ColorUtility.TryParseHtmlString(paint, out Color c)) s.backgroundColor = c; else { s.backgroundColor = Color.white; s.alignItems = Align.Center; s.justifyContent = Justify.Center; Skin.Sign("close", 20, 0xFFCF5767).In(o); }
    }
}
