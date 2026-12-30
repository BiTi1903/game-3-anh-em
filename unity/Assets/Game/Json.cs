using System.Collections.Generic;
using System.Globalization;
using System.Text;

// Just enough JSON for the bridge: objects, lists, strings, numbers (double), true, false and null.
public static class Json
{
    public static object Read(string s) { int i = 0; return Value(s, ref i); }

    static void Space(string s, ref int i) { while (i < s.Length && s[i] <= ' ') i++; }

    static object Value(string s, ref int i)
    {
        Space(s, ref i);
        switch (s[i])
        {
            case '{':
                var o = new Dictionary<string, object>(); i++;
                for (; ; )
                {
                    Space(s, ref i);
                    if (s[i] == '}') { i++; return o; }
                    if (s[i] == ',') { i++; continue; }
                    string k = Text(s, ref i); Space(s, ref i); i++;
                    o[k] = Value(s, ref i);
                }
            case '[':
                var l = new List<object>(); i++;
                for (; ; )
                {
                    Space(s, ref i);
                    if (s[i] == ']') { i++; return l; }
                    if (s[i] == ',') { i++; continue; }
                    l.Add(Value(s, ref i));
                }
            case '"': return Text(s, ref i);
            case 't': i += 4; return true;
            case 'f': i += 5; return false;
            case 'n': i += 4; return null;
        }
        int from = i;
        while (i < s.Length && "+-.eE0123456789".IndexOf(s[i]) >= 0) i++;
        return double.Parse(s.Substring(from, i - from), CultureInfo.InvariantCulture);
    }

    static string Text(string s, ref int i)
    {
        int end = ++i;
        while (s[end] != '"' && s[end] != '\\') end++;
        if (s[end] == '"') { string plain = s.Substring(i, end - i); i = end + 1; return plain; }
        var b = new StringBuilder();
        for (; s[i] != '"'; i++)
        {
            if (s[i] != '\\') { b.Append(s[i]); continue; }
            char c = s[++i];
            if (c == 'u') { b.Append((char)int.Parse(s.Substring(i + 1, 4), NumberStyles.HexNumber)); i += 4; }
            else b.Append(c == 'n' ? '\n' : c == 't' ? '\t' : c == 'r' ? '\r' : c == 'b' ? '\b' : c == 'f' ? '\f' : c);
        }
        i++; return b.ToString();
    }

    public static Dictionary<string, object> Map(this object o) => o as Dictionary<string, object>;
    public static List<object> List(this object o) => o as List<object>;
    public static object At(this Dictionary<string, object> o, string k) => o != null && o.TryGetValue(k, out object v) ? v : null;
    public static float Num(this object o, float other = 0) => o is double d ? (float)d : o is bool b ? (b ? 1 : 0) : other;
    public static bool Yes(this object o) => o is bool b && b;
}
