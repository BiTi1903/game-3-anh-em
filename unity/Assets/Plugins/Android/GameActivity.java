package vn.game3anhem.anh3;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.MediaStore;
import android.text.Editable;
import android.text.InputFilter;
import android.text.InputType;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import java.io.OutputStream;
import java.util.concurrent.ConcurrentLinkedQueue;

// What only the phone can do for the game: fingers, the keyboard, the way back, sharing and saving.
// Unity draws everything. The other side is Assets/Game/Phone.cs, which asks for the news in every picture.
public final class GameActivity extends com.unity3d.player.UnityPlayerActivity {
    private static volatile GameActivity one;
    private static final ConcurrentLinkedQueue<String> said = new ConcurrentLinkedQueue<>();
    private static float[] fingers = new float[7 * 64];
    private static int count;
    private static final int SAVE_PHOTO = 31, FACTS = 7;
    private LinearLayout notice;
    private Words words;
    private byte[] photo;
    private int covered = -1;

    // ---- What Unity asks, from its own thread
    public static String heard() { return said.poll(); }
    public static float ratio() { return one.getResources().getDisplayMetrics().density; }
    /** The folder that only this app reads: the sign-in is kept there. */
    public static String keep() { return one.getFilesDir().getAbsolutePath(); }
    public static String link() { return ""; }
    /** what (1 down, 2 move, 3 up, 4 gone), who, x, y, milliseconds ago, size, kind (0 finger, 1 mouse, 2 pen) */
    public static float[] touched() {
        synchronized (said) {
            if (count == 0) return null;
            float[] out = java.util.Arrays.copyOf(fingers, count); count = 0;
            float now = SystemClock.uptimeMillis() % 1000000L;
            for (int i = 4; i < out.length; i += FACTS) { out[i] = now - out[i]; if (out[i] < 0) out[i] = 0; }
            return out;
        }
    }
    private static void finger(int what, MotionEvent e, int i, int past) {
        if (count + FACTS > fingers.length) { if (count > 7 * 1024) return; fingers = java.util.Arrays.copyOf(fingers, fingers.length * 2); }
        int tool = e.getToolType(i); boolean old = past >= 0;
        fingers[count++] = what; fingers[count++] = e.getPointerId(i) + 1;
        fingers[count++] = old ? e.getHistoricalX(i, past) : e.getX(i); fingers[count++] = old ? e.getHistoricalY(i, past) : e.getY(i);
        fingers[count++] = (old ? e.getHistoricalEventTime(past) : e.getEventTime()) % 1000000L;
        fingers[count++] = e.getTouchMajor(i); fingers[count++] = tool == MotionEvent.TOOL_TYPE_MOUSE ? 1 : tool == MotionEvent.TOOL_TYPE_STYLUS ? 2 : 0;
    }
    @Override public boolean dispatchTouchEvent(MotionEvent e) {
        if (notice != null && notice.getVisibility() == View.VISIBLE) return super.dispatchTouchEvent(e);
        int a = e.getActionMasked(), at = e.getActionIndex();
        synchronized (said) {
            if (a == MotionEvent.ACTION_DOWN || a == MotionEvent.ACTION_POINTER_DOWN) finger(1, e, at, -1);
            else if (a == MotionEvent.ACTION_UP || a == MotionEvent.ACTION_POINTER_UP) finger(3, e, at, -1);
            else if (a == MotionEvent.ACTION_CANCEL) for (int i = 0; i < e.getPointerCount(); i++) finger(4, e, i, -1);
            // One place for each picture is enough, the last one: the game draws no lines with a finger.
            else if (a == MotionEvent.ACTION_MOVE) for (int i = 0; i < e.getPointerCount(); i++) finger(2, e, i, -1);
        }
        return true;
    }

    // Unity would hold the screen the way it was at the start when the player has locked it. The manifest already says it well:
    // the phone turns as its owner wishes.
    private boolean turning;
    @Override public void setRequestedOrientation(int way) { if (turning) super.setRequestedOrientation(way); }

    // ---- Keyboard: a field nobody sees takes the words, the game shows them.
    private final class Words extends EditText {
        boolean own;
        Words(Context c) { super(c); }
        @Override protected void onSelectionChanged(int a, int b) { super.onSelectionChanged(a, b); if (said != null && !own && one != null && one.words == this) tell(); }
        void tell() { if (own || !hasFocus()) return; int a = Math.max(0, getSelectionStart()), b = Math.max(0, getSelectionEnd()); said.add("type|" + Math.min(a, b) + "|" + Math.max(a, b) + "|" + getText()); }
        @Override public boolean onKeyPreIme(int code, KeyEvent e) { if (code == KeyEvent.KEYCODE_BACK && e.getAction() == KeyEvent.ACTION_UP) said.add("shut"); return super.onKeyPreIme(code, e); }
    }
    private void makeWords(FrameLayout root) {
        words = new Words(this); words.setAlpha(0.01f); words.setBackground(null); words.setTextSize(16); words.setCursorVisible(false); words.setFocusable(true); words.setFocusableInTouchMode(true);
        words.addTextChangedListener(new TextWatcher() {
            public void beforeTextChanged(CharSequence s, int a, int b, int c) { }
            public void onTextChanged(CharSequence s, int a, int b, int c) { }
            public void afterTextChanged(Editable s) { words.tell(); }
        });
        words.setOnEditorActionListener((v, action, e) -> { if (e != null && e.getAction() != KeyEvent.ACTION_DOWN) return true; said.add("key|Enter"); return true; });
        FrameLayout.LayoutParams at = new FrameLayout.LayoutParams(1, 1, Gravity.TOP | Gravity.START); root.addView(words, at); words.setVisibility(View.INVISIBLE);
    }
    /** how: 1 opens the keyboard for a field, 2 changes the words in it, 0 closes it */
    public static void type(int how, String text, int from, int to, String kind, int most, String enter) { one.runOnUiThread(() -> one.typing(how, text, from, to, kind, most, enter)); }
    private void typing(int how, String text, int from, int to, String kind, int most, String enter) {
        InputMethodManager m = (InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
        if (how == 0) { words.own = true; m.hideSoftInputFromWindow(words.getWindowToken(), 0); words.clearFocus(); words.setVisibility(View.INVISIBLE); words.own = false; immersive(); return; }
        words.own = true;
        if (how == 1) {
            int type = InputType.TYPE_CLASS_TEXT; boolean many = kind.equals("lines");
            switch (kind) {
                case "numeric": case "number": type = InputType.TYPE_CLASS_NUMBER; break;
                case "decimal": type = InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_FLAG_DECIMAL; break;
                case "tel": type = InputType.TYPE_CLASS_PHONE; break;
                case "email": type |= InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS; break;
                case "url": type |= InputType.TYPE_TEXT_VARIATION_URI; break;
                case "password": type |= InputType.TYPE_TEXT_VARIATION_PASSWORD; break;
                case "lines": type |= InputType.TYPE_TEXT_FLAG_MULTI_LINE | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES; break;
                default: type |= InputType.TYPE_TEXT_FLAG_CAP_SENTENCES;
            }
            int action = enter.equals("send") ? EditorInfo.IME_ACTION_SEND : enter.equals("search") ? EditorInfo.IME_ACTION_SEARCH : enter.equals("go") ? EditorInfo.IME_ACTION_GO : enter.equals("next") ? EditorInfo.IME_ACTION_NEXT : EditorInfo.IME_ACTION_DONE;
            words.setSingleLine(!many); words.setInputType(type); words.setImeOptions((many ? EditorInfo.IME_ACTION_NONE : action) | EditorInfo.IME_FLAG_NO_EXTRACT_UI | EditorInfo.IME_FLAG_NO_FULLSCREEN);
            words.setFilters(most > 0 ? new InputFilter[]{new InputFilter.LengthFilter(most)} : new InputFilter[0]);
        }
        if (!text.contentEquals(words.getText())) words.setText(text);
        int n = words.getText().length(); words.setSelection(Math.min(from, n), Math.min(to, n));
        if (how == 1) { words.setVisibility(View.VISIBLE); words.requestFocus(); m.restartInput(words); m.showSoftInput(words, InputMethodManager.SHOW_IMPLICIT); }
        words.own = false;
    }

    // ---- What the game wants from the phone
    public static void ask(String what, String a, String b, String c, byte[] data) { one.runOnUiThread(() -> { try { one.asked(what, a, b, c, data); } catch (RuntimeException e) { android.util.Log.w("Unity", "PHONE " + what, e); } }); }
    private void asked(String what, String a, String b, String c, byte[] data) {
        switch (what) {
            case "leave":
                if (!isFinishing()) new AlertDialog.Builder(this, android.R.style.Theme_Material_Light_Dialog_Alert).setTitle("Thoát Đảo Bí Ẩn?").setNegativeButton("Ở lại", null).setPositiveButton("Thoát", (dialog, which) -> finish()).show();
                break;
            case "shake": {
                String[] parts = a.split(","); long[] list = new long[parts.length + 1]; for (int i = 0; i < parts.length; i++) list[i + 1] = Math.max(0, Math.min(2000, (long) Double.parseDouble(parts[i])));
                Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE); if (v == null) break; if (parts.length == 1 && list[1] == 0) v.cancel(); else v.vibrate(VibrationEffect.createWaveform(list, -1));
                break;
            }
            case "copy": ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Đảo Bí Ẩn", a)); break;
            case "turn": turning = true; setRequestedOrientation(a.startsWith("portrait") ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT : a.startsWith("landscape") ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : ActivityInfo.SCREEN_ORIENTATION_FULL_USER); turning = false; break;
            case "share": {
                Intent i = new Intent(Intent.ACTION_SEND); String text = b.isEmpty() ? c : c.isEmpty() ? b : b + "\n" + c; if (!text.isEmpty()) i.putExtra(Intent.EXTRA_TEXT, text);
                Uri at = data == null ? null : keep(data, a.isEmpty() ? "Dao-Bi-An" : a);
                if (at == null) { i.setType("text/plain"); if (text.isEmpty()) break; } else { i.setType(kind(data)); i.putExtra(Intent.EXTRA_STREAM, at); i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); }
                startActivity(Intent.createChooser(i, a.isEmpty() ? "Đảo Bí Ẩn" : a)); break;
            }
            case "save": {
                if (data == null) break; Uri at = keep(data, a); if (at != null) { Toast.makeText(this, "Đã lưu ảnh vào thư viện", Toast.LENGTH_SHORT).show(); break; }
                photo = data; startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(kind(data)).putExtra(Intent.EXTRA_TITLE, a), SAVE_PHOTO); break;
            }
        }
    }
    private static String kind(byte[] d) { return d.length > 3 && d[0] == (byte) 0x89 ? "image/png" : d.length > 12 && d[8] == 'W' && d[9] == 'E' ? "image/webp" : "image/jpeg"; }
    // Pictures go to the gallery. Before Android 10 that needs a permission, so the player picks a place.
    private Uri keep(byte[] d, String name) {
        if (Build.VERSION.SDK_INT < 29) return null; String end = kind(d).equals("image/png") ? ".png" : kind(d).equals("image/webp") ? ".webp" : ".jpg"; int dot = name.lastIndexOf('.'); if (dot > 0) name = name.substring(0, dot);
        ContentValues v = new ContentValues(); v.put(MediaStore.Images.Media.DISPLAY_NAME, name + "-" + System.currentTimeMillis() + end); v.put(MediaStore.Images.Media.MIME_TYPE, kind(d)); v.put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/Dao Bi An");
        Uri at = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v); if (at == null) return null;
        try (OutputStream out = getContentResolver().openOutputStream(at)) { out.write(d); return at; } catch (Exception e) { return null; }
    }
    @Override public void onActivityResult(int req, int result, Intent data) {
        super.onActivityResult(req, result, data); if (req != SAVE_PHOTO) return;
        if (result == RESULT_OK && photo != null && data != null && data.getData() != null) {
            try (OutputStream out = getContentResolver().openOutputStream(data.getData())) { out.write(photo); Toast.makeText(this, "Đã lưu ảnh", Toast.LENGTH_SHORT).show(); }
            catch (Exception e) { Toast.makeText(this, "Không lưu được ảnh", Toast.LENGTH_SHORT).show(); }
        }
        photo = null;
    }

    // ---- The window
    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }
    @Override protected void onCreate(Bundle state) {
        one = this; super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) { WindowManager.LayoutParams p = getWindow().getAttributes(); p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES; getWindow().setAttributes(p); }
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        FrameLayout root = new FrameLayout(this); makeWords(root);
        // Shown until Unity has its first picture.
        notice = new LinearLayout(this); notice.setGravity(Gravity.CENTER); notice.setOrientation(LinearLayout.VERTICAL); notice.setClickable(true);
        notice.setBackgroundResource(getResources().getIdentifier("dawn", "drawable", getPackageName()));
        ImageView logo = new ImageView(this); logo.setImageResource(getResources().getIdentifier("star_gate", "drawable", getPackageName())); int side = Math.round(156 * getResources().getDisplayMetrics().density); notice.addView(logo, side, side);
        TextView status = new TextView(this); status.setTextColor(Color.WHITE); status.setGravity(Gravity.CENTER); status.setTextSize(18); status.setPadding(30, 0, 30, 25); status.setText("Đang mở Đảo Bí Ẩn…"); notice.addView(status);
        root.addView(notice, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        addContentView(root, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        immersive();
        // How much of the screen the keyboard covers. The picture itself stays as large as it is.
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            int h = Build.VERSION.SDK_INT >= 30 ? insets.getInsets(WindowInsets.Type.ime()).bottom : insets.getSystemWindowInsetBottom();
            if (h < 90 * getResources().getDisplayMetrics().density) h = 0;
            if (h != covered) { if (h == 0 && covered > 0) said.add("shut"); covered = h; said.add("board|" + h); }
            return insets;
        });
        ConnectivityManager net = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
        try {
            if (net.getActiveNetwork() == null) said.add("net|0");
            net.registerDefaultNetworkCallback(new ConnectivityManager.NetworkCallback() {
                @Override public void onAvailable(Network n) { said.add("net|1"); }
                @Override public void onLost(Network n) { said.add("net|0"); }
            });
        } catch (RuntimeException e) { /* then the game finds out by itself */ }
    }
    /** The screen at 120 or 60 pictures a second. The game draws its 3D views 60 or 30 times: on 90 or 144 they could not come evenly. */
    public static int quick(int most) {
        android.view.Display d = one.getWindowManager().getDefaultDisplay(); android.view.Display.Mode now = d.getMode(), best = null;
        for (android.view.Display.Mode m : d.getSupportedModes()) {
            float r = m.getRefreshRate(); int times = Math.round(r / 60);
            if (m.getPhysicalWidth() != now.getPhysicalWidth() || m.getPhysicalHeight() != now.getPhysicalHeight() || times < 1 || Math.abs(r - times * 60) > 2 || r > most + 2) continue;
            if (best == null || r > best.getRefreshRate()) best = m;
        }
        if (best == null) return Math.round(now.getRefreshRate());
        int id = best.getModeId(); one.runOnUiThread(() -> { WindowManager.LayoutParams p = one.getWindow().getAttributes(); if (p.preferredDisplayModeId != id) { p.preferredDisplayModeId = id; one.getWindow().setAttributes(p); } });
        return Math.round(best.getRefreshRate());
    }
    /** The first picture stands. */
    public static void ready() { one.runOnUiThread(() -> { if (one.notice.getVisibility() == View.VISIBLE) one.notice.animate().alpha(0).setDuration(260).withEndAction(() -> one.notice.setVisibility(View.GONE)); }); }
    @Override public void onWindowFocusChanged(boolean focus) { super.onWindowFocusChanged(focus); if (focus) immersive(); }
    @Override public void onResume() { super.onResume(); immersive(); }
    @Override public void onBackPressed() { said.add("back"); }
    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        if (e.getKeyCode() == KeyEvent.KEYCODE_BACK) { if (e.getAction() == KeyEvent.ACTION_UP && !e.isCanceled()) onBackPressed(); return true; }
        // A keyboard with keys of its own.
        if (e.getAction() == KeyEvent.ACTION_DOWN && !words.hasFocus()) { String k = key(e); if (k != null) { said.add("key|" + k); return true; } }
        return super.dispatchKeyEvent(e);
    }
    private static String key(KeyEvent e) {
        switch (e.getKeyCode()) {
            case KeyEvent.KEYCODE_DPAD_UP: return "ArrowUp"; case KeyEvent.KEYCODE_DPAD_DOWN: return "ArrowDown"; case KeyEvent.KEYCODE_DPAD_LEFT: return "ArrowLeft"; case KeyEvent.KEYCODE_DPAD_RIGHT: return "ArrowRight";
            case KeyEvent.KEYCODE_ENTER: return "Enter"; case KeyEvent.KEYCODE_ESCAPE: return "Escape"; case KeyEvent.KEYCODE_TAB: return "Tab"; case KeyEvent.KEYCODE_SPACE: return " ";
        }
        int c = e.getUnicodeChar(); return c > 32 ? String.valueOf((char) c) : null;
    }
}
