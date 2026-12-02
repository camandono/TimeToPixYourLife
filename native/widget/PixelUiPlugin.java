package de.andiarbeit.pixelyou;

import android.content.Context;
import android.os.Build;
import android.view.DisplayCutout;
import android.view.RoundedCorner;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Schaltet die Android-Tasten (Zurück, Home, Übersicht) dauerhaft sichtbar oder ausgeblendet.
@CapacitorPlugin(name = "PixelUi")
public class PixelUiPlugin extends Plugin {
    @PluginMethod
    public void setNavBar(PluginCall call) {
        final boolean show = Boolean.TRUE.equals(call.getBoolean("show", false));
        getContext().getSharedPreferences("pixelyou_ui", Context.MODE_PRIVATE).edit().putBoolean("navBar2", show).apply();
        getActivity().runOnUiThread(new Runnable() {
            @Override public void run() {
                if (getActivity() instanceof MainActivity) ((MainActivity) getActivity()).hideSystemBars();
            }
        });
        JSObject r = new JSObject(); r.put("show", show); call.resolve(r);
    }

    // v3.255: Privates Fenster offen (Tagebuch, Finanzen, Fotos) → FLAG_SECURE: keine Vorschau im App-Umschalter, keine Bildschirmfotos.
    @PluginMethod
    public void setSecure(PluginCall call) {
        final boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        getActivity().runOnUiThread(new Runnable() {
            @Override public void run() {
                if (on) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
                else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
            }
        });
        JSObject r = new JSObject(); r.put("on", on); call.resolve(r);
    }

    // v3.289: Echte Bildschirm-Daten des Handys statt Schätzung (Xiaomi & Co.): Radius der runden Ecken (Android 12+),
    // Kamera-Ausschnitt/Notch (Android 9+) und Pixeldichte. Alles in CSS-Pixeln (= dp), so wie die WebView rechnet.
    // Gelesen wird am Fenster selbst (getRootWindowInsets) – unabhängig davon, ob die WebView die Insets bekommt.
    @PluginMethod
    public void getScreenInfo(final PluginCall call) {
        getActivity().runOnUiThread(new Runnable() {
            @Override public void run() {
                JSObject r = new JSObject();
                try {
                    float d = getContext().getResources().getDisplayMetrics().density; if (d <= 0) d = 1f;
                    View dv = getActivity().getWindow().getDecorView();
                    WindowInsets wi = Build.VERSION.SDK_INT >= 23 ? dv.getRootWindowInsets() : null;
                    r.put("density", d); r.put("ok", wi != null);
                    if (wi != null) {
                        if (Build.VERSION.SDK_INT >= 28) {
                            DisplayCutout dc = wi.getDisplayCutout();
                            JSObject c = new JSObject();
                            c.put("top", dc == null ? 0 : dc.getSafeInsetTop() / d); c.put("bottom", dc == null ? 0 : dc.getSafeInsetBottom() / d);
                            c.put("left", dc == null ? 0 : dc.getSafeInsetLeft() / d); c.put("right", dc == null ? 0 : dc.getSafeInsetRight() / d);
                            r.put("cutout", c);
                        }
                        if (Build.VERSION.SDK_INT >= 31) {
                            JSObject k = new JSObject();
                            int[] pos = {RoundedCorner.POSITION_TOP_LEFT, RoundedCorner.POSITION_TOP_RIGHT, RoundedCorner.POSITION_BOTTOM_LEFT, RoundedCorner.POSITION_BOTTOM_RIGHT};
                            String[] nm = {"tl", "tr", "bl", "br"}; float mx = 0;
                            for (int i = 0; i < 4; i++) { RoundedCorner rc = wi.getRoundedCorner(pos[i]); float v = rc == null ? 0 : rc.getRadius() / d; k.put(nm[i], v); if (v > mx) mx = v; }
                            k.put("max", mx); r.put("corners", k);
                        }
                    }
                } catch (Exception e) { r.put("ok", false); }
                call.resolve(r);
            }
        });
    }

    @PluginMethod
    public void getNavBar(PluginCall call) {
        boolean show = getContext().getSharedPreferences("pixelyou_ui", Context.MODE_PRIVATE).getBoolean("navBar2", true);
        JSObject r = new JSObject(); r.put("show", show); r.put("ver", 2); call.resolve(r);
    }
}
