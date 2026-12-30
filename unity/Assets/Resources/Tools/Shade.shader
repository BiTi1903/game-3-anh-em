// How deep a thing lies as seen from the sun, as one plain number.
Shader "Game/Tools/Shade"
{
    Properties { _Cull("", Float) = 1 }
    SubShader
    {
        Pass
        {
            Cull [_Cull] ZWrite On ZTest LEqual
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile _ BONES CROWD
            #pragma multi_compile _ HOLES
            float4x4 shadeSee, shadeAt, bindMatrix, bindMatrixInverse; float4 clipFix; float cut;
            Texture2D<float4> boneTexture; Texture2D<float4> holes; SamplerState samplerholes;
            #ifdef CROWD
            StructuredBuffer<float4> copies_instanceMatrix;
            #endif
            struct In { float3 position : POSITION; float2 uv : TEXCOORD0;
            #ifdef BONES
                float4 bone : TEXCOORD1; float4 pull : TEXCOORD2;
            #endif
                uint copy : SV_InstanceID; };
            struct Out { float4 at : SV_Position; float2 uv : TEXCOORD0; float deep : TEXCOORD1; };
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
                #ifdef CROWD
                uint c = i.copy * 4; p = p.x * copies_instanceMatrix[c] + p.y * copies_instanceMatrix[c + 1] + p.z * copies_instanceMatrix[c + 2] + copies_instanceMatrix[c + 3];
                #endif
                o.at = mul(shadeSee, mul(shadeAt, p)); o.deep = o.at.z / o.at.w * .5 + .5; o.uv = i.uv;
                o.at.y *= clipFix.x; o.at.z = o.at.z * clipFix.y + o.at.w * clipFix.z; return o;
            }
            float4 frag(Out i) : SV_Target
            {
                #ifdef HOLES
                clip(holes.Sample(samplerholes, i.uv).a - cut);
                #endif
                return float4(i.deep, 0, 0, 1);
            }
            ENDHLSL
        }
    }
}
