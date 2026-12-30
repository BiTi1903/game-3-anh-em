package vn.game3anhem.anh3;

import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.*;
import java.io.OutputStream;

// The page of the game lies clear over the picture that Unity draws. What the page says to
// `window.anh3Unity` waits here until Unity asks for it: see Assets/Game/Overlay.cs.
public final class GameActivity extends com.unity3d.player.UnityPlayerActivity {
    private static final java.util.concurrent.ConcurrentLinkedQueue<byte[]> said = new java.util.concurrent.ConcurrentLinkedQueue<>();
    public static byte[] take() { return said.poll(); }


    private static final String HOST = ReleaseHost.VALUE;
    private static final String BASE_PATH = ReleaseHost.PATH;
    // A test build may open a server of its own: never one that is released.
    private static final String ORIGIN = ReleaseHost.TEST.isEmpty() ? "https://" + HOST : ReleaseHost.TEST;
    private static final String GAME = ORIGIN + BASE_PATH;
    private static final int SAVE_PHOTO = 31;
    private WebView web;
    private LinearLayout notice;
    private TextView status;
    private Button retry;
    private boolean failed, able;
    private byte[] photo;
    private static final int VOICE = 33;
    private static final String MIC = android.Manifest.permission.RECORD_AUDIO;
    private PermissionRequest pendingMic;

    private boolean canUseMic(PermissionRequest r) {
        Uri origin = r.getOrigin();
        String[] resources = r.getResources();
        return !isFinishing() && !isDestroyed() && web.getUrl() != null && trusted(Uri.parse(web.getUrl()))
            && "https".equals(origin.getScheme()) && HOST.equals(origin.getHost())
            && (origin.getPort() == -1 || origin.getPort() == 443)
            && resources.length == 1 && PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resources[0]);
    }

    @Override public void onRequestPermissionsResult(int code, String[] permissions, int[] grants) {
        super.onRequestPermissionsResult(code, permissions, grants);
        if (code != VOICE || pendingMic == null) return;
        PermissionRequest r = pendingMic;
        pendingMic = null;
        if (permissions.length == 1 && MIC.equals(permissions[0]) && grants.length == 1
                && grants[0] == android.content.pm.PackageManager.PERMISSION_GRANTED
                && canUseMic(r) && checkSelfPermission(MIC) == android.content.pm.PackageManager.PERMISSION_GRANTED)
            r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        else r.deny();
    }

    private boolean trusted(Uri u) {
        String p = u.getPath();
        if (!ReleaseHost.TEST.isEmpty()) return u.toString().startsWith(ORIGIN);
        boolean pathOk = "/".equals(BASE_PATH) || (p != null && (p.equals(BASE_PATH) || p.startsWith(BASE_PATH)));
        return "https".equals(u.getScheme()) && HOST.equals(u.getHost())
            && pathOk && u.getUserInfo() == null && (u.getPort() == -1 || u.getPort() == 443);
    }

    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        FrameLayout root = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(Color.TRANSPARENT);
        root.addView(web,new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,ViewGroup.LayoutParams.MATCH_PARENT));
        notice = new LinearLayout(this);
        notice.setGravity(Gravity.CENTER);
        notice.setOrientation(LinearLayout.VERTICAL);
        // The standalone build has no generated R class and ships under several package names.
        notice.setBackgroundResource(getResources().getIdentifier("dawn", "drawable", getPackageName()));
        notice.setClickable(true);
        ImageView logo = new ImageView(this);
        logo.setImageResource(getResources().getIdentifier("star_gate", "drawable", getPackageName()));
        int side = Math.round(156 * getResources().getDisplayMetrics().density);
        notice.addView(logo, side, side);
        status = new TextView(this);
        status.setTextColor(Color.WHITE);
        status.setGravity(Gravity.CENTER);
        status.setTextSize(18);
        status.setPadding(30,0,30,25);
        notice.addView(status);
        retry = new Button(this);
        retry.setText("Thử lại");
        retry.setOnClickListener(new View.OnClickListener(){
            public void onClick(View v){ load(); }
        });
        retry.setTextColor(Color.rgb(43,31,82));retry.setTextSize(17);retry.setAllCaps(false);
        android.graphics.drawable.GradientDrawable gold=new android.graphics.drawable.GradientDrawable();
        gold.setColor(Color.rgb(255,206,84));gold.setCornerRadius(24*getResources().getDisplayMetrics().density);retry.setBackground(gold);
        notice.addView(retry,Math.round(190*getResources().getDisplayMetrics().density),Math.round(50*getResources().getDisplayMetrics().density));
        root.addView(notice);
        addContentView(root, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        immersive();
        // Only the page keeps clear of the camera and the keyboard, what lies around it is drawn to the edge.
        FrameLayout.LayoutParams lies=(FrameLayout.LayoutParams)web.getLayoutParams();
        if (android.os.Build.VERSION.SDK_INT >= 28) {
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                android.view.DisplayCutout c = insets.getDisplayCutout();
                int bottom = c == null ? 0 : c.getSafeInsetBottom();
                // From Android 15 the window no longer shrinks for the keyboard.
                boolean edges = android.os.Build.VERSION.SDK_INT >= 35;
                if (edges) bottom = Math.max(bottom,insets.getInsets(android.view.WindowInsets.Type.ime()).bottom);
                lies.setMargins(c == null ? 0 : c.getSafeInsetLeft(),c == null ? 0 : c.getSafeInsetTop(),c == null ? 0 : c.getSafeInsetRight(),bottom);
                web.setLayoutParams(lies);
                return edges ? android.view.WindowInsets.CONSUMED : insets;
            });
        }
        // Unity fills the whole window, the page may not: part 12 says where the page lies.
        root.addOnLayoutChangeListener((v,l,t,r,b,ol,ot,or,ob) -> {
            if (r-l<1 || b-t<1) return;
            float W=r-l,H=b-t;
            said.add(java.nio.ByteBuffer.allocate(24).order(java.nio.ByteOrder.LITTLE_ENDIAN).putInt(12).putInt(16)
                .putFloat(lies.leftMargin/W).putFloat(lies.topMargin/H)
                .putFloat((W-lies.leftMargin-lies.rightMargin)/W).putFloat((H-lies.topMargin-lies.bottomMargin)/H).array());
        });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        if (!ReleaseHost.TEST.isEmpty() || android.os.Build.SUPPORTED_ABIS[0].startsWith("x86")) WebView.setWebContentsDebuggingEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportMultipleWindows(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setUserAgentString(s.getUserAgentString()+" Anh3Android/3.5.1 Anh3Unity/1"+ReleaseHost.EXTRA);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web,false);
        if (androidx.webkit.WebViewFeature.isFeatureSupported(androidx.webkit.WebViewFeature.WEB_MESSAGE_LISTENER)
            && androidx.webkit.WebViewFeature.isFeatureSupported(androidx.webkit.WebViewFeature.WEB_MESSAGE_ARRAY_BUFFER)) {
            androidx.webkit.WebViewCompat.addWebMessageListener(web,"anh3Unity",java.util.Collections.singleton(ORIGIN),
                (v,message,origin,main,reply) -> { if (main && message.getType()==androidx.webkit.WebMessageCompat.TYPE_ARRAY_BUFFER) said.add(message.getArrayBuffer()); });
            able = true;
        }
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setWebChromeClient(new WebChromeClient(){
            @Override public void onPermissionRequest(PermissionRequest r) {
                if (!canUseMic(r) || pendingMic != null) { r.deny(); return; }
                if (checkSelfPermission(MIC) == android.content.pm.PackageManager.PERMISSION_GRANTED)
                    r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                else {
                    pendingMic = r;
                    requestPermissions(new String[]{MIC}, VOICE);
                }
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest r) {
                if (pendingMic == r) pendingMic = null;
            }
        });
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (!HOST.equals("appassets.androidplatform.net")) return null;
                Uri url = r.getUrl();
                String path = url.getPath();
                if (trusted(url) && "GET".equals(r.getMethod()) && path!=null && path.matches("/[A-Za-z0-9_./-]*") && !path.contains("..")) {
                    String name = path.equals("/") ? "index.html" : path.substring(1);
                    String mime = name.endsWith(".js") ? "application/javascript"
                        : name.endsWith(".css") ? "text/css" : name.endsWith(".html") ? "text/html"
                        : name.endsWith(".webmanifest") ? "application/manifest+json"
                        : name.endsWith(".webp") ? "image/webp" : name.endsWith(".png") ? "image/png"
                        : name.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
                    try {
                        return new WebResourceResponse(mime, "UTF-8", getAssets().open(name));
                    } catch (java.io.IOException missing) { /* No network fallback in the local build. */ }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, null);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){
                Uri u = r.getUrl();
                if (trusted(u)) return false;
                if (r.hasGesture() && r.isForMainFrame() && "anh3".equals(u.getScheme()) && "share".equals(u.getHost())){
                    if (v.getUrl()==null || !trusted(Uri.parse(v.getUrl()))) return true;
                    // Share only known room parameters. The release host owns the full URL.
                    for (String key : new String[]{"phong","bep","pool","tienlen","dau"}) {
                        String code=u.getQueryParameter(key);
                        if(code==null || !code.matches("[A-Z0-9]{6}") || code.matches("[0-9]{6}")) continue;
                        Uri.Builder link=Uri.parse(GAME).buildUpon().appendQueryParameter(key,code);
                        if ("phong".equals(key)) {
                            for(String mode:new String[]{"maze","bep","anh"})
                                if("1".equals(u.getQueryParameter(mode)))link.appendQueryParameter(mode,"1");
                        }
                        Intent share=new Intent(Intent.ACTION_SEND).setType("text/plain");
                        share.putExtra(Intent.EXTRA_TEXT,"Vào phòng "+code+" chơi Đảo Bí Ẩn nhé!\n"+link);
                        startActivity(Intent.createChooser(share,"Mời bạn chơi Đảo Bí Ẩn"));
                        break;
                    }
                }
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError err){
                if(r.isForMainFrame()) showError();
            }
            @Override public void onReceivedHttpError(WebView v, WebResourceRequest r, WebResourceResponse resp){
                if(r.isForMainFrame() && resp.getStatusCode()>=400) showError();
            }
            // A page that opens knows nothing of what the last one said: part 14 forgets it.
            @Override public void onPageStarted(WebView v,String url,android.graphics.Bitmap icon){
                said.add(java.nio.ByteBuffer.allocate(8).order(java.nio.ByteOrder.LITTLE_ENDIAN).putInt(14).putInt(0).array());
            }
            // Android took the page away to get memory back: open the game again.
            @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail why){
                startActivity(getPackageManager().getLaunchIntentForPackage(getPackageName()).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TASK));
                Runtime.getRuntime().exit(0);return true;
            }
            @Override public void onPageFinished(WebView v,String url){
                if(!failed && trusted(Uri.parse(url)))notice.setVisibility(View.GONE);
            }
        });
        web.setDownloadListener((url,agent,disposition,mime,length) -> {
            if (url==null || url.length()>16000000) return;
            boolean png = url.startsWith("data:image/png;base64,");
            if (!png && !url.startsWith("data:image/jpeg;base64,")) return;
            try {
                photo = Base64.decode(url.substring(url.indexOf(',')+1),Base64.DEFAULT);
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
                i.setType(png?"image/png":"image/jpeg");
                i.putExtra(Intent.EXTRA_TITLE,"Dao-Bi-An-"+System.currentTimeMillis()+(png?".png":".jpg"));
                startActivityForResult(i,SAVE_PHOTO);
            } catch(RuntimeException ex) { photo=null; }
        });
        load();
    }
    @Override public void onActivityResult(int req,int result,Intent data) {
        super.onActivityResult(req,result,data);
        if(req!=SAVE_PHOTO)return;
        if(result==RESULT_OK && photo!=null && data!=null && data.getData()!=null){
            try (OutputStream out=getContentResolver().openOutputStream(data.getData())){
                out.write(photo);
                Toast.makeText(this,"Đã lưu ảnh",Toast.LENGTH_SHORT).show();
            } catch(Exception e){ Toast.makeText(this,"Không lưu được ảnh",Toast.LENGTH_SHORT).show(); }
        }
        photo=null;
    }
    private void load(){
        if (!able) {
            status.setText("Điện thoại cần bản mới của Android System WebView.\nHãy cập nhật trong CH Play rồi mở lại game.");
            retry.setVisibility(View.GONE); return;
        }
        failed=false;
        status.setText("Đang mở Đảo Bí Ẩn…");
        notice.setVisibility(View.VISIBLE);
        retry.setVisibility(View.GONE);
        web.loadUrl(GAME);
    }
    private void showError(){
        failed=true;status.setText("Chưa kết nối được với Đảo Bí Ẩn.\nHãy kiểm tra mạng rồi thử lại.");
        notice.setVisibility(View.VISIBLE);retry.setVisibility(View.VISIBLE);
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("Boolean(window.anh3Back && window.anh3Back())",value -> {
            if(!"true".equals(value) && !isFinishing())
                new AlertDialog.Builder(this).setTitle("Thoát Đảo Bí Ẩn?")
                    .setNegativeButton("Ở lại",null).setPositiveButton("Thoát",(dialog,which)->finish()).show();
        });
    }
    @Override public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus);if(focus)immersive();}
    @Override public void onPause(){web.onPause();super.onPause();}
    @Override public void onResume(){super.onResume();web.onResume();immersive();}
    @Override protected void onDestroy(){pendingMic=null;web.stopLoading();web.destroy();super.onDestroy();}
    // The page gets the keys, but Unity must not take the way back.
    @Override public boolean dispatchKeyEvent(android.view.KeyEvent e){
        if(e.getKeyCode()==android.view.KeyEvent.KEYCODE_BACK){if(e.getAction()==android.view.KeyEvent.ACTION_UP&&!e.isCanceled())onBackPressed();return true;}
        return super.dispatchKeyEvent(e);
    }
}
