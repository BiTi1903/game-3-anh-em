using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Threading.Tasks;
using SkiaSharp;
using UnityEngine;
using UnityEngine.UIElements;

// A trial, only in a test build: the catalogue of Tổ Ấm made with UI Toolkit beside the one that Skia paints, with the same
// pieces, pictures and finger. The rules stay in V8: this shows the cards it is told about and says what was pressed.
public sealed class Pilot : MonoBehaviour
{
    [Serializable] public class Card { public string id, name, foot, own, sheet; public int kind, across, down, at; public bool shut, fresh; }
    [Serializable] public class Shelf { public string title, sieve, note; public int first; public Card[] cards; public string[] sieves, sieveIds; }
    sealed class Cell { public Button face; public Image picture; public Label name, foot, own, fresh; public Card card; }
    sealed class Line { public VisualElement row; public readonly Cell[] cells = new Cell[Across]; }
    const int Across = 3;

    public App app; public Action<string> say; UIDocument page; VisualElement board; ListView list; Label title, note; VisualElement sieves; Shelf shelf; string chosen = "";
    readonly List<int> rows = new List<int>(); readonly Dictionary<string, Texture2D> sheets = new Dictionary<string, Texture2D>(); readonly Dictionary<string, List<Cell>> waiting = new Dictionary<string, List<Cell>>(); Font font;
    public int made, bound; public bool open;

    public void Show(string json)
    {
        shelf = JsonUtility.FromJson<Shelf>(json); if (page == null) Build();
        page.rootVisualElement.style.display = DisplayStyle.Flex; open = true; title.text = shelf.title; note.text = shelf.note;
        for (int i = 0; i < sieves.childCount; i++) { var b = (Button)sieves[i]; bool on = i < shelf.sieves.Length; b.style.display = on ? DisplayStyle.Flex : DisplayStyle.None; if (!on) continue; b.text = shelf.sieves[i]; b.userData = shelf.sieveIds[i]; b.EnableInClassList("on", shelf.sieveIds[i] == shelf.sieve); }
        rows.Clear(); for (int i = 0; i < shelf.cards.Length; i += Across) rows.Add(i); list.RefreshItems(); if (shelf.first == 0 && rows.Count > 0) list.ScrollToItem(0);
        app.meter.Told();
    }
    public void Hide() { open = false; if (page != null) page.rootVisualElement.style.display = DisplayStyle.None; }

    void Build()
    {
        font = Resources.Load<Font>("PilotFont"); var panel = Resources.Load<PanelSettings>("PilotPanel"); panel.scaleMode = PanelScaleMode.ConstantPixelSize; panel.scale = app.ratio;
        page = gameObject.AddComponent<UIDocument>(); page.panelSettings = panel; VisualElement root = page.rootVisualElement; root.styleSheets.Add(Resources.Load<StyleSheet>("Pilot")); root.style.unityFontDefinition = FontDefinition.FromFont(font); root.style.flexGrow = 1; root.AddToClassList("veil");
        board = new VisualElement(); board.AddToClassList("board"); root.Add(board);
        var head = new VisualElement(); head.AddToClassList("head"); board.Add(head); title = new Label(); title.AddToClassList("title"); head.Add(title);
        var shut = new Button(() => say("close")) { text = "×" }; shut.AddToClassList("shut"); head.Add(shut);
        sieves = new VisualElement(); sieves.AddToClassList("sieves"); board.Add(sieves); for (int i = 0; i < 5; i++) { var b = new Button(); b.AddToClassList("sieve"); b.clicked += () => say("sieve " + b.userData); sieves.Add(b); }
        note = new Label(); note.AddToClassList("note"); board.Add(note);
        list = new ListView(rows, 148, Make, Bind) { selectionType = SelectionType.None, virtualizationMethod = CollectionVirtualizationMethod.FixedHeight, unbindItem = (el, i) => { foreach (Cell c in ((Line)el.userData).cells) Leave(c); } }; list.AddToClassList("list"); board.Add(list);
        list.Q<ScrollView>().verticalScroller.valueChanged += v => app.meter.Fresh();
    }
    VisualElement Make()
    {
        made++; var line = new Line { row = new VisualElement() }; line.row.AddToClassList("row"); line.row.userData = line;
        for (int i = 0; i < Across; i++)
        {
            var c = new Cell { face = new Button(), picture = new Image { scaleMode = ScaleMode.ScaleToFit }, name = new Label(), foot = new Label(), own = new Label(), fresh = new Label("Mới") }; c.face.AddToClassList("card"); c.picture.AddToClassList("picture"); c.name.AddToClassList("name"); c.foot.AddToClassList("foot"); c.own.AddToClassList("own"); c.fresh.AddToClassList("fresh");
            foreach (VisualElement e in new VisualElement[] { c.picture, c.name, c.foot, c.own, c.fresh }) { e.pickingMode = PickingMode.Ignore; c.face.Add(e); }
            c.face.clicked += () => { if (c.card == null) return; chosen = c.card.id; list.RefreshItems(); say("pick " + c.card.id); }; line.cells[i] = c; line.row.Add(c.face);
        }
        return line.row;
    }
    void Bind(VisualElement el, int index)
    {
        bound++; int from = rows[index]; Line line = (Line)el.userData;
        for (int i = 0; i < Across; i++)
        {
            Cell c = line.cells[i]; Leave(c); Card k = from + i < shelf.cards.Length ? shelf.cards[from + i] : null; c.card = k; c.face.style.visibility = k == null ? Visibility.Hidden : Visibility.Visible; if (k == null) continue;
            c.name.text = k.name; c.foot.text = k.foot; c.own.text = k.own; c.own.style.display = k.own == "" ? DisplayStyle.None : DisplayStyle.Flex; c.fresh.style.display = k.fresh ? DisplayStyle.Flex : DisplayStyle.None;
            c.face.EnableInClassList("locked", k.shut); c.face.EnableInClassList("gem", k.kind == 2); c.face.EnableInClassList("fine", k.kind == 1); c.face.EnableInClassList("chosen", k.id == chosen); Picture(c);
        }
    }
    // A cell that is used again no longer waits for the picture it had asked for.
    void Leave(Cell c) { if (c.card != null && waiting.TryGetValue(c.card.sheet, out List<Cell> l)) l.Remove(c); c.card = null; c.picture.image = null; }
    void Picture(Cell c)
    {
        string name = c.card.sheet; if (sheets.TryGetValue(name, out Texture2D t)) { Put(c, t); return; }
        if (waiting.TryGetValue(name, out List<Cell> l)) { l.Add(c); return; }
        waiting[name] = new List<Cell> { c }; StartCoroutine(Load(name));
    }
    void Put(Cell c, Texture2D t) { float w = (float)t.width / c.card.across, h = (float)t.height / c.card.down; c.picture.image = t; c.picture.sourceRect = new Rect(c.card.at % c.card.across * w, c.card.at / c.card.across * h, w, h); }
    IEnumerator Load(string name)
    {
        byte[] data = Bag.Read(name); Task<SKBitmap> job = Task.Run(() => { using (SKBitmap b = SKBitmap.Decode(data)) return b.Copy(SKColorType.Rgba8888); }); while (!job.IsCompleted) yield return null;
        using (SKBitmap b = job.Result)
        {
            // Unity counts rows from below.
            int w = b.Width, h = b.Height, n = w * 4; byte[] from = b.Bytes, to = new byte[n * h]; for (int y = 0; y < h; y++) Buffer.BlockCopy(from, y * n, to, (h - 1 - y) * n, n);
            var t = new Texture2D(w, h, TextureFormat.RGBA32, false) { filterMode = FilterMode.Bilinear, hideFlags = HideFlags.HideAndDontSave }; t.LoadRawTextureData(to); t.Apply(false, true); sheets[name] = t;
            foreach (Cell c in waiting[name]) if (c.card != null && c.card.sheet == name) Put(c, t); waiting.Remove(name); app.meter.Fresh();
        }
    }

    // While it is open every finger belongs to it: nothing reaches the page or the camera below.
    readonly Dictionary<int, Vector2> held = new Dictionary<int, Vector2>();
    public bool Finger(int what, int who, float x, float y)
    {
        if (what == 1 && !open || what != 1 && !held.ContainsKey(who)) return false; var at = new Vector2(x, y); Vector2 was = held.TryGetValue(who, out Vector2 q) ? q : at; VisualElement root = page.rootVisualElement.panel.visualTree;
        var t = new Touch { fingerId = who % 20, position = at, rawPosition = at, deltaPosition = at - was, deltaTime = Time.unscaledDeltaTime, tapCount = 1, pressure = 1, maximumPossiblePressure = 1, type = TouchType.Direct, phase = what == 1 ? TouchPhase.Began : what == 2 ? TouchPhase.Moved : what == 3 ? TouchPhase.Ended : TouchPhase.Canceled };
        EventBase e = what == 1 ? PointerDownEvent.GetPooled(t) : what == 2 ? PointerMoveEvent.GetPooled(t) : what == 3 ? PointerUpEvent.GetPooled(t) : (EventBase)PointerCancelEvent.GetPooled(t); using (e) root.SendEvent(e);
        if (what < 3) held[who] = at; else held.Remove(who); return true;
    }
    public string Spots() { string s = ""; for (int i = 0; i < sieves.childCount; i++) { Rect r = sieves[i].worldBound; s += (i > 0 ? ";" : "") + (int)r.center.x + "," + (int)r.center.y; } Rect l = list.worldBound; return s + ";" + (int)l.center.x + "," + (int)l.center.y; }
}

// How long after a word of the test something new stood on the screen, and what the whole phone spent meanwhile.
public sealed class Meter
{
    readonly Stopwatch clock = Stopwatch.StartNew(); double begun = -1, first, last, cpu; string name; volatile bool waits; bool due; int frames, shown; float worst; long heap;
    static double Cpu() => Process.GetCurrentProcess().TotalProcessorTime.TotalMilliseconds;
    public static long Room() { try { string[] a = System.IO.File.ReadAllText("/proc/self/statm").Split(' '); return long.Parse(a[1]) * 4096 >> 20; } catch (Exception) { return 0; } }
    public void Begin(string n) { name = n; waits = due = false; first = last = -1; frames = shown = 0; worst = 0; heap = GC.GetTotalMemory(false); cpu = Cpu(); begun = clock.Elapsed.TotalMilliseconds; }
    /** What was asked for is in the page now: the next new picture shows it. */
    public void Told() { waits = true; }
    public void Fresh() { due = true; }
    /** At the end of a picture that stands on the screen. */
    public void Frame(bool anew) { if (begun < 0) return; double now = clock.Elapsed.TotalMilliseconds - begun; frames++; if (frames > 1) worst = Mathf.Max(worst, Time.unscaledDeltaTime); if (!anew && !due) return; due = false; shown++; last = now; if (waits) { waits = false; first = now; } }
    public void End(Pilot p) { double all = clock.Elapsed.TotalMilliseconds - begun; UnityEngine.Debug.Log(string.Format(System.Globalization.CultureInfo.InvariantCulture, "PILOT {{\"name\":\"{0}\",\"first\":{1:0},\"last\":{2:0},\"all\":{3:0},\"cpu\":{4:0},\"frames\":{5},\"shown\":{6},\"worst\":{7:0},\"heapKB\":{8},\"roomMB\":{9},\"made\":{10},\"bound\":{11}}}", name, first, last, all, Cpu() - cpu, frames, shown, worst * 1000, (GC.GetTotalMemory(false) - heap) >> 10, Room(), p == null ? 0 : p.made, p == null ? 0 : p.bound)); begun = -1; }
}
