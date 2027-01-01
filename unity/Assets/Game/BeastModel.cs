using UnityEngine;

// An animal with bones, made by unity/Assets/Editor/BeastImport.cs out of a file of scripts/kit/beast.py. Sub-mesh n is step n
// of detail. All of its corners lie at rest, each held by up to four bones.
public sealed class BeastModel : ScriptableObject
{
    public Mesh mesh; public int bones, frames;
    /** Every bone of every moment of its run: three rows of four numbers, from the place at rest to the place then. */
    public float[] run;
    /** The middle, and how far it goes around it at most. */
    public Vector4 ball;
}
