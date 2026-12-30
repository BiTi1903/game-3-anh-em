using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using SkiaSharp;

// The app without Unity: runs the page and its drawing on a computer, to compare it with a browser.
static class Desk {
    static string assets, page;
    static byte[] Asset(string path) { path = path.Split('?')[0]; foreach (var p in new[] { Path.Combine(assets, path), Path.Combine(page, path) }) if (File.Exists(p)) return File.ReadAllBytes(p); return null; }
    static unsafe void Main(string[] a) {
        assets = a[0]; page = a[1]; var code = a[2]; Script.Failed = m => Console.Error.WriteLine(m);
        var s = new Script(); var letters = new Letters(); string output = null;
        s.Add("print", (ref Script.Call c) => Console.Error.WriteLine(c.Text(0)));
        s.Add("__read", (ref Script.Call c) => c.Return(Encoding.UTF8.GetString(Asset(c.Text(0)) ?? new byte[0])));
        s.Add("__out", (ref Script.Call c) => output = c.Text(0));
        s.Add("__face", (ref Script.Call c) => { var data = Asset(c.Text(1).Replace(".woff2", ".ttf")); if (data == null) { Console.Error.WriteLine("no font " + c.Text(1)); return; } var r = c.Text(4); letters.Add(c.Text(0), data, c.Int(2), c.Int(3), r == "" ? null : r.Split(',').Select(int.Parse).ToArray()); });
        s.Add("__font", (ref Script.Call c) => c.Return(letters.Find(c.Text(0), c.Int(1), c.Int(2), c.Yes(3))));
        s.Add("__fontSize", (ref Script.Call c) => { letters.Size(c.Int(0), out var u, out var d, out var g, out var x); var p = (double*)c.Bytes(1, out _); p[0] = u; p[1] = d; p[2] = g; p[3] = x; });
        s.Add("__wide", (ref Script.Call c) => c.Return(letters.Wide(c.Int(0), c.Text(1))));
        s.Run("globalThis.window=globalThis;globalThis.performance={now:()=>Date.now()};globalThis.console={log:(...a)=>print(a.join(' ')),error:(...a)=>print(a.join(' ')),warn:(...a)=>print(a.join(' '))};globalThis.setTimeout=()=>0;", "start.js");
        if (!s.Run(File.ReadAllBytes(code), Path.GetFileName(code))) return;
        for (var i = 3; i < a.Length; i++) { output = null; s.Find("probe").Tell(0, 0, File.ReadAllText(a[i]), null); File.WriteAllText(a[i] + ".out", output ?? "{}"); }
    }
}
