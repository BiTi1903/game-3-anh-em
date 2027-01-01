using System;
using UnityEngine;
using UnityEngine.UIElements;

// The first thing a player sees. It stands before the rules of the game have even been read.
public sealed class Loading : Ui.Face
{
    [Serializable] class State { public float at; public string say; }
    readonly Make.Bar bar = new Make.Bar(12); Label words, head; float shown, aim;
    static readonly string[] tips = { "Trồng cây, nuôi cá, chăm Pet mỗi ngày để lên cấp nhanh hơn.", "Trong Tổ Ấm, chạm một món để xem thử ngay trong nhà, chưa mất vàng.", "Chạm vào nhân vật ở sảnh, bạn ấy sẽ đáp lại.", "Ghé nhà bạn bè để tưới cây giúp nhau.", "Mỗi ngày có một Pet ghé Tổ Ấm và để lại quà." };

    public override void Lay(float w, float h, Phone.Room safe)
    {
        Clear(); bool tall = h > w; VisualElement sky = Make.Box("fade").At(0, 0, 0, 0).In(root); root.style.backgroundColor = Skin.Hue(0xFF322467); Pics.Show(sky, tall ? "art/mystic-sky-tall.webp" : "art/mystic-sky.webp", w, h, fill: true);
        float isle = tall ? Mathf.Min(w * .94f, h * .5f) : h * .74f, logo = tall ? Mathf.Min(w * .8f, 420) : Mathf.Min(w * .36f, 400), wide = Mathf.Min(tall ? w - 72 : w * .4f, 380);
        VisualElement island = Make.Box("fade late1").At((w - isle) / 2, tall ? h * .27f : h * .13f, w: isle, h: isle).In(root); Pics.Show(island, "app/star-island.webp", isle, isle);
        VisualElement name = Make.Box("fromTop").At((w - logo) / 2, safe.top + (tall ? h * .09f : 14), w: logo, h: logo * .27f).In(root); Pics.Show(name, "own:logo", logo, logo * .27f);
        VisualElement low = Make.Box("fromLow late2").At((w - wide) / 2, bottom: safe.bottom + (tall ? h * .07f : 12), w: wide).In(root); low.style.alignItems = Align.Stretch; Skin.Under(low, Skin.Glass); low.Pad(18, 12);
        VisualElement row = Make.Box(null, true).In(low); row.style.justifyContent = Justify.SpaceBetween; row.style.marginBottom = 9; words = Make.Text(said, 17, at: TextAnchor.MiddleLeft).Dots().In(row); head = Make.Text("", 15, Make.Sand).In(row); bar.RemoveFromHierarchy(); bar.In(low);
        if (tall) { Label tip = Make.Text("Mẹo: " + tips[DateTime.Now.Minute % tips.Length], 13.5f, Make.Soft, Make.words).Wraps().In(low); tip.style.marginTop = 10; }
        Put();
    }
    public override void Tell(string t)
    {
        var s = JsonUtility.FromJson<State>(t); if (!string.IsNullOrEmpty(s.say)) words.text = said = s.say; if (s.at < aim) shown = s.at; aim = s.at;
        // The bar runs after the truth, so that it never jumps.
        moving ??= root.schedule.Execute(() => { if (!open || shown == aim) return; shown = Mathf.MoveTowards(shown, aim, Mathf.Max(.004f, (aim - shown) * .16f)); Put(); }).Every(16);
    }
    IVisualElementScheduledItem moving; string said = "Đang vào đảo…";
    void Put() { bar.Set(shown); if (head != null) head.text = Mathf.RoundToInt(shown * 100) + "%"; }
}
