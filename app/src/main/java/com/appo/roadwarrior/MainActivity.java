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
            runOnUiThread(() -> {
                if (cover == null || isDestroyed()) return;
                cover.setOnClickListener(v -> dismissCover());
                web.postDelayed(MainActivity.this::dismissCover, cover.remaining());
            });
        }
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
    protected void onPause() { resumed = false; wheel.stop(); super.onPause(); web.evaluateJavascript("if(window.pauseRace)window.pauseRace()",null); web.onPause(); }

    @Override
    protected void onResume() { super.onResume(); resumed = true; web.onResume(); hideBars(); }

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
