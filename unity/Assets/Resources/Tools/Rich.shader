// What only the app has, laid over a finished picture of a scene, see Rich.cs. Every picture in
// between has its first row at the bottom, as the shadow picture has; the scene itself may not.
//   0 where things touch and corners lie, and what colour falls on a place from those around it
//   1 the same, smooth
//   2 what a polished floor mirrors   3 stars around what shines most   4 all of it together   5 the scene, small
Shader "Game/Tools/Rich"
{
    SubShader
    {
        Cull Off ZWrite Off ZTest Always
        HLSLINCLUDE
        #pragma target 4.5
        #if defined(SHADER_API_GLES3) || defined(SHADER_API_VULKAN) || defined(SHADER_API_METAL)
        #define DEEP Texture2D_float
        #else
        #define DEEP Texture2D
        #endif
        // near: how far the eye sees at each dot, and how polished that place is.
        DEEP near_; Texture2D<float4> picture, soft, mirror, glow, stars, wide, small; SamplerState samplerpicture, samplersoft, samplermirror, samplerglow, samplerstars, samplerwide, samplersmall;
        // grid: dots of `near_`. lens: from a place on the picture to a way through the lens.
        float4 clip, grid, lens, dot_, mood, tone, flip; float4x4 eye;
        struct Out { float4 at : SV_Position; float2 uv : TEXCOORD0; };
        Out vert(float3 p : POSITION) { Out o; o.at = float4(p.xy, .5, 1); o.uv = p.xy * .5 + .5; o.at.y *= clip.x; return o; }
        float3 Linear(float3 c) { return c <= .04045 ? c / 12.92 : pow(max(0, (c + .055) / 1.055), 2.4); }
        float3 Shown(float3 c) { return c <= .0031308 ? c * 12.92 : 1.055 * pow(max(0, c), 1 / 2.4) - .055; }
        float2 Near(int2 p) { return near_.Load(int3(clamp(p, 0, int2(grid.xy) - 1), 0)).xy; }
        // The way the eye looks there, one deep. Times the depth it is the place itself.
        float3 Way(float2 uv) { return float3((uv * 2 - 1 + lens.zw) * lens.xy, -1); }
        float3 At(int2 p) { return Way((float2(p) + .5) * grid.zw) * Near(p).x; }
        float2 Page(float2 uv) { return float2(uv.x, flip.x > .5 ? 1 - uv.y : uv.y); }
        float Grain(float2 p) { return frac(52.9829189 * frac(dot(p, float2(.06711056, .00583715)))); }
        // The side a place shows, out of its neighbours: of two the nearer one, so that an edge stays an edge.
        float3 Side(int2 p, float3 at)
        {
            float3 l = at - At(p - int2(1, 0)), r = At(p + int2(1, 0)) - at, d = at - At(p - int2(0, 1)), u = At(p + int2(0, 1)) - at;
            return normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(d.z) < abs(u.z) ? d : u));
        }
        // Only what is bright and small: a white cloud is no star.
        float3 Spark(float2 uv) { return max(0, glow.SampleLevel(samplerglow, uv, 0).rgb - wide.SampleLevel(samplerwide, uv, 0).rgb * 1.6 - .04); }
        ENDHLSL
        Pass
        {
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            float4 frag(Out i) : SV_Target
            {
                int2 p = int2(i.uv * grid.xy); float deep = Near(p).x; float3 way = Way(i.uv), at = way * deep; float grain = Grain(float2(p)), shut = 0; float3 cast = 0;
                if (deep < 150)
                {
                    // Around this place: what rises above its own plane keeps the light of the sky away.
                    float3 side = Side(p, at);
                    // From far away whole towers and roofs shade each other, near by the legs of a chair do.
                    float size = 1 + max(0, deep - 14) * .05, reach = min(1.7 * size / (deep * lens.y * 2), .3), turn = grain * 6.2832;
                    for (int k = 0; k < 9; k++)
                    {
                        float r = (k + .5 + grain * .5) / 9.5; float2 q = i.uv + float2(cos(turn), sin(turn)) * float2(grid.y * grid.z, 1) * (r * r * reach + grid.w); turn += 2.3999632;
                        float3 v = (At(int2(q * grid.xy)) - at) / size; float far = dot(v, v), over = max(0, dot(v, side) - .012 - deep * .0012 / size);
                        shut += over / (far + .02) * saturate(1 - far / .9) * (.35 + r); cast += small.SampleLevel(samplersmall, Page(q), 0).rgb * over / (sqrt(far) + .05) / (1 + far * 1.5) * saturate(1.5 - far * .25);
                    }
                    shut = saturate(shut * (.36 + .04 * size)); cast /= 9;
                }
                return float4(sqrt(saturate(cast)), 1 - shut);
            }
            ENDHLSL
        }
        Pass
        {
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            float4 frag(Out i) : SV_Target
            {
                int2 p = int2(i.uv * grid.xy); float deep = Near(p).x; float4 a = soft.Load(int3(p, 0)); float sum = 1;
                for (int y = -2; y <= 2; y++) for (int x = abs(y) - 2; x <= 2 - abs(y); x++)
                {
                    int2 q = clamp(p + int2(x, y), 0, int2(grid.xy) - 1); float w = max(0, 1 - abs(Near(q).x - deep) / (deep * .02 + .03)); a += soft.Load(int3(q, 0)) * w; sum += w;
                }
                return a / sum;
            }
            ENDHLSL
        }
        Pass
        {
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            float4 frag(Out i) : SV_Target
            {
                int2 p = int2(i.uv * grid.xy); float2 here = Near(p); if (here.y < .14 || here.x > 90) return 0;
                float3 at = Way(i.uv) * here.x, side = Side(p, at); float up = dot(mul((float3x3)eye, side), float3(0, 1, 0)); if (up < .9) return 0;
                // A floor is flat: the picture of it may be a little rough, its mirror may not.
                side = normalize(mul(float3(0, 1, 0), (float3x3)eye)); float3 look = normalize(at), go = reflect(look, side); if (go.z > .6) return 0;
                float grain = Grain(float2(p)), step_ = .06 + here.x * .004, t = step_ * (.6 + grain * .3); float2 hit = -1; float gone = 0;
                for (int k = 0; k < 22; k++)
                {
                    float3 q = at + side * .015 + go * t; if (q.z > -.2) break; float2 uv = (q.xy / -q.z / lens.xy - lens.zw) * .5 + .5; if (any(uv < 0) || any(uv > 1)) break;
                    float d = -q.z - Near(int2(uv * grid.xy)).x; if (d > 0 && d < step_ * 1.6 + .25)
                    {
                        // Between the last two steps: where exactly?
                        float a = max(0, t - step_ / 1.13), b = t;
                        for (int n = 0; n < 4; n++) { float mid = (a + b) * .5; q = at + side * .015 + go * mid; uv = (q.xy / -q.z / lens.xy - lens.zw) * .5 + .5; if (-q.z > Near(int2(uv * grid.xy)).x) b = mid; else a = mid; }
                        hit = uv; gone = b; break;
                    }
                    t += step_; step_ *= 1.13;
                }
                if (hit.x < 0) return 0;
                float2 e = min(hit, 1 - hit); float edge = saturate(min(e.x, e.y) * 10), face = 1 - saturate(dot(-look, side));
                float much = smoothstep(.12, .6, here.y) * (.34 + .6 * face * face * face) * edge * saturate(1.25 - gone / 4.5);
                return float4(Linear(picture.SampleLevel(samplerpicture, Page(hit), 0).rgb) * much, much);
            }
            ENDHLSL
        }
        Pass
        {
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            float4 frag(Out i) : SV_Target
            {
                float3 all = 0;
                for (int k = 1; k <= 9; k++)
                {
                    float r = k * 1.4, w = exp(-k * .36); float2 a = float2(r, 0) * dot_.xy, b = float2(0, r) * dot_.xy;
                    all += (Spark(i.uv + a) + Spark(i.uv - a) + Spark(i.uv + b) + Spark(i.uv - b)) * w;
                }
                return float4(all, 1);
            }
            ENDHLSL
        }
        Pass
        {
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            // mood: glow, stars, colour from around, and how much of shades and mirrors. tone: colour of the shades, how much of a film.
            float4 frag(Out i) : SV_Target
            {
                float4 was = picture.Sample(samplerpicture, i.uv); float2 uv = Page(i.uv); float3 c = Linear(was.rgb);
                if (mood.w > 0)
                {
                    float4 s = soft.Sample(samplersoft, uv), m = 0; [unroll] for (int k = 0; k < 5; k++) m += mirror.Sample(samplermirror, uv + float2(k == 1 ? 1.5 : k == 2 ? -1.5 : 0, k == 3 ? 2.5 : k == 4 ? -2.5 : 0) * grid.zw) * .2; s = lerp(float4(0, 0, 0, 1), s, mood.w); m *= mood.w; float light = dot(c, float3(.2126, .7152, .0722));
                    c *= lerp(lerp(tone.rgb, 1, s.a), 1, saturate(light * 1.3 - .55)); c += s.rgb * s.rgb * (c * 1.6 + .05) * mood.z * saturate(1.4 - light);
                    c = c * (1 - m.a) + m.rgb;
                }
                c += glow.Sample(samplerglow, i.uv).rgb * mood.x + stars.Sample(samplerstars, i.uv).rgb * mood.y;
                // Deeper shades and fuller colours, as film has them, and calm corners of the picture.
                float l = dot(c, float3(.2126, .7152, .0722)); c = lerp(l, c, 1 + .14 * tone.w); c = max(0, c); float2 v = i.uv - .5; c *= 1 - dot(v, v) * .32 * tone.w; c = lerp(c, c * c * (3 - 2 * saturate(c)), .2 * tone.w);
                return float4(Shown(saturate(c)) + (Grain(i.at.xy) - .5) / 255, was.a);
            }
            ENDHLSL
        }
        Pass
        {
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            float4 frag(Out i) : SV_Target { float3 c = 0; for (int y = -1; y <= 1; y += 2) for (int x = -1; x <= 1; x += 2) c += Linear(picture.Sample(samplerpicture, i.uv + float2(x, y) * dot_.xy).rgb) * .25; return float4(c, 1); }
            ENDHLSL
        }
    }
}
