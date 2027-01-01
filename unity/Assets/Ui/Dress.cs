using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UIElements;

// The dressing room: the character above (a 3D view of the page, a finger beside the buttons turns it), the wardrobe
// below. Only the clothes in sight exist, however many there are. public/unity-dress.js fills it.
public sealed class Dress : Ui.Face
{
    [Serializable] class Tool { public string key, sign, pic; public bool on, left; }
    [Serializable] class Buy { public string key, text, sign; public bool coin, off; }
    [Serializable] class Thing { public string key, text, sub, pic, paint; public int at, rows; public bool coin, shut, own, worn, like, none; }
    [Serializable] class Menu { public string title; public Make.Choice[] of; }
    [Serializable] class State { public string title, coins, tag, tier, hint, filter, empty, chosen, shelf; public bool same; public Tool[] tools; public Make.Choice[] tabs, slots; public Buy[] buys; public Thing[] things; public Menu menu; }
    State now; Thing[] things = new Thing[0]; readonly List<int> rows = new List<int>(); float w, h; Phone.Room safe; int across; float cell, high; bool ink;
    VisualElement head, tools, tag, panel, tabs, slots, buys, menu; ScrollView rail; ListView list; string shelf, toolsSay, tabsSay, slotsSay, buysSay, menuSay; Label none;

    public override void Lay(float w, float h, Phone.Room safe) { this.w = w; this.h = h; this.safe = safe; if (now != null) { Build(); Fill(); } }
    public override void Tell(string t) { bool first = now == null; now = JsonUtility.FromJson<State>(t); if (!now.same) things = now.things ?? new Thing[0]; if (first || panel == null) Build(); Fill(); }
    public override void Gone() { Clear(); now = null; panel = null; things = new Thing[0]; shelf = null; Pics.Forget("art/fitting-"); }

    bool Tall => h > w;
    void Build()
    {
        Clear(); toolsSay = tabsSay = slotsSay = buysSay = menuSay = shelf = null; bool tall = Tall; float half = tall ? w : w * .5f;
        head = Make.Box("fromTop", true).At(safe.left + 12, safe.top + 8, tall ? safe.right + 12 : w - half + 8, h: 48).In(root); tools = Make.Box().At(0, 0, tall ? 0 : w - half, 0).In(root);
        tag = Make.Box("pop").In(root); tag.At(0, bottom: tall ? h * Share + 10 : safe.bottom + 14, w: half); tag.style.alignItems = Align.Center;
        panel = Make.Box("fromLow").In(root); panel.pickingMode = PickingMode.Position; Skin.Under(panel, Skin.Glass); float low = safe.bottom + 8; panel.Pad(10, 10); if (tall) panel.At(safe.left + 6, h * (1 - Share), safe.right + 6, low); else panel.At(half, safe.top + 8, safe.right + 8, low);
        tabs = Make.Box().In(panel); tabs.style.flexShrink = 0; slots = Make.Box(null, true).In(panel); slots.style.flexShrink = 0; slots.style.height = 42; slots.style.marginTop = 7; slots.style.marginBottom = 7; VisualElement room = Make.Box().In(panel); room.style.flexGrow = 1; room.style.minHeight = 0; room.style.overflow = Overflow.Hidden;
        list = Make.Rows(rows, 100, Row, Show).In(room); none = Make.Text("", 15, Make.Soft).Wraps().At(20, 20, 20).In(room); buys = Make.Box(null, true).In(panel); buys.style.flexShrink = 0; buys.style.marginTop = 8;
    }
    /** How much of a tall screen the wardrobe takes, see the end of public/arrival.css. */
    float Share => h < 620 ? .56f : .46f;

    static bool Is(string t) => !string.IsNullOrEmpty(t);
    void Fill()
    {
        // ---- above: way out, name, purse
        head.Clear(); Make.Round("close", "back", Say, 46).In(head); Label title = Make.Text(now.title, w < 372 ? 19 : 23, font: Make.title, at: TextAnchor.MiddleLeft).Dots().In(head); title.style.marginLeft = 12; title.style.flexGrow = 1;
        if (Is(now.coins)) { VisualElement purse = Make.Box(null, true).In(head); purse.style.height = 36; purse.style.paddingLeft = 6; purse.style.paddingRight = 12; purse.style.paddingBottom = 2; Skin.Under(purse, Skin.Pill); Skin.Sign("coin", 25).In(purse); Make.Text(now.coins, 15.5f).In(purse).style.marginLeft = 5; }
        string say = ""; foreach (Tool t in now.tools) say += t.key + t.sign + t.pic + t.on;
        if (say != toolsSay) { toolsSay = say; tools.Clear(); int l = 0, r = 0; foreach (Tool t in now.tools) { VisualElement b = Make.Round(t.key, null, Say, 46).In(tools); if (t.on) Skin.Wear(b.Q("skin"), Skin.RoundOn); if (Is(t.pic)) { VisualElement p = Make.Box().In(b); p.style.width = p.style.height = 27; Pics.Show(p, t.pic, 27, 27); } else Skin.Sign(t.sign, 24, t.on ? 0xFF7A2B0Au : Make.Cream).In(b); float y = safe.top + 68 + 55 * (t.left ? l++ : r++); if (t.left) b.At(safe.left + 12, y, w: 46, h: 46); else b.At(top: y, right: Tall ? safe.right + 12 : 10, w: 46, h: 46); } }
        tag.Clear(); if (Is(now.tag)) { VisualElement t = Make.Box(null, true).In(tag); t.Pad(15, 6); t.style.paddingBottom = 8; Skin.Under(t, Skin.Dark); Make.Text(now.tag, 15.5f).In(t); if (Is(now.tier)) Make.Text(now.tier, 13.5f, Make.Sand, Make.words).In(t).style.marginLeft = 8; }
        // ---- what kind
        say = ""; foreach (Make.Choice c in now.tabs) say += c.key + c.on; if (say != tabsSay) { tabsSay = say; tabs.Clear(); tabs.Shows(now.tabs.Length > 0); if (now.tabs.Length > 0) Make.Tabs(now.tabs, Say, Tall && h > 640 ? 56 : 46, Tall && h > 640 ? 27 : 20, w < 372 ? 11.5f : 12.5f).In(tabs); }
        say = now.filter + now.hint; foreach (Make.Choice c in now.slots) say += c.key + c.text + c.on;
        if (say != slotsSay)
        {
            slotsSay = say; float was = rail?.scrollOffset.x ?? 0; slots.Clear(); rail = Make.Scroll(true).In(slots); rail.style.flexGrow = 1; rail.contentContainer.style.alignItems = Align.Center; VisualElement on = null;
            foreach (Make.Choice c in now.slots) { VisualElement b = Make.Button(c.key, c.text, c.on ? Skin.Chosen : Skin.Well, Say, 14, 38).In(rail); b.Pad(13); b.style.marginRight = 6; if (c.on) { Label t = b.Q<Label>("text"); t.style.color = Skin.Hue(0xFF4A2704); t.style.textShadow = StyleKeyword.None; on = b; } }
            if (Is(now.hint)) Make.Text(now.hint, 14.5f, Make.Sand).In(rail).style.marginLeft = 4; if (Is(now.filter)) { VisualElement f = Make.Button("filter", now.filter, Skin.Plum, Say, 14, 38).In(slots); f.Pad(12); f.style.marginLeft = 7; Skin.Sign("down", 15, Make.Sand).In(f).style.marginLeft = 4; }
            ScrollView s = rail; s.schedule.Execute(() => { s.scrollOffset = new Vector2(was, 0); if (on != null && on.panel != null) s.ScrollTo(on); }).StartingIn(20);
        }
        // ---- the shelf
        if (now.shelf != shelf || !now.same)
        {
            bool other = now.shelf != shelf; shelf = now.shelf; ink = things.Length > 0 && Is(things[0].paint); float room = (Tall ? w - safe.left - safe.right - 12 : w * .5f - safe.right - 8) - 20; across = ink ? Mathf.FloorToInt(room / 76) : Mathf.Max(3, Mathf.FloorToInt(room / 90)); cell = room / across; high = ink ? 78 : cell + 26;
            rows.Clear(); for (int i = 0; i < things.Length; i += across) rows.Add(i); list.fixedItemHeight = high; list.Rebuild(); if (other) { int at = Array.FindIndex(things, t => t.key == now.chosen); ListView l = list; l.schedule.Execute(() => { if (l.panel != null) l.ScrollToItem(Mathf.Max(0, at / across)); }).StartingIn(20); }
        }
        else list.RefreshItems(); none.text = now.empty ?? ""; none.Shows(Is(now.empty));
        // ---- what to do with it
        say = ""; foreach (Buy b in now.buys) say += b.key + b.text + b.off;
        if (say != buysSay)
        {
            buysSay = say; buys.Clear(); for (int i = 0; i < now.buys.Length; i++)
            {
                Buy b = now.buys[i]; bool last = i == now.buys.Length - 1; VisualElement e; if (Is(b.sign) && !last) { e = Make.Press(b.key, Say).In(buys); e.style.height = 50; e.style.alignItems = Align.Center; e.style.justifyContent = Justify.Center; e.style.flexDirection = FlexDirection.Row; e.Pad(w < 372 ? 9 : 12); e.style.paddingBottom = 3; e.style.flexShrink = 0; Skin.Under(e, Skin.Plum); Skin.Sign(b.sign, 20, Make.Sand).In(e); Label t = Make.Text(b.text, 14).In(e); t.style.marginLeft = 5; }
                else { e = Make.Button(b.key, null, last ? Skin.Gold : Skin.Plum, Say, 17, 50).In(buys); e.Pad(8); e.style.paddingBottom = 4; e.style.flexGrow = last ? 1.5f : 1; e.style.flexBasis = 0; e.style.flexShrink = 1; e.Q<Label>("text").RemoveFromHierarchy(); Words(e, b.text, b.coin, last ? 17 : 14.5f, last ? 0xFF4A2704 : Make.Cream, 21); }
                e.SetEnabled(!b.off); if (i > 0) e.style.marginLeft = 7;
            }
        }
        Options();
    }
    // A price: the coin stands before the first digit.
    static void Words(VisualElement on, string t, bool coin, float size, uint colour, float sign)
    {
        int i = -1; if (coin) for (int k = 0; k < t.Length && i < 0; k++) if (char.IsDigit(t[k])) i = k; VisualElement row = Make.Box(null, true).In(on); row.style.flexShrink = 1; row.style.minWidth = 0; if (i > 0) Make.Text(t.Substring(0, i).Trim(), size, colour).In(row).style.marginRight = 5; if (i >= 0) { Skin.Sign("coin", sign).In(row); } Label l = Make.Text(i >= 0 ? t.Substring(i) : t, size, colour).Dots().In(row); if (i >= 0) l.style.marginLeft = 3;
    }

    // ---- one row of the shelf: made once, filled again and again
    sealed class Cell { public VisualElement all, pic, skin, foot, heart, shut; public Label name; public string say; }
    VisualElement Row()
    {
        VisualElement row = Make.Box(null, true); row.style.alignItems = Align.FlexStart; var cells = new Cell[across]; row.userData = cells;
        for (int i = 0; i < across; i++)
        {
            var c = new Cell(); cells[i] = c; c.all = Make.Press("", Say).In(row); c.all.style.width = cell - 6; c.all.style.marginLeft = c.all.style.marginRight = 3; c.all.style.height = high - 7; c.all.style.alignItems = Align.Center; c.all.style.marginTop = 2;
            if (!ink) { Skin.Under(c.all, Skin.Card); c.skin = c.all.Q("skin"); } c.pic = Make.Box().In(c.all); c.pic.style.width = c.pic.style.height = ink ? 44 : cell - 27; if (!ink) c.pic.style.marginTop = 1; c.pic.style.alignItems = Align.Center; c.pic.style.justifyContent = Justify.Center; c.name = Make.Text("", ink ? 12 : 12.5f, ink ? Make.Cream : Make.Ink).Dots().In(c.all); c.name.style.maxWidth = cell - 12; c.name.style.marginTop = ink ? 3 : -1; c.foot = Make.Box(null, true).In(c.all); c.foot.style.height = 18;
            c.heart = Skin.Sign("heart", 16, 0xFFF0518A).At(6, 5, w: 16, h: 16); c.all.Add(c.heart); c.shut = Make.Box(); c.shut.At(top: 4, right: 4, w: 22, h: 22); c.shut.style.alignItems = Align.Center; c.shut.style.justifyContent = Justify.Center; Skin.Under(c.shut, Skin.Pill); Skin.Sign("lock", 13, Make.Sand).In(c.shut); c.all.Add(c.shut);
        }
        return row;
    }
    void Show(VisualElement row, int n)
    {
        var cells = (Cell[])row.userData; for (int i = 0; i < cells.Length; i++)
        {
            Cell c = cells[i]; int at = n * across + i; bool is_ = at < things.Length; c.all.style.visibility = is_ ? Visibility.Visible : Visibility.Hidden; if (!is_) { c.all.name = ""; c.say = null; c.heart.Shows(false); c.shut.Shows(false); continue; }
            Thing t = things[at]; bool on = t.key == now.chosen; string say = t.key + on + t.text + t.sub + t.like + t.shut + t.worn + t.pic + shelf; if (say == c.say) continue; c.say = say; c.all.name = t.key; c.name.text = t.text; c.heart.Shows(t.like); c.shut.Shows(t.shut); c.pic.Clear();
            if (ink) { Creator.Ink(c.pic, t.paint, on, 22); c.foot.Shows(false); continue; }
            Skin.Wear(c.skin, on ? Skin.CardOn : t.shut ? Shut : Skin.Card); if (t.none) { Pics.Show(c.pic, "", 1, 1); Skin.Sign("close", 30, 0xFFB79BE0).In(c.pic); } else if (t.rows > 0) Pics.Show(c.pic, t.pic, 100 / Skin.ratio, 100 / Skin.ratio, 10, t.rows, t.at); else Pics.Show(c.pic, t.pic, cell, cell);
            c.foot.Clear(); if (t.worn) { VisualElement p = Make.Box().In(c.foot); p.Pad(8, 1); p.style.paddingBottom = 2; Skin.Under(p, Skin.Plum); Make.Text(t.sub, 11).In(p); } else if (t.coin) Words(c.foot, t.sub, true, 12.5f, 0xFF8A4B00, 15); else if (t.own) Skin.Sign("tick", 15, 0xFF1F8A5B).In(c.foot); else if (Is(t.sub)) Make.Text(t.sub, 11.5f, 0xFF6A4FA8, Make.words).In(c.foot);
        }
    }
    static readonly Skin.Look Shut = new Skin.Look { name = "cardShut", top = 0xFFE9E0FA, bottom = 0xFFCDBDEB, lip = 0xFF9A84CC, rim = 0xFFF6F0FF, edge = 0xFF3B2A86, round = 14, thick = 3, line = 1, gloss = 0, drop = 2, soft = 4 };

    // ---- a few choices over everything, such as what to show
    void Options()
    {
        bool any = Is(now.menu?.title); string say = any ? now.menu.title : ""; if (any) foreach (Make.Choice c in now.menu.of) say += c.key + c.on; if (say == menuSay) return; menuSay = say; menu?.RemoveFromHierarchy(); menu = null; if (!any) return;
        menu = Make.Press("menu", Say).At(0, 0, 0, 0).In(root); menu.AddToClassList("still"); menu.style.backgroundColor = new Color(.05f, .03f, .15f, .6f); menu.style.alignItems = Align.Center; menu.style.justifyContent = Justify.Center; float wide = Mathf.Min(w - 40, 360); VisualElement box = Make.Window(now.menu.title, Say, out VisualElement body).In(menu); box.RemoveFromClassList("fromLow"); box.style.width = wide; box.RegisterCallback<PointerDownEvent>(e => e.StopPropagation()); box.Q("close").name = "menu"; body.style.flexDirection = FlexDirection.Row; body.style.flexWrap = Wrap.Wrap;
        foreach (Make.Choice c in now.menu.of) { VisualElement b = Make.Button(c.key, c.text, c.on ? Skin.Gold : Skin.Plum, Say, 15, 46).In(body); b.style.width = wide / 2 - 20; b.style.marginLeft = b.style.marginRight = 4; b.style.marginBottom = 8; }
    }
}
