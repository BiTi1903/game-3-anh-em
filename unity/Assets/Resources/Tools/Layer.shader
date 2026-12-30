// Lays the kept shadow of all that stands still under the shadow of what moves: its depths go
// into the picture and into the depths of the chip at once.
Shader "Game/Tools/Layer"
{
    SubShader
    {
        Pass
        {
            Cull Off ZWrite On ZTest Always
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex vert
            #pragma fragment frag
            #if defined(SHADER_API_GLES3) || defined(SHADER_API_VULKAN) || defined(SHADER_API_METAL)
            #define DEEP Texture2D_float
            #else
            #define DEEP Texture2D
            #endif
            // way: is the first row at the bottom, does the chip count from far to near, dots in a row.
            DEEP picture; float4 way;
            float4 vert(float3 p : POSITION) : SV_Position { return float4(p.xy, .5, 1); }
            float4 frag(float4 at : SV_Position, out float deep : SV_Depth) : SV_Target
            {
                float d = picture.Load(int3(int2(at.xy), 0)).x; deep = way.y > .5 ? 1 - d : d; return float4(d, 0, 0, 1);
            }
            ENDHLSL
        }
    }
}
