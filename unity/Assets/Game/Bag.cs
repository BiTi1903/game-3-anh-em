using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Text;
using UnityEngine;

// The files of the game that lie in the app, readable from any thread. On a phone they are inside the .apk, which is a
// zip: its list is read once, and then every file is one read at a known place.
public static class Bag
{
    struct Place { public long at; public int size, packed; public bool plain; }
    static Dictionary<string, Place> list; static string file, folder; static readonly object once = new object();

    /** Called on the main thread, before anything is read. */
    public static void Open()
    {
        lock (once)
        {
            if (list != null || folder != null) return; string at = Application.streamingAssetsPath; int cut = at.IndexOf("!/", StringComparison.Ordinal);
            if (cut < 0) { folder = at + "/game/"; return; } // in the editor, where a test has its own rules in Look
            file = at.Substring(at.IndexOf("file://", StringComparison.Ordinal) + 7, cut - at.IndexOf("file://", StringComparison.Ordinal) - 7); list = Index(file, "assets/game/");
        }
    }
    public static byte[] Read(string name)
    {
        int q = name.IndexOf('?'); if (q >= 0) name = name.Substring(0, q); if (name.Contains("..")) return null;
        if (folder != null) { if (File.Exists("Look/" + name)) return File.ReadAllBytes("Look/" + name); return File.Exists(folder + name) ? File.ReadAllBytes(folder + name) : null; }
        if (list == null || !list.TryGetValue(name, out Place p)) return null;
        using (var f = new FileStream(file, FileMode.Open, FileAccess.Read, FileShare.Read, 4096))
        {
            var head = new byte[30]; f.Position = p.at; Fill(f, head, 30); f.Position = p.at + 30 + head[26] + (head[27] << 8) + head[28] + (head[29] << 8);
            var data = new byte[p.size]; if (p.plain) { Fill(f, data, p.size); return data; }
            using (var d = new DeflateStream(f, CompressionMode.Decompress)) Fill(d, data, p.size); return data;
        }
    }
    static void Fill(Stream s, byte[] to, int n) { for (int i = 0; i < n;) { int k = s.Read(to, i, n - i); if (k <= 0) throw new EndOfStreamException(); i += k; } }

    // The list stands at the end of a zip.
    static Dictionary<string, Place> Index(string path, string under)
    {
        var o = new Dictionary<string, Place>();
        using (var f = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read))
        {
            int n = (int)Math.Min(f.Length, 66000); var end = new byte[n]; f.Position = f.Length - n; Fill(f, end, n); int i = n - 22; while (i >= 0 && BitConverter.ToUInt32(end, i) != 0x06054b50) i--; if (i < 0) throw new InvalidDataException("zip");
            var all = new byte[BitConverter.ToUInt32(end, i + 12)]; f.Position = BitConverter.ToUInt32(end, i + 16); Fill(f, all, all.Length);
            for (int k = 0; k + 46 <= all.Length && BitConverter.ToUInt32(all, k) == 0x02014b50;)
            {
                int name = BitConverter.ToUInt16(all, k + 28), more = BitConverter.ToUInt16(all, k + 30) + BitConverter.ToUInt16(all, k + 32); string t = Encoding.UTF8.GetString(all, k + 46, name);
                if (t.StartsWith(under, StringComparison.Ordinal)) o[t.Substring(under.Length)] = new Place { plain = BitConverter.ToUInt16(all, k + 10) == 0, packed = (int)BitConverter.ToUInt32(all, k + 20), size = (int)BitConverter.ToUInt32(all, k + 24), at = BitConverter.ToUInt32(all, k + 42) };
                k += 46 + name + more;
            }
        }
        return o;
    }
}
