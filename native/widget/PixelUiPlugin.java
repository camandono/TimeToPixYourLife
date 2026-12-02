package de.andiarbeit.pixelyou;

import android.content.Context;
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

    @PluginMethod
    public void getNavBar(PluginCall call) {
        boolean show = getContext().getSharedPreferences("pixelyou_ui", Context.MODE_PRIVATE).getBoolean("navBar2", true);
        JSObject r = new JSObject(); r.put("show", show); r.put("ver", 2); call.resolve(r);
    }
}
