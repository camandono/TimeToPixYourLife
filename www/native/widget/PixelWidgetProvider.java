package de.andiarbeit.pixelyou;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.util.Base64;
import android.view.View;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

// Startbildschirm-Widget: Monster + heutige Quests zum Abhaken.
// Abgehakte Quests werden gemerkt und beim nächsten Öffnen der App gutgeschrieben.
public class PixelWidgetProvider extends AppWidgetProvider {
    public static final String PREFS = "pixel_widget";
    public static final String ACT_TICK = "de.andiarbeit.pixelyou.WIDGET_TICK";
    public static final String ACT_REFRESH = "de.andiarbeit.pixelyou.WIDGET_REFRESH";
    private static final int ROWS = 4;
    // Wie viele Quest-Zeilen gerade in die Widget-Höhe passen (wird je Widget aus der Größe berechnet)
    private static volatile int sRows = 2;
    private static final int[] ROW_IDS = {R.id.pw_row0, R.id.pw_row1, R.id.pw_row2, R.id.pw_row3};
    private static final int[] DOT_IDS = {R.id.pw_dot0, R.id.pw_dot1, R.id.pw_dot2, R.id.pw_dot3};
    private static final int[] TXT_IDS = {R.id.pw_txt0, R.id.pw_txt1, R.id.pw_txt2, R.id.pw_txt3};
    private static final int[] CHK_IDS = {R.id.pw_chk0, R.id.pw_chk1, R.id.pw_chk2, R.id.pw_chk3};

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) push(ctx, mgr, id);
        scheduleNext(ctx);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context ctx, AppWidgetManager mgr, int id, android.os.Bundle opts) {
        super.onAppWidgetOptionsChanged(ctx, mgr, id, opts);
        push(ctx, mgr, id);
    }

    @Override
    public void onReceive(Context ctx, Intent intent) {
        super.onReceive(ctx, intent);
        if (ACT_REFRESH.equals(intent.getAction()) || Intent.ACTION_TIME_CHANGED.equals(intent.getAction()) || Intent.ACTION_DATE_CHANGED.equals(intent.getAction())) { refreshAll(ctx); return; }
        if (ACT_TICK.equals(intent.getAction())) {
            String qid = intent.getStringExtra("qid");
            String day = intent.getStringExtra("day");
            if (qid != null && day != null) togglePending(ctx, qid, day);
            refreshAll(ctx);
        }
    }

    private static void togglePending(Context ctx, String qid, String day) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            JSONArray arr = new JSONArray(sp.getString("pending", "[]"));
            JSONArray out = new JSONArray();
            boolean found = false;
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.getJSONObject(i);
                if (qid.equals(o.optString("id")) && day.equals(o.optString("d"))) { found = true; continue; }
                out.put(o);
            }
            if (!found) {
                JSONObject o = new JSONObject();
                o.put("id", qid);
                o.put("d", day);
                o.put("t", System.currentTimeMillis());
                out.put(o);
            }
            sp.edit().putString("pending", out.toString()).apply();
        } catch (Exception ignored) { }
    }

    public static void refreshAll(Context ctx) {
        try { refreshAllUnsafe(ctx); } catch (Throwable e) { ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("lastErr", "refresh: " + e).apply(); }
    }

    private static void refreshAllUnsafe(Context ctx) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, PixelWidgetProvider.class));
        if (ids == null || ids.length == 0) return;
        for (int id : ids) push(ctx, mgr, id);
        scheduleNext(ctx);
    }

    // Aktualisiert ein Widget; ist das Update zu groß, wird es schrittweise ohne Bilder versucht
    private static void push(Context ctx, AppWidgetManager mgr, int id) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            int h = mgr.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 120);
            // Höhe minus Rahmen (18) und Innenabstand (14) minus Kopfzeile, Untertitel und Fußzeile (ca. 46); je Zeile 23dp
            sRows = Math.max(1, Math.min(ROWS, (h - 18 - 14 - 46) / 23));
        } catch (Throwable ignored) { }
        int start = sp.getBoolean("simple", false) ? 2 : 0;
        String err = "";
        for (int level = start; level < 4; level++) {
            try {
                mgr.updateAppWidget(id, level == 3 ? buildMinimal(ctx) : build(ctx, level));
                sp.edit().putInt("lastLevel", level).putLong("lastPush", System.currentTimeMillis()).putString("lastErr", err).apply();
                return;
            } catch (Throwable e) { err = err + "L" + level + ": " + e.getClass().getSimpleName() + " " + String.valueOf(e.getMessage()) + " | "; }
        }
        sp.edit().putInt("lastLevel", -1).putLong("lastPush", System.currentTimeMillis()).putString("lastErr", err).apply();
    }

    // Notfall-Ansicht ganz ohne Bilder und Zusatzlogik
    private static RemoteViews buildMinimal(Context ctx) {
        RemoteViews rv = new RemoteViews(ctx.getPackageName(), R.layout.pixel_widget);
        Intent open = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
        if (open == null) open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        rv.setOnClickPendingIntent(R.id.pw_root, PendingIntent.getActivity(ctx, 0, open, flags()));
        rv.setTextViewText(R.id.pw_name, "PIXEL YOU");
        rv.setTextViewText(R.id.pw_sub, "Tippen zum Öffnen");
        rv.setTextViewText(R.id.pw_foot, "App öffnen, um das Widget zu laden");
        return rv;
    }

    public static int widgetCount(Context ctx) {
        try { int[] ids = AppWidgetManager.getInstance(ctx).getAppWidgetIds(new ComponentName(ctx, PixelWidgetProvider.class)); return ids == null ? 0 : ids.length; } catch (Throwable e) { return -1; }
    }

    // Nächste automatische Aktualisierung: kurz nach Mitternacht bzw. spätestens in 30 Minuten
    private static void scheduleNext(Context ctx) {
        try {
            AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            int ds = 0;
            try { ds = new JSONObject(ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("data", "{}")).optInt("dayStart", 0); } catch (Exception ignored) { }
            Calendar c = Calendar.getInstance();
            c.add(Calendar.HOUR_OF_DAY, -ds); c.add(Calendar.DAY_OF_YEAR, 1);
            c.set(Calendar.HOUR_OF_DAY, 0); c.set(Calendar.MINUTE, 1); c.set(Calendar.SECOND, 0); c.set(Calendar.MILLISECOND, 0);
            c.add(Calendar.HOUR_OF_DAY, ds);
            long at = Math.min(c.getTimeInMillis(), System.currentTimeMillis() + 30L * 60L * 1000L);
            Intent i = new Intent(ctx, PixelWidgetProvider.class).setAction(ACT_REFRESH);
            PendingIntent pi = PendingIntent.getBroadcast(ctx, 77, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            am.setAndAllowWhileIdle(AlarmManager.RTC, at, pi);
        } catch (Exception ignored) { }
    }

    @Override
    public void onDisabled(Context ctx) {
        try {
            AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
            Intent i = new Intent(ctx, PixelWidgetProvider.class).setAction(ACT_REFRESH);
            PendingIntent pi = PendingIntent.getBroadcast(ctx, 77, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            if (am != null) am.cancel(pi);
        } catch (Exception ignored) { }
    }

    private static String todayKey(int dayStartHours) {
        Calendar c = Calendar.getInstance();
        c.add(Calendar.HOUR_OF_DAY, -dayStartHours);
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(c.getTime());
    }

    private static int flags() {
        return PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
    }

    // Opake Bilder als RGB_565 (halber Speicher) – hält das Widget-Update klein genug
    private static void setImg(RemoteViews rv, int id, String b64, boolean opaque) {
        if (b64 == null || b64.length() == 0) return;
        try {
            byte[] b = Base64.decode(b64, Base64.DEFAULT);
            BitmapFactory.Options o = new BitmapFactory.Options();
            if (opaque) o.inPreferredConfig = Bitmap.Config.RGB_565;
            Bitmap bm = BitmapFactory.decodeByteArray(b, 0, b.length, o);
            if (bm != null) rv.setImageViewBitmap(id, bm);
        } catch (Throwable ignored) { }
    }

    private static RemoteViews build(Context ctx) { return build(ctx, 0); }

    private static RemoteViews build(Context ctx, int level) {
        RemoteViews rv = new RemoteViews(ctx.getPackageName(), R.layout.pixel_widget);
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);

        Intent open = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
        if (open == null) open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent openPi = PendingIntent.getActivity(ctx, 0, open, flags());
        rv.setOnClickPendingIntent(R.id.pw_head, openPi);
        rv.setOnClickPendingIntent(R.id.pw_img, openPi);
        rv.setOnClickPendingIntent(R.id.pw_foot, openPi);

        if (level < 2) setImg(rv, R.id.pw_img, sp.getString("img", ""), true);
        if (level < 2) setImg(rv, R.id.pw_hud, sp.getString("hud", ""), false);
        if (level < 1) setImg(rv, R.id.pw_bgimg, sp.getString("bg", ""), true);
        rv.setOnClickPendingIntent(R.id.pw_hud, openPi);

        JSONObject d;
        try { d = new JSONObject(sp.getString("data", "{}")); } catch (Exception e) { d = new JSONObject(); }
        rv.setTextViewText(R.id.pw_name, d.optString("name", "Pixel You"));
        rv.setTextViewText(R.id.pw_sub, d.optString("sub", "App öffnen zum Starten"));
        String need = d.optString("need", "");
        rv.setViewVisibility(R.id.pw_need, need.length() > 0 ? View.VISIBLE : View.GONE);
        rv.setTextViewText(R.id.pw_need, "! " + need.toUpperCase(Locale.GERMANY) + " !");
        rv.setTextViewText(R.id.pw_lv, "LV " + d.optInt("lv", 0));

        String key = todayKey(d.optInt("dayStart", 0));
        JSONArray quests = null;
        JSONObject days = d.optJSONObject("days");
        if (days != null) quests = days.optJSONArray(key);

        // vorgemerkte (im Widget abgehakte) Quests
        java.util.HashSet<String> pend = new java.util.HashSet<>();
        try {
            JSONArray arr = new JSONArray(sp.getString("pending", "[]"));
            for (int i = 0; i < arr.length(); i++) {
                JSONObject o = arr.getJSONObject(i);
                if (key.equals(o.optString("d"))) pend.add(o.optString("id"));
            }
        } catch (Exception ignored) { }

        int total = quests == null ? 0 : quests.length();
        int open_ = 0;
        // offene zuerst anzeigen
        java.util.ArrayList<JSONObject> list = new java.util.ArrayList<>();
        java.util.ArrayList<JSONObject> doneList = new java.util.ArrayList<>();
        for (int i = 0; i < total; i++) {
            JSONObject q = quests.optJSONObject(i);
            if (q == null) continue;
            boolean done = q.optBoolean("done") || pend.contains(q.optString("id"));
            if (done) doneList.add(q); else { list.add(q); open_++; }
        }
        list.addAll(doneList);

        for (int i = 0; i < ROWS; i++) {
            if (i >= list.size() || i >= sRows) { rv.setViewVisibility(ROW_IDS[i], View.GONE); continue; }
            JSONObject q = list.get(i);
            String id = q.optString("id");
            boolean appDone = q.optBoolean("done");
            boolean pending = pend.contains(id);
            boolean done = appDone || pending;
            rv.setViewVisibility(ROW_IDS[i], View.VISIBLE);
            rv.setTextViewText(TXT_IDS[i], q.optString("n", "Quest"));
            rv.setTextColor(TXT_IDS[i], done ? Color.parseColor("#7f6fa8") : Color.parseColor("#FFFFFF"));
            int col = Color.parseColor("#FFCF3F");
            try { col = Color.parseColor(q.optString("col", "#FFCF3F")); } catch (Exception ignored) { }
            rv.setTextColor(DOT_IDS[i], col);
            rv.setTextViewText(CHK_IDS[i], done ? "✓" : "☐");
            rv.setTextColor(CHK_IDS[i], done ? Color.parseColor("#58D26B") : Color.parseColor("#FFCF3F"));
            if (appDone) {
                rv.setOnClickPendingIntent(ROW_IDS[i], openPi);
            } else {
                Intent t = new Intent(ctx, PixelWidgetProvider.class);
                t.setAction(ACT_TICK);
                t.putExtra("qid", id);
                t.putExtra("day", key);
                PendingIntent pi = PendingIntent.getBroadcast(ctx, 100 + i + (id.hashCode() & 0xffff) * 8, t, flags());
                rv.setOnClickPendingIntent(ROW_IDS[i], pi);
            }
        }

        String foot;
        if (days == null) foot = "App öffnen, um Quests zu laden";
        else if (total == 0) foot = "Heute keine Quests 🎉";
        else if (open_ == 0) foot = "Alles erledigt! 🏆" + (pend.isEmpty() ? "" : "  App öffnen für XP");
        else {
            foot = open_ + " offen";
            if (list.size() > sRows) foot += " · +" + (list.size() - sRows) + " weitere";
            if (!pend.isEmpty()) foot += " · App öffnen für XP";
        }
        String tip = d.optString("tip", "");
        if (!pend.isEmpty()) foot = "★ " + pend.size() + " ABGEHAKT · APP ÖFFNEN FÜR XP";
        else if (tip.length() > 0 && days != null) foot = tip;
        rv.setTextViewText(R.id.pw_foot, foot);
        return rv;
    }
}
