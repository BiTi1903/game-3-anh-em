using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;

// The game's own rules run here: V8, the engine of Chrome, inside the app and on a thread of its own.
// The library comes from PuerTS (libPapiV8.so); only its plain C functions are used.
// Everything is called from the one thread that made the Script.
public sealed unsafe class Script : IDisposable {
    const string Core = "PuertsCore", V8 = "PapiV8";
    [DllImport(V8, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr GetV8FFIApi();
    [DllImport(V8, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr CreateV8PapiEnvRef();
    [DllImport(V8, CallingConvention = CallingConvention.Cdecl)] static extern void DestroyV8PapiEnvRef(IntPtr home);
    [DllImport(V8, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr GetV8Isolate(IntPtr home);
    [DllImport(V8, CallingConvention = CallingConvention.Cdecl)] static extern void LogicTick(IntPtr isolate);
    [DllImport(V8, CallingConvention = CallingConvention.Cdecl)] static extern void LowMemoryNotification(IntPtr isolate);
    [DllImport(V8, CallingConvention = CallingConvention.Cdecl)] [return: MarshalAs(UnmanagedType.I1)] static extern bool IdleNotificationDeadline(IntPtr isolate, double seconds);
    [DllImport(V8, CallingConvention = CallingConvention.Cdecl, CharSet = CharSet.Ansi)] static extern int SetV8Flags(string flags);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_open_scope(IntPtr api, IntPtr home);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern void pesapi_close_scope(IntPtr api, IntPtr scope);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] [return: MarshalAs(UnmanagedType.I1)] static extern bool pesapi_has_caught(IntPtr api, IntPtr scope);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_get_exception_as_string(IntPtr api, IntPtr scope, [MarshalAs(UnmanagedType.I1)] bool stack);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_get_env_from_ref(IntPtr api, IntPtr home);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_global(IntPtr api, IntPtr env);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_eval(IntPtr api, IntPtr env, byte* code, UIntPtr size, [MarshalAs(UnmanagedType.LPStr)] string path);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_get_property(IntPtr api, IntPtr env, IntPtr thing, [MarshalAs(UnmanagedType.LPStr)] string key);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern int pesapi_set_property(IntPtr api, IntPtr env, IntPtr thing, [MarshalAs(UnmanagedType.LPStr)] string key, IntPtr value);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_create_function(IntPtr api, IntPtr env, IntPtr native, IntPtr data, IntPtr finalize);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_create_value_ref(IntPtr api, IntPtr env, IntPtr value, uint fields);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_get_value_from_ref(IntPtr api, IntPtr env, IntPtr kept);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_call_function(IntPtr api, IntPtr env, IntPtr function, IntPtr self, int count, IntPtr* values);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern int pesapi_get_args_len(IntPtr api, IntPtr info);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_get_arg(IntPtr api, IntPtr info, int index);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_get_env(IntPtr api, IntPtr info);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_get_userdata(IntPtr api, IntPtr info);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern void pesapi_add_return(IntPtr api, IntPtr info, IntPtr value);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern void pesapi_throw_by_string(IntPtr api, IntPtr info, [MarshalAs(UnmanagedType.LPStr)] string message);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern double pesapi_get_value_double(IntPtr api, IntPtr env, IntPtr value);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_get_value_string_utf16(IntPtr api, IntPtr env, IntPtr value, char* text, ref UIntPtr size);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_get_value_binary(IntPtr api, IntPtr env, IntPtr value, ref UIntPtr size);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] [return: MarshalAs(UnmanagedType.I1)] static extern bool pesapi_is_string(IntPtr api, IntPtr env, IntPtr value);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] [return: MarshalAs(UnmanagedType.I1)] static extern bool pesapi_is_binary(IntPtr api, IntPtr env, IntPtr value);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] [return: MarshalAs(UnmanagedType.I1)] static extern bool pesapi_is_double(IntPtr api, IntPtr env, IntPtr value);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_create_double(IntPtr api, IntPtr env, double value);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_create_undefined(IntPtr api, IntPtr env);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_create_string_utf16(IntPtr api, IntPtr env, char* text, UIntPtr size);
    [DllImport(Core, CallingConvention = CallingConvention.Cdecl)] static extern IntPtr pesapi_create_binary_by_value(IntPtr api, IntPtr env, byte* data, UIntPtr size);

    public delegate void Native(ref Call call);
    [UnmanagedFunctionPointer(CallingConvention.Cdecl)] delegate void Raw(IntPtr api, IntPtr info);
    static readonly Raw raw = Answer;
    static readonly IntPtr rawAt = Marshal.GetFunctionPointerForDelegate(raw);
    static readonly List<Native> natives = new List<Native>();
    public static Action<string> Failed = m => { };

    readonly IntPtr api, home, isolate;
    static char[] room = new char[256];

    // One call from the game into the app.
    public ref struct Call {
        internal IntPtr api, info, env; bool said;
        public int Count => pesapi_get_args_len(api, info);
        IntPtr At(int i) => pesapi_get_arg(api, info, i);
        public double Num(int i) => pesapi_get_value_double(api, env, At(i));
        public int Int(int i) => (int)pesapi_get_value_double(api, env, At(i));
        public bool Yes(int i) => pesapi_get_value_double(api, env, At(i)) != 0;
        public string Text(int i) => Read(api, env, At(i));
        public bool Nothing(int i) => i >= Count || !pesapi_is_string(api, env, At(i)) && !pesapi_is_binary(api, env, At(i)) && !pesapi_is_double(api, env, At(i));
        public ReadOnlySpan<char> Chars(int i) { var n = Fill(api, env, At(i)); return new ReadOnlySpan<char>(room, 0, n); }
        public byte* Bytes(int i, out int size) { UIntPtr n = UIntPtr.Zero; var p = pesapi_get_value_binary(api, env, At(i), ref n); size = (int)n; return (byte*)p; }
        public byte[] Copy(int i) { var p = Bytes(i, out var n); var b = new byte[n]; if (n > 0) Marshal.Copy((IntPtr)p, b, 0, n); return b; }
        void Say(IntPtr v) { if (said) return; said = true; pesapi_add_return(api, info, v); }
        public void Return(double v) => Say(pesapi_create_double(api, env, v));
        public void Return(string v) { if (v == null) return; fixed (char* p = v) Say(pesapi_create_string_utf16(api, env, p, (UIntPtr)v.Length)); }
        public void Return(byte[] v) { if (v == null) return; fixed (byte* p = v) Say(pesapi_create_binary_by_value(api, env, p, (UIntPtr)v.Length)); }
    }

    static int Fill(IntPtr api, IntPtr env, IntPtr v) {
        UIntPtr n = UIntPtr.Zero;
        fixed (char* p = room) { pesapi_get_value_string_utf16(api, env, v, null, ref n); if ((long)n < room.Length) { var m = (UIntPtr)room.Length; pesapi_get_value_string_utf16(api, env, v, p, ref m); return (int)n; } }
        room = new char[(int)n + 1024]; var k = (UIntPtr)room.Length;
        fixed (char* p = room) pesapi_get_value_string_utf16(api, env, v, p, ref k);
        return (int)n;
    }
    static string Read(IntPtr api, IntPtr env, IntPtr v) { var n = Fill(api, env, v); return new string(room, 0, n); }

#if UNITY_5_3_OR_NEWER
    [AOT.MonoPInvokeCallback(typeof(Raw))]
#endif
    static void Answer(IntPtr api, IntPtr info) {
        var call = new Call { api = api, info = info, env = pesapi_get_env(api, info) };
        try { natives[(int)pesapi_get_userdata(api, info)](ref call); }
        catch (Exception e) { Failed("native: " + e); pesapi_throw_by_string(api, info, e.Message ?? "native"); }
    }

    public static void Flags(string flags) => SetV8Flags(flags);
    public Script() { home = CreateV8PapiEnvRef(); api = GetV8FFIApi(); isolate = GetV8Isolate(home); }
    public void Dispose() => DestroyV8PapiEnvRef(home);

    // Puts a function of the app where the game can call it.
    public void Add(string name, Native native) {
        natives.Add(native);
        var scope = pesapi_open_scope(api, home); var env = pesapi_get_env_from_ref(api, home);
        pesapi_set_property(api, env, pesapi_global(api, env), name, pesapi_create_function(api, env, rawAt, (IntPtr)(natives.Count - 1), IntPtr.Zero));
        pesapi_close_scope(api, scope);
    }

    bool Caught(IntPtr scope) {
        if (!pesapi_has_caught(api, scope)) return false;
        Failed(Marshal.PtrToStringUTF8(pesapi_get_exception_as_string(api, scope, true)) ?? "error"); return true;
    }

    public bool Run(byte[] code, string name) {
        var scope = pesapi_open_scope(api, home); var env = pesapi_get_env_from_ref(api, home); bool bad;
        fixed (byte* p = code) pesapi_eval(api, env, p, (UIntPtr)code.Length, name);
        bad = Caught(scope); pesapi_close_scope(api, scope); return !bad;
    }
    public bool Run(string code, string name) => Run(Encoding.UTF8.GetBytes(code), name);

    // A function of the game the app calls often.
    public sealed class Door {
        readonly Script own; readonly IntPtr kept;
        internal Door(Script s, IntPtr k) { own = s; kept = k; }
        public double Call(params double[] values) {
            var s = own; var scope = pesapi_open_scope(s.api, s.home); var env = pesapi_get_env_from_ref(s.api, s.home); var list = stackalloc IntPtr[values.Length + 1];
            for (var i = 0; i < values.Length; i++) list[i] = pesapi_create_double(s.api, env, values[i]);
            var back = pesapi_call_function(s.api, env, pesapi_get_value_from_ref(s.api, env, kept), IntPtr.Zero, values.Length, list); double v = 0;
            if (!s.Caught(scope) && back != IntPtr.Zero) v = pesapi_get_value_double(s.api, env, back);
            pesapi_close_scope(s.api, scope); return v;
        }
        // kind, id, words and bytes: the shape of every message to the game.
        public void Tell(double kind, double id, string words, byte[] bytes, int count = -1) {
            var s = own; var scope = pesapi_open_scope(s.api, s.home); var env = pesapi_get_env_from_ref(s.api, s.home); var list = stackalloc IntPtr[4];
            list[0] = pesapi_create_double(s.api, env, kind); list[1] = pesapi_create_double(s.api, env, id);
            if (words == null) list[2] = pesapi_create_undefined(s.api, env); else fixed (char* p = words) list[2] = pesapi_create_string_utf16(s.api, env, p, (UIntPtr)words.Length);
            if (bytes == null) list[3] = pesapi_create_undefined(s.api, env); else fixed (byte* p = bytes) list[3] = pesapi_create_binary_by_value(s.api, env, p, (UIntPtr)(count < 0 ? bytes.Length : count));
            pesapi_call_function(s.api, env, pesapi_get_value_from_ref(s.api, env, kept), IntPtr.Zero, 4, list);
            s.Caught(scope); pesapi_close_scope(s.api, scope);
        }
    }
    public Door Find(string name) {
        var scope = pesapi_open_scope(api, home); var env = pesapi_get_env_from_ref(api, home);
        var door = new Door(this, pesapi_create_value_ref(api, env, pesapi_get_property(api, env, pesapi_global(api, env), name), 0));
        pesapi_close_scope(api, scope); return door;
    }
    public void Tick() => LogicTick(isolate);
    public void Rest(double seconds) => IdleNotificationDeadline(isolate, seconds);
    public void Tidy() => LowMemoryNotification(isolate);
}
