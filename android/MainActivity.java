package io.github.dielzsteven.wordwise;

import android.Manifest;
import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import org.json.JSONArray;

/**
 * Shows the live WordWise page, so it's always the newest version, and adds one thing a website can't do: load the newest screenshot with one tap.
 * Only WordWise's own page can use that, it only sees pictures that are screenshots, and it only gets one when the player taps the button.
 */
public class MainActivity extends Activity {
  static final String HOST = "dielzsteven.github.io", PATH = "/Wordwise/", HOME = "https://" + HOST + PATH;
  static final int ASK = 1, PICK = 2;
  private WebView web;
  private ValueCallback<Uri[]> picking;
  private volatile boolean ours = false; // WordWise's own page is showing
  private final Handler ui = new Handler(Looper.getMainLooper());

  private static boolean own(Uri u) { return "https".equals(u.getScheme()) && HOST.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith(PATH); }

  @Override protected void onCreate(Bundle state) { super.onCreate(state); open(); }

  private void open() {
    web = new WebView(this);
    if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    web.setBackgroundColor(getColor(R.color.ground));
    web.addJavascriptInterface(new Bridge(), "WordApp");
    web.setWebViewClient(new WebViewClient() {
      // everything that isn't WordWise (the feedback email, other websites) opens in the phone's own apps
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (own(r.getUrl())) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { }
        return true;
      }
      @Override public void onPageStarted(WebView v, String url, Bitmap icon) { ours = own(Uri.parse(url)); }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
        if (!r.isForMainFrame()) return;
        ours = false;
        v.loadDataWithBaseURL(null, "<meta name=viewport content='width=device-width'><body style='font:18px sans-serif;text-align:center;padding:30vh 24px;background:#fbfaf8;color:#1a1530'><p>WordWise needs the internet the first time you open it.</p><a href='" + HOME + "' style='display:inline-block;background:#5b4bff;color:#fff;padding:14px 26px;border-radius:26px;text-decoration:none;font-weight:bold'>Try again</a>", "text/html", "utf-8", null);
      }
      // Android can stop the page to free memory. Start it again instead of closing the app
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { v.destroy(); open(); return true; }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (picking != null) picking.onReceiveValue(null);
        picking = cb;
        try { startActivityForResult(p.createIntent(), PICK); return true; } catch (Exception e) { picking = null; return false; }
      }
    });
    setContentView(web);
    web.loadUrl(HOME);
  }

  @Override protected void onResume() { super.onResume(); web.onResume(); granted(); }

  @Override protected void onPause() { web.onPause(); super.onPause(); }

  @Override protected void onDestroy() { if (web != null) web.destroy(); super.onDestroy(); }

  @Override public void onBackPressed() { moveTaskToBack(true); }

  @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) { granted(); }

  // back from Android's question or its settings: the page carries on if it was waiting for that
  private void granted() { ui.post(() -> { if (web != null && ours) web.evaluateJavascript("window.wordApp&&wordApp.granted()", null); }); }

  @Override protected void onActivityResult(int code, int result, Intent data) {
    if (code != PICK || picking == null) return;
    picking.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
    picking = null;
  }

  private boolean has(String permission) { return checkSelfPermission(permission) == PackageManager.PERMISSION_GRANTED; }

  private String level() {
    if (Build.VERSION.SDK_INT < 33) return has(Manifest.permission.READ_EXTERNAL_STORAGE) ? "full" : "none";
    if (has(Manifest.permission.READ_MEDIA_IMAGES)) return "full";
    return Build.VERSION.SDK_INT >= 34 && has("android.permission.READ_MEDIA_VISUAL_USER_SELECTED") ? "part" : "none";
  }

  /** The newest screenshot's number, or only the one asked for if it's a screenshot. -1 when there's none. */
  private long find(long id) {
    String place = Build.VERSION.SDK_INT >= 29 ? MediaStore.Images.Media.RELATIVE_PATH : MediaStore.Images.Media.DATA;
    String where = "(" + place + " LIKE ? OR " + MediaStore.Images.Media.DISPLAY_NAME + " LIKE ?)" + (id < 0 ? "" : " AND " + MediaStore.Images.Media._ID + "=" + id);
    String[] like = {"%screenshot%", "screenshot%"}, cols = {MediaStore.Images.Media._ID};
    String order = MediaStore.Images.Media.DATE_ADDED + " DESC, " + MediaStore.Images.Media._ID + " DESC";
    Uri all = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;
    Cursor c = null;
    try {
      if (Build.VERSION.SDK_INT >= 30) {
        Bundle b = new Bundle();
        b.putString(ContentResolver.QUERY_ARG_SQL_SELECTION, where);
        b.putStringArray(ContentResolver.QUERY_ARG_SQL_SELECTION_ARGS, like);
        b.putString(ContentResolver.QUERY_ARG_SQL_SORT_ORDER, order);
        b.putInt(ContentResolver.QUERY_ARG_LIMIT, 1);
        c = getContentResolver().query(all, cols, b, null);
      } else c = getContentResolver().query(all, cols, where, like, order + " LIMIT 1");
      return c != null && c.moveToFirst() ? c.getLong(0) : -1;
    } catch (Exception e) {
      return -1;
    } finally {
      if (c != null) c.close();
    }
  }

  /** What WordWise's page can ask the app to do. */
  private class Bridge {
    @JavascriptInterface public String access() { return ours ? level() : "none"; }

    @JavascriptInterface public void ask() {
      if (!ours) return;
      ui.post(() -> {
        boolean asked = getPreferences(0).getBoolean("asked", false);
        String main = Build.VERSION.SDK_INT < 33 ? Manifest.permission.READ_EXTERNAL_STORAGE : Manifest.permission.READ_MEDIA_IMAGES;
        // refused before, or only some photos allowed: Android won't ask again, so open this app's settings
        if (asked && (!shouldShowRequestPermissionRationale(main) || "part".equals(level()))) {
          startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getPackageName(), null)));
          return;
        }
        getPreferences(0).edit().putBoolean("asked", true).apply();
        requestPermissions(Build.VERSION.SDK_INT >= 34 ? new String[] {main, "android.permission.READ_MEDIA_VISUAL_USER_SELECTED"} : new String[] {main}, ASK);
      });
    }

    /** The newest screenshot, as a list with its number in it. Empty when there's none. */
    @JavascriptInterface public String newest() {
      JSONArray out = new JSONArray();
      long id = ours && "full".equals(level()) ? find(-1) : -1;
      if (id >= 0) out.put(id);
      return out.toString();
    }

    /** That screenshot's picture, as text the page can turn back into one. */
    @JavascriptInterface public String picture(String id) {
      try {
        long n = Long.parseLong(id);
        if (!ours || n < 0 || !"full".equals(level()) || find(n) != n) return "";
        try (InputStream in = getContentResolver().openInputStream(ContentUris.withAppendedId(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, n)); ByteArrayOutputStream o = new ByteArrayOutputStream()) {
          byte[] b = new byte[65536];
          for (int k; (k = in.read(b)) > 0;) o.write(b, 0, k);
          return Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
        }
      } catch (Exception e) {
        return "";
      }
    }
  }
}
