using System;
using UnityEngine;

// Fetches what the page has said. The page itself is opened by GameActivity.java.
public sealed class Overlay
{
#if UNITY_ANDROID && !UNITY_EDITOR
    IntPtr home, take; readonly jvalue[] none = new jvalue[0];
    public void Open()
    {
        IntPtr found = AndroidJNI.FindClass("vn/game3anhem/anh3/GameActivity"); home = AndroidJNI.NewGlobalRef(found); AndroidJNI.DeleteLocalRef(found);
        take = AndroidJNI.GetStaticMethodID(home, "take", "()[B");
    }
    public byte[] Take()
    {
        IntPtr list = AndroidJNI.CallStaticObjectMethod(home, take, none); if (list == IntPtr.Zero) return null;
        sbyte[] bytes = AndroidJNI.FromSByteArray(list); AndroidJNI.DeleteLocalRef(list); return (byte[])(Array)bytes;
    }
#else
    public void Open() { }
    public byte[] Take() => null;
#endif
}
