package de.andiarbeit.pixelyou;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONArray;

// Brücke zwischen App (JavaScript) und dem Startbildschirm-Widget.
@CapacitorPlugin(name = "PixelWidget")
public class PixelWidgetPlugin extends Plugin {

    private SharedPreferences prefs() {
        return getContext().getSharedPreferences(PixelWidgetProvider.PREFS, Context.MODE_PRIVATE);
    }

    @PluginMethod
    public void update(PluginCall call) {
        String data = call.getString("data", "{}");
        String img = call.getString("img", "");
        String hud = call.getString("hud", "");
        String bg = call.getString("bg", "");
        Boolean simple = call.getBoolean("simple", false);
        SharedPreferences.Editor ed = prefs().edit().putString("data", data).putString("img", img).putString("hud", hud).putBoolean("simple", simple != null && simple).putLong("lastData", System.currentTimeMillis());
        if (bg != null && bg.length() > 0) ed.putString("bg", bg);
        ed.apply();
        PixelWidgetProvider.refreshAll(getContext());
        call.resolve();
    }

    @PluginMethod
    public void status(PluginCall call) {
        SharedPreferences sp = prefs();
        JSObject ret = new JSObject();
        ret.put("widgets", PixelWidgetProvider.widgetCount(getContext()));
        ret.put("lastPush", sp.getLong("lastPush", 0));
        ret.put("lastData", sp.getLong("lastData", 0));
        ret.put("lastLevel", sp.getInt("lastLevel", -2));
        ret.put("lastErr", sp.getString("lastErr", ""));
        ret.put("simple", sp.getBoolean("simple", false));
        ret.put("dataLen", sp.getString("data", "").length());
        call.resolve(ret);
    }

    @PluginMethod
    public void takePending(PluginCall call) {
        SharedPreferences sp = prefs();
        String raw = sp.getString("pending", "[]");
        sp.edit().putString("pending", "[]").apply();
        JSObject ret = new JSObject();
        try {
            ret.put("items", new JSArray(raw));
        } catch (Exception e) {
            ret.put("items", new JSArray());
        }
        call.resolve(ret);
        PixelWidgetProvider.refreshAll(getContext());
    }

    @PluginMethod
    public void requestPin(PluginCall call) {
        JSObject ret = new JSObject();
        boolean ok = false;
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                AppWidgetManager m = AppWidgetManager.getInstance(getContext());
                if (m.isRequestPinAppWidgetSupported()) {
                    ok = m.requestPinAppWidget(new ComponentName(getContext(), PixelWidgetProvider.class), null, null);
                }
            }
        } catch (Exception e) {
            ok = false;
        }
        ret.put("ok", ok);
        call.resolve(ret);
    }
}
