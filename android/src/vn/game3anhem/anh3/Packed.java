package vn.game3anhem.anh3;

import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.ServiceWorkerClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import java.io.IOException;
import java.util.Collections;

final class Packed extends ServiceWorkerClient {
    private final AssetManager assets;
    private static final String PREFIX = "/game-3-anh-em/apkdata/";
    Packed(AssetManager assets) { this.assets = assets; }

    @Override public WebResourceResponse shouldInterceptRequest(WebResourceRequest request) {
        Uri uri = request.getUrl();
        String path = uri.getEncodedPath();
        if (!"GET".equals(request.getMethod()) || !"https".equals(uri.getScheme())
                || !"biti1903.github.io".equals(uri.getEncodedAuthority())
                || path == null || !path.startsWith(PREFIX)) return null;
        String name = path.substring(PREFIX.length());
        if (!name.equals("index.json") && !name.matches("[a-f0-9]{12}\\.(webp|png|bin|woff2|svg|mp3)")) return null;
        String type = name.endsWith(".json") ? "application/json" : name.endsWith(".webp") ? "image/webp"
            : name.endsWith(".png") ? "image/png" : name.endsWith(".woff2") ? "font/woff2"
            : name.endsWith(".svg") ? "image/svg+xml" : name.endsWith(".mp3") ? "audio/mpeg" : "application/octet-stream";
        try {
            return new WebResourceResponse(type, null, 200, "OK", Collections.singletonMap("Cache-Control","no-store"),
                assets.open("apkdata/" + name));
        } catch (IOException e) { return null; }
    }
}
