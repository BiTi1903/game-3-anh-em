using System;
using System.IO;
using UnityEngine;

// The loudspeaker: Unity's own thread for sound asks here for the next moment of what the game plays.
public sealed class Mixer : MonoBehaviour
{
    public volatile Band band; public float late;
    public static Mixer On(GameObject o)
    {
        // Small steps: a key of the piano must sound when it is pressed.
        AudioConfiguration c = AudioSettings.GetConfiguration(); c.speakerMode = AudioSpeakerMode.Stereo; c.dspBufferSize = 256; AudioSettings.Reset(c); if (AudioSettings.outputSampleRate <= 0) return null;
        o.AddComponent<AudioListener>(); var m = o.AddComponent<Mixer>(); m.Anew(); return m;
    }
    public void Anew() { AudioSettings.GetDSPBufferSize(out int size, out int many); int hz = AudioSettings.outputSampleRate; late = (float)size * many / hz; band = new Band(hz) { Decode = Mp3 }; }
    void OnAudioFilterRead(float[] data, int channels) => band?.Fill(data, channels);

    static (float[], int, int) Mp3(byte[] d)
    {
        using (var f = new NLayer.MpegFile(new MemoryStream(d)))
        {
            var o = new float[1 << 16]; int n = 0; for (;;) { if (o.Length - n < 8192) Array.Resize(ref o, o.Length * 2); int k = f.ReadSamples(o, n, o.Length - n); if (k <= 0) break; n += k; } Array.Resize(ref o, n); return (o, f.Channels, f.SampleRate);
        }
    }
}
