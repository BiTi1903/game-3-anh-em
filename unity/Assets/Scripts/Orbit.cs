using UnityEngine;

// One finger turns the island, two fingers zoom and move it. The mouse does the same in the editor.
public class Orbit : MonoBehaviour
{
    public Vector3 centre = new Vector3(0, 2, 0);
    public float yaw = 215, pitch = 24, distance = 58;
    public bool spin = true;
    Vector3 to;
    float toYaw, toPitch, toDistance, gap, idle;
    Vector2 middle;

    void Start() { to = centre; toYaw = yaw; toPitch = pitch; toDistance = distance; Place(); }

    void Update()
    {
        float dt = Mathf.Min(Time.unscaledDeltaTime, .1f), turn = 220f / Mathf.Min(Screen.width, Screen.height);
        idle += dt;
        if (Input.touchCount == 1 && !Show.OnButtons(Input.GetTouch(0).position))
        {
            Vector2 d = Input.GetTouch(0).deltaPosition;
            toYaw += d.x * turn; toPitch -= d.y * turn * .7f; idle = 0;
        }
        else if (Input.touchCount >= 2)
        {
            Touch a = Input.GetTouch(0), b = Input.GetTouch(1);
            float g = Mathf.Max(1, Vector2.Distance(a.position, b.position));
            Vector2 m = (a.position + b.position) / 2;
            if (b.phase != TouchPhase.Began && a.phase != TouchPhase.Began && gap > 0)
            {
                toDistance *= gap / g;
                Vector2 d = (m - middle) * (toDistance * .9f / Screen.height);
                to -= transform.right * d.x + Vector3.ProjectOnPlane(transform.up, Vector3.up).normalized * d.y;
            }
            gap = g; middle = m; idle = 0;
        }
        else if (Input.touchCount == 0 && Application.isEditor)
        {
            if (Input.GetMouseButton(0)) { toYaw += Input.GetAxis("Mouse X") * 4; toPitch -= Input.GetAxis("Mouse Y") * 3; idle = 0; }
            toDistance *= 1 - Input.mouseScrollDelta.y * .08f;
        }
        if (Input.touchCount < 2) gap = 0;
        if (spin && idle > 2) toYaw += dt * 5;
        toPitch = Mathf.Clamp(toPitch, 4, 82);
        toDistance = Mathf.Clamp(toDistance, 7, 90);
        to = new Vector3(Mathf.Clamp(to.x, -16, 16), Mathf.Clamp(to.y, 0, 8), Mathf.Clamp(to.z, -16, 16));
        float k = 1 - Mathf.Exp(-dt * 11);
        yaw = Mathf.Lerp(yaw, toYaw, k); pitch = Mathf.Lerp(pitch, toPitch, k);
        distance = Mathf.Lerp(distance, toDistance, k); centre = Vector3.Lerp(centre, to, k);
        Place();
    }

    public void Place()
    {
        // Upright, the island needs more room to fit between the two sides.
        float wide = Mathf.Max(1, 1.25f / Mathf.Max(.3f, (float)Screen.width / Screen.height));
        Quaternion q = Quaternion.Euler(pitch, yaw, 0);
        transform.SetPositionAndRotation(centre - q * Vector3.forward * distance * wide, q);
    }
}
