// The few names of the render pipeline that the trial uses, only so that check.sh can read
// the scripts without a Unity licence. It is not part of the project.
using UnityEngine;
namespace UnityEngine.Rendering
{
    public class VolumeParameter<T> { public T value; }
    public class VolumeComponent : ScriptableObject { }
    public class VolumeProfile : ScriptableObject { public System.Collections.Generic.List<VolumeComponent> components; public T Add<T>(bool all = false) where T : VolumeComponent => null; }
    public class Volume : MonoBehaviour { public bool isGlobal; public VolumeProfile sharedProfile; }
}
namespace UnityEngine.Rendering.Universal
{
    public enum RenderingMode { Forward, Deferred, ForwardPlus }
    public class PostProcessData : ScriptableObject { }
    public class ScriptableRendererData : ScriptableObject { }
    public class UniversalRendererData : ScriptableRendererData { public PostProcessData postProcessData; public RenderingMode renderingMode { get; set; } }
    public class UniversalRenderPipelineAsset : RenderPipelineAsset
    {
        public static UniversalRenderPipelineAsset Create(ScriptableRendererData d = null) => null;
        protected override RenderPipeline CreatePipeline() => null;
        public bool supportsHDR { get; set; } public int msaaSampleCount { get; set; } public float shadowDistance { get; set; } public int shadowCascadeCount { get; set; }
        public float shadowDepthBias { get; set; } public float shadowNormalBias { get; set; } public int maxAdditionalLightsCount { get; set; } public float renderScale { get; set; }
    }
    public class UniversalAdditionalCameraData : MonoBehaviour { public bool renderPostProcessing { get; set; } }
    public static class CameraExtensions { public static UniversalAdditionalCameraData GetUniversalAdditionalCameraData(this Camera c) => null; }
    public enum TonemappingMode { None, Neutral, ACES }
    public class Bloom : VolumeComponent { public VolumeParameter<float> threshold, intensity, scatter; }
    public class Tonemapping : VolumeComponent { public VolumeParameter<TonemappingMode> mode; }
    public class ColorAdjustments : VolumeComponent { public VolumeParameter<float> postExposure, contrast, saturation; }
    public class Vignette : VolumeComponent { public VolumeParameter<float> intensity, smoothness; }
}
