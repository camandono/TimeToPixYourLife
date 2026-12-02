package de.andiarbeit.pixelyou;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

// Vollbild: Statusleiste (Uhrzeit, Netz) ausblenden. Android-Tasten unten wahlweise ausblenden
// oder dauerhaft anzeigen (Standard) – Einstellung in der App, gespeichert in SharedPreferences.
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PixelWidgetPlugin.class); // Startbildschirm-Widget
        registerPlugin(PixelUiPlugin.class); // Android-Tasten ein/aus
        super.onCreate(savedInstanceState);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        // Android 15+ zeichnet immer randlos: Abstand zur Android-Leiste selbst setzen, damit nichts verdeckt wird
        getWindow().getDecorView().setBackgroundColor(0xFF120A24);
        final View root = findViewById(android.R.id.content);
        ViewCompat.setOnApplyWindowInsetsListener(root, (v, insets) -> {
            Insets nb = insets.getInsets(WindowInsetsCompat.Type.navigationBars());
            // Tastatur (IME): App-Fläche schrumpft über die Tastatur, damit das Eingabefeld sichtbar bleibt
            int ime = insets.isVisible(WindowInsetsCompat.Type.ime()) ? insets.getInsets(WindowInsetsCompat.Type.ime()).bottom : 0;
            if (ime > 0) v.setPadding(nb.left, 0, nb.right, ime);
            else if (showNav() && insets.isVisible(WindowInsetsCompat.Type.navigationBars())) v.setPadding(nb.left, 0, nb.right, nb.bottom);
            else v.setPadding(0, 0, 0, 0);
            return WindowInsetsCompat.CONSUMED;
        });
        hideSystemBars();
        showPolicyIfAsked(getIntent());
    }

    // v3.255: Health Connect öffnet die App mit „Begründung anzeigen“ (Android 13-) bzw. „Berechtigungsnutzung“ (Android 14+).
    // Google verlangt, dass dann die Datenschutzerklärung erscheint – sie liegt als www/privacypolicy.html in der App.
    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        showPolicyIfAsked(intent);
    }

    private void showPolicyIfAsked(Intent intent) {
        if (intent == null || intent.getAction() == null) return;
        String a = intent.getAction();
        if (!"androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE".equals(a) && !"android.intent.action.VIEW_PERMISSION_USAGE".equals(a)) return;
        if (getBridge() == null || getBridge().getWebView() == null) return;
        final String url = getBridge().getLocalUrl() + "/privacypolicy.html";
        getBridge().getWebView().post(new Runnable() {
            @Override public void run() { getBridge().getWebView().loadUrl(url); }
        });
    }

    private boolean showNav() {
        return getSharedPreferences("pixelyou_ui", Context.MODE_PRIVATE).getBoolean("navBar2", true);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    @Override
    public void onResume() {
        super.onResume();
        hideSystemBars();
    }

    public void hideSystemBars() {
        boolean showNav = showNav();
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (showNav) {
            // Android-Tasten sichtbar: App rückt darüber, nichts wird verdeckt
            WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
            if (Build.VERSION.SDK_INT < 35) getWindow().setNavigationBarColor(0xFF120A24);
            c.show(WindowInsetsCompat.Type.navigationBars());
            c.hide(WindowInsetsCompat.Type.statusBars());
            c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_DEFAULT);
            c.show(WindowInsetsCompat.Type.navigationBars());
        } else {
            WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
            c.hide(WindowInsetsCompat.Type.systemBars());
        }
        if (!showNav) c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.setAppearanceLightNavigationBars(false);
        View root = findViewById(android.R.id.content);
        if (root != null) ViewCompat.requestApplyInsets(root);
    }
}
