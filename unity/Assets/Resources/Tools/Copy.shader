// Pass 0 lays the finished picture on the screen, pass 1 puts a picture behind a scene.
// Pass 5 lays the page behind it. Passes 2 to 4 make the glow around what is bright.
Shader "Game/Tools/Copy"
{
    SubShader
    {
        Cull Off ZWrite Off ZTest Always
        HLSLINCLUDE
        #pragma target 4.5
        Texture2D<float4> picture, glow; SamplerState samplerpicture, samplerglow; float4 clip, dot_; float shine;
        struct Out { float4 at : SV_Position; float2 uv : TEXCOORD0; };
        Out vert(float3 p : POSITION) { Out o; o.at = float4(p.xy, .5, 1); o.uv = p.xy * .5 + .5; o.at.y *= clip.x; return o; }
        float3 Linear(float3 c) { return c <= .04045 ? c / 12.92 : pow(max(0, (c + .055) / 1.055), 2.4); }
        float3 Shown(float3 c) { return c <= .0031308 ? c * 12.92 : 1.055 * pow(max(0, c), 1 / 2.4) - .055; }
        ENDHLSL
        Pass
        {
            Blend One OneMinusSrcAlpha
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            float4 frag(Out i) : SV_Target { float4 c = picture.Sample(samplerpicture, i.uv); c.rgb = Linear(c.rgb) + glow.Sample(samplerglow, i.uv).rgb * shine * c.a; return c; }
            ENDHLSL
        }
        Pass
        {
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            float4 frag(Out i) : SV_Target { return float4(Shown(picture.Sample(samplerpicture, i.uv).rgb), 1); }
            ENDHLSL
        }
        Pass
        {
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            float4 frag(Out i) : SV_Target
            {
                float3 c = 0; for (int y = -1; y <= 1; y += 2) for (int x = -1; x <= 1; x += 2) c += Linear(picture.Sample(samplerpicture, i.uv + float2(x, y) * dot_.xy).rgb) * .25;
                float b = max(c.r, max(c.g, c.b)); return float4(c * smoothstep(.72, 1, b), 1);
            }
            ENDHLSL
        }
        Pass
        {
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            float4 frag(Out i) : SV_Target { float3 c = 0; for (int y = -1; y <= 1; y += 2) for (int x = -1; x <= 1; x += 2) c += picture.Sample(samplerpicture, i.uv + float2(x, y) * dot_.xy).rgb * .25; return float4(c, 1); }
            ENDHLSL
        }
        Pass
        {
            Blend One One
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            float4 frag(Out i) : SV_Target { float3 c = picture.Sample(samplerpicture, i.uv).rgb * .5; for (int y = -1; y <= 1; y += 2) for (int x = -1; x <= 1; x += 2) c += picture.Sample(samplerpicture, i.uv + float2(x, y) * dot_.xy).rgb * .125; return float4(c * .8, 1); }
            ENDHLSL
        }
        Pass
        {
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            float4 frag(Out i) : SV_Target { return float4(Linear(picture.Sample(samplerpicture, i.uv).rgb), 1); }
            ENDHLSL
        }
    }
}
