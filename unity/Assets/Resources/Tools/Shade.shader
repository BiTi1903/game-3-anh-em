// How deep a thing lies as seen from the sun, as one plain number. The second pass says how far it is from
// the eye instead, and how polished it is there.
Shader "Game/Tools/Shade"
{
    Properties { _Cull("", Float) = 1 }
    SubShader
    {
        HLSLINCLUDE
        float4x4 shadeSee, shadeAt, bindMatrix, bindMatrixInverse; float4 clipFix; float cut, polish;
        // How much snow lies, and where a roof keeps it off: the same map the floors read in nest-paint.js.
        float snowDeep; float4 snowBox; float2 snowRows; Texture2D<float4> snowRoof; SamplerState samplersnowRoof;
        // Unity reads a picture as roughly as it can unless told otherwise, and places need every digit.
        #if defined(SHADER_API_GLES3) || defined(SHADER_API_VULKAN) || defined(SHADER_API_METAL)
        #define DEEP Texture2D_float
        #else
        #define DEEP Texture2D
        #endif
        DEEP boneTexture; DEEP batchingTexture; Texture2D<float4> holes; SamplerState samplerholes;
        #ifdef CROWD
        // No StructuredBuffer: see ACROSS in unity/tools/translate.mjs.
        DEEP copies_instanceMatrix;
        float4 Copy(int i) { return copies_instanceMatrix.Load(int3(i % 256, i / 256, 0)); }
        #endif
        struct In { float3 position : POSITION; float2 uv : TEXCOORD0;
        #ifdef BONES
            float4 bone : TEXCOORD1; float4 pull : TEXCOORD2;
        #endif
        #ifdef PARTS
            float part : TEXCOORD7;
        #endif
            float3 surf : TEXCOORD6;
            uint copy : SV_InstanceID; };
        struct Out { float4 at : SV_Position; float2 uv : TEXCOORD0; float deep : TEXCOORD1; float2 near : TEXCOORD2; float3 spot : TEXCOORD3; };
        #ifdef BONES
        float3 Bone(float i, float4 p)
        {
            uint w, h; boneTexture.GetDimensions(w, h); int j = (int)i * 4; int x = j % (int)w, y = j / (int)w;
            return p.x * boneTexture.Load(int3(x, y, 0)).xyz + p.y * boneTexture.Load(int3(x + 1, y, 0)).xyz + p.z * boneTexture.Load(int3(x + 2, y, 0)).xyz + boneTexture.Load(int3(x + 3, y, 0)).xyz;
        }
        #endif
        Out vert(In i)
        {
            float4 p = float4(i.position, 1); Out o;
            #ifdef BONES
            p = mul(bindMatrix, p); p = float4(Bone(i.bone.x, p) * i.pull.x + Bone(i.bone.y, p) * i.pull.y + Bone(i.bone.z, p) * i.pull.z + Bone(i.bone.w, p) * i.pull.w, 1); p = float4(mul(bindMatrixInverse, p).xyz, 1);
            #endif
            #ifdef PARTS
            uint w, h; batchingTexture.GetDimensions(w, h); int j = (int)(i.part + .5) * 4, x = j % (int)w, y = j / (int)w;
            p = p.x * batchingTexture.Load(int3(x, y, 0)) + p.y * batchingTexture.Load(int3(x + 1, y, 0)) + p.z * batchingTexture.Load(int3(x + 2, y, 0)) + batchingTexture.Load(int3(x + 3, y, 0));
            #endif
            #ifdef CROWD
            int c = (int)i.copy * 4; p = p.x * Copy(c) + p.y * Copy(c + 1) + p.z * Copy(c + 2) + Copy(c + 3);
            #endif
            p = mul(shadeAt, p); o.spot = p.xyz; o.at = mul(shadeSee, p); o.deep = o.at.z / o.at.w * .5 + .5; o.uv = i.uv; o.near = float2(o.at.w, polish < 0 ? 1 - i.surf.x : polish);
            o.at.y *= clipFix.x; o.at.z = o.at.z * clipFix.y + o.at.w * clipFix.z; return o;
        }
        ENDHLSL
        Pass
        {
            Cull [_Cull] ZWrite On ZTest LEqual
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile _ BONES CROWD PARTS
            #pragma multi_compile _ HOLES
            float4 frag(Out i) : SV_Target
            {
                #ifdef HOLES
                clip(holes.Sample(samplerholes, i.uv).a - cut);
                #endif
                return float4(i.deep, 0, 0, 1);
            }
            ENDHLSL
        }
        Pass
        {
            Cull [_Cull] ZWrite On ZTest LEqual
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile _ BONES CROWD PARTS
            #pragma multi_compile _ HOLES
            float4 frag(Out i) : SV_Target
            {
                #ifdef HOLES
                clip(holes.Sample(samplerholes, i.uv).a - cut);
                #endif
                // A floor under snow mirrors nothing.
                if (snowDeep > .002)
                {
                    float2 q = (i.spot.xz - snowBox.xy) * snowBox.zw; float row = clamp(floor((i.spot.y + .06) / snowRows.y), 0, snowRows.x - 1);
                    float open = any(q < 0) || any(q > 1) ? 1 : 1 - step(.5, snowRoof.SampleLevel(samplersnowRoof, float2(q.x, (row + q.y) / snowRows.x), 0).r);
                    i.near.y *= 1 - open * smoothstep(.1, .5, snowDeep);
                }
                return float4(i.near, 0, 1);
            }
            ENDHLSL
        }
    }
}
