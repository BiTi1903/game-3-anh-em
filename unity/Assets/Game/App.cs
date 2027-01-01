using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading;
using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;

// The app. Three threads share the work, as in every large game: one plays the game (Page), one paints words and buttons
// (Easel), and this one, Unity's own, draws the 3D views and lays everything on the screen.
public sealed class App : MonoBehaviour
{
    // What the page and its painter say, in the order they said it.
    struct Word { public byte[] bytes; public int size, of, lent; public Look3D look; }
    // The page wants the dots of a 3D view: for a photo, a card in the shop, a small picture.
    sealed class Look3D { public int view, w, h; public byte[] dots; public readonly ManualResetEventSlim done = new ManualResetEventSlim(); }
    sealed class Tale : Page.Host
    {
        public App app; public string agent = "", keep;
        public override byte[] File(string n) => Bag.Read(n);
        public override string Told(string w) => w == "agent" ? agent : w == "cores" ? app.cores : w == "memory" ? app.memory : w == "unity" || w == "ui" ? "1" : w == "behind" ? Interlocked.Read(ref app.unheard).ToString() : app.sound == null ? "" : w == "rate" ? app.sound.band.rate.ToString() : w == "late" ? app.sound.late.ToString(System.Globalization.CultureInfo.InvariantCulture) : "";
        public override void Say(string l, bool bad) { if (bad) Debug.LogWarning("GAME " + l); else Debug.Log("GAME " + l); }
        public override void Ask(string what, string a, string b, string c, byte[] d) { if (app.steps != null && what == "copy" && a.StartsWith("desk-")) app.Driven(a.Split('|')); else app.later.Enqueue(() => app.Asked(what, a, b, c, d)); }
        public override void Type(int how, string t, int from, int to, string kind, int most, string enter, string hint) => app.later.Enqueue(() => Phone.Type(how, t, from, to, kind, most, enter));
        public override void Ui(string name, string words) => app.later.Enqueue(() => app.ui?.Tell(name, words));
        public override void UiPicture(string key, int w, int h, byte[] dots) { Pics.Live(key, w, h, dots); }
        public override string Keep => keep;
        public override unsafe void Message(byte* d, int n) { byte[] b = app.Room(n); Marshal.Copy((IntPtr)d, b, 0, n); app.Tell(new Word { bytes = b, size = n, lent = app.page.Lends }); }
        public override unsafe bool Look(int view, int w, int h, byte* to) { var l = new Look3D { view = view, w = w, h = h }; app.asks = true; app.said.Enqueue(new Word { look = l }); for (int i = 0; !l.done.Wait(50); i++) if (app.closed || app.asleep || i > 300) return false; if (l.dots == null) return false; Marshal.Copy(l.dots, 0, (IntPtr)to, Math.Min(l.dots.Length, w * h * 4)); return true; }
        public override Band Band => app.sound?.band;
    }

    public static App one; public Ui ui; public Painter painter; public Page page; Easel easel; Tale tale; Mixer sound;
    readonly ConcurrentQueue<Word> said = new ConcurrentQueue<Word>(); readonly ConcurrentQueue<Action> later = new ConcurrentQueue<Action>(); readonly ConcurrentBag<byte[]> rooms = new ConcurrentBag<byte[]>();
    byte[] Room(int n) { if (rooms.TryTake(out byte[] b) && b.Length >= n) return b; return new byte[Math.Max(n, 65536)]; }
    // As in a browser, the game waits when the painter is far behind: what it shows as finished has then been drawn.
    long unheard; volatile bool asleep; readonly AutoResetEvent heard = new AutoResetEvent(false);
    void Tell(Word w)
    {
        w.of = answers; Interlocked.Add(ref unheard, w.size); said.Enqueue(w); var clock = System.Diagnostics.Stopwatch.StartNew();
        while ((Interlocked.Read(ref unheard) > 2 << 20 || said.Count > 6) && !closed && !asleep && clock.ElapsedMilliseconds < 15000) heard.WaitOne(20);
        waited += clock.Elapsed.TotalMilliseconds;
    }
    string cores = "4", memory = "4", words; Thread game, brush; public volatile bool closed; long beat = -1; readonly AutoResetEvent work = new AutoResetEvent(false); readonly ConcurrentQueue<Action> strokes = new ConcurrentQueue<Action>(); readonly ConcurrentQueue<(Easel.Scene scene, int of)> scenes = new ConcurrentQueue<(Easel.Scene, int)>(); volatile bool ordered; public Exception broken;
    Easel.Scene now; readonly Stack<Texture2D> tiles = new Stack<Texture2D>(); RenderTexture paper; bool changed = true, seen;
    // Which picture of the screen the page last heard of, and which one it answers. On a quick screen an answer may come after one
    // picture or after two: there it always waits for the second, so that what moves does so evenly.
    volatile int beats, answers, orderedOf; volatile bool asks; Rhythm rhythm; double tact = 1000 / 60.0; float looked = -9; double quiet, clockAt; bool drifting; int heardTo;
    readonly Dictionary<int, Sheet3D> sheets = new Dictionary<int, Sheet3D>(); sealed class Sheet3D { public RenderTexture made, glowing; public float sharp = 1; public bool lit; public int shown; }
    Material pane, copy; Rich rich;

    // ---- canvases that change in every picture -------------------------------------------------
    // The graphics chip draws them on a desk of its own (Chip.cs). It is made on the thread Unity draws on, because only
    // there one can ask which desk is Unity's, and then used by the thread that paints.
    sealed class Canvas_ { public int w, h; public Texture2D shown, own; public readonly Dictionary<uint, Texture2D> named = new Dictionary<uint, Texture2D>(); }
    readonly Dictionary<int, Canvas_> canvases = new Dictionary<int, Canvas_>();
    delegate void OnDraw(int what); static readonly OnDraw beside = Beside; static volatile Chip made; static volatile bool asked; static IntPtr desk;
    [AOT.MonoPInvokeCallback(typeof(OnDraw))]
    static void Beside(int what) { try { IntPtr d = Chip.Desk(); if (d != desk) { desk = d; made = Chip.Beside(); asked = true; } } catch (Exception) { asked = true; } }
    // A phone whose chip cannot do this may close the app at once. Then it is not asked a third time.
    string tried; int gives; bool trying;
    void Try(bool on, int more = 0) { if (tried == null || on == trying) return; trying = on; try { if (on) File.WriteAllText(tried, (Tries() + 1).ToString()); else if (more > 0) File.WriteAllText(tried, more.ToString()); else File.Delete(tried); } catch (Exception) { } }
    int Tries() { try { return tried != null && File.Exists(tried) ? int.Parse(File.ReadAllText(tried)) : 0; } catch (Exception) { return 0; } }
    bool AskChip() { if (weary || SystemInfo.graphicsDeviceType != GraphicsDeviceType.OpenGLES3 || Tries() >= 2) return false; asked = false; GL.IssuePluginEvent(Marshal.GetFunctionPointerForDelegate(beside), 1); return true; }
    void Chips()
    {
        if (!asked || page == null || easel == null) return; asked = false; Chip c = made; made = null; Page p = page;
        strokes.Enqueue(() => { bool lost = p.brush.chip != null; if (lost) p.brush.Lose(); if (c == null) { if (lost) Debug.Log("CHIP lost"); return; } int before = Tries(); Try(true); if (c.Begin()) p.brush.chip = c; Try(false, before); Debug.Log("CHIP " + (p.brush.chip != null ? "draws canvases" : "cannot draw canvases")); }); work.Set();
    }
    // A chip that needs far longer than the processor would is let off: eight slow pictures in a row, so that a first one does not count.
    volatile bool weary; int slow, rest; Chip tired;
    void Weigh(double ms)
    {
        if (tired != null && --rest <= 0) { tired.End(); tired = null; }
        Chip c = page.brush.chip; if (c == null) return; bool live = false; for (int i = 0; i < page.glass.count; i++) if (page.glass.spots[i].kind == 5) { live = true; break; }
        if (!live) return; slow = ms > 150 ? slow + 1 : 0; if (slow < 8) return; weary = true; page.brush.Lose(); tired = c; rest = 60; Debug.Log("CHIP is too slow, the processor goes on");
    }
    void Show(Easel.Live l)
    {
        bool gone = l.name == 0 && l.dots == IntPtr.Zero; if (canvases.TryGetValue(l.id, out Canvas_ v) && (gone || v.w != l.w || v.h != l.h)) { foreach (Texture2D t in v.named.Values) Painter.Toss(t); if (v.own != null) Painter.Toss(v.own); canvases.Remove(l.id); v = null; }
        if (gone) return; if (v == null) canvases[l.id] = v = new Canvas_ { w = l.w, h = l.h };
        if (l.name != 0) { if (!v.named.TryGetValue(l.name, out v.shown)) { v.named[l.name] = v.shown = Dress(Texture2D.CreateExternalTexture(l.w, l.h, TextureFormat.RGBA32, false, true, (IntPtr)l.name)); } return; }
        if (v.own == null) v.own = Dress(new Texture2D(l.w, l.h, GraphicsFormat.R8G8B8A8_UNorm, TextureCreationFlags.None)); v.own.LoadRawTextureData(l.dots, l.w * l.h * 4); v.own.Apply(false, false); Marshal.FreeHGlobal(l.dots); v.shown = v.own;
    }
    static Texture2D Dress(Texture2D t) { t.filterMode = FilterMode.Bilinear; t.wrapMode = TextureWrapMode.Clamp; t.hideFlags = HideFlags.HideAndDontSave; return t; }

    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
    static void Begin()
    {
        if (one != null || Application.isEditor) return;
        var camera = new GameObject("Eye").AddComponent<Camera>(); camera.clearFlags = CameraClearFlags.Nothing; camera.cullingMask = 0; camera.useOcclusionCulling = false; camera.gameObject.AddComponent<App>().Open(null);
    }
    public static Painter Make() => new Painter(Resources.Load<TextAsset>("Looks/looks").text, key => Resources.Load<Shader>("Looks/" + key));

    // ---- opening ---------------------------------------------------------------------------
    public int width = 1, height = 1; public float ratio = 2; Phone.Room edge;

    public void Open(Test test)
    {
        this.test = test; one = this; Application.SetStackTraceLogType(LogType.Log, StackTraceLogType.None); Application.SetStackTraceLogType(LogType.Warning, StackTraceLogType.None); QualitySettings.vSyncCount = 0; QualitySettings.anisotropicFiltering = AnisotropicFiltering.Enable; Screen.sleepTimeout = SleepTimeout.NeverSleep;
        cores = SystemInfo.processorCount.ToString(); memory = Math.Max(1, Mathf.RoundToInt(SystemInfo.systemMemorySize / 1024f)).ToString();
        painter = Make(); copy = new Material(Resources.Load<Shader>("Tools/Copy")); rich = new Rich(copy); pane = new Material(Resources.Load<Shader>("Tools/Pane")); Picture.lender = n => page.Borrow(n); Pipe.draw = Draw; Bag.Open(); Phone.Open();
        // One speed from beginning to end. Unity stops for a moment on Android each time the number of pictures is lowered or
        // raised (OnDemandRendering), and that would be at every touch after a rest.
        if (test == null) Application.targetFrameRate = Phone.Quick(SystemInfo.processorCount >= 8 && SystemInfo.systemMemorySize > 5000 ? 120 : 60);
        edge = test == null ? Phone.Edge() : default;
        width = test?.w ?? Screen.width; height = test?.h ?? Screen.height; ratio = test?.ratio ?? Phone.Ratio(); if (ui == null) ui = new Ui(this); ui.Size(width, height, ratio, edge); ui.Anew(); tale = new Tale { app = this, keep = test != null ? test.keep : Phone.Keep() + "/game.keep", agent = $"Mozilla/5.0 (Linux; Android {Phone.Version()}; {SystemInfo.deviceModel}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 Anh3Android/4.0.0 Anh3Unity/2" };
        byte[] own = test == null ? Bag.Read("steps.js") : null; steps = own != null ? System.Text.Encoding.UTF8.GetString(own) : test?.steps; ended = false;
        string live = System.Text.Encoding.UTF8.GetString(Bag.Read("app.json") ?? new byte[0]); string Part(string k) { var m = System.Text.RegularExpressions.Regex.Match(live, "\"" + k + "\"\\s*:\\s*\"([^\"]*)\""); return m.Success ? m.Groups[1].Value : ""; }
        string site = Part("site"), api = test?.api ?? Part("api"); words = $"{{\"site\":\"{site}\",\"api\":\"{api}\",\"search\":\"{test?.search ?? (steps != null ? "?may=1" : Phone.Link())}\",{Sizes()}}}"; string origin = new Uri(site).GetLeftPart(UriPartial.Authority);
        if (test == null && sound == null) sound = Mixer.On(gameObject);
        game = new Thread(() => Play(origin), 8 << 20) { Name = "Game", IsBackground = true }; game.Start(); desk = IntPtr.Zero; tried = test == null ? Phone.Keep() + "/chip.tried" : null; AskChip();
    }
    // A test says how large it is and what happens in it: `steps` runs before the game, see unity/desk/steps.js. A test
    // build for a phone has its steps in a file of the game, and tells the computer when to take a picture.
    public sealed class Test { public int w = 824, h = 1830; public float ratio = 2; public string search = "?may=1", keep, api = "http://127.0.0.1:9", steps; public Action<string> shot; }
    Test test; string steps; public volatile bool ended;
    public bool Calm => ui.Calm && strokes.IsEmpty && !ordered && !painting && scenes.IsEmpty && said.IsEmpty && later.IsEmpty; volatile bool painting;
    void Driven(string[] q)
    {
        switch (q[0])
        {
            case "desk-tell": if (q[1] == "6") { string[] v = q[3].Split(','); later.Enqueue(() => Finger(int.Parse(v[0]), int.Parse(q[2]), F(v[1]), F(v[2]), q[3])); } else page.Tell(int.Parse(q[1]), int.Parse(q[2]), string.Join("|", q, 3, q.Length - 3)); break;
            case "desk-shot": if (test != null) test.shot(q[1]); else { Debug.Log("SHOT " + q[1]); Thread.Sleep(5000); } break;
            case "desk-size": later.Enqueue(() => Size(int.Parse(q[1]), int.Parse(q[2]), float.Parse(q[3], System.Globalization.CultureInfo.InvariantCulture))); break;
            case "desk-hand": Debug.Log($"HAND {q[1]} {(int)(float.Parse(q[2]) * ratio)} {(int)(float.Parse(q[3]) * ratio)} {string.Join(" ", q, 4, q.Length - 4)}"); break;
            case "desk-end": ended = true; Debug.Log("STEPS done"); break;
        }
    }
    static float F(string v) => float.Parse(v, System.Globalization.CultureInfo.InvariantCulture);
    void Size(int w, int h, float r)
    {
        ui.Size(w, h, r, edge); changed = true;
        width = w; height = h; ratio = r; strokes.Enqueue(() => { easel.width = w; easel.height = h; easel.ratio = r; ordered = true; }); work.Set(); page.Tell(7, 0, "{" + Sizes() + "}");
    }
    string N(float v) => v.ToString("0.####", System.Globalization.CultureInfo.InvariantCulture);
    string Sizes() => $"\"w\":{N(width / ratio)},\"h\":{N(height / ratio)},\"ratio\":{N(ratio)},\"env\":{{\"safe-area-inset-top\":{N(edge.top / ratio)},\"safe-area-inset-right\":{N(edge.right / ratio)},\"safe-area-inset-bottom\":{N(edge.bottom / ratio)},\"safe-area-inset-left\":{N(edge.left / ratio)}}}";

    // The thread the game itself runs on.
    void Play(string origin)
    {
        try
        {
            page = new Page(tale) { Origin = origin }; easel = new Easel(page.glass, Math.Max(1, Math.Min(4, int.Parse(cores) / 2 - 1))) { width = width, height = height, ratio = ratio };
            page.Draw = f => { strokes.Enqueue(f); work.Set(); };
            page.DrawNow = f => { using (var done = new ManualResetEventSlim()) { strokes.Enqueue(() => { try { f(); } finally { done.Set(); } }); work.Set(); done.Wait(); } };
            page.Ordered = () => { orderedOf = answers; ordered = true; };
            brush = new Thread(Paint, 2 << 20) { Name = "Brush", IsBackground = true }; brush.Start();
            if (steps != null) page.Run(steps, "steps.js"); page.Open(words);
            var clock = new System.Diagnostics.Stopwatch();
            while (!closed)
            {
                // While the brush is still busy with earlier pictures, the game waits for the next one: they would only pile up.
                bool behind = strokes.Count > 6; double due = behind ? -1 : BitConverter.Int64BitsToDouble(Interlocked.Exchange(ref beat, BitConverter.DoubleToInt64Bits(-1))); answers = due >= 0 ? beats : beats - 1; if (!page.wants) due = -1;
                clock.Restart(); double rest = page.Turn(due); playing += clock.Elapsed.TotalMilliseconds; if (!behind && Interlocked.Read(ref beat) != BitConverter.DoubleToInt64Bits(-1) && page.wants) continue;
                page.bell.WaitOne((int)Math.Max(1, Math.Min(rest, 500)));
            }
            page.Dispose(); easel.Close();
        }
        catch (Exception e) { broken = e; Debug.LogException(e); }
    }
    // The thread that paints the words and the buttons.
    void Paint()
    {
        var clock = new System.Diagnostics.Stopwatch();
        while (!closed)
        {
            clock.Restart(); painting = true; bool any = false; int did = 0; for (int left = strokes.Count; left > 0 && strokes.TryDequeue(out Action f); left--) { any = true; did++; try { f(); } catch (Exception e) { Debug.LogException(e); } }
            if (any) page.bell.Set(); // only what lay there: a game that is faster than the brush must not keep it from showing anything
            if (ordered) { ordered = false; int of = orderedOf; try { bool first = page.brush.chip != null && gives < 30; if (first) { foreach (Glass.Spot q in page.glass.spots) if (q.kind == 5) { Try(true); gives++; break; } } scenes.Enqueue((easel.Paint(), of)); if (gives >= 30) Try(false); if (did > 0) Weigh(clock.Elapsed.TotalMilliseconds / did); } catch (Exception e) { Debug.LogException(e); } brushing += clock.Elapsed.TotalMilliseconds; continue; }
            painting = false; if (any) brushing += clock.Elapsed.TotalMilliseconds; if (!any) work.WaitOne(500);
        }
        Chip c = page.brush.chip; if (c != null) { page.brush.Lose(); c.End(); } tired?.End();
    }

    // ---- every picture ---------------------------------------------------------------------
    void Update()
    {
        Step(); if (steps == null) return;
        // A test build says how it is getting on.
        float now = Time.realtimeSinceStartup; pace++; worst = Mathf.Max(worst, Time.unscaledDeltaTime); if (now < told + 5) return;
        Debug.Log($"PACE {now:0} s: {pace / (now - told):0.0} updates each second, longest {worst * 1000:0} ms, {painter.drawn} draws, waiting: {said.Count} words, {strokes.Count} strokes, {scenes.Count} scenes; ms: game {playing - waited:0} (waited {waited:0}), brush {brushing:0}, hear {hearing:0} ({bytes / 1048576f:0.0} MB {painter.Spent()}), take {taking:0}, draw {laying:0} in {pictures}");
        told = now; pace = pictures = 0; worst = 0; bytes = 0; playing = waited = brushing = hearing = taking = laying = 0;
    }
    float told, worst; int pace, pictures; double waited, playing, hearing, taking, laying, brushing; long bytes;
    public void Step()
    {
        while (later.TryDequeue(out Action f)) try { f(); } catch (Exception e) { Debug.LogException(e); }
        if (ui.Step()) { changed = true; if (!seen && test == null) { seen = true; Phone.Ready(); } } if (page == null) return; Chips(); Watch(); Fingers();
        // The screen must not wait for a long message, so only a part of every picture goes into hearing. A home that opens is
        // told in one long breath behind its door: then it may take more.
        double began = Time.realtimeSinceStartupAsDouble; if (heardTo == 0 && Interlocked.Read(ref unheard) < 1 << 18) quiet = began; double until = began + (test != null ? .03 : began - quiet > .3 ? (drifting ? .009 : .024) : tact * .00045); bool fresh = false; var clock = System.Diagnostics.Stopwatch.StartNew();
        int shown = test == null && tact < 10 && !asks && said.Count < 4 && Interlocked.Read(ref unheard) < 1 << 20 ? Time.frameCount - 2 : int.MaxValue;
        while (said.TryPeek(out Word m) && m.of <= shown && page.Came(m.lent))
        {
            if (m.look != null) { try { m.look.dots = Dots(m.look); } catch (Exception e) { Debug.LogException(e); } asks = false; m.look.done.Set(); } else { if (!painter.Hear(new ReadOnlySpan<byte>(m.bytes, 0, m.size), ref heardTo, until)) break; if (m.bytes.Length < 1 << 20 && rooms.Count < 12) rooms.Add(m.bytes); fresh = true; Interlocked.Add(ref unheard, -m.size); bytes += m.size; }
            said.TryDequeue(out _); heard.Set(); if (Time.realtimeSinceStartupAsDouble > until) break;
        }
        hearing += clock.Elapsed.TotalMilliseconds; clock.Restart();
        while (scenes.TryPeek(out var s) && (s.of <= shown || scenes.Count > 2) && scenes.TryDequeue(out s)) { Take(s.scene); changed = true; } taking += clock.Elapsed.TotalMilliseconds;
        if (fresh || painter.fresh) changed = true;
        if (test == null && Time.realtimeSinceStartup > looked + 1) { looked = Time.realtimeSinceStartup; double hz = Screen.currentResolution.refreshRateRatio.value; tact = 1000 / (hz > 20 && hz < 500 ? hz : 60); }
        beats = Time.frameCount; clockAt = test == null ? rhythm.Next(page.Now, tact) : page.Now; Interlocked.Exchange(ref beat, BitConverter.DoubleToInt64Bits(clockAt)); page.bell.Set();
        // What moves by itself needs a new picture, also while the page is busy.
        drifting = false; if (now != null) for (int i = 0; i < now.count; i++) if (now.spots[i].drifts) { drifting = changed = true; break; }
        if (!seen && now != null && (painter.warm || Time.realtimeSinceStartup > 14)) { seen = true; Phone.Ready(); }
    }

    // The squares that were painted go to the graphics chip, those nobody needs come back.
    void Take(Easel.Scene s)
    {
        foreach (Easel.Fresh f in s.fresh)
        {
            var t = f.cell.shown as Texture2D; if (t == null) { t = tiles.Count > 0 ? tiles.Pop() : new Texture2D(Easel.Size, Easel.Size, GraphicsFormat.R8G8B8A8_UNorm, TextureCreationFlags.None) { filterMode = FilterMode.Bilinear, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.HideAndDontSave }; f.cell.shown = t; }
            t.LoadRawTextureData(f.dots, Easel.Bytes); t.Apply(false, false); easel.Back(f.dots);
        }
        foreach (Easel.Cell c in s.gone) if (c.shown is Texture2D t) { c.shown = null; if (tiles.Count < 64) tiles.Push(t); else Painter.Toss(t); }
        foreach (Easel.Live l in s.lives) Show(l);
        now = s;
    }

    static int Id(string s) => Shader.PropertyToID(s);
    static readonly int picture = Id("picture"), turn = Id("turn"), shift = Id("shift"), box = Id("box"), keep = Id("keep"), cut = Id("cut"), cutRound = Id("cutRound"), veil = Id("veil"), veilAt = Id("veilAt"), veilOf = Id("veilOf"), ink = Id("ink"), screen = Id("screen"), part = Id("part");
    // Is the first row of a drawn picture at its end?
    static bool over => SystemInfo.graphicsUVStartsAtTop;
    MaterialPropertyBlock b;
    static readonly Color dusk = new Color(.129f, .106f, .302f);

    void Draw(CommandBuffer c, Camera camera)
    {
        int W = camera.pixelWidth, H = camera.pixelHeight; if (painter.Warm(c)) changed = true;
        // Nothing new to see: the last picture is shown once more, which costs next to nothing.
        if (!changed && paper != null && paper.IsCreated() && paper.width == W && paper.height == H) { b.Clear(); Show(c, BuiltinRenderTextureType.CameraTarget, W, H); return; }
        changed = false; var clock = System.Diagnostics.Stopwatch.StartNew(); Compose(c, BuiltinRenderTextureType.CameraTarget, W, H); laying += clock.Elapsed.TotalMilliseconds; pictures++;
    }
    /** Everything on one picture: back to front, as the page ordered it. */
    public void Compose(CommandBuffer c, RenderTargetIdentifier to, int W, int H)
    {
        painter.drawn = 0; b ??= new MaterialPropertyBlock();
        if (paper == null || paper.width != W || paper.height != H) { if (paper != null) { paper.Release(); Painter.Toss(paper); } paper = new RenderTexture(new RenderTextureDescriptor(W, H, GraphicsFormat.R8G8B8A8_UNorm, 0)) { filterMode = FilterMode.Point, hideFlags = HideFlags.HideAndDontSave }; paper.Create(); }
        // First the 3D views, each on a sheet of its own.
        if (now != null) for (int i = 0; i < now.count; i++) if (now.spots[i].kind == 2 && now.spots[i].id != Ui.Sheet) View(c, ref now.spots[i]);
        Tidy();
        c.SetRenderTarget(paper, RenderBufferLoadAction.DontCare, RenderBufferStoreAction.Store); c.ClearRenderTarget(false, true, dusk); c.SetViewport(new Rect(0, 0, W, H)); bool laid = false;
        if (now != null)
        {
            // While the screen turns the page still has the old size for a moment.
            c.SetGlobalVector(screen, new Vector4(2f / now.width, 2f / now.height)); float r = now.ratio;
            for (int i = 0; i < now.count; i++)
            {
                ref Glass.Spot q = ref now.spots[i]; if (q.kind == 3) continue; Texture view = null; bool own = q.kind == 2 && q.id == Ui.Sheet; if (own) { laid = true; view = ui.sheet; } else if (q.kind == 2 && (!sheets.TryGetValue(q.id, out Sheet3D v) || (view = v.lit ? v.glowing : v.made) == null)) continue; if (q.kind == 5) { if (!canvases.TryGetValue(q.id, out Canvas_ k5)) continue; view = k5.shown; }
                float l = Mathf.Max(0, q.left * r), t = Mathf.Max(0, q.top * r), e = Mathf.Min(now.width, q.right * r), u = Mathf.Min(now.height, q.bottom * r); if (e - l < .5f || u - t < .5f) continue;
                b.Clear(); b.SetVector(keep, new Vector4(Mathf.Round(l), Mathf.Round(t), Mathf.Round(e), Mathf.Round(u))); b.SetVector(cut, q.round ? new Vector4(q.rl * r, q.rt * r, q.rr * r, q.rb * r) : Vector4.zero); if (q.round) b.SetVector(cutRound, new Vector4(q.r0, q.r1, q.r2, q.r3) * r);
                b.SetVector(veil, new Vector4(q.veil, q.round ? 1 : 0, Mathf.Abs(q.b) + Mathf.Abs(q.c) > 1e-5f ? 1 : 0)); if (q.veil != 0) { b.SetVector(veilAt, new Vector4(q.t0, q.t1, q.t2, q.t3) * r); b.SetVector(veilOf, new Vector4(q.v0, q.v1, q.v2, q.v3)); }
                var fade = new Vector4(q.fade, q.fade, q.fade, q.fade);
                if (q.kind == 2 || q.kind == 5) { b.SetVector(turn, new Vector4(q.a, q.b, q.c, q.d) * r); q.At(clockAt / 1000, out float ex, out float fy); b.SetVector(shift, new Vector4(ex * r, fy * r)); b.SetVector(box, new Vector4(q.x, q.y, q.w, q.h)); b.SetVector(ink, fade); b.SetTexture(picture, view); b.SetVector(part, over && q.kind == 2 || own ? new Vector4(0, 1, 1, -1) : new Vector4(0, 0, 1, 1)); c.DrawProcedural(Matrix4x4.identity, pane, 0, MeshTopology.Triangles, 6, 1, b); continue; }
                b.SetVector(turn, new Vector4(q.a, q.b, q.c, q.d)); b.SetVector(shift, new Vector4(q.e, q.f)); b.SetVector(part, new Vector4(0, 0, 1, 1));
                for (int k = now.from[i], n = k + now.many[i]; k < n; k++)
                {
                    Easel.Quad z = now.quads[k]; b.SetVector(box, new Vector4(z.x, z.y, Easel.Size, Easel.Size));
                    if (z.cell.plain) { uint o = z.cell.colour; b.SetVector(ink, new Vector4((o & 255) / 255f, (o >> 8 & 255) / 255f, (o >> 16 & 255) / 255f, (o >> 24) / 255f) * q.fade); b.SetTexture(picture, Texture2D.whiteTexture); }
                    else { if (!(z.cell.shown is Texture2D one)) continue; b.SetVector(ink, fade); b.SetTexture(picture, one); }
                    c.DrawProcedural(Matrix4x4.identity, pane, 0, MeshTopology.Triangles, 6, 1, b);
                }
            }
        }
        // The first screen stands before the page has said anything.
        if (!laid && ui.Loading) { c.SetGlobalVector(screen, new Vector4(2f / W, 2f / H)); b.Clear(); b.SetVector(keep, new Vector4(0, 0, W, H)); b.SetVector(cut, Vector4.zero); b.SetVector(veil, Vector4.zero); b.SetVector(turn, new Vector4(1, 0, 0, 1)); b.SetVector(shift, Vector4.zero); b.SetVector(box, new Vector4(0, 0, W, H)); b.SetVector(ink, Vector4.one); b.SetVector(part, new Vector4(0, 1, 1, -1)); b.SetTexture(picture, ui.sheet); c.DrawProcedural(Matrix4x4.identity, pane, 0, MeshTopology.Triangles, 6, 1, b); }
        Show(c, to, W, H);
    }
    // The screen counts light in another way than the page: the last step turns it round.
    void Show(CommandBuffer c, RenderTargetIdentifier to, int W, int H)
    {
        c.SetRenderTarget(to, RenderBufferLoadAction.DontCare, RenderBufferStoreAction.Store); c.SetViewport(new Rect(0, 0, W, H)); c.SetGlobalTexture(picture, paper); b.Clear(); b.SetVector("clip", Painter.Clip(!SystemInfo.graphicsUVStartsAtTop)); c.DrawMesh(Painter.Sheet, Matrix4x4.identity, copy, 0, 5, b);
    }

    // One 3D view. The page picks how many dots it can afford by the level of graphics.
    void View(CommandBuffer c, ref Glass.Spot q)
    {
        if (!painter.views.TryGetValue(q.id, out Painter.Frame f)) return; if (!sheets.TryGetValue(q.id, out Sheet3D v)) sheets[q.id] = v = new Sheet3D(); v.shown = Time.frameCount;
        float wide = Mathf.Sqrt(q.a * q.a + q.b * q.b) * q.w * now.ratio, tall = Mathf.Sqrt(q.c * q.c + q.d * q.d) * q.h * now.ratio, want = Mathf.Min(1, Mathf.Sqrt(f.more * f.w * f.h / Mathf.Max(1, wide * tall))); if (v.made == null || Mathf.Abs(want - v.sharp) > .12f || want == 1) v.sharp = want;
        if (painter.mid) return;
        int w = Mathf.Clamp(Mathf.RoundToInt(wide * v.sharp), 1, 4096), h = Mathf.Clamp(Mathf.RoundToInt(tall * v.sharp), 1, 4096), smooth = f.smooth ? 4 : 1; bool anew = Sized(ref v.made, w, h, smooth, 24);
        if (!anew && f.drawn) return; Shown(c, q.id, f, v.made, w, h); v.lit = f.glow > 0 || f.rich > 0; if (!v.lit) return; Sized(ref v.glowing, w, h, 1, 0); if (f.rich > 0) rich.Draw(c, painter, f, v.made, v.glowing); else Glow(c, v.made, v.glowing, f.glow);
    }
    void Shown(CommandBuffer c, int id, Painter.Frame f, RenderTexture to, int w, int h) { painter.Draw(c, ref f, to, w, h, false); var kept = painter.views[id]; if (kept.turn == f.turn) { kept.drawn = true; kept.shade = f.shade; kept.anew = f.anew; painter.views[id] = kept; } painter.fresh = false; }
    static bool Sized(ref RenderTexture t, int w, int h, int smooth, int depth)
    {
        if (t != null && t.width == w && t.height == h && t.antiAliasing == smooth) return false; if (t != null) { t.Release(); Painter.Toss(t); }
        t = new RenderTexture(new RenderTextureDescriptor(w, h, GraphicsFormat.R8G8B8A8_UNorm, depth) { msaaSamples = smooth }) { filterMode = FilterMode.Bilinear, wrapMode = TextureWrapMode.Clamp, hideFlags = HideFlags.HideAndDontSave }; t.Create(); return true;
    }
    readonly List<int> old = new List<int>();
    void Tidy() { if (Time.frameCount % 60 != 0) return; old.Clear(); foreach (var (id, v) in sheets) if (!painter.views.ContainsKey(id) || Time.frameCount - v.shown > 600) old.Add(id); foreach (int id in old) { foreach (RenderTexture t in new[] { sheets[id].made, sheets[id].glowing }) if (t != null) { t.Release(); Painter.Toss(t); } sheets.Remove(id); } }

    // A 3D view as plain dots, the first row on top and the colours as they are.
    byte[] Dots(Look3D l)
    {
        if (!painter.views.TryGetValue(l.view, out Painter.Frame f)) return null; RenderTexture t = null, flat = null; Sized(ref t, l.w, l.h, 4, 24); Sized(ref flat, l.w, l.h, 1, 0); var c = new CommandBuffer(); Shown(c, l.view, f, t, l.w, l.h); painter.fresh = true;
        if (f.rich > 0) rich.Draw(c, painter, f, t, flat); else c.Blit(t, flat); Graphics.ExecuteCommandBuffer(c); c.Release(); var was = RenderTexture.active; RenderTexture.active = flat; var p = new Texture2D(l.w, l.h, GraphicsFormat.R8G8B8A8_UNorm, TextureCreationFlags.None); p.ReadPixels(new Rect(0, 0, l.w, l.h), 0, 0); RenderTexture.active = was;
        var raw = p.GetPixelData<byte>(0); var o = new byte[l.w * l.h * 4]; int row = l.w * 4; for (int y = 0; y < l.h; y++) Unity.Collections.NativeArray<byte>.Copy(raw, y * row, o, (over ? l.h - 1 - y : y) * row, row);
        for (int i = 3; i < o.Length; i += 4) { int s = o[i]; if (s > 0 && s < 255) for (int k = i - 3; k < i; k++) o[k] = (byte)Math.Min(255, (o[k] * 255 + s / 2) / s); }
        Painter.Toss(p); foreach (var x in new[] { t, flat }) { x.Release(); Painter.Toss(x); } return o;
    }

    static readonly int[] glows = { Id("glow1"), Id("glow2"), Id("glow3"), Id("glow4"), Id("glow5") };
    void Lay(CommandBuffer c, RenderTargetIdentifier from, RenderTargetIdentifier to, int pass, float x, float y, RenderBufferLoadAction load)
    {
        c.SetRenderTarget(to, load, RenderBufferStoreAction.Store); c.SetGlobalTexture(picture, from); c.SetGlobalVector("dot_", new Vector4(x, y)); c.DrawMesh(Painter.Sheet, Matrix4x4.identity, copy, 0, pass, g);
    }
    MaterialPropertyBlock g;
    // The glow around lamps and stars.
    void Glow(CommandBuffer c, RenderTexture from, RenderTexture to, float glow)
    {
        g ??= new MaterialPropertyBlock(); int w = from.width, h = from.height, n = 0; g.SetVector("clip", Painter.Clip(SystemInfo.graphicsUVStartsAtTop));
        for (int i = 0; i < glows.Length && Math.Min(w, h) > 8; i++, n++)
        {
            float x = 1f / w, y = 1f / h; w /= 2; h /= 2; c.GetTemporaryRT(glows[i], w, h, 0, FilterMode.Bilinear, GraphicsFormat.B10G11R11_UFloatPack32);
            Lay(c, i == 0 ? from : (RenderTargetIdentifier)glows[i - 1], glows[i], i == 0 ? 1 : 2, x, y, RenderBufferLoadAction.DontCare);
        }
        for (int i = n - 1; i > 0; i--) Lay(c, glows[i], glows[i - 1], 3, 1f / Math.Max(1, from.width >> (i + 1)), 1f / Math.Max(1, from.height >> (i + 1)), RenderBufferLoadAction.Load);
        c.SetGlobalTexture("glow", n > 0 ? (RenderTargetIdentifier)glows[0] : Texture2D.blackTexture); c.SetGlobalFloat("shine", glow * .16f); Lay(c, from, to, 4, 0, 0, RenderBufferLoadAction.DontCare); for (int i = 0; i < n; i++) c.ReleaseTemporaryRT(glows[i]);
    }

    // ---- the phone -------------------------------------------------------------------------
    void Watch()
    {
        if (test == null)
        {
            Phone.Room e = Phone.Edge(); if (Screen.width != width || Screen.height != height || !e.Same(edge)) { edge = e; Size(Screen.width, Screen.height, Phone.Ratio()); }
            string s; while ((s = Phone.Heard()) != null)
            {
                int i = s.IndexOf('|'); string k = i < 0 ? s : s.Substring(0, i), v = i < 0 ? "" : s.Substring(i + 1);
                switch (k) { case "back": page.Tell(9); break; case "type": page.Tell(10, 0, v); break; case "key": page.Tell(11, 1, v); page.Tell(11, 2, v); break; case "shut": page.Tell(12); break; case "net": page.Tell(13, v == "1" ? 1 : 0); break; case "board": ui.Board(int.Parse(v) / ratio); page.Tell(15, Mathf.RoundToInt(int.Parse(v) / ratio)); break; }
            }
        }
    }
    void Fingers()
    {
        if (test != null) return; float[] f = Phone.Touched(); if (f == null) return; double t = page.Now;
        for (int i = 0; i + 6 < f.Length; i += 7) Finger((int)f[i], (int)f[i + 1], f[i + 2] / ratio, f[i + 3] / ratio, $"{(int)f[i]},{N(f[i + 2] / ratio)},{N(f[i + 3] / ratio)},{(t - f[i + 4]).ToString("0.#", System.Globalization.CultureInfo.InvariantCulture)},{(f[i + 6] == 1 ? "mouse" : f[i + 6] == 2 ? "pen" : "touch")},{N(Mathf.Max(1, f[i + 5] / ratio))}");
    }
    // The screens made by Unity lie on top: what they do not want goes to the page.
    void Finger(int what, int who, float x, float y, string words) { if (!ui.Finger(what, who, x, y)) page.Tell(6, who, words); }
    void Asked(string what, string a, string x, string y, byte[] d)
    {
        switch (what)
        {
            case "open": Application.OpenURL(a); break;
            case "reload": Again(); break;
            default: Phone.Ask(what, a, x, y, d); break;
        }
    }
    // The page wants to begin anew: another account, or a new version of the rules.
    void Again()
    {
        closed = true; page.bell.Set(); work.Set(); game.Join(3000); brush?.Join(1000); while (said.TryDequeue(out Word m)) m.look?.done.Set(); while (scenes.TryDequeue(out var s)) Take(s.scene); while (strokes.TryDequeue(out _)) { }
        painter.Forget(); foreach (Sheet3D v in sheets.Values) foreach (RenderTexture t in new[] { v.made, v.glowing }) if (t != null) { t.Release(); Painter.Toss(t); } sheets.Clear(); foreach (int id in new List<int>(canvases.Keys)) Show(new Easel.Live { id = id }); now = null; page = null; closed = false; painter.Halt(); heardTo = 0; sound?.Anew(); Open(test);
    }
    void OnApplicationPause(bool away) { asleep = away; if (!away) { changed = true; ui?.Lost(); /* the phone gives a new, empty screen */ if (page != null) AskChip(); } if (page == null) return; page.Tell(8, away ? 0 : 1); if (away) page.Tell(17); if (sound != null) sound.band.resting = away; }
    void OnApplicationQuit() { Shut(); }
    void OnDestroy() { Pipe.draw = null; Shut(); }
    public void Shut() { if (closed) return; closed = true; page?.bell.Set(); work.Set(); game?.Join(1500); ui?.Close(); }
}
