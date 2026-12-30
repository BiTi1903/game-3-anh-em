// One piece of the page: a painted square, or a whole 3D view. The colours are those of the page
// (not linear), already multiplied by how solid they are. Places are dots of the screen, the
// first row on top. Assets/Game/App.cs fills everything in.
Shader "Game/Tools/Pane"
{
    SubShader
    {
        Pass
        {
            Cull Off ZWrite Off ZTest Always Blend One OneMinusSrcAlpha
            HLSLPROGRAM
            #pragma target 4.5
            #pragma vertex vert
            #pragma fragment frag
            Texture2D<float4> picture; SamplerState samplerpicture;
            // turn and shift: from the piece to the screen. box: the piece. part: which part of the picture.
            // keep: nothing is seen outside of it. round: left, top, right, bottom of a rounded window and its corners.
            // veil: x 1 across or 2 down, y the window is round, z the piece is turned.
            float4 turn, shift, box, part, ink, keep, cut, cutRound, veil, veilAt, veilOf, screen;
            struct Out { float4 at : SV_Position; float2 uv : TEXCOORD0; float2 px : TEXCOORD1; };
            Out vert(uint id : SV_VertexID)
            {
                float2 k = float2(id == 1 || id >= 4 ? 1 : 0, id == 2 || id == 3 || id == 5 ? 1 : 0), p = box.xy + k * box.zw;
                float2 at = float2(turn.x * p.x + turn.z * p.y, turn.y * p.x + turn.w * p.y) + shift.xy;
                if (veil.z < .5) { at = clamp(at, keep.xy, keep.zw); k = ((at - shift.xy) / turn.xw - box.xy) / box.zw; }
                Out o; o.px = at; o.uv = part.xy + k * part.zw; o.at = float4(at * screen.xy - 1, .5, 1); return o;
            }
            float4 frag(Out i) : SV_Target
            {
                float4 c = picture.Sample(samplerpicture, i.uv) * ink; float2 p = i.px;
                if (veil.z > .5) c *= p.x >= keep.x && p.y >= keep.y && p.x <= keep.z && p.y <= keep.w ? 1 : 0;
                if (veil.y > .5)
                {
                    float r = p.y < (cut.y + cut.w) * .5 ? (p.x < (cut.x + cut.z) * .5 ? cutRound.x : cutRound.y) : (p.x < (cut.x + cut.z) * .5 ? cutRound.w : cutRound.z);
                    float2 half_ = (cut.zw - cut.xy) * .5, q = abs(p - (cut.xy + cut.zw) * .5) - half_ + r;
                    c *= saturate(.5 - (length(max(q, 0)) + min(max(q.x, q.y), 0) - r));
                }
                if (veil.x > .5)
                {
                    float t = veil.x < 1.5 ? p.x : p.y;
                    float v = t < veilAt.y ? lerp(veilOf.x, veilOf.y, saturate((t - veilAt.x) / max(.001, veilAt.y - veilAt.x))) : t < veilAt.z ? lerp(veilOf.y, veilOf.z, saturate((t - veilAt.y) / max(.001, veilAt.z - veilAt.y))) : lerp(veilOf.z, veilOf.w, saturate((t - veilAt.z) / max(.001, veilAt.w - veilAt.z)));
                    c *= v;
                }
                return c;
            }
            ENDHLSL
        }
    }
}
