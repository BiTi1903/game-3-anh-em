using System;
using System.Collections.Concurrent;
using System.Globalization;
using UnityEngine;

// What only the phone can do: its keyboard, its way back, its window to share something. The other side is
// Assets/Plugins/Android/GameActivity.java. Only the main thread may ask.
public static class Phone
{
    public struct Room { public float left, top, right, bottom; public bool Same(Room o) => left == o.left && top == o.top && right == o.right && bottom == o.bottom; }
    // How far the edges are that a camera or a round corner covers.
    public static Room Edge() { Rect s = Screen.safeArea; return new Room { left = s.xMin, bottom = s.yMin, right = Math.Max(0, Screen.width - s.xMax), top = Math.Max(0, Screen.height - s.yMax) }; }

#if UNITY_ANDROID && !UNITY_EDITOR
    static AndroidJavaClass java; static IntPtr raw, heard, touched; static readonly jvalue[] none = new jvalue[0]; static string version;
    public static void Open()
    {
        if (java != null) return; java = new AndroidJavaClass("vn.game3anhem.anh3.GameActivity"); raw = java.GetRawClass();
        heard = AndroidJNI.GetStaticMethodID(raw, "heard", "()Ljava/lang/String;"); touched = AndroidJNI.GetStaticMethodID(raw, "touched", "()[F");
        using (var v = new AndroidJavaClass("android.os.Build$VERSION")) version = v.GetStatic<string>("RELEASE");
    }
    public static string Version() => version; public static float Ratio() => Mathf.Max(.75f, java.CallStatic<float>("ratio")); public static string Link() => java.CallStatic<string>("link");
    /** The folder that only this app reads. */
    public static string Keep() => java.CallStatic<string>("keep");
    /** Something that happened: see `say` in GameActivity.java. Null when nothing did. */
    public static string Heard() { IntPtr s = AndroidJNI.CallStaticObjectMethod(raw, heard, none); if (s == IntPtr.Zero) return null; string t = AndroidJNI.GetStringChars(s); AndroidJNI.DeleteLocalRef(s); return t; }
    /** Fingers since the last time, seven numbers each: what, who, x, y, how long ago, how large, what kind. */
    public static float[] Touched() { IntPtr a = AndroidJNI.CallStaticObjectMethod(raw, touched, none); if (a == IntPtr.Zero) return null; float[] f = AndroidJNI.FromFloatArray(a); AndroidJNI.DeleteLocalRef(a); return f; }
    public static void Type(int how, string text, int from, int to, string kind, int most, string enter) => java.CallStatic("type", how, text ?? "", from, to, kind ?? "", most, enter ?? "");
    public static void Ask(string what, string a, string b, string c, byte[] d) => java.CallStatic("ask", what, a ?? "", b ?? "", c ?? "", d == null ? null : (sbyte[])(Array)d);
    public static void Ready() => java.CallStatic("ready");
    /** Asks for the quickest screen up to `most` that the game's own pace fits into, and says how many pictures a second that is. */
    public static int Quick(int most) => Mathf.Clamp(java.CallStatic<int>("quick", most), 30, 240);
#else
    public static void Open() { }
    public static string Version() => "15"; public static float Ratio() => 2; public static string Link() => ""; public static string Keep() => Application.persistentDataPath; public static string Heard() => null; public static float[] Touched() => null;
    public static void Type(int how, string text, int from, int to, string kind, int most, string enter) { }
    public static void Ask(string what, string a, string b, string c, byte[] d) => Debug.Log("PHONE " + what + " " + a);
    public static void Ready() { } public static int Quick(int most) => 60;
#endif
}
