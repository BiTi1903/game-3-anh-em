using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

// The page tells what to draw, so all that is left of a pipeline is to hand it over.
public sealed class Pipe : RenderPipeline
{
    public static System.Action<CommandBuffer, Camera> draw;
    protected override void Render(ScriptableRenderContext context, List<Camera> cameras)
    {
        foreach (Camera camera in cameras)
        {
            var c = new CommandBuffer { name = "Game" };
            if (camera.cameraType == CameraType.Game && draw != null) draw(c, camera); else { c.SetRenderTarget(BuiltinRenderTextureType.CameraTarget); c.ClearRenderTarget(true, true, Color.black); }
            context.ExecuteCommandBuffer(c); c.Release(); context.Submit();
        }
    }
}
