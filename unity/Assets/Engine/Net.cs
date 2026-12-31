using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Net.WebSockets;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using SkiaSharp;

// What the page asks for and has to wait for: pictures, answers from the net and open lines.
public sealed partial class Page {
    void Load(int id, string name, byte[] data) {
        void Make(byte[] d) { var im = d == null ? null : Decode(d); if (im == null) { Tell(5, id, "0,0,0"); return; } var n = Interlocked.Increment(ref pictureNames); var p = new Picture { id = n, data = d, image = im, less = Halves(im), width = im.Width, height = im.Height }; Draw(() => { p.used = Interlocked.Increment(ref clock); pictures[n] = p; Trim(p); }); Tell(5, id, n + "," + p.width + "," + p.height); }
        Task.Run(async () => { try { if (data == null) { data = host.File(name); if (data == null && name.StartsWith("http")) data = await http.GetByteArrayAsync(name); } if (data == null) host.Say("no picture " + name, true); Make(data); } catch (Exception e) { host.Say("picture " + name + " " + e.Message, true); Tell(5, id, "0,0,0"); } });
    }

    // ---- the net
    public string Origin = ""; static readonly HttpClient http = new HttpClient(new HttpClientHandler { UseCookies = false, AutomaticDecompression = System.Net.DecompressionMethods.GZip | System.Net.DecompressionMethods.Deflate }) { Timeout = TimeSpan.FromSeconds(90) };
    readonly ConcurrentDictionary<int, CancellationTokenSource> going = new ConcurrentDictionary<int, CancellationTokenSource>();
    void Fetch(int id, string method, string url, string heads, byte[] body) {
        var stop = going[id] = new CancellationTokenSource();
        Task.Run(async () => {
            try {
                using (var q = new HttpRequestMessage(new HttpMethod(method), url)) {
                    if (body != null) q.Content = new ByteArrayContent(body);
                    foreach (var p in Pairs(heads)) if (!q.Headers.TryAddWithoutValidation(p.Key, p.Value)) { if (q.Content == null) q.Content = new ByteArrayContent(new byte[0]); q.Content.Headers.TryAddWithoutValidation(p.Key, p.Value); }
                    if (Origin != "") q.Headers.TryAddWithoutValidation("Origin", Origin); q.Headers.TryAddWithoutValidation("User-Agent", host.Told("agent"));
                    using (var a = await http.SendAsync(q, stop.Token)) { var data = await a.Content.ReadAsByteArrayAsync(); var h = a.Headers.Concat(a.Content.Headers).Select(p => new KeyValuePair<string, string>(p.Key.ToLowerInvariant(), string.Join(", ", p.Value))); going.TryRemove(id, out _); Tell(3, id, (int)a.StatusCode + "|" + a.ReasonPhrase + "\n" + Json(h), data); }
                }
            } catch (Exception e) { if (going.TryRemove(id, out _)) Tell(3, id, "0|" + e.Message.Replace('\n', ' ') + "\n", null); }
        });
    }
    // {"a":"b"} as the page writes it: plain words only
    static List<KeyValuePair<string, string>> Pairs(string s) {
        var l = new List<KeyValuePair<string, string>>(); var i = 0; string Next() { while (i < s.Length && s[i] != '"') i++; if (i >= s.Length) return null; var b = new StringBuilder(); for (i++; i < s.Length && s[i] != '"'; i++) if (s[i] == '\\') { i++; if (s[i] == 'u') { b.Append((char)int.Parse(s.Substring(i + 1, 4), NumberStyles.HexNumber)); i += 4; } else b.Append(s[i] == 'n' ? '\n' : s[i] == 't' ? '\t' : s[i] == 'r' ? '\r' : s[i]); } else b.Append(s[i]); i++; return b.ToString(); }
        for (;;) { var k = Next(); if (k == null) return l; l.Add(new KeyValuePair<string, string>(k, Next() ?? "")); }
    }

    sealed class Wire { public readonly ClientWebSocket socket = new ClientWebSocket(); public readonly ConcurrentQueue<(WebSocketMessageType, byte[])> out_ = new ConcurrentQueue<(WebSocketMessageType, byte[])>(); public readonly SemaphoreSlim more = new SemaphoreSlim(0); public readonly CancellationTokenSource stop = new CancellationTokenSource(); public volatile bool shut; public int code = 1000; public string why = ""; }
    readonly ConcurrentDictionary<int, Wire> lines = new ConcurrentDictionary<int, Wire>();
    void Line(int id, string url, string kinds) {
        var l = lines[id] = new Wire(); if (Origin != "") l.socket.Options.SetRequestHeader("Origin", Origin); foreach (var k in kinds.Split(',')) if (k != "") l.socket.Options.AddSubProtocol(k); l.socket.Options.KeepAliveInterval = TimeSpan.FromSeconds(25);
        Task.Run(async () => {
            var over = 0; void Over(int kind, int code, string why) { if (Interlocked.Exchange(ref over, 1) == 0) { lines.TryRemove(id, out _); Tell(4, id, kind + "|" + code + "|" + why); l.stop.Cancel(); } }
            try {
                var wait = CancellationTokenSource.CreateLinkedTokenSource(l.stop.Token); wait.CancelAfter(20000); await l.socket.ConnectAsync(new Uri(url), wait.Token); Tell(4, id, "1|0|" + (l.socket.SubProtocol ?? ""));
                var send = Task.Run(async () => {
                    try { for (;;) { await l.more.WaitAsync(l.stop.Token); while (l.out_.TryDequeue(out var m)) await l.socket.SendAsync(new ArraySegment<byte>(m.Item2), m.Item1, true, l.stop.Token); if (l.shut) { var t = l.socket.CloseOutputAsync(l.code >= 1000 && l.code != 1005 && l.code != 1006 ? (WebSocketCloseStatus)l.code : WebSocketCloseStatus.NormalClosure, l.why, l.stop.Token); await Task.WhenAny(t, Task.Delay(1500)); await Task.Delay(1500); Over(4, l.code, l.why); return; } } } catch (Exception e) { Over(5, 1006, e.Message); }
                });
                var room = new byte[16384]; var got = new MemoryStream();
                for (;;) {
                    var r = await l.socket.ReceiveAsync(new ArraySegment<byte>(room), l.stop.Token);
                    if (r.MessageType == WebSocketMessageType.Close) { try { if (l.socket.State == WebSocketState.CloseReceived) await l.socket.CloseOutputAsync(WebSocketCloseStatus.NormalClosure, "", l.stop.Token); } catch { } Over(4, (int)(r.CloseStatus ?? WebSocketCloseStatus.Empty), r.CloseStatusDescription ?? ""); return; }
                    got.Write(room, 0, r.Count); if (!r.EndOfMessage) continue; var data = got.ToArray(); got.SetLength(0);
                    if (r.MessageType == WebSocketMessageType.Text) Tell(4, id, "2|0|" + Encoding.UTF8.GetString(data)); else Tell(4, id, "3|0|", data);
                }
            } catch (Exception e) { var why = e.Message; for (var x = e.InnerException; x != null; x = x.InnerException) why += " < " + x.Message; Over(5, 1006, why.Replace('|', ' ')); }
        });
    }
}
