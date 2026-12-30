using UnityEngine.Rendering;

public sealed class PipeAsset : RenderPipelineAsset<Pipe> { protected override RenderPipeline CreatePipeline() => new Pipe(); }
