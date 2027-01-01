using UnityEngine;

// A native model: one mesh of Unity with all its steps of detail, made by unity/Assets/Editor/KitImport.cs out of a
// file of scripts/kit. Sub-mesh 2n is the solid part of step n, 2n+1 its leaves and cloth, which have two sides.
public sealed class KitModel : ScriptableObject
{
    public Mesh mesh;
    /** From how far away each step is used, for a model in its own size. */
    public float[] reach;
    /** The middle, and how far the model goes around it. */
    public Vector4 ball;
}
