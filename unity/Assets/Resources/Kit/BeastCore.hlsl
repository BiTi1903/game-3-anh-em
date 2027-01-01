// The light of the animals. Plain enough for both HLSL and GLSL: unity/tools/beast-view.mjs shows the same lines
// in a browser. An animal turns, bends and flies through day and night, so nothing but the shade in its folds is baked.

float BeastHash(float3 p) { p = frac(p * float3(0.1031, 0.1130, 0.0973)); p += dot(p, p.yxz + 33.33); return frac((p.x + p.y) * p.z); }
float BeastNoise(float3 p)
{
    float3 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(lerp(BeastHash(i), BeastHash(i + float3(1.0, 0.0, 0.0)), f.x), lerp(BeastHash(i + float3(0.0, 1.0, 0.0)), BeastHash(i + float3(1.0, 1.0, 0.0)), f.x), f.y),
        lerp(lerp(BeastHash(i + float3(0.0, 0.0, 1.0)), BeastHash(i + float3(1.0, 0.0, 1.0)), f.x), lerp(BeastHash(i + float3(0.0, 1.0, 1.0)), BeastHash(i + float3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}

// The studio around an animal, for what shines: a wide window above, a small warm one at the side, a violet floor.
float3 BeastRoom(float3 r, float day)
{
    float3 c = lerp(lerp(float3(0.16, 0.09, 0.40), float3(0.20, 0.42, 0.95), smoothstep(-0.5, 0.7, r.y)), lerp(float3(0.50, 0.38, 0.44), float3(0.55, 0.78, 1.05), smoothstep(-0.5, 0.6, r.y)), day);
    c += float3(1.5, 1.45, 1.6) * smoothstep(0.55, 0.85, r.y) * (0.65 + 0.35 * day);
    return c + float3(1.5, 0.85, 0.5) * smoothstep(0.80, 0.94, dot(r, float3(0.80, 0.25, 0.545)));
}

// Small stars that twinkle under the skin. wide: how much of a cell one dot of the screen covers.
float BeastStars(float3 p, float wide, float t)
{
    float3 id = floor(p), f = p - id - 0.5; float s = BeastHash(id + 0.5); if (s < 0.72) return 0.0;
    float3 o = (float3(BeastHash(id + 3.1), BeastHash(id + 5.7), BeastHash(id + 7.9)) - 0.5) * 0.5; float size = max(0.15, wide * 1.3), l = length(f - o);
    return smoothstep(size, size * 0.2, l) * (0.15 / size) * (1.0 - smoothstep(0.4, 1.0, wide)) * (0.45 + 0.55 * sin(t * (1.0 + 3.0 * frac(s * 37.0)) + s * 90.0));
}

// n: the way out. v: from the eye to the place. rest: the place on the animal at rest, for what lies in its skin.
// paint: sRGB, open: how much of the light around reaches it. surf: gloss, metal, glow, sky. day: 0 to 1. who: a number of its own.
float3 BeastLight(float3 n, float3 v, float3 rest, float wide, float3 paint, float open, float4 surf, float day, float t, float who)
{
    if (dot(n, v) > 0.0) n = n - 2.0 * dot(n, v) * v;
    float3 c = pow(max(paint, float3(0.0, 0.0, 0.0)), float3(2.2, 2.2, 2.2)); float gloss = surf.x, metal = surf.y, face = max(0.0, -dot(n, v)), edge = 1.0 - face;
    // The lamp hangs over the shoulder of whoever looks, a little to the right: a face is never dark.
    float3 key = normalize(float3(0.36, 0.95, 0.42) - v * 0.75); float way = dot(n, key), lit = smoothstep(-0.45, 1.0, way), high = n.y * 0.5 + 0.5;
    float3 lamp = lerp(float3(0.92, 0.90, 1.08), float3(1.22, 1.10, 0.94), day), air = lerp(lerp(float3(0.34, 0.18, 0.60), float3(0.34, 0.56, 1.0), high), lerp(float3(0.60, 0.46, 0.52), float3(0.58, 0.74, 1.0), high), day);
    // The galaxy in the skin: two veils of colour that drift, and stars.
    if (surf.w > 0.01)
    {
        float a = BeastNoise(rest * 2.1 + float3(0.0, t * 0.05, who * 9.0)), b = BeastNoise(rest * 4.7 - a * 1.6 + 7.0);
        float3 veil = c * (0.62 + 0.55 * a) + (c.brg * 0.55 + float3(0.05, 0.02, 0.10)) * smoothstep(0.42, 0.85, a * 0.55 + b * 0.45) * 0.9;
        c = lerp(c, veil, surf.w);
    }
    // Light goes a little way into it, so the turn to the shade is warm and full of its own colour.
    float3 own = c / max(max(c.r, max(c.g, c.b)), 0.02), turn = own * own * exp(-(way + 0.05) * (way + 0.05) * 9.0);
    float3 shut = lerp(pow(own, float3(1.5, 1.5, 1.5)) * 0.36 + float3(0.03, 0.01, 0.07), float3(1.0, 1.0, 1.0), smoothstep(0.1, 0.95, open));
    float3 o = c * (lamp * lit * 0.98 + air * 0.52 + turn * 0.20) * shut;
    float3 r = reflect(v, n), h = normalize(key - v); float nh = max(0.0, dot(n, h)), near = open * open, fres = edge * edge; fres *= fres * edge;
    if (metal > 0.01)
    {
        float3 m = BeastRoom(r, day) * (c * 1.55 + 0.03) * lerp(0.35, 1.0, near) + c * 0.22 * lamp; o = lerp(o, m, metal);
    }
    float shine = pow(nh, lerp(9.0, 220.0, gloss * gloss)) * (0.06 + gloss * gloss * 1.25);
    o += lamp * shine * near * lerp(float3(1.0, 1.0, 1.0), own, metal) + BeastRoom(r, day) * (fres * (0.20 + 0.55 * gloss) + 0.045 * gloss) * near * (1.0 - metal);
    // A seam of light along the edge, cool from above and rosy from below.
    o += lerp(float3(0.95, 0.42, 0.95), lerp(float3(0.40, 0.78, 1.20), float3(1.0, 0.92, 0.80), day), high) * pow(edge, 3.2) * (0.62 - 0.30 * day) * (0.35 + 0.65 * near) * (1.0 - metal * 0.6);
    o += c * surf.z * (1.25 + 0.35 * sin(t * 2.2 + rest.y * 4.0 + who * 6.28) + 0.5 * edge);
    if (surf.w > 0.01) o += float3(1.05, 1.0, 0.92) * (BeastStars(rest * 7.5 + 3.0, wide * 7.5, t) * 1.5 + BeastStars(rest * 13.0, wide * 13.0, t) * 0.9) * surf.w * (1.0 - 0.45 * day);
    return o;
}

// From light to what the screen shows. It gives sRGB numbers.
float3 BeastShow(float3 c)
{
    float l = dot(c, float3(0.25, 0.6, 0.15)); c = max(lerp(float3(l, l, l), c, 1.10), 0.0);
    c = c * (1.0 + c * 0.05) / (1.0 + c * 0.42); return pow(saturate(c * 1.06), float3(0.4545, 0.4545, 0.4545));
}

// An animal comes out of stardust and goes back into it. Below 0 there is nothing, in w; rgb is the hem that burns.
float4 BeastDust(float3 rest, float shown, float t)
{
    float n = BeastNoise(rest * 5.5 + float3(0.0, -t * 0.25, 0.0)) * 0.62 + BeastNoise(rest * 15.0) * 0.38, k = n - (1.0 - shown) * 1.12 + 0.06;
    return float4(float3(0.55, 0.85, 1.6) * smoothstep(0.13, 0.0, k) * 1.9, k);
}

// Hair and fins that hang free move with the air.
float3 BeastFlutter(float3 p, float loose, float t) { float a = t * 5.2 - p.z * 2.4 + p.y * 1.3; return p + float3(sin(a) * 0.085, sin(a * 0.83 + 1.3) * 0.075, cos(a * 0.61) * 0.05) * loose; }
