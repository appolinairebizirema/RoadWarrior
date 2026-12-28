package com.appo.roadwarrior;

import android.app.Activity;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.view.Surface;
import android.content.Intent;
import android.webkit.JavascriptInterface;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;

public class MainActivity extends Activity {
    private WebView web;
    private android.webkit.PermissionRequest mic39;
    private boolean gameOrigin39(android.webkit.PermissionRequest request) {
        return "file:///android_asset/index.html".equals(web.getUrl()) &&
            "file".equals(request.getOrigin().getScheme()) &&
            request.getResources().length == 1 &&
            android.webkit.PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(request.getResources()[0]);
    }
    @Override public void onRequestPermissionsResult(int code,String[] names,int[] grants) {
        super.onRequestPermissionsResult(code,names,grants);
        if(code==390 && mic39!=null){
            android.webkit.PermissionRequest r=mic39;mic39=null;
            if(grants.length==1 && grants[0]==android.content.pm.PackageManager.PERMISSION_GRANTED && gameOrigin39(r))
                r.grant(new String[]{android.webkit.PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else r.deny();
        }
    }
    private LaunchCover cover;
    private Wheel wheel;
    private boolean resumed;

    // The game pulls one smoothed scalar in screen coordinates. No sensor
    // history, networking or location permissions are involved.
    public final class Wheel implements SensorEventListener {
        private final SensorManager manager = (SensorManager)getSystemService(SENSOR_SERVICE);
        private volatile float side = 2f;
        private boolean listening;
        private long last;

        @JavascriptInterface public void enable(final boolean on) {
            runOnUiThread(() -> {
                stop();
                if (!on || !resumed || manager == null) return;
                for (int type : new int[] { Sensor.TYPE_GRAVITY, Sensor.TYPE_ACCELEROMETER }) {
                    Sensor sensor = manager.getDefaultSensor(type);
                    if (sensor != null && manager.registerListener(this, sensor, SensorManager.SENSOR_DELAY_GAME)) {
                        listening = true;
                        return;
                    }
                }
            });
        }

        @JavascriptInterface public float axis() { return side; }

        void resetAxis() { side = 2f; last = 0; }

        void stop() {
            if (listening) manager.unregisterListener(this);
            listening = false;
            side = 2f;
            last = 0;
        }

        @Override public void onAccuracyChanged(Sensor sensor, int accuracy) {}

        @Override public void onSensorChanged(SensorEvent event) {
            if (!listening) return;
            float x = event.values[0], y = event.values[1], z = event.values[2];
            float length = (float)Math.sqrt(x*x + y*y + z*z);
            if (!(length > 5f && length < 15f)) return;
            float tilt;
            switch (getWindowManager().getDefaultDisplay().getRotation()) {
                case Surface.ROTATION_90: tilt = y; break;
                case Surface.ROTATION_180: tilt = x; break;
                case Surface.ROTATION_270: tilt = -y; break;
                default: tilt = -x;
            }
            float dt = (event.timestamp - last) * 1e-9f;
            float smoothing = event.sensor.getType() == Sensor.TYPE_GRAVITY ? .046f : .085f;
            float raw = tilt / length;
            side = last == 0 ? raw : side + dt / (smoothing + dt) * (raw - side);
            last = event.timestamp;
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            getWindow().getAttributes().layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(6, 16, 39));
        {
            web.setWebChromeClient(new android.webkit.WebChromeClient() {
                @Override public void onPermissionRequest(android.webkit.PermissionRequest r) {
                    if(mic39!=null||!gameOrigin39(r)){r.deny();return;}
                    if(Build.VERSION.SDK_INT>=23 && checkSelfPermission(android.Manifest.permission.RECORD_AUDIO)!=android.content.pm.PackageManager.PERMISSION_GRANTED){
                        mic39=r;requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO},390);
                    }else r.grant(new String[]{android.webkit.PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                }
                @Override public void onPermissionRequestCanceled(android.webkit.PermissionRequest r){
                    if(mic39==r)mic39=null;
                }
                @Override public boolean onConsoleMessage(android.webkit.ConsoleMessage line) {
                    if (line.messageLevel() == android.webkit.ConsoleMessage.MessageLevel.ERROR) {
                        android.util.Log.e("RushWeb", "line " + line.lineNumber() + " " + line.message());
                    }
                    return true;
                }
            });
        }
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setLongClickable(true);
        web.setHapticFeedbackEnabled(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        web.setWebViewClient(new WebViewClient() {
            private boolean block(String url) {
                return !url.equals("file:///android_asset/index.html")
                    && !url.equals("file:///android_asset/classic.html");
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                return block(url);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
                return block(request.getUrl().toString());
            }
        });
        wheel = new Wheel();
        web.addJavascriptInterface(radio, "RushRadio");
        web.addJavascriptInterface(wheel, "RushWheel");
        web.addJavascriptInterface(new Share(), "RushShare");
        FrameLayout root = new FrameLayout(this);
        root.addView(web);
        cover = new LaunchCover(this);
        if (cover.hasArt()) {
            root.addView(cover);
            web.addJavascriptInterface(new Intro(), "RushIntro");
        } else {
            cover = null;
        }
        setContentView(root);
        hideBars();
        // Paint the offline portrait before Chromium starts the heavier 3D scene.
        root.postOnAnimation(() -> root.postOnAnimation(() -> {
            if (!isDestroyed()) web.loadUrl("file:///android_asset/index.html");
        }));
    }

    @Override
    public void onConfigurationChanged(android.content.res.Configuration configuration) {
        super.onConfigurationChanged(configuration);
        hideBars();
        if (wheel != null) wheel.resetAxis();
    }

    private void dismissCover() {
        if (cover == null) return;
        ((FrameLayout) cover.getParent()).removeView(cover);
        cover = null;
    }

    public final class Intro {
        @JavascriptInterface public void menuReady() {
            android.util.Log.i("Appo16", "Menu ready");
            runOnUiThread(() -> {
                if (cover == null || isDestroyed()) return;
                cover.setOnClickListener(v -> dismissCover());
                web.postDelayed(MainActivity.this::dismissCover, cover.remaining());
            });
        }
    }

    // The web game can request a picker or control playback. It never receives
    // a file path, the selected URI or the bytes of a private recording.
    private final Radio radio = new Radio();
    public final class Radio {
        private android.media.MediaPlayer player;
        private boolean ready, active, custom;
        private float volume;

        @JavascriptInterface public void pick() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("audio/*");
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
                try { startActivityForResult(i, 100); }
                catch (android.content.ActivityNotFoundException e) { report(false); }
            });
        }
        private String uri() { return getPreferences(MODE_PRIVATE).getString("song", ""); }
        @JavascriptInterface public boolean available() { return !uri().isEmpty(); }
        @JavascriptInterface public void playTrack(boolean on, boolean local, int level) {
            runOnUiThread(() -> {
                active = on;
                volume = Math.max(0f, Math.min(.86f, level / 100f));
                boolean useFile = local && available();
                if (custom != useFile) dispose();
                custom = useFile;
                sync();
            });
        }
        private void report(boolean ok) {
            web.evaluateJavascript("if(window.rushSong)window.rushSong("+ok+")",null);
        }
        private void failure() {
            boolean lost = custom;
            dispose();
            if (lost) {
                custom = false;
                getPreferences(MODE_PRIVATE).edit().remove("song").apply();
                report(false);
                sync();
            } else report(false);
        }
        private void choose(android.net.Uri next) {
            if (!"content".equals(next.getScheme())) { report(false); return; }
            String before = uri();
            try {
                getContentResolver().takePersistableUriPermission(next, Intent.FLAG_GRANT_READ_URI_PERMISSION);
                getPreferences(MODE_PRIVATE).edit().putString("song", next.toString()).apply();
            } catch (SecurityException e) { report(false); return; }
            if (!before.isEmpty() && !next.toString().equals(before)) {
                try { getContentResolver().releasePersistableUriPermission(android.net.Uri.parse(before), Intent.FLAG_GRANT_READ_URI_PERMISSION); }
                catch (SecurityException ignored) {}
            }
            dispose();
            custom = true;
            report(true);
        }
        void sync() {
            if (!active || !resumed) {
                if (player != null && ready && player.isPlaying()) player.pause();
                return;
            }
            if (player != null) {
                if (ready) { player.setVolume(volume, volume); if (!player.isPlaying()) player.start(); }
                return;
            }
            android.media.MediaPlayer p = new android.media.MediaPlayer();
            player = p;
            try {
                if (custom) p.setDataSource(MainActivity.this, android.net.Uri.parse(uri()));
                else try (android.content.res.AssetFileDescriptor f = getAssets().openFd("audio/outfoxing.mp3")) {
                    p.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
                }
                p.setLooping(true);
                p.setOnPreparedListener(m -> {
                    if (player != m) return;
                    ready = true;
                    sync();
                    if (m.isPlaying()) android.util.Log.i("RushAudio", "Playing music");
                });
                p.setOnErrorListener((m, what, extra) -> { if (m == player) failure(); return true; });
                p.prepareAsync();
            } catch (RuntimeException | java.io.IOException e) { failure(); }
        }
        void dispose() {
            if (player != null) player.release();
            player = null;
            ready = false;
        }
    }
    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (code == 100 && result == RESULT_OK && data != null && data.getData() != null)
            radio.choose(data.getData());
    }
    @Override protected void onDestroy() {
        radio.dispose();
        super.onDestroy();
    }

    public final class Share {
        @JavascriptInterface
        public void score(String text) {
            if (text == null || text.length() > 140 || !text.startsWith("Appo Kigali Rush — ")) return;
            runOnUiThread(() -> {
                Intent share = new Intent(Intent.ACTION_SEND).setType("text/plain");
                share.putExtra(Intent.EXTRA_TEXT, text);
                startActivity(Intent.createChooser(share, "Appo Kigali Rush"));
            });
        }
    }

    private void hideBars() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideBars();
    }

    @Override
    protected void onPause() { resumed = false; radio.sync(); wheel.stop(); super.onPause(); web.evaluateJavascript("if(window.pauseRace)window.pauseRace()",null); web.onPause(); }

    @Override
    protected void onResume() { super.onResume(); resumed = true; radio.sync(); web.onResume(); hideBars(); }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(window.onBack&&window.onBack())?'1':'0'", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                if (v == null || !v.contains("1")) finish();
            }
        });
    }
}

