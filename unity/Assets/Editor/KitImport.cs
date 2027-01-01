using System;
using System.IO;
using UnityEditor;
using UnityEditor.AssetImporters;
using UnityEngine;
using UnityEngine.Rendering;

// Makes a mesh out of a .kit file. What lies in the file is told in scripts/kit/bake.py.
[ScriptedImporter(1, "kit")]
public sealed class KitImport : ScriptedImporter
{
    const int Corner = 24; const MeshUpdateFlags Quiet = MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices;

    public override void OnImportAsset(AssetImportContext to)
    {
        byte[] b = File.ReadAllBytes(to.assetPath); if (b.Length < 28 || System.Text.Encoding.ASCII.GetString(b, 0, 4) != "KIT2") { to.LogImportError("Not a KIT2 file: " + to.assetPath); return; }
        int corners = BitConverter.ToInt32(b, 4), steps = BitConverter.ToInt32(b, 8), at = 28; float F(int i) => BitConverter.ToSingle(b, i);
        var model = ScriptableObject.CreateInstance<KitModel>(); model.ball = new Vector4(F(12), F(16), F(20), F(24)); model.reach = new float[steps];
        var many = new int[steps * 2]; int all = 0;
        for (int i = 0; i < steps; i++, at += 12) { model.reach[i] = F(at); all += many[i * 2] = BitConverter.ToInt32(b, at + 4) * 3; all += many[i * 2 + 1] = BitConverter.ToInt32(b, at + 8) * 3; }
        if (b.Length != at + corners * Corner + all * 4) { to.LogImportError("Cut short: " + to.assetPath); return; }
        string name = Path.GetFileNameWithoutExtension(to.assetPath); var mesh = new Mesh { name = name };
        mesh.SetVertexBufferParams(corners, new VertexAttributeDescriptor(VertexAttribute.Position, VertexAttributeFormat.Float32, 3), new VertexAttributeDescriptor(VertexAttribute.Normal, VertexAttributeFormat.SNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.Color, VertexAttributeFormat.UNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord0, VertexAttributeFormat.UNorm8, 4));
        mesh.SetVertexBufferData(b, at, 0, corners * Corner, 0, Quiet); at += corners * Corner;
        var order = new int[all]; Buffer.BlockCopy(b, at, order, 0, all * 4);
        // A small model counts its corners in two bytes.
        if (corners < 65536) { var less = Array.ConvertAll(order, i => (ushort)i); mesh.SetIndexBufferParams(all, IndexFormat.UInt16); mesh.SetIndexBufferData(less, 0, 0, all, Quiet); }
        else { mesh.SetIndexBufferParams(all, IndexFormat.UInt32); mesh.SetIndexBufferData(order, 0, 0, all, Quiet); }
        var box = new Bounds(model.ball, Vector3.one * model.ball.w * 2); var cuts = new SubMeshDescriptor[steps * 2];
        for (int i = 0, from = 0; i < cuts.Length; from += many[i++]) cuts[i] = new SubMeshDescriptor(from, many[i]) { vertexCount = corners, bounds = box };
        mesh.SetSubMeshes(cuts, Quiet); mesh.bounds = box;
        // Only the graphics chip needs the corners, so the phone need not keep them a second time.
        var o = new SerializedObject(mesh); o.FindProperty("m_IsReadable").boolValue = false; o.ApplyModifiedPropertiesWithoutUndo();
        model.name = name; model.mesh = mesh; to.AddObjectToAsset("mesh", mesh); to.AddObjectToAsset("model", model); to.SetMainObject(model);
    }
}
