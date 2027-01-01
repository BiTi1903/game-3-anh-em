using System;
using System.Collections.Generic;
using System.Globalization;
using System.Reflection;
using System.Text;
using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.UIElements;

// The screens of the app that Unity itself puts up (UI Toolkit). The rules stay in the page: it tells a screen what to
// show (public/unity-ui.js) and hears which part was pressed. All screens lie on one sheet as large as the phone, which App
// lays between the other sheets where the page wants it: over the 3D, under a window of the page. A page without a screen
// of its own here goes on being painted as before.
public sealed class Ui
{
    /** One screen. */
    public abstract class Face
    {
        public Ui ui; public string name; public readonly VisualElement root = Make.Box(); public bool open; public float board;
        protected void Say(string what) => ui.Say(name, what);
        /** Puts the parts in place. Called again when the phone is turned. */
        public abstract void Lay(float w, float h, Phone.Room safe);
        public abstract void Tell(string words);
        /** The screen is out of sight: what only it needs can go. */
        public virtual void Gone() { }
        protected void Clear() { root.Clear(); }
    }
    public const int Sheet = 900001; // the number of the 3D view that stands for these screens in the page

    readonly App app; readonly GameObject host; readonly PanelSettings set; readonly VisualElement tree; readonly IPanel panel; readonly Dictionary<string, Face> faces = new Dictionary<string, Face>();
    public RenderTexture sheet; public bool covered; bool again; float w, h, ratio; Phone.Room safe;
    readonly Action update, render, fit; readonly Action<bool> repaint; readonly Func<bool> dirty;

    public Ui(App app)
    {
        this.app = app; Make.Open(); set = UnityEngine.Object.Instantiate(Resources.Load<PanelSettings>("UiPanel")); set.name = "Ui"; set.hideFlags = HideFlags.HideAndDontSave; set.clearColor = true; set.colorClearValue = Color.clear; set.forceGammaRendering = true; set.scaleMode = PanelScaleMode.ConstantPixelSize;
        Fit(app.width, app.height, app.ratio); host = new GameObject("Ui") { hideFlags = HideFlags.HideAndDontSave }; host.SetActive(false); var page = host.AddComponent<UIDocument>(); page.panelSettings = set; host.SetActive(true);
        tree = page.rootVisualElement; tree.pickingMode = PickingMode.Ignore; tree.style.flexGrow = 1; tree.style.unityFontDefinition = Make.strong; tree.styleSheets.Add(Resources.Load<StyleSheet>("Ui/Ui")); panel = tree.panel;
        // Unity would draw the sheet in every picture, wanted or not, and never in the editor at rest. So App says when: these are
        // the same steps Unity takes itself.
        const BindingFlags any = BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Static | BindingFlags.Instance; Type t = typeof(UIDocument).Assembly.GetType("UnityEngine.UIElements.UIElementsRuntimeUtility"); T Of<T>(string n) where T : Delegate => (T)Delegate.CreateDelegate(typeof(T), t.GetMethod(n, any));
        update = Of<Action>("UpdatePanels"); render = Of<Action>("RenderOffscreenPanels"); repaint = Of<Action<bool>>("RepaintPanels"); Of<Action>("DisableRenderingAndInputCallbacks")(); Of<Action<UnityEngine.Object>>("RegisterEventSystem")(host); // fingers come from App
        dirty = (Func<bool>)Delegate.CreateDelegate(typeof(Func<bool>), panel, FindGetter(panel.GetType(), "isDirty")); fit = (Action)Delegate.CreateDelegate(typeof(Action), set, typeof(PanelSettings).GetMethod("ApplyPanelSettings", any)); fit();
        Add("lobby", new Lobby()); Add("creator", new Creator()); Add("gate", new Gate()); Add("dress", new Dress()); Add("nest", new Mirror()); Add("window", new Mirror()); Add("loading", new Loading());
    }
    static MethodInfo FindGetter(Type t, string n) { for (; t != null; t = t.BaseType) { PropertyInfo p = t.GetProperty(n, BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Instance | BindingFlags.DeclaredOnly); if (p != null) return p.GetGetMethod(true); } throw new MissingMemberException(n); }
    void Add(string name, Face f) { f.ui = this; f.name = name; faces[name] = f; f.root.At(0, 0, 0, 0); f.root.Shows(false); tree.Add(f.root); }

    void Fit(int W, int H, float r)
    {
        w = W / r; h = H / r; ratio = r; Skin.Sharp(r); if (sheet != null && sheet.width == W && sheet.height == H) { set.scale = r; return; }
        RenderTexture was = sheet; sheet = new RenderTexture(new RenderTextureDescriptor(W, H, GraphicsFormat.R8G8B8A8_UNorm, 24)) { filterMode = FilterMode.Point, hideFlags = HideFlags.HideAndDontSave, name = "Ui" }; sheet.Create(); set.targetTexture = sheet; set.scale = r; if (was != null) { was.Release(); Painter.Toss(was); }
    }
    public void Size(int W, int H, float r, Phone.Room edge)
    {
        Fit(W, H, r); safe = new Phone.Room { left = edge.left / r, top = edge.top / r, right = edge.right / r, bottom = edge.bottom / r }; fit(); again = true;
        foreach (Face f in faces.Values) if (f.open) Lay(f);
    }
    /** The keyboard covers so much of the lower edge. */
    public void Board(float high) { if (high == board) return; board = high; foreach (Face f in faces.Values) if (f.open) Lay(f); }
    float board;
    void Lay(Face f) { f.board = board; f.Lay(w, h, safe); places = null; }

    /** The page says what a screen shows. No words: the screen goes. */
    public void Tell(string name, string words)
    {
        if (name == "cover") { covered = words == "1"; return; } if (!faces.TryGetValue(name, out Face f)) return;
        if (string.IsNullOrEmpty(words)) { if (!f.open) return; f.open = false; f.root.AddToClassList("leave"); f.root.schedule.Execute(() => { if (f.open) return; f.root.Shows(false); f.root.RemoveFromClassList("leave"); f.root.RemoveFromClassList("here"); Pics.Drop(f.name + "/"); f.Gone(); }).StartingIn(300); return; }
        bool comes = !f.open; if (comes) { f.open = true; f.root.RemoveFromClassList("leave"); f.root.Shows(true); Lay(f); } try { f.Tell(words); } catch (Exception x) { Debug.LogException(x); } if (comes) f.root.schedule.Execute(() => f.root.AddToClassList("here")).StartingIn(30);
    }
    public void Say(string name, string what) => app.page?.Tell(18, 0, name + "|" + what);
    public bool Loading => faces["loading"].open;
    /** A new page: what the old one showed is gone. */
    public void Anew() { foreach (Face f in faces.Values) { f.open = false; f.root.Shows(false); f.root.RemoveFromClassList("here"); } covered = false; held.Clear(); places = null; Tell("loading", "{\"at\":0.04}"); }
    /** The phone has lost the sheet: it was away. */
    public void Lost() => again = true;
    public bool Calm { get { if (Pics.Busy) return false; foreach (Face f in faces.Values) if (f.open && !f.root.ClassListContains("here")) return false; return Time.realtimeSinceStartup > still; } }
    float still;

    bool Any() { foreach (Face f in faces.Values) if (f.root.style.display != DisplayStyle.None) return true; return false; }
    /** Before every picture. Says whether the sheet is another one now. */
    public bool Step()
    {
        if (!Any()) return false; Pics.Step(); update(); bool fresh = dirty(); if (!fresh && !again) return false; if (fresh) still = Time.realtimeSinceStartup + .15f;
        repaint(true); render(); again = false; Places(); return true;
    }

    // Where each part that can be pressed stands. The page moves its own, unseen buttons there, so that a guide that points
    // at one and a test that presses one still find it.
    string places; readonly StringBuilder told = new StringBuilder();
    void Places()
    {
        foreach (Face f in faces.Values)
        {
            if (!f.open || f.name == "loading") continue; told.Clear(); f.root.Query(className: "press").ForEach(b =>
            {
                if (b.resolvedStyle.display == DisplayStyle.None) return; Rect r = b.layout; if (float.IsNaN(r.width) || r.width < 1) return; for (VisualElement p = b.hierarchy.parent; p != null && p != tree; p = p.hierarchy.parent) { if (p.resolvedStyle.display == DisplayStyle.None) return; r.position += p.layout.position; }
                if (told.Length > 0) told.Append(';'); told.Append(b.name).Append(',').Append(N(r.x)).Append(',').Append(N(r.y)).Append(',').Append(N(r.width)).Append(',').Append(N(r.height));
            });
            string s = f.name + "|places|" + told; if (s == places) continue; places = s; app.page?.Tell(18, 0, s);
        }
    }
    static string N(float v) => v.ToString("0.#", CultureInfo.InvariantCulture);

    // ---- fingers: `what` is 1 down, 2 moves, 3 up, 4 gone -------------------------------------------
    readonly Dictionary<int, Vector2> held = new Dictionary<int, Vector2>();
    /** A finger at a place of the page. False: it is not meant for these screens. */
    public bool Finger(int what, int who, float x, float y)
    {
        var at = new Vector2(x, y); if (what == 1) { if (covered && !faces["window"].open || !Any() || !Mine(panel.Pick(at))) return false; } else if (!held.ContainsKey(who)) return false;
        Vector2 was = held.TryGetValue(who, out Vector2 q) ? q : at;
        var t = new Touch { fingerId = who % 20, position = at, rawPosition = at, deltaPosition = at - was, deltaTime = Time.unscaledDeltaTime, tapCount = 1, pressure = 1, maximumPossiblePressure = 1, type = TouchType.Direct, phase = what == 1 ? TouchPhase.Began : what == 2 ? TouchPhase.Moved : what == 3 ? TouchPhase.Ended : TouchPhase.Canceled };
        using (EventBase e = what == 1 ? PointerDownEvent.GetPooled(t) : what == 2 ? PointerMoveEvent.GetPooled(t) : what == 3 ? PointerUpEvent.GetPooled(t) : (EventBase)PointerCancelEvent.GetPooled(t)) tree.SendEvent(e);
        if (what < 3) held[who] = at; else held.Remove(who); return true;
    }
    bool Mine(VisualElement e) { for (; e != null; e = e.hierarchy.parent) foreach (Face f in faces.Values) if (f.root == e) return f.open && (f.name == "window" || !faces["window"].open); return false; }
    public void Close() { Painter.Toss(host); Painter.Toss(set); if (sheet != null) { sheet.Release(); Painter.Toss(sheet); sheet = null; } }
}
