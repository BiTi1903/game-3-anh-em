using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using SkiaSharp;

// Lets the graphics chip draw a canvas that changes in every picture, as the effects of a Tele do: a processor needs
// many times as long for that. The chip gets a desk of its own next to the one Unity draws on. They share their pictures
// and nothing else, so neither can disturb the other. Where that is not to be had, the processor goes on drawing.
public sealed unsafe class Chip {
#if UNITY_ANDROID && !UNITY_EDITOR
    const string Egl = "EGL", Gl = "GLESv3";
#else
    const string Egl = "libEGL.so.1", Gl = "libGLESv2.so.2";
#endif
    [DllImport(Egl)] static extern IntPtr eglGetCurrentContext(); [DllImport(Egl)] static extern IntPtr eglGetCurrentDisplay();
    [DllImport(Egl)] static extern IntPtr eglGetProcAddress(string name); [DllImport(Egl)] static extern int eglQueryContext(IntPtr display, IntPtr context, int what, int* value);
    [DllImport(Egl)] static extern int eglChooseConfig(IntPtr display, int* wants, IntPtr* configs, int most, int* found);
    [DllImport(Egl)] static extern IntPtr eglCreateContext(IntPtr display, IntPtr config, IntPtr share, int* wants);
    [DllImport(Egl)] static extern IntPtr eglCreatePbufferSurface(IntPtr display, IntPtr config, int* wants);
    [DllImport(Egl)] static extern int eglMakeCurrent(IntPtr display, IntPtr draw, IntPtr read, IntPtr context);
    [DllImport(Egl)] static extern int eglDestroyContext(IntPtr display, IntPtr context); [DllImport(Egl)] static extern int eglDestroySurface(IntPtr display, IntPtr surface);
    [DllImport(Gl)] static extern void glGenTextures(int n, uint* names); [DllImport(Gl)] static extern void glDeleteTextures(int n, uint* names); [DllImport(Gl)] static extern void glBindTexture(int kind, uint name);
    [DllImport(Gl)] static extern void glTexImage2D(int kind, int level, int inside, int w, int h, int border, int format, int type, void* dots); [DllImport(Gl)] static extern void glTexParameteri(int kind, int what, int value);
    [DllImport(Gl)] static extern IntPtr glFenceSync(int what, int flags); [DllImport(Gl)] static extern int glClientWaitSync(IntPtr sync, int flags, ulong time); [DllImport(Gl)] static extern void glDeleteSync(IntPtr sync); [DllImport(Gl)] static extern int glGetError();

    readonly IntPtr display, context, surface; GRContext skia; long turn;
    Chip(IntPtr d, IntPtr c, IntPtr s) { display = d; context = c; surface = s; }
    /** Which desk Unity draws on right now, to notice when the phone gave it a new one. */
    public static IntPtr Desk() => eglGetCurrentContext();
    /** Makes a desk beside the one that is in use on this thread, or null. */
    public static Chip Beside() {
        IntPtr d = eglGetCurrentDisplay(), theirs = eglGetCurrentContext(); if (d == IntPtr.Zero || theirs == IntPtr.Zero) return null;
        int version = 0; eglQueryContext(d, theirs, 0x3098, &version); if (version < 3) return null;
        var wants = stackalloc int[] { 0x3033, 1, 0x3040, 0x40, 0x3024, 8, 0x3023, 8, 0x3022, 8, 0x3021, 8, 0x3038 }; IntPtr config; int found = 0; if (eglChooseConfig(d, wants, &config, 1, &found) == 0 || found < 1) return null;
        var three = stackalloc int[] { 0x3098, 3, 0x3038 }; var c = eglCreateContext(d, config, theirs, three); if (c == IntPtr.Zero) return null;
        var one = stackalloc int[] { 0x3057, 1, 0x3056, 1, 0x3038 }; var s = eglCreatePbufferSurface(d, config, one); if (s == IntPtr.Zero) { eglDestroyContext(d, c); return null; }
        return new Chip(d, c, s);
    }
    /** From here on this thread, and only this one, draws with the chip. */
    public bool Begin() {
        if (eglMakeCurrent(display, surface, surface, context) == 0) return false;
        var way = GRGlInterface.Create() ?? GRGlInterface.CreateGles(name => eglGetProcAddress(name)); if (way == null) return false; skia = GRContext.CreateGl(way); if (skia == null) return false; skia.SetResourceCacheLimit(96 << 20); return true;
    }
    public void End() { foreach (var s in new List<Show>(shows.Values)) Toss(s); shows.Clear(); turn += 100; Sweep(); skia?.AbandonContext(true); skia?.Dispose(); skia = null; eglMakeCurrent(display, IntPtr.Zero, IntPtr.Zero, IntPtr.Zero); eglDestroySurface(display, surface); eglDestroyContext(display, context); }
    /** What was drawn so far is sent to the chip. */
    public void Go() => skia.Flush();
    public SKSurface Paper(int w, int h) => SKSurface.Create(skia, false, new SKImageInfo(w, h, SKColorType.Rgba8888, SKAlphaType.Premul));

    // What Unity shows of a sheet: four pictures in turn, so that none is drawn on while it is still being shown.
    sealed class Show { public int w, h, next; public uint[] names = new uint[4]; public SKSurface[] papers = new SKSurface[4]; }
    readonly Dictionary<int, Show> shows = new Dictionary<int, Show>(); readonly Queue<(long at, uint name)> old = new Queue<(long, uint)>();
    static readonly SKPaint over = new SKPaint { BlendMode = SKBlendMode.Src };
    /** A finished picture of a sheet, by the name the chip knows it by. */
    public uint Give(int id, SKImage of) {
        turn++; Sweep(); if (!shows.TryGetValue(id, out var s) || s.w != of.Width || s.h != of.Height) { if (s != null) Toss(s); shows[id] = s = new Show { w = of.Width, h = of.Height }; }
        var k = s.next; s.next = (k + 1) % 4; if (s.papers[k] == null) {
            uint n; glGenTextures(1, &n); glBindTexture(0x0DE1, n); glTexImage2D(0x0DE1, 0, 0x8058, s.w, s.h, 0, 0x1908, 0x1401, null); glTexParameteri(0x0DE1, 0x2801, 0x2601); glTexParameteri(0x0DE1, 0x2800, 0x2601); glTexParameteri(0x0DE1, 0x2802, 0x812F); glTexParameteri(0x0DE1, 0x2803, 0x812F); glBindTexture(0x0DE1, 0); skia.ResetContext();
            s.names[k] = n; using (var t = new GRBackendTexture(s.w, s.h, false, new GRGlTextureInfo(0x0DE1, n, 0x8058))) s.papers[k] = SKSurface.Create(skia, t, GRSurfaceOrigin.TopLeft, SKColorType.Rgba8888); if (s.papers[k] == null) throw new InvalidOperationException("the chip has no paper");
        }
        s.papers[k].Canvas.DrawImage(of, 0, 0, over); s.papers[k].Flush(); skia.Flush();
        // It is handed on only when it is ready: the other desk would not wait for it.
        var end = glFenceSync(0x9117, 0); if (end != IntPtr.Zero) { glClientWaitSync(end, 1, 100000000); glDeleteSync(end); } return s.names[k];
    }
    public void Drop(int id) { if (shows.TryGetValue(id, out var s)) { Toss(s); shows.Remove(id); } }
    void Toss(Show s) { for (var k = 0; k < 4; k++) if (s.papers[k] != null) { s.papers[k].Dispose(); old.Enqueue((turn, s.names[k])); } }
    // Unity may still show it for a moment.
    void Sweep() { while (old.Count > 0 && old.Peek().at < turn - 30) { var n = old.Dequeue().name; glDeleteTextures(1, &n); skia?.ResetContext(); } }
}
