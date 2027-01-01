using System;
using UnityEngine;
using UnityEngine.UIElements;

// Signing in, and the second step of a new account. public/unity-gate.js fills it.
public sealed class Gate : Ui.Face
{
    [Serializable] class State { public string title, sub, hero, warn, main, other, forgot, rules, keep; public bool start, kept, busy, shut; public Make.Line[] lines; }
    State now; float w, h; Phone.Room safe; VisualElement art, panel; string drawn;

    public override void Lay(float w, float h, Phone.Room safe) { this.w = w; this.h = h; this.safe = safe; drawn = null; if (now != null) Build(); }
    public override void Tell(string t) { State was = now; now = JsonUtility.FromJson<State>(t); if (was == null || art == null || was.start != now.start) drawn = null; Build(); }

    void Build()
    {
        bool tall = h > w, types = board > 0; if (drawn == null) { Clear(); drawn = "yes"; Art(tall); panel = Make.Box().In(root); panel.style.position = Position.Absolute; }
        // ---- the picture steps aside while somebody writes
        art.style.opacity = types && tall ? .25f : 1; panel.Clear(); float wide = tall ? Mathf.Min(w - 24 - safe.left - safe.right, 440) : Mathf.Min(w * .5f, 430), room = h - safe.top - 8 - Mathf.Max(board, safe.bottom) - 10;
        panel.style.width = wide; panel.style.maxHeight = room; panel.style.bottom = Mathf.Max(board, safe.bottom) + (tall && !types ? Mathf.Max(10, h * .035f) : 10); if (tall) panel.style.left = (w - wide) / 2; else panel.style.right = safe.right + 18; panel.pickingMode = PickingMode.Position; Skin.Under(panel, Skin.Glass); panel.Pad(18, tall ? 14 : 9);
        ScrollView all = Make.Scroll().In(panel); bool low = !tall || h < 640; Label title = Make.Text(now.title, low ? 22 : 27, font: Make.title).In(all); title.style.marginBottom = low ? 2 : 6; if (!string.IsNullOrEmpty(now.sub)) Make.Text(now.sub, 14, Make.Soft, Make.words).In(all);
        VisualElement field = null; foreach (Make.Line l in now.lines) { VisualElement f = Make.Field(l, Say, low).In(all); f.style.marginBottom = low ? 6 : 11; f.style.flexShrink = 0; if (l.on) field = f; }
        if (!string.IsNullOrEmpty(now.keep)) { VisualElement row = Make.Box(null, true).In(all); row.style.justifyContent = Justify.SpaceBetween; row.style.marginTop = -4; Make.Tick("keep", now.keep, now.kept, Say).In(row); Make.Link("forgot", now.forgot, Say).In(row); }
        if (!string.IsNullOrEmpty(now.warn)) { Label warn = Make.Text(now.warn, 14, 0xFFFFC2CF).Wraps().In(all); warn.style.marginBottom = 7; }
        VisualElement keys = Make.Box(null, !tall).In(all); keys.Pad(1, 4); VisualElement go = Make.Button("main", now.main, Skin.Gold, Say, 19, low ? 46 : 54).In(keys); go.SetEnabled(!now.busy); go.style.flexGrow = 1;
        if (!string.IsNullOrEmpty(now.other)) { VisualElement o = Make.Button("other", now.other, Skin.Plum, Say, 16.5f, low ? 46 : 50).In(keys); o.SetEnabled(!now.busy && !now.shut); o.style.flexGrow = tall ? 0 : 1; if (tall) o.style.marginTop = 12; else o.style.marginLeft = 12; }
        if (!types) { VisualElement rules = Make.Link("rules", now.rules, Say, Make.Soft, 13.5f).In(all); rules.style.height = low ? 34 : 44; rules.style.marginBottom = -6; }
        if (field != null && types) all.schedule.Execute(() => { if (field.panel != null) all.ScrollTo(field); }).StartingIn(30);
    }
    void Art(bool tall)
    {
        art = Make.Box().At(0, 0, 0, 0).In(root); art.style.transitionProperty = new System.Collections.Generic.List<StylePropertyName> { "opacity" }; art.style.transitionDuration = new System.Collections.Generic.List<TimeValue> { new TimeValue(.2f) }; root.style.backgroundColor = Skin.Hue(0xFF322467);
        VisualElement sky = Make.Box("fade").At(0, 0, 0, 0).In(art); Pics.Show(sky, "app/twilight.webp", w, h, fill: true);
        // Everything stands on the round stage: as wide as there is room beside or above the panel.
        float left = tall ? 0 : safe.left, side = tall ? w : w * .48f, free = tall ? h * (now.start ? .42f : .30f) : h, logo = Mathf.Min(side * .62f, 340), stage = Mathf.Min(side * 1.02f, free * 1.25f), middle = left + side / 2, ground = tall ? safe.top + free * .9f : h * .8f;
        VisualElement name = Make.Box("fromTop").At(middle - logo / 2, safe.top + (tall ? h * .035f : 14), w: logo, h: logo * .27f).In(art); Pics.Show(name, "own:logo", logo, logo * .27f);
        VisualElement podium = Make.Box("fade").At(middle - stage / 2, ground - stage * .2f, w: stage, h: stage * .4f).In(art); Pics.Show(podium, "art/podium.webp", stage, stage * .4f);
        float one = stage * (now.start ? .43f : .52f), tallOne = one * 500 / 480; if (now.start) foreach (int i in new[] { 0, 2, 1 }) { VisualElement who = Make.Box("pop late" + (i + 1)).At(middle - one / 2 + (i - 1) * one * .66f, ground - tallOne * (i == 1 ? .93f : .97f), w: one, h: tallOne).In(art); Pics.Show(who, "art/welcome-" + i + ".webp", one, tallOne); }
        else { VisualElement who = Make.Box("pop").At(middle - one / 2, ground - tallOne * .95f, w: one, h: tallOne).In(art); Pics.Show(who, now.hero, one, tallOne); }
    }
}
