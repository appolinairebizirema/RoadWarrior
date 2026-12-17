package com.appo.roadwarrior;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.graphics.drawable.Drawable;
import android.os.SystemClock;
import android.view.View;
import java.io.IOException;
import java.io.InputStream;

/** First activity frame, independent of the WebView, network and GPU setup. */
final class LaunchCover extends View {
    private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
    private final Drawable mark;
    private final Bitmap portrait;
    private long shown;

    LaunchCover(Context context) {
        super(context);
        setContentDescription("Appo Kigali Rush. Developer, Appolinaire Bizi-P");
        mark = context.getDrawable(R.drawable.wordmark);
        mark.setBounds(0, 0, 384, 82);
        Bitmap decoded = null;
        try (InputStream stream = context.getAssets().open("kigali.webp")) {
            decoded = BitmapFactory.decodeStream(stream);
        } catch (IOException ignored) {
            // The WebView also carries a vector fallback if the portrait is missing.
        }
        portrait = decoded;
        setClickable(true);
    }

    boolean hasArt() { return portrait != null; }

    long remaining() {
        return Math.max(0, 3200 - (SystemClock.uptimeMillis() - shown));
    }

    private void label(Canvas canvas, String text, float y, float size, int color, float spacing, int style) {
        paint.setTypeface(Typeface.create("sans-serif-black", style));
        paint.setTextAlign(Paint.Align.CENTER);
        paint.setLetterSpacing(spacing);
        paint.setTextSize(size);
        paint.setColor(color);
        canvas.drawText(text, getWidth() / 2f, y - (paint.ascent() + paint.descent()) / 2f, paint);
    }

    @Override protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        canvas.drawColor(0xff061027);
        if (shown == 0) shown = SystemClock.uptimeMillis();
        final float w = getWidth(), h = getHeight(), cx = w / 2f;
        if (portrait != null) {
            float scale = Math.min(h / portrait.getHeight(), 1.055f * w / portrait.getWidth());
            float halfW = portrait.getWidth() * scale / 2, halfH = portrait.getHeight() * scale / 2;
            float top = h / 2 - halfH;
            paint.setColor(Color.WHITE);
            canvas.drawBitmap(portrait, null, new RectF(cx-halfW, top, cx+halfW, h-top), paint);
            paint.setShader(new LinearGradient(0, top, 0, h-top,
                    new int[]{0xff061027,0x46061027,0x00061027,0x00061027,0xff061027},
                    new float[]{0,.17f,.31f,.825f,1}, Shader.TileMode.CLAMP));
            canvas.drawRect(0, 0, w, h, paint);
            paint.setShader(null);
        }
        float size = Math.min(.75f*w, .37f*h);
        canvas.save();
        canvas.translate(cx-size/2f, h*.16f-size*.15f);
        canvas.scale(size/411f, size/411f);
        canvas.translate(27,3);
        canvas.skew(-.286745f,0);
        mark.draw(canvas);
        canvas.restore();
        float line = h*.16f+size*.125f;
        label(canvas, "KIGALI RUSH", line, size*.065f, 0xffeff8ff, .24f, Typeface.BOLD_ITALIC);
        paint.setColor(0xffff9028);
        paint.setStrokeWidth(size*.01f);
        canvas.drawLine(cx-size*.49f,line,cx-size*.36f,line,paint);
        canvas.drawLine(cx+size*.36f,line,cx+size*.49f,line,paint);
        label(canvas, "DEVELOPER", .89f*h, Math.min(w*.03f,h*.015f), 0xffffae55, .29f, Typeface.BOLD);
        label(canvas, "Appolinaire Bizi-P", .924f*h, Math.min(w*.056f,h*.03f), Color.WHITE, 0, Typeface.BOLD);
    }
}
