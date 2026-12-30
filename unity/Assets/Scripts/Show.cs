using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering.Universal;

// The trial itself: day and night, three levels of quality and a count of the frames.
public class Show : MonoBehaviour
{
    public Light sun;
    public Light[] lamps;
    public Transform[] worlds;
    public Vector3[] worldAt;
    public Renderer[] glowing;
    public Material dayRoom, nightRoom;
    public ReflectionProbe mirror;
    public Orbit orbit;
    public Vector3 sunFrom, moonFrom;
    public Color sunColor, moonColor;

    static readonly string[] levels = { "Nhẹ", "Vừa", "Cao" };
    static readonly List<Rect> spots = new List<Rect>();
    static readonly int[] glowNames = { Shader.PropertyToID("emissiveFactor"), Shader.PropertyToID("_EmissiveFactor"), Shader.PropertyToID("_EmissionColor") };
    readonly List<(Material material, int name, Color color)> glows = new List<(Material, int, Color)>();
    readonly List<float> times = new List<float>();
    bool night;
    int level = 2;
    float fps, slow, since;
    GUIStyle button, text;
    Texture2D plate;

    void Start()
    {
        QualitySettings.vSyncCount = 0;
        // A phone rests at 60 until a game asks for more, so ask for the most it can show.
        double most = Mathf.Max(60, (float)Screen.currentResolution.refreshRateRatio.value);
        foreach (Resolution r in Screen.resolutions) most = System.Math.Max(most, r.refreshRateRatio.value);
        Application.targetFrameRate = Mathf.RoundToInt((float)most);
        Screen.sleepTimeout = SleepTimeout.NeverSleep;
        foreach (Renderer r in glowing)
        {
            Material m = r.material;
            foreach (int name in glowNames)
                if (m.HasProperty(name)) { glows.Add((m, name, m.GetColor(name))); break; }
        }
        Level(2); Hour(false);
    }

    public void Hour(bool dark)
    {
        night = dark;
        RenderSettings.skybox = dark ? nightRoom : dayRoom;
        RenderSettings.ambientMode = UnityEngine.Rendering.AmbientMode.Trilight;
        RenderSettings.ambientSkyColor = dark ? new Color(.17f, .19f, .42f) : new Color(.62f, .72f, .95f);
        RenderSettings.ambientEquatorColor = dark ? new Color(.17f, .12f, .28f) : new Color(.60f, .58f, .72f);
        RenderSettings.ambientGroundColor = dark ? new Color(.07f, .06f, .14f) : new Color(.42f, .38f, .42f);
        sun.transform.rotation = Quaternion.LookRotation(-(dark ? moonFrom : sunFrom));
        sun.color = dark ? moonColor : sunColor;
        sun.intensity = dark ? .55f : 2.1f;
        foreach (Light l in lamps) l.enabled = dark;
        foreach (var g in glows) g.material.SetColor(g.name, g.color * (dark ? 2.1f : .55f));
        mirror.RenderProbe();
    }

    void Level(int n)
    {
        level = n;
        var pipe = (UniversalRenderPipelineAsset)UnityEngine.Rendering.GraphicsSettings.currentRenderPipeline;
        pipe.renderScale = new[] { .7f, .85f, 1f }[n];
        pipe.msaaSampleCount = new[] { 1, 2, 4 }[n];
        pipe.shadowCascadeCount = new[] { 1, 1, 2 }[n];
    }

    void Update()
    {
        times.Add(Time.unscaledDeltaTime); since += Time.unscaledDeltaTime;
        if (since >= 1)
        {
            fps = times.Count / since; slow = 0;
            foreach (float t in times) slow = Mathf.Max(slow, t * 1000);
            Debug.Log($"Khung hinh: {fps:0} moi giay, cham nhat {slow:0} ms, muc {level}");
            times.Clear(); since = 0;
        }
    }

    // Planets are endlessly far away, so they move with the eye.
    public void LateUpdate()
    {
        Transform eye = orbit.transform;
        // Upright the eye stands far away, and the shadows have to reach past the island.
        var pipe = (UniversalRenderPipelineAsset)UnityEngine.Rendering.GraphicsSettings.currentRenderPipeline;
        pipe.shadowDistance = Vector3.Distance(eye.position, orbit.centre) + 34;
        for (int i = 0; i < worlds.Length; i++)
            worlds[i].SetPositionAndRotation(eye.position + worldAt[i], Quaternion.LookRotation(worldAt[i], eye.up));
    }

    public static bool OnButtons(Vector2 p)
    {
        p.y = Screen.height - p.y;
        foreach (Rect r in spots) if (r.Contains(p)) return true;
        return false;
    }

    void OnGUI()
    {
        float u = Mathf.Min(Screen.width, Screen.height) / 100f;
        if (button == null)
        {
            plate = new Texture2D(1, 1); plate.SetPixel(0, 0, new Color(.13f, .09f, .32f, .78f)); plate.Apply();
            button = new GUIStyle(GUI.skin.label) { alignment = TextAnchor.MiddleCenter, fontStyle = FontStyle.Bold };
            button.normal.background = button.hover.background = button.active.background = plate;
            button.normal.textColor = button.hover.textColor = button.active.textColor = Color.white;
            text = new GUIStyle(button) { fontStyle = FontStyle.Normal };
        }
        button.fontSize = text.fontSize = Mathf.RoundToInt(3.6f * u);
        Rect safe = Screen.safeArea;
        float left = safe.x + 3 * u, bottom = Screen.height - safe.y - 3 * u, top = Screen.height - safe.yMax + 3 * u;
        GUI.Label(new Rect(left, top, 58 * u, 8 * u), fps > 0 ? $"{fps:0} hình/giây · chậm nhất {slow:0} ms" : "Đang đo", text);
        spots.Clear();
        string[] names = { night ? "Ban ngày" : "Ban đêm", "Hình: " + levels[level], orbit.spin ? "Dừng xoay" : "Tự xoay" };
        for (int i = 0; i < names.Length; i++)
        {
            var r = new Rect(left + i * 31.5f * u, bottom - 11 * u, 30 * u, 11 * u);
            spots.Add(r);
            if (!GUI.Button(r, names[i], button)) continue;
            if (i == 0) Hour(!night); else if (i == 1) Level((level + 2) % 3); else orbit.spin = !orbit.spin;
        }
    }
}
