using System;

// The screen shows its pictures evenly, but the thread that makes them wakes up a little sooner or later every time. A page
// that is told those uneven moments leaves out a picture of a 3D view now and then, and what moves on it jerks. This gives
// it the even ones, as a browser does.
public struct Rhythm
{
    double at; bool going;
    /** The moment of a picture that is begun at `now`, on a screen that shows one every `tact` milliseconds. Never later than now. */
    public double Next(double now, double tact)
    {
        double want = now - Math.Min(2, tact * .2); if (!going) { going = true; at = want; return at; }
        at += Math.Max(1, Math.Round((want - at) / tact)) * tact;
        // The clocks of the screen and of the phone drift apart slowly. After a pause the count begins anew.
        double off = want - at; if (Math.Abs(off) > tact * 1.5) at = want; else at += off * .015; return Math.Min(at, now);
    }
}
