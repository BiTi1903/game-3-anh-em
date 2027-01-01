// Draws the native models, the sky over them and the sea under them. The light is in KitCore.hlsl.
Shader "Game/Kit"
{
    Properties { _Cull("", Float) = 2 }
    SubShader
    {
        HLSLINCLUDE
        #pragma target 4.5
        float4 kitSun, kitInk, kitHigh, kitSide, kitLow, kitLens, kitFrom; float kitTime;
        // The numbers of a kit are those of three.js, and so are the matrices: only the last step turns to Unity.
        float4x4 kitSee, kitAt, kitEye; float4 clipFix;
        #include "KitCore.hlsl"
        float4 Place(float3 at) { float4 p = mul(kitSee, float4(at, 1)); p.y *= clipFix.x; p.z = p.z * clipFix.y + p.w * clipFix.z; return p; }
        ENDHLSL
        // 0: a model.
        Pass
        {
            Cull [_Cull] ZWrite On ZTest LEqual
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #if defined(SHADER_API_GLES3) || defined(SHADER_API_VULKAN) || defined(SHADER_API_METAL)
            Texture2D_float kitShade;
            #else
            Texture2D kitShade;
            #endif
            // kitShadeFix: how wide the picture of the shadow is (0: none), and how much nearer a thing must be to give shade.
            float4x4 kitShadeSee; float4 kitShadeFix; float kitTakes;
            struct In { float3 position : POSITION; float4 normal : NORMAL; float4 lit : COLOR; float4 surf : TEXCOORD0; };
            struct Out { float4 to : SV_Position; float3 at : TEXCOORD0; float3 n : TEXCOORD1; float4 lit : TEXCOORD2; float4 surf : TEXCOORD3; float4 haze : TEXCOORD4; };
            Out vert(In i)
            {
                Out o; o.at = KitWind(mul(kitAt, float4(i.position, 1)).xyz, i.surf.w, kitTime); o.n = mul((float3x3)kitAt, i.normal.xyz);
                o.lit = float4(pow(max(i.lit.rgb, 0.0), 2.2) * 4.0, i.lit.a); o.surf = i.surf; o.haze = KitHaze(o.at - kitFrom.xyz); o.to = Place(o.at); return o;
            }
            float Sun(float3 at)
            {
                if (kitTakes * kitShadeFix.x < 1) return 1;
                float4 p = mul(kitShadeSee, float4(at, 1)); float3 s = p.xyz / p.w * .5 + .5; if (any(abs(s - .5) > .49)) return 1;
                float2 q = s.xy * kitShadeFix.x; int2 c = (int2)floor(q); float2 f = q - c; float seen = 0, all = 0;
                for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++)
                {
                    float2 w = saturate(1.5 - abs(float2(x, y) + .5 - f)); float k = w.x * w.y; all += k;
                    seen += k * step(s.z - kitShadeFix.y, kitShade.Load(int3(c + int2(x, y), 0)).r);
                }
                return seen / all;
            }
            float4 frag(Out i) : SV_Target { return float4(KitShow(lerp(KitLight(i.at, i.at - kitFrom.xyz, normalize(i.n), i.lit.rgb, i.lit.a, i.surf, Sun(i.at), kitTime), i.haze.rgb, i.haze.a)), 1); }
            ENDHLSL
        }
        // 1: the sea, a flat sheet.
        Pass
        {
            Cull Off ZWrite On ZTest LEqual
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            struct Out { float4 to : SV_Position; float3 at : TEXCOORD0; };
            Out vert(float3 p : POSITION) { Out o; o.at = mul(kitAt, float4(p.x, 0, p.y, 1)).xyz; o.to = Place(o.at); return o; }
            float4 frag(Out i) : SV_Target { return float4(KitShow(KitSea(i.at, i.at - kitFrom.xyz, kitTime)), 1); }
            ENDHLSL
        }
        // 2: the sky, behind all that is there already.
        Pass
        {
            Cull Off ZWrite Off ZTest LEqual
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            struct Out { float4 to : SV_Position; float3 way : TEXCOORD0; };
            Out vert(float3 p : POSITION)
            {
                Out o; o.to = float4(p.x, p.y * clipFix.x, .99999 * clipFix.y + clipFix.z, 1);
                o.way = mul((float3x3)kitEye, float3((p.x + kitLens.z) * kitLens.x, (p.y + kitLens.w) * kitLens.y, -1)); return o;
            }
            float4 frag(Out i) : SV_Target { return float4(KitShow(KitSky(normalize(i.way), kitTime)), 1); }
            ENDHLSL
        }
    }
}
