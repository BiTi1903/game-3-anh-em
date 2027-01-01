using System;
using System.Collections.Generic;
using SkiaSharp;
using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.UIElements;

// What the parts of a screen are made of: plates with a lip, a rim and a shadow, and small signs. Skia paints each of them
// once, as large as the phone needs it, and UI Toolkit stretches the middle (nine pieces). So no part costs more than a
// picture, and none has a soft edge.
public static class Skin
{
    /** One material. Colours are 0xAARRGGBB, lengths are points of the page. */
    public sealed class Look { public string name; public uint top, bottom, lip, rim, edge, shade = 0x66150A36; public float round = 16, thick, line = 1.5f, gloss = .22f, drop = 3, soft = 6; }
    public static readonly Look
        Glass = new Look { name = "glass", top = 0xF0503F9E, bottom = 0xF02B1D66, lip = 0xFF1B1146, rim = 0xFFE9C98B, edge = 0xFF1A1040, round = 18, thick = 2, gloss = .16f },
        Panel = new Look { name = "panel", top = 0xFF4E3D9C, bottom = 0xFF2A1C64, lip = 0xFF1B1146, rim = 0xFFE9C98B, edge = 0xFF1A1040, round = 18, thick = 2, gloss = .14f },
        Pill = new Look { name = "pill", top = 0xF0453593, bottom = 0xF0281B60, lip = 0xFF1B1146, rim = 0x99E9C98B, edge = 0xFF1A1040, round = 17, thick = 2, line = 1, gloss = .16f },
        Dark = new Look { name = "dark", top = 0xC0180F3C, bottom = 0xC0281B5C, lip = 0, rim = 0x40FFFFFF, edge = 0, round = 5, line = .8f, gloss = 0, drop = 0, soft = 0, shade = 0 },
        Gold = new Look { name = "gold", top = 0xFFFFE27A, bottom = 0xFFFFB52E, lip = 0xFFB9670F, rim = 0xFFFFF4C4, edge = 0xFF7A3E05, round = 15, thick = 4, gloss = .5f },
        Plum = new Look { name = "plum", top = 0xFF9A7BF2, bottom = 0xFF6A48D2, lip = 0xFF3F2695, rim = 0xFFD9C8FF, edge = 0xFF2B1870, round = 15, thick = 4, gloss = .34f },
        Rose = new Look { name = "rose", top = 0xFFFF8FB6, bottom = 0xFFEC4C86, lip = 0xFFA72459, rim = 0xFFFFD6E4, edge = 0xFF74123A, round = 15, thick = 4, gloss = .4f },
        Jade = new Look { name = "jade", top = 0xFF62D9B4, bottom = 0xFF1E9C82, lip = 0xFF0C5C50, rim = 0xFFCFFBEA, edge = 0xFF083F38, round = 15, thick = 4, gloss = .36f },
        Leaf = new Look { name = "leaf", top = 0xFF7BE0A6, bottom = 0xFF2FA873, lip = 0, rim = 0xFFFFFFFF, edge = 0, round = 10, line = 1.5f, gloss = .3f, drop = 1, soft = 2 },
        Milk = new Look { name = "milk", top = 0xFFFFFFFF, bottom = 0xFFF0E8FF, lip = 0xFFB9A4E2, rim = 0xFFE9C98B, edge = 0xFF4A3690, round = 18, thick = 3, gloss = 0 },
        Round = new Look { name = "round", top = 0xF05B48AE, bottom = 0xF02E1F6C, lip = 0xFF1B1146, rim = 0xFFE9C98B, edge = 0xFF1A1040, round = 23, thick = 3, gloss = .3f },
        RoundOn = new Look { name = "roundOn", top = 0xFFFFE27A, bottom = 0xFFFFB52E, lip = 0xFFB9670F, rim = 0xFFFFF4C4, edge = 0xFF7A3E05, round = 22, thick = 3, gloss = .45f },
        Dot = new Look { name = "dot", top = 0xFFFF6B8B, bottom = 0xFFDB2450, lip = 0, rim = 0xFFFFFFFF, edge = 0, round = 10, line = 2, gloss = .25f, drop = 1, soft = 2 },
        Spark = new Look { name = "spark", top = 0xFFFFE27A, bottom = 0xFFFFAE1F, lip = 0, rim = 0xFFFFFFFF, edge = 0, round = 10, line = 2, gloss = .4f, drop = 1, soft = 2 },
        Bar = new Look { name = "bar", top = 0xFFFFE987, bottom = 0xFFFFA928, lip = 0, rim = 0x80FFFFFF, edge = 0, round = 4, line = .8f, gloss = .5f, drop = 0, soft = 0, shade = 0 },
        Well = new Look { name = "well", top = 0xE6150C38, bottom = 0xE6221650, lip = 0, rim = 0xFF7C64CE, edge = 0, round = 13, line = 1.3f, gloss = 0, drop = 0, soft = 0, shade = 0 },
        WellOn = new Look { name = "wellOn", top = 0xF0241A58, bottom = 0xF032246E, lip = 0, rim = 0xFFFFD77A, edge = 0x55FFD77A, round = 13, line = 2, gloss = 0, drop = 0, soft = 0, shade = 0 },
        Bead = new Look { name = "bead", top = 0xFFFFF1BC, bottom = 0xFFFFC44D, lip = 0, rim = 0, edge = 0, round = 6, gloss = 0, drop = 0, soft = 0, shade = 0 },
        Chosen = new Look { name = "chosen", top = 0xFFFFE27A, bottom = 0xFFFFB93A, lip = 0xFFC87A17, rim = 0xFFFFF6D2, edge = 0, round = 11, thick = 2, line = 1.2f, gloss = .4f, drop = 1, soft = 3 },
        Card = new Look { name = "card", top = 0xFFFFFFFF, bottom = 0xFFEDE4FF, lip = 0xFFB9A4E2, rim = 0xFFFFFFFF, edge = 0xFF3B2A86, round = 14, thick = 3, line = 1, gloss = 0, drop = 2, soft = 4 },
        CardOn = new Look { name = "cardOn", top = 0xFFFFF9E2, bottom = 0xFFFFDF92, lip = 0xFFD58A1C, rim = 0xFFFFC94A, edge = 0xFF7A3E05, round = 14, thick = 3, line = 2.4f, gloss = 0, drop = 2, soft = 4 };

    /** The same material with other corners. */
    public static Look Cut(Look k, float round, float thick = -1)
    {
        round = Mathf.Max(2, Mathf.Round(round)); if (thick < 0) thick = k.thick; if (round == k.round && thick == k.thick) return k; string n = k.name + "~" + round + "~" + thick; if (cuts.TryGetValue(n, out Look o)) return o;
        return cuts[n] = new Look { name = n, top = k.top, bottom = k.bottom, lip = k.lip, rim = k.rim, edge = k.edge, shade = k.shade, round = round, thick = thick, line = k.line, gloss = k.gloss, drop = k.drop, soft = k.soft };
    }
    /** A small plate in a colour of its own. */
    public static Look Tint(uint c)
    {
        string n = "tint" + (c & 0xFFFFFF); if (cuts.TryGetValue(n, out Look o)) return o; uint To(float k, float white) { uint v = 0xFF000000; for (int i = 0; i < 24; i += 8) v |= (uint)Mathf.Clamp((c >> i & 255) * k + white, 0, 255) << i; return v; }
        return cuts[n] = new Look { name = n, top = To(1.08f, 42), bottom = To(.95f, 0), lip = To(.58f, 0), rim = 0x80FFFFFF, edge = 0, round = 13, thick = 3, line = 1.2f, gloss = .35f, drop = 1, soft = 3 };
    }
    static readonly Dictionary<string, Look> cuts = new Dictionary<string, Look>();
    const float Out = 10; // room for the shadow around a plate
    static readonly Dictionary<string, Texture2D> made = new Dictionary<string, Texture2D>();
    public static float ratio = 2;
    /** Another phone, another size of its dots: everything is painted anew when it is next needed. */
    public static void Sharp(float r) { if (r == ratio) return; ratio = r; foreach (Texture2D t in made.Values) Painter.Toss(t); made.Clear(); }

    /** Lays a plate under everything else in a part. */
    public static VisualElement Under(VisualElement part, Look look)
    {
        var s = new VisualElement { pickingMode = PickingMode.Ignore, name = "skin" }; s.style.position = Position.Absolute; s.style.left = s.style.right = s.style.top = s.style.bottom = -Out; part.Insert(0, s); Wear(s, look); return s;
    }
    public static void Wear(VisualElement s, Look look)
    {
        int cut = Mathf.CeilToInt((Out + look.round) * ratio); s.style.backgroundImage = Background.FromTexture2D(Plate(look)); s.style.unitySliceLeft = s.style.unitySliceRight = s.style.unitySliceTop = cut; s.style.unitySliceBottom = cut + Mathf.CeilToInt(look.thick * ratio); s.style.unitySliceScale = 1 / ratio;
    }
    static Texture2D Plate(Look k)
    {
        if (made.TryGetValue(k.name, out Texture2D t) && t != null) return t; float r = k.round, W = 2 * (Out + r) + 8, H = 2 * (Out + r) + k.thick + 12;
        return made[k.name] = Paint(W, H, c =>
        {
            var all = new SKRect(Out, Out, W - Out, H - Out); var face = new SKRect(Out, Out, W - Out, H - Out - k.thick);
            using (var p = new SKPaint { IsAntialias = true })
            {
                if (k.soft > 0) using (var blur = SKMaskFilter.CreateBlur(SKBlurStyle.Normal, k.soft * .5f)) using (var q = new SKPaint { IsAntialias = true, Color = k.shade, MaskFilter = blur }) { var s = all; s.Offset(0, k.drop); c.DrawRoundRect(s, r, r, q); }
                if (k.edge != 0) { var e = all; e.Inflate(1.2f, 1.2f); p.Color = k.edge; c.DrawRoundRect(e, r + 1.2f, r + 1.2f, p); }
                if (k.thick > 0) { p.Color = k.lip; c.DrawRoundRect(all, r, r, p); }
                using (var s = SKShader.CreateLinearGradient(new SKPoint(0, face.Top), new SKPoint(0, face.Bottom), new SKColor[] { k.top, k.bottom }, null, SKShaderTileMode.Clamp)) using (var q = new SKPaint { IsAntialias = true, Shader = s, BlendMode = k.thick > 0 ? SKBlendMode.Src : SKBlendMode.SrcOver }) c.DrawRoundRect(face, r, r, q);
                if (k.gloss > 0)
                {
                    // Light from above lies on the upper half.
                    var g = new SKRect(face.Left + 3, face.Top + 2.5f, face.Right - 3, face.Top + face.Height * .48f); float gr = Mathf.Min(r - 2, g.Height / 2); byte a = (byte)(k.gloss * 255);
                    using (var s = SKShader.CreateLinearGradient(new SKPoint(0, g.Top), new SKPoint(0, g.Bottom), new[] { new SKColor(255, 255, 255, a), new SKColor(255, 255, 255, (byte)(a * .12f)) }, null, SKShaderTileMode.Clamp)) using (var q = new SKPaint { IsAntialias = true, Shader = s }) c.DrawRoundRect(g, gr, gr, q);
                }
                if (k.rim != 0) { var e = face; e.Inflate(-k.line / 2, -k.line / 2); p.Color = k.rim; p.Style = SKPaintStyle.Stroke; p.StrokeWidth = k.line; c.DrawRoundRect(e, r - k.line / 2, r - k.line / 2, p); }
            }
        });
    }

    // ---- signs: 24 points wide, white, coloured by whoever shows them ----------------------------
    static readonly Dictionary<string, string> signs = new Dictionary<string, string>
    {
        ["close"] = "-M6 6L18 18M18 6L6 18", ["back"] = "-M14.5 5L7.5 12L14.5 19", ["next"] = "-M9.5 5L16.5 12L9.5 19", ["plus"] = "-M12 5V19M5 12H19", ["tick"] = "-M5 12.5L10 17.5L19.500 7", ["up"] = "-M12 19V6M6 11.500L12 5.500L18 11.500",
        ["lock"] = "M6.500 10H17.500Q19.500 10 19.500 12V18.500Q19.500 21 17 21H7Q4.500 21 4.500 18.500V12Q4.500 10 6.500 10ZM7 10V8A5 5 0 0 1 17 8V10H14.500V8A2.500 2.500 0 0 0 9.500 8V10Z",
        ["friends"] = "M9 4A4 4 0 1 1 9 12A4 4 0 1 1 9 4ZM1.500 19.500Q1.500 13.500 9 13.500T16.500 19.500Q16.500 20.500 15.500 20.500H2.500Q1.500 20.500 1.500 19.500ZM16.500 5.500A3.200 3.200 0 1 1 16.500 11.900Q15.300 11.900 14.300 11.200A6 6 0 0 0 14.300 6.300Q15.300 5.500 16.500 5.500ZM18.500 20.500Q18.700 16 15.800 13.700Q22.500 13.200 22.500 19.200Q22.500 20.500 21.500 20.500Z",
        ["mail"] = "M4.500 5H19.500Q21 5 21.700 6.200L12 13.500L2.300 6.200Q3 5 4.500 5ZM2 8.500L11.100 15.300Q12 16 12.900 15.300L22 8.500V16.500Q22 19 19.500 19H4.500Q2 19 2 16.500Z",
        ["chat"] = "M12 3.500C18 3.500 22 7 22 11.500S18 19.500 12 19.500Q10.600 19.500 9.300 19.250Q7.200 21.500 3.800 21.500Q5.400 19.600 5.200 17.600Q2 15.300 2 11.500C2 7 6 3.500 12 3.500ZM7.500 10A1.500 1.500 0 1 0 7.500 13A1.500 1.500 0 1 0 7.500 10ZM12 10A1.500 1.500 0 1 0 12 13A1.500 1.500 0 1 0 12 10ZM16.500 10A1.500 1.500 0 1 0 16.500 13A1.500 1.500 0 1 0 16.500 10Z",
        ["show"] = "M12 5Q19 5 22.500 12Q19 19 12 19T1.500 12Q5 5 12 5ZM12 8A4 4 0 1 0 12 16A4 4 0 1 0 12 8ZM12 10A2 2 0 1 1 12 14A2 2 0 1 1 12 10Z", ["hide"] = "-M4 4L20 20M9.500 6Q17 4.500 21.500 12L19 15M6 8L2.500 12Q7 19.500 15 17.700",
        ["heart"] = "M12 20.500C2 14 2 9 2.500 7.500C4 3 9.500 3.500 12 7.500C14.500 3.500 20 3 21.500 7.500C22 9 22 14 12 20.500Z", ["turnL"] = "-M8 4L4 8L8 12M4.500 8H14Q20 8 20 13.500T14 19H10", ["turnR"] = "-M16 4L20 8L16 12M19.500 8H10Q4 8 4 13.500T10 19H14",
        ["camera"] = "M8.500 4H15.500L17 6.500H20.500Q22.500 6.500 22.500 8.500V18Q22.500 20 20.500 20H3.500Q1.500 20 1.500 18V8.500Q1.500 6.500 3.500 6.500H7ZM12 8.500A4.500 4.500 0 1 0 12 17.500A4.500 4.500 0 1 0 12 8.500ZM12 10.500A2.500 2.500 0 1 1 12 15.500A2.500 2.500 0 1 1 12 10.500Z", ["swap"] = "-M4 8H19M15 4L19 8L15 12M20 16H5M9 12L5 16L9 20", ["wand"] = "M12 2Q13 9.500 21 12Q13 14.500 12 22Q11 14.500 3 12Q11 9.500 12 2Z", ["down"] = "-M5 9L12 16L19 9",
        ["zoom"] = "-M10.500 4A6.500 6.500 0 1 1 10.500 17A6.500 6.500 0 1 1 10.500 4M15.500 15.500L20.500 20.500M10.500 7.800V13.200M7.800 10.500H13.200", ["shrink"] = "-M10.500 4A6.500 6.500 0 1 1 10.500 17A6.500 6.500 0 1 1 10.500 4M15.500 15.500L20.500 20.500M7.800 10.500H13.200",
        ["cloud"] = "M7 19A5 5 0 0 1 6 9.100A6.500 6.500 0 0 1 18.500 10.100A4.500 4.500 0 0 1 18 19Z"
    };
    public static VisualElement Sign(string name, float size, uint colour = 0xFFFFFDF5)
    {
        var e = new VisualElement { pickingMode = PickingMode.Ignore }; e.style.width = e.style.height = size; e.style.flexShrink = 0; string key = name + size;
        if (!made.TryGetValue(key, out Texture2D t) || t == null) made[key] = t = name == "coin" || name == "gem" ? Paint(size, size, c => { c.Scale(size / 24); if (name == "coin") Coin(c); else Gem(c); }) : Paint(size, size, c =>
        {
            c.Scale(size / 24); string d = signs[name]; bool line = d[0] == '-'; using (var path = SKPath.ParseSvgPathData(line ? d.Substring(1) : d)) using (var p = new SKPaint { IsAntialias = true, Color = 0xFFFFFFFF, Style = line ? SKPaintStyle.Stroke : SKPaintStyle.Fill, StrokeWidth = 3.4f, StrokeCap = SKStrokeCap.Round, StrokeJoin = SKStrokeJoin.Round }) { path.FillType = SKPathFillType.EvenOdd; c.DrawPath(path, p); }
        });
        e.style.backgroundImage = Background.FromTexture2D(t); if (name != "coin" && name != "gem") e.style.unityBackgroundImageTintColor = Hue(colour); return e;
    }
    static void Coin(SKCanvas c)
    {
        using (var p = new SKPaint { IsAntialias = true })
        {
            p.Color = 0xFF9C5408; c.DrawCircle(12, 12.6f, 11, p); p.Color = 0xFFD98412; c.DrawCircle(12, 12.3f, 10.4f, p);
            using (var s = SKShader.CreateLinearGradient(new SKPoint(5, 2), new SKPoint(19, 22), new SKColor[] { 0xFFFFF1A0, 0xFFFFC935, 0xFFF59E1B }, null, SKShaderTileMode.Clamp)) using (var q = new SKPaint { IsAntialias = true, Shader = s }) c.DrawCircle(12, 11.5f, 10, q);
            p.Color = 0xFFE99414; p.Style = SKPaintStyle.Stroke; p.StrokeWidth = 1.2f; c.DrawCircle(12, 11.5f, 7.4f, p); p.Style = SKPaintStyle.Fill;
            using (var star = SKPath.ParseSvgPathData("M12 5.800L13.700 9.500L17.700 10L14.800 12.700L15.500 16.700L12 14.700L8.500 16.700L9.200 12.700L6.300 10L10.300 9.500Z")) { p.Color = 0xFFD07A0C; c.Translate(0, .7f); c.DrawPath(star, p); c.Translate(0, -.7f); p.Color = 0xFFFFFBE0; c.DrawPath(star, p); }
        }
    }
    static void Gem(SKCanvas c)
    {
        void Fill(string d, uint colour) { using (var path = SKPath.ParseSvgPathData(d)) using (var p = new SKPaint { IsAntialias = true, Color = colour }) c.DrawPath(path, p); }
        Fill("M6.500 2.500H17.500L23.300 9.600L12 22.800L.700 9.600Z", 0xFF14549C); Fill("M7 3.500H17L22 9.500H2Z", 0xFF7FE6FF); Fill("M2 9.500H8L12 21.500Z", 0xFF2E9BEA); Fill("M8 9.500H16L12 21.500Z", 0xFF56C8FA); Fill("M16 9.500H22L12 21.500Z", 0xFF2383DA); Fill("M7 3.500L8 9.500H2Z", 0xFFA9F1FF); Fill("M7 3.500H17L12 5.800Z", 0xFFE8FDFF); Fill("M7 3.500L12 5.800L8 9.500Z", 0xFFC6F7FF); Fill("M17 3.500L22 9.500H16Z", 0xFF5CCBF7);
    }

    public static Color Hue(uint v) => new Color((v >> 16 & 255) / 255f, (v >> 8 & 255) / 255f, (v & 255) / 255f, (v >> 24) / 255f);

    /** A picture of so many points, painted by `draw`. */
    public static Texture2D Paint(float w, float h, Action<SKCanvas> draw)
    {
        int W = Mathf.Max(1, Mathf.RoundToInt(w * ratio)), H = Mathf.Max(1, Mathf.RoundToInt(h * ratio));
        using (var b = new SKBitmap(new SKImageInfo(W, H, SKColorType.Rgba8888, SKAlphaType.Premul))) { using (var c = new SKCanvas(b)) { c.Clear(SKColors.Transparent); c.Scale((float)W / w, (float)H / h); draw(c); c.Flush(); } return Texture(Dots(b), W, H); }
    }
    /** The dots as Unity wants them: its first row is the lowest, and how solid a dot is has not been multiplied in. */
    public static unsafe byte[] Dots(SKBitmap b)
    {
        int n = b.Width * 4, h = b.Height; var all = new byte[n * h]; fixed (byte* to = all) using (SKPixmap p = b.PeekPixels()) for (int y = 0; y < h; y++) p.ReadPixels(new SKImageInfo(b.Width, 1, SKColorType.Rgba8888, SKAlphaType.Unpremul), (IntPtr)(to + (h - 1 - y) * n), n, 0, y); return all;
    }
    public static Texture2D Texture(byte[] dots, int w, int h)
    {
        var t = new Texture2D(w, h, GraphicsFormat.R8G8B8A8_SRGB, TextureCreationFlags.None) { filterMode = FilterMode.Bilinear, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.HideAndDontSave }; t.LoadRawTextureData(dots); t.Apply(false, true); return t;
    }
}
