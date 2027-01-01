using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UIElements;

// The lobby: who plays, what they own, where they can go. The middle stays free for the character, which is a 3D view of
// the page, and a finger that meets nothing here goes on to it. public/unity-lobby.js fills it.
public sealed class Lobby : Ui.Face
{
    [Serializable] public class Mark { public string key, text, sub, mark, shut, pic; public int at = -1; public bool gold; }
    [Serializable] class State { public string name, face, level, coins, gems; public float full; public bool topup; public Mark[] places, dock, rail; public Mark goal; }
    State now = new State { places = new Mark[0], dock = new Mark[0], rail = new Mark[0] }; float w, h; Phone.Room safe; bool tall;
    VisualElement top, money, rail, dock, goal, face; Label name, level, coins, gems; Make.Bar bar; readonly List<VisualElement> places = new List<VisualElement>(); string shape;

    public override void Lay(float w, float h, Phone.Room safe) { this.w = w; this.h = h; this.safe = safe; tall = h > w; shape = null; if (now.name != null) Fill(); }
    public override void Tell(string t) { now = JsonUtility.FromJson<State>(t); Fill(); }
    // The parts are made again only when there are others than before; otherwise only what they say changes.
    void Fill()
    {
        string s = ""; foreach (Mark[] l in new[] { now.places, now.dock, now.rail }) { foreach (Mark m in l) s += m.key + (Is(m.shut) ? "!" : "") + (Is(m.pic) ? "" : "-") + ","; s += ";"; } s += Is(now.goal?.text); if (s != shape) { shape = s; Build(); } Words();
    }

    static bool Is(string t) => !string.IsNullOrEmpty(t);
    void Build()
    {
        Clear(); places.Clear(); float left = safe.left + 12, right = safe.right + 12, head = safe.top + 10; bool small = w < 372;
        // ---- who
        top = Make.Press("profile", Say); top.AddToClassList("fromTop"); top.In(root); float medal = 60, wide = tall ? Mathf.Min(w - left - right - (small ? 104 : 204), 210) : 210; top.At(left, head, w: wide, h: medal);
        VisualElement plate = Make.Box().At(medal * .5f, 7, 0, h: 46).In(top); Skin.Under(plate, Skin.Glass); VisualElement says = Make.Box().At(medal * .5f + 9, 5, 12, 5).In(plate); says.style.justifyContent = Justify.SpaceBetween;
        name = Make.Text("", 16, at: TextAnchor.MiddleLeft).Dots().In(says); VisualElement row = Make.Box(null, true).In(says); level = Make.Text("", 13, Make.Sand, at: TextAnchor.MiddleLeft).In(row); bar = new Make.Bar(7).In(row); bar.style.flexGrow = 1; bar.style.marginLeft = 7;
        VisualElement ring = Make.Box().At(0, 0, w: medal, h: medal).In(top); Skin.Under(ring, Medal); face = Make.Box().At(4, 4, w: medal - 8, h: medal - 8).In(ring); face.style.overflow = Overflow.Hidden; foreach (Action<StyleLength> f in new Action<StyleLength>[] { v => face.style.borderTopLeftRadius = v, v => face.style.borderTopRightRadius = v, v => face.style.borderBottomLeftRadius = v, v => face.style.borderBottomRightRadius = v }) f((medal - 8) / 2);
        // ---- what they own
        money = Make.Box("fromTop late1", !small).In(root); coins = Purse("wallet", "coin"); gems = Purse("gems", "gem"); if (small) money.style.alignItems = Align.FlexEnd;
        rail = Make.Box("fromRight late1", !tall).In(root); const float round = 46; float step = round + 9, railWide = now.rail.Length * step;
        if (tall) { money.At(right: right, top: head + (small ? -2 : 12)); rail.At(right: right, top: head + medal + (small ? 34 : 14), w: round); }
        else { rail.At(right: right, top: head + 7); money.At(right: right + railWide + 4, top: head + 12); }
        foreach (Mark m in now.rail) { VisualElement b = Make.Round(m.key, m.at >= 0 ? null : m.pic, Say, round).In(rail); if (m.at >= 0) { VisualElement p = Make.Box().In(b); p.style.width = p.style.height = 31; Pics.Show(p, m.pic, 31, 31, 4, 4, m.at); } if (tall) b.style.marginBottom = 9; else b.style.marginLeft = 9; Make.Mark(b); }
        // ---- the bar below
        float low = safe.bottom + 10, dockHigh = tall ? 76 : 68, dockWide = tall ? w - left - right : Mathf.Min(w * .46f, 92 * now.dock.Length); dock = Make.Box("fromLow", true).At(left, bottom: low, w: dockWide, h: dockHigh).In(root); Skin.Under(dock, Skin.Glass); dock.Pad(4); float art = tall ? 54 : 48;
        for (int i = 0; i < now.dock.Length; i++)
        {
            Mark m = now.dock[i]; VisualElement b = Make.Press(m.key, Say).In(dock); b.style.flexGrow = 1; b.style.flexBasis = 0; b.style.height = dockHigh; b.style.alignItems = Align.Center; b.style.justifyContent = Justify.FlexEnd;
            if (i > 0) { VisualElement line = Make.Box().At(-.5f, 18, w: 1, h: dockHigh - 34).In(b); line.style.backgroundColor = new Color(1, .9f, .7f, .22f); }
            VisualElement p = Make.Box().In(b); p.style.width = p.style.height = art; p.style.marginBottom = -2; if (m.at >= 0) Pics.Show(p, m.pic, art, art, 4, 4, m.at); else Pics.Show(p, m.pic, art, art); if (Is(m.shut)) p.style.unityBackgroundImageTintColor = new Color(.62f, .6f, .8f, .8f);
            Label t = Make.Text(m.text, Mathf.Min(tall && now.dock.Length > 4 || small ? 13 : 14.5f, dockWide / now.dock.Length / 5.6f)).In(b); t.style.marginBottom = 9; Make.Mark(b, 6, -2); if (Is(m.shut)) Shut(b, m.shut).At(right: 4, top: 4, h: 22);
        }
        // ---- what to do next
        goal = null;
        if (Is(now.goal?.text))
        {
            goal = Make.Press(now.goal.key, Say); goal.In(root); goal.AddToClassList("fromLow"); goal.AddToClassList("late1"); goal.style.flexDirection = FlexDirection.Row; goal.style.alignItems = Align.Center; Skin.Under(goal, Skin.Milk); float high = 52; goal.Pad(8); goal.style.paddingBottom = 3; goal.style.paddingLeft = 10;
            if (tall) goal.At(left, bottom: low + dockHigh + 16, right: right, h: high); else goal.At(right: right, bottom: low, w: Mathf.Min(w - left - right - dockWide - 16, 380), h: high);
            VisualElement gift = Make.Box().In(goal); gift.style.width = gift.style.height = 36; gift.style.flexShrink = 0; Pics.Show(gift, "art/stickers.webp", 36, 36, 4, 4, now.goal.gold ? 10 : 11); Label t = Make.Text("", 15, Make.Ink, at: TextAnchor.MiddleLeft).Dots(); t.name = "goalText"; t.style.flexGrow = 1; t.style.marginLeft = 9; t.style.marginRight = 8; t.In(goal);
            VisualElement go = Make.Box().In(goal); go.style.height = 36; go.style.justifyContent = Justify.Center; go.style.flexShrink = 0; go.Pad(15); go.style.paddingBottom = 4; Skin.Under(go, Skin.Gold); Make.Text("", 15, 0xFF4A2704).In(go).name = "goalGo";
        }
        // ---- where to go
        float sky = head + medal + 16, room = tall ? w - left - right - 56 : 0, size = tall ? Mathf.Min(room / 2 - 4, h * .2f, 170) : Mathf.Min(h * .42f, w * .2f, 200);
        for (int i = 0; i < now.places.Length; i++)
        {
            Mark m = now.places[i]; VisualElement b = Make.Press(m.key, Say); b.In(root); b.AddToClassList("pop"); b.AddToClassList("late" + (i + 1)); b.style.alignItems = Align.Center; places.Add(b);
            if (tall) b.At(left + i * (size + 8), sky + i * 14, w: size); else if (i == 0) b.At(left + 8, sky + 4, w: size); else b.At(right: right + 8 + (i - 1) * (size + 8), top: sky + 24, w: size);
            VisualElement p = Make.Box().In(b); p.style.width = size; p.style.height = size * .92f; Pics.Show(p, m.pic, size, size * .92f); if (Is(m.shut)) p.style.unityBackgroundImageTintColor = new Color(.6f, .58f, .8f, .85f);
            VisualElement sign = Make.Box().In(b); sign.style.marginTop = -size * .1f; sign.style.alignItems = Align.Center; sign.Pad(13, 5); sign.style.paddingBottom = 7; Skin.Under(sign, Skin.Glass); Make.Text(m.text, small ? 15 : 17, font: Make.title).In(sign); if (Is(m.sub)) Make.Text(m.sub, 12.5f, Make.Soft, Make.words).In(sign);
            Make.Mark(b, size * .16f, size * .12f); if (Is(m.shut)) Shut(b, m.shut).At(size * .5f - 34, size * .36f, w: 68, h: 24);
        }
    }
    static readonly Skin.Look Medal = new Skin.Look { name = "medal", top = 0xFFFFE9A6, bottom = 0xFFE09A2B, lip = 0xFF9A5A10, rim = 0xFFFFFBE6, edge = 0xFF3A1F66, round = 29, thick = 2, line = 1.2f, gloss = .3f };
    VisualElement Shut(VisualElement on, string t) { VisualElement s = Make.Box(null, true).In(on); s.style.justifyContent = Justify.Center; s.Pad(6); Skin.Under(s, Skin.Pill); Skin.Sign("lock", 13, Make.Sand).In(s); Label l = Make.Text(t, 12, Make.Sand).In(s); l.style.marginLeft = 3; return s; }
    Label Purse(string key, string sign)
    {
        VisualElement b = Make.Press(key, Say).In(money); b.style.height = 36; b.style.flexDirection = FlexDirection.Row; b.style.alignItems = Align.Center; b.style.paddingLeft = 6; b.style.paddingRight = 11; b.style.paddingBottom = 2; if (w < 372) b.style.marginBottom = 5; else b.style.marginLeft = 8; Skin.Under(b, Skin.Pill);
        Skin.Sign(sign, 25).In(b); Label l = Make.Text("", 15.5f).In(b); l.style.marginLeft = 5; if (key == "gems" && now.topup) { VisualElement p = Make.Box().In(b); p.style.width = p.style.height = 20; p.style.marginLeft = 6; p.style.marginRight = -5; p.style.alignItems = Align.Center; p.style.justifyContent = Justify.Center; Skin.Under(p, Skin.Spark); Skin.Sign("plus", 13, 0xFF4A2704).In(p); } return l;
    }

    void Words()
    {
        name.text = now.name; level.text = now.level; bar.Set(now.full); coins.text = now.coins; gems.text = now.gems; if (Is(now.face)) Pics.Show(face, now.face, 52, 52, fill: true);
        void Marks(Mark[] l, VisualElement of) { foreach (Mark m in l) of.Q(m.key)?.Q("mark")?.Set(m.mark, m.gold); } Marks(now.places, root); Marks(now.dock, dock); Marks(now.rail, rail);
        if (goal != null) { goal.Q<Label>("goalText").text = now.goal.text; goal.Q<Label>("goalGo").text = now.goal.sub; }
    }
}
