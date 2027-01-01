// The light of the native models. Plain enough for both HLSL and GLSL: unity/tools/kit-view.mjs shows the
// same lines in a browser. Nearly all light lies baked in the corners (scripts/kit/bake.py), so what is
// left here is what moves with the eye, with the hour and with the player.
//
// kitSun: where it stands, and how far fog is in w. kitInk: its colour. kitHigh, kitSide, kitLow: the sky from the top
// to below the horizon. kitHigh.w: exposure, kitSide.w: how thick the haze is, kitLow.w: stars.

float KitHash(float2 p) { return frac(sin(dot(p, float2(41.3, 289.1))) * 43758.5); }
float KitNoise(float2 p)
{
    float2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(KitHash(i), KitHash(i + float2(1.0, 0.0)), f.x), lerp(KitHash(i + float2(0.0, 1.0)), KitHash(i + float2(1.0, 1.0)), f.x), f.y);
}

// The sky without its clouds: also what shiny things and the haze take their colour from.
float3 KitAir(float3 d)
{
    float h = d.y; float3 c = lerp(kitSide.rgb, kitHigh.rgb, smoothstep(0.0, 0.30, h));
    c = lerp(c, kitLow.rgb, smoothstep(0.0, -0.35, h));
    float s = max(0.0, dot(d, kitSun.xyz)), a = s * s * s; a *= a; float b = a * a * a; return c + kitInk.rgb * (0.22 * a + 0.35 * b * b);
}
float3 KitSky(float3 d, float t)
{
    float3 c = KitAir(d);
    float turn = atan2(d.x, -d.z);
    // Long thin clouds, drawn by the wind.
    float2 p = float2(turn * 3.2 + t * 0.004, d.y * 11.0);
    float n = KitNoise(p) * 0.6 + KitNoise(p * float2(2.1, 2.6) + 7.0) * 0.4;
    float veil = smoothstep(0.52, 0.86, n) * smoothstep(0.02, 0.10, d.y) * (1.0 - smoothstep(0.30, 0.6, d.y));
    c = lerp(c, lerp(kitSide.rgb, kitInk.rgb, 0.45) * 1.25, veil * 0.5);
    float2 q = float2(turn * 26.0, d.y * 34.0), cell = floor(q); float spark = KitHash(cell);
    float2 at = frac(q) - 0.5 - (float2(KitHash(cell + 3.1), KitHash(cell + 8.7)) - 0.5) * 0.6;
    float star = smoothstep(0.1, 0.0, length(at)) * step(0.86, spark) * (0.55 + 0.45 * sin(t * (0.8 + spark) + spark * 90.0));
    c += star * kitLow.w * smoothstep(0.10, 0.30, d.y);
    float s = dot(d, kitSun.xyz); return c + kitInk.rgb * smoothstep(0.9982, 0.9990, s) * 3.0;
}

// From light to what the screen shows, with a soft shoulder. It gives sRGB numbers.
float3 KitShow(float3 c) { c = max(c * kitHigh.w, 0.0); float l = dot(c, float3(0.25, 0.6, 0.15)); c = max(lerp(float3(l, l, l), c, 1.22), 0.0); return saturate(c / (c + 0.172) * 1.04 - 0.012); }

// How much of the air lies over a place, in w, and its colour. It changes slowly, so a corner can work it out for the dots around it.
float4 KitHaze(float3 away) { float far = length(away); float3 v = away / max(far, 0.001); return float4(KitAir(float3(v.x, max(v.y, 0.0) * 0.6 + 0.02, v.z)), 1.0 - exp(-max(0.0, far - kitSun.w) * kitSide.w)); }

// at: the place. away: from the eye to it. n: the way out. lit: baked light, open: how much sky it sees. sun: 0 in the player's shadow.
float3 KitLight(float3 at, float3 away, float3 n, float3 lit, float open, float4 surf, float sun, float t)
{
    float far = length(away); float3 v = away / max(far, 0.001); if (dot(n, v) > 0.0) n = n - 2.0 * dot(n, v) * v;
    float gloss = surf.x, glow = surf.z, running = step(0.25, surf.y) * step(surf.y, 0.75), metal = surf.y * (1.0 - running);
    float seen = open * open, bright = max(lit.r, max(lit.g, lit.b)); float3 tint = lit / max(bright, 0.02);
    float3 h = normalize(kitSun.xyz - v); float nh = max(0.0, dot(n, h)), edge = 1.0 - max(0.0, -dot(n, v)); edge *= edge; edge *= edge;
    float3 r = reflect(v, n), air = KitAir(float3(r.x, abs(r.y) * 0.9 + 0.06, r.z));
    float3 c = lit * lerp(float3(0.50, 0.44, 0.66), float3(1.0, 1.0, 1.0), sun);
    float shine = pow(nh, lerp(10.0, 160.0, gloss)) * gloss * gloss * 1.6 * sun * seen;
    c = lerp(c, lit * 0.45 + tint * air * (0.35 + 0.65 * seen), metal * 0.8);
    c += kitInk.rgb * shine * lerp(float3(1.0, 1.0, 1.0), tint, metal) + air * (edge * (0.10 + 0.55 * gloss) + 0.05 * gloss) * seen;
    // Lamps breathe a little. Water that runs over an edge has bright threads in it.
    c += lit * glow * 0.14 * sin(t * 1.7 + at.x * 3.0 + at.z * 2.0);
    if (running > 0.0) c += 0.5 * smoothstep(0.55, 0.9, KitNoise(float2((at.x + at.z) * 16.0, at.y * 3.0 + t * 3.4)));
    return c;
}

// The sea: it mirrors the sky, glitters towards the sun and fades into the haze.
float3 KitSea(float3 at, float3 away, float t)
{
    float far = length(away); float3 v = away / far; float2 p = at.xz; float calm = exp(-far * 0.035);
    float2 w = float2(KitNoise(p * 0.9 + t * 0.22) + 0.5 * KitNoise(p * 2.3 - t * 0.31), KitNoise(p * 0.9 + 40.0 - t * 0.2) + 0.5 * KitNoise(p * 2.3 + 9.0 + t * 0.27)) - 0.75;
    float3 n = normalize(float3(w.x * 0.34 * (0.25 + calm), 1.0, w.y * 0.34 * (0.25 + calm))), r = reflect(v, n); r.y = abs(r.y);
    float edge = pow(1.0 - max(0.0, -dot(v, n)), 4.0);
    float3 deep = lerp(float3(0.07, 0.24, 0.52), float3(0.16, 0.62, 0.72), saturate(w.x * 0.8 + 0.45)), c = lerp(deep, KitAir(r), 0.28 + 0.72 * edge);
    c += kitInk.rgb * pow(max(0.0, dot(r, kitSun.xyz)), 220.0) * 5.0;
    float crest = smoothstep(0.42, 0.62, w.x + w.y * 0.4) * calm; c += crest * 0.22;
    float haze = 1.0 - exp(-max(0.0, far - kitSun.w) * kitSide.w * 1.4); return lerp(c, KitAir(float3(v.x, 0.02, v.z)), haze);
}

// Leaves and cloth move with the wind.
float3 KitWind(float3 at, float sway, float t) { float a = t * 1.3 + at.x * 1.1 + at.z * 0.8; return at + float3(sin(a) * 0.026 + sin(a * 2.7 + at.y * 3.0) * 0.012, sin(a * 1.9) * 0.006, cos(a * 0.8) * 0.018) * sway; }
