using System;
using System.IO;
using UnityEditor;
using UnityEditor.AssetImporters;
using UnityEngine;
using UnityEngine.Rendering;

// Makes an animal out of a .beast file. What lies in the file is told in `write` of scripts/kit/beast.py.
[ScriptedImporter(1, "beast")]
public sealed class BeastImport : ScriptedImporter
{
    const int Corner = 32; const MeshUpdateFlags Quiet = MeshUpdateFlags.DontRecalculateBounds | MeshUpdateFlags.DontValidateIndices;

    public override void OnImportAsset(AssetImportContext to)
    {
        byte[] b = File.ReadAllBytes(to.assetPath); if (b.Length < 36 || System.Text.Encoding.ASCII.GetString(b, 0, 4) != "BST1") { to.LogImportError("Not a BST1 file: " + to.assetPath); return; }
        int Whole(int i) => BitConverter.ToInt32(b, i); float F(int i) => BitConverter.ToSingle(b, i);
        int corners = Whole(4), steps = Whole(8), at = 36; var model = ScriptableObject.CreateInstance<BeastModel>(); model.bones = Whole(12); model.frames = Whole(16); model.ball = new Vector4(F(20), F(24), F(28), F(32));
        var many = new int[steps]; int all = 0; for (int i = 0; i < steps; i++, at += 4) all += many[i] = Whole(at) * 3;
        int moves = model.frames * model.bones * 12; if (b.Length != at + corners * Corner + (all + moves) * 4 || corners > 65535) { to.LogImportError("Not as long as it says, or too many corners: " + to.assetPath); return; }
        string name = Path.GetFileNameWithoutExtension(to.assetPath); var mesh = new Mesh { name = name };
        mesh.SetVertexBufferParams(corners, new VertexAttributeDescriptor(VertexAttribute.Position, VertexAttributeFormat.Float32, 3), new VertexAttributeDescriptor(VertexAttribute.Normal, VertexAttributeFormat.SNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.Color, VertexAttributeFormat.UNorm8, 4),
            new VertexAttributeDescriptor(VertexAttribute.TexCoord0, VertexAttributeFormat.UNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord1, VertexAttributeFormat.UNorm8, 4), new VertexAttributeDescriptor(VertexAttribute.TexCoord2, VertexAttributeFormat.UNorm8, 4));
        mesh.SetVertexBufferData(b, at, 0, corners * Corner, 0, Quiet); at += corners * Corner;
        var order = new ushort[all]; for (int i = 0; i < all; i++, at += 4) order[i] = (ushort)Whole(at);
        mesh.SetIndexBufferParams(all, IndexFormat.UInt16); mesh.SetIndexBufferData(order, 0, 0, all, Quiet);
        model.run = new float[moves]; Buffer.BlockCopy(b, at, model.run, 0, moves * 4);
        var box = new Bounds(model.ball, Vector3.one * model.ball.w * 2); var cuts = new SubMeshDescriptor[steps];
        for (int i = 0, from = 0; i < steps; from += many[i++]) cuts[i] = new SubMeshDescriptor(from, many[i]) { vertexCount = corners, bounds = box };
        mesh.SetSubMeshes(cuts, Quiet); mesh.bounds = box;
        // Only the graphics chip needs the corners, so the phone need not keep them a second time.
        var o = new SerializedObject(mesh); o.FindProperty("m_IsReadable").boolValue = false; o.ApplyModifiedPropertiesWithoutUndo();
        model.name = name; model.mesh = mesh; to.AddObjectToAsset("mesh", mesh); to.AddObjectToAsset("model", model); to.SetMainObject(model);
    }
}
