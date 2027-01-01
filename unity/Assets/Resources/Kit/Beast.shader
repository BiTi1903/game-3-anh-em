// Draws the animals of unity/Assets/Game/Beast.cs. The light is in BeastCore.hlsl.
Shader "Game/Beast"
{
    SubShader
    {
        HLSLINCLUDE
        #pragma target 4.5
        #pragma vertex vert
        #pragma fragment frag
        // Unity reads a picture as roughly as it can unless told otherwise, and places need every digit.
        #if defined(SHADER_API_GLES3) || defined(SHADER_API_VULKAN) || defined(SHADER_API_METAL)
        Texture2D_float beastBones;
        #else
        Texture2D beastBones;
        #endif
        // The numbers are those of three.js: only the last step turns to Unity.
        float4x4 beastSee; float4 beastEye, clipFix; float beastTime, beastFrom;
        #include "BeastCore.hlsl"
        struct In { float3 position : POSITION; float4 normal : NORMAL; float4 paint : COLOR; float4 surf : TEXCOORD0; float4 joint : TEXCOORD1; float4 hold : TEXCOORD2; uint copy : SV_InstanceID; };
        struct Out { float4 to : SV_Position; float3 rest : TEXCOORD0; float3 n : TEXCOORD1; float4 paint : TEXCOORD2; float4 surf : TEXCOORD3; float4 way : TEXCOORD4; nointerpolation float3 who : TEXCOORD5; };
        Out vert(In i)
        {
            int row = (int)(beastFrom + .5) + (int)i.copy; float4 own = beastBones.Load(int3(95, row, 0)); Out o;
            float4 p = float4(BeastFlutter(i.position, max(0, i.normal.w), beastTime + own.y * 40), 1), x = 0, y = 0, z = 0; int4 j = (int4)(i.joint * 255 + .5) * 3;
            [unroll] for (int k = 0; k < 4; k++) { float w = i.hold[k]; x += w * beastBones.Load(int3(j[k], row, 0)); y += w * beastBones.Load(int3(j[k] + 1, row, 0)); z += w * beastBones.Load(int3(j[k] + 2, row, 0)); }
            float3 at = float3(dot(x, p), dot(y, p), dot(z, p)); o.n = float3(dot(x.xyz, i.normal.xyz), dot(y.xyz, i.normal.xyz), dot(z.xyz, i.normal.xyz));
            o.rest = i.position; o.paint = i.paint; o.surf = i.surf; o.who = own.xyz;
            o.to = mul(beastSee, float4(at, 1)); o.way = float4(at - beastEye.xyz, o.to.w); o.to.y *= clipFix.x; o.to.z = o.to.z * clipFix.y + o.to.w * clipFix.z; return o;
        }
        float3 Lit(Out i) { return BeastLight(normalize(i.n), normalize(i.way.xyz), i.rest, length(fwidth(i.rest)), i.paint.rgb, i.paint.a, i.surf, i.who.z, beastTime, i.who.y); }
        ENDHLSL
        // 0: one that is all there.
        Pass
        {
            Cull Back ZWrite On ZTest LEqual
            HLSLPROGRAM
            float4 frag(Out i) : SV_Target { return float4(BeastShow(Lit(i)), 1); }
            ENDHLSL
        }
        // 1: one that comes out of stardust or goes back into it.
        Pass
        {
            Cull Back ZWrite On ZTest LEqual
            HLSLPROGRAM
            float4 frag(Out i) : SV_Target { float4 dust = BeastDust(i.rest, i.who.x, beastTime); clip(dust.w); return float4(BeastShow(Lit(i) + dust.rgb), 1); }
            ENDHLSL
        }
        // 2: how far away it is. Nothing on it is a mirror. See Painter.Near.
        Pass
        {
            Cull Back ZWrite On ZTest LEqual
            HLSLPROGRAM
            float4 frag(Out i) : SV_Target { clip(BeastDust(i.rest, max(i.who.x, .001), beastTime).w * step(i.who.x, .995) + step(.995, i.who.x) * .01 ); return float4(i.way.w, 0, 0, 1); }
            ENDHLSL
        }
    }
}
