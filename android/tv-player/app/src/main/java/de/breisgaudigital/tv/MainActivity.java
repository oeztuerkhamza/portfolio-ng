package de.breisgaudigital.tv;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/**
 * Eine Aktivität, zwei Zustände:
 *
 *  - Einrichtung: welcher Bildschirm ist dieser Fernseher? Die Liste kommt von
 *    /api/tv/&lt;slug&gt;; die Wahl bleibt gespeichert. Danach die zwei Erlaubnisse,
 *    die Selbst-Update und Selbststart brauchen.
 *  - Tafel: /tv/&lt;slug&gt;/&lt;n&gt; im Vollbild. Was die Tafel zeigt, wann sie neu lädt
 *    und wie sie Videos zwischenspeichert, regelt die Seite selbst.
 *
 * Zurück zur Einrichtung: Menütaste, oder dreimal Zurück innerhalb von drei Sekunden.
 *
 * Wächter: Verschwindet die Tafel aus dem Vordergrund (Startbildschirm, Bildschirmschoner,
 * andere App), holt sie sich nach 30 s selbst zurück. In der Einrichtung nicht — von dort
 * erreicht man die Android-Einstellungen, ohne dass die Tafel dazwischenfährt.
 */
public class MainActivity extends Activity {

    static final String PREFS = "tv";
    static final String KEY_SCREEN = "screen";
    static final String KEY_SITE = "site";

    private final Handler main = new Handler(Looper.getMainLooper());
    private WebView web;
    private TextView banner;
    private int backPresses;
    private long firstBack;
    private boolean loadFailed;
    /** Schritt beim Abfragen der Erlaubnisse; -1 = nicht dabei. */
    private int permStep = -1;

    private final Runnable retry = new Runnable() {
        @Override
        public void run() {
            if (web != null && loadFailed) {
                loadFailed = false;
                web.loadUrl(screenUrl());
            }
        }
    };

    private final Runnable backToFront = new Runnable() {
        @Override
        public void run() {
            if (web == null || permStep >= 0) return;
            try {
                startActivity(new Intent(MainActivity.this, MainActivity.class)
                        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT));
            } catch (Exception ignored) {
                // Ohne „über anderen Apps anzeigen" lässt Android das ab Version 10 nicht zu
            }
        }
    };

    private final Runnable updateCheck = new Runnable() {
        @Override
        public void run() {
            Updater.checkAsync(MainActivity.this);
            main.postDelayed(this, 6 * 60 * 60 * 1000L);
        }
    };

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (screen() > 0) showBoard();
        else showSetup();
        // Erste Prüfung kurz nach dem Start, dann alle sechs Stunden
        main.postDelayed(updateCheck, 60 * 1000L);
    }

    @Override
    protected void onResume() {
        super.onResume();
        hideSystemUi();
        // Zurück aus einer Einstellungsseite: nächste Erlaubnis oder die Tafel
        if (permStep >= 0) continuePermissions();
    }

    @Override
    protected void onStart() {
        super.onStart();
        main.removeCallbacks(backToFront);
    }

    @Override
    protected void onStop() {
        super.onStop();
        // Nur die Tafel holt sich zurück, nicht die Einrichtung oder eine Erlaubnis-Seite
        if (web != null && permStep < 0) main.postDelayed(backToFront, 30 * 1000L);
    }

    @Override
    protected void onDestroy() {
        main.removeCallbacksAndMessages(null);
        if (web != null) web.destroy();
        super.onDestroy();
    }

    private SharedPreferences prefs() {
        return getSharedPreferences(PREFS, MODE_PRIVATE);
    }

    private int screen() {
        return prefs().getInt(KEY_SCREEN, 0);
    }

    /** Anlage dieses Fernsehers; ohne Wahl (Fernseher aus Version 1.1) die Standard-Anlage. */
    private String site() {
        return prefs().getString(KEY_SITE, BuildConfig.DEFAULT_SITE);
    }

    private String screenUrl() {
        return BuildConfig.SITE_URL + "/tv/" + site() + "/" + screen();
    }

    /** BuildConfig.SITES "slug=Name,slug=Name" als Liste von {slug, Name}. */
    private static List<String[]> sites() {
        List<String[]> out = new ArrayList<>();
        for (String part : BuildConfig.SITES.split(",")) {
            String[] kv = part.trim().split("=", 2);
            if (kv[0].isEmpty()) continue;
            out.add(new String[]{kv[0], kv.length > 1 ? kv[1] : kv[0]});
        }
        return out;
    }

    @SuppressWarnings("deprecation")
    private void hideSystemUi() {
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }

    // ── Tafel ───────────────────────────────────────────────

    @SuppressLint("SetJavaScriptEnabled")
    private void showBoard() {
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        web.setFocusable(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setUserAgentString(s.getUserAgentString() + " BreisgauTV/" + BuildConfig.VERSION_NAME);
        web.setWebChromeClient(new WebChromeClient() {
            // Sonst zeigt Android vor jedem Video ein graues Abspielzeichen
            @Override
            public Bitmap getDefaultVideoPoster() {
                return Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888);
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                // Nur die eigene Website; nichts verlässt die Tafel
                return !req.getUrl().toString().startsWith(BuildConfig.SITE_URL + "/");
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError err) {
                if (req.isForMainFrame()) failed();
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (!loadFailed) showBanner(null);
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                // Absturz der Seite: Ansicht neu aufbauen statt die App mitzureißen
                ((ViewGroup) view.getParent()).removeView(view);
                view.destroy();
                web = null;
                main.post(MainActivity.this::showBoard);
                return true;
            }
        });
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        banner = new TextView(this);
        banner.setTextColor(Color.WHITE);
        banner.setTextSize(16);
        banner.setPadding(24, 12, 24, 12);
        banner.setBackgroundColor(0xCC000000);
        banner.setVisibility(View.GONE);
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM | Gravity.START);
        root.addView(banner, lp);
        setContentView(root);
        hideSystemUi();
        loadFailed = false;
        web.loadUrl(screenUrl());
    }

    private void failed() {
        loadFailed = true;
        showBanner("Keine Verbindung zu " + Uri.parse(BuildConfig.SITE_URL).getHost() + " – neuer Versuch in 30 s");
        main.removeCallbacks(retry);
        main.postDelayed(retry, 30 * 1000L);
    }

    private void showBanner(String text) {
        if (banner == null) return;
        banner.setText(text == null ? "" : text);
        banner.setVisibility(text == null ? View.GONE : View.VISIBLE);
    }

    // ── Einrichtung ─────────────────────────────────────────

    private void showSetup() {
        if (web != null) {
            web.destroy();
            web = null;
        }
        banner = null;
        main.removeCallbacks(retry);

        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(64, 48, 64, 48);
        box.setBackgroundColor(0xFF2C2F33);

        TextView title = text(getString(R.string.app_name) + " – Einrichtung", 30, 0xFFFFC63D);
        box.addView(title);
        final String current = site();
        final List<String[]> all = sites();
        Button currentButton = null;
        if (all.size() > 1) {
            box.addView(text("Zu welchem Kunden gehört dieser Fernseher?", 20, Color.WHITE));
            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            for (String[] s : all) {
                final String slug = s[0];
                boolean on = slug.equals(current);
                Button b = button((on ? "✓ " : "") + s[1], v -> chooseSite(slug));
                row.addView(b);
                if (on) currentButton = b;
            }
            box.addView(row);
        }
        box.addView(text("Welcher Bildschirm ist dieser Fernseher?", 20, Color.WHITE));
        final TextView status = text("Lade Bildschirme …", 16, 0xFFCDBFB9);
        box.addView(status);

        final LinearLayout list = new LinearLayout(this);
        list.setOrientation(LinearLayout.VERTICAL);
        box.addView(list);

        LinearLayout tools = new LinearLayout(this);
        tools.setOrientation(LinearLayout.HORIZONTAL);
        tools.setPadding(0, 32, 0, 0);
        tools.addView(button("Erlaubnisse prüfen", v -> {
            permStep = 0;
            continuePermissions();
        }));
        tools.addView(button("Android-Einstellungen", v -> open(new Intent(Settings.ACTION_SETTINGS))));
        tools.addView(button("Nach Update suchen", v -> {
            status.setText("Suche nach Update …");
            Updater.checkAsync(this);
        }));
        box.addView(tools);
        box.addView(text("Version " + BuildConfig.VERSION_NAME + " · " + BuildConfig.SITE_URL + "/tv/" + current
                + " · Android " + Build.VERSION.RELEASE, 14, 0xFF8A8F96));

        ScrollView scroll = new ScrollView(this);
        scroll.addView(box);
        setContentView(scroll);

        final Button siteButton = currentButton;
        new Thread(() -> {
            List<String[]> screens = new ArrayList<>();
            String error = null;
            try {
                JSONObject d = new JSONObject(Http.getText(BuildConfig.SITE_URL + "/api/tv/" + current));
                JSONArray a = d.getJSONArray("screens");
                for (int i = 0; i < a.length(); i++) {
                    JSONObject o = a.getJSONObject(i);
                    screens.add(new String[]{String.valueOf(o.getInt("n")), o.optString("name", "Bildschirm " + o.getInt("n"))});
                }
            } catch (Exception e) {
                error = e.getClass().getSimpleName() + ": " + e.getMessage();
            }
            final String err = error;
            main.post(() -> {
                list.removeAllViews();
                if (screens.isEmpty()) {
                    status.setText(err == null ? "Für diese Anlage sind keine Bildschirme eingetragen." : "Keine Verbindung (" + err + "). Nummer trotzdem wählen:");
                    for (int n = 1; n <= 5; n++) screens.add(new String[]{String.valueOf(n), "Bildschirm " + n});
                } else {
                    status.setText(screen() > 0 ? "Zurzeit: Bildschirm " + screen() : "Bitte wählen:");
                }
                Button first = null;
                for (String[] s : screens) {
                    final int n = Integer.parseInt(s[0]);
                    Button b = button(s[0] + " · " + s[1], v -> choose(n));
                    list.addView(b);
                    if (first == null || n == screen()) first = b;
                }
                // Noch kein Bildschirm gewählt: zuerst der Kunde (falls es mehrere gibt), sonst der Bildschirm
                if (screen() == 0 && siteButton != null) siteButton.requestFocus();
                else if (first != null) first.requestFocus();
            });
        }).start();
    }

    /** Anderer Kunde: die Bildschirmnummer gehört zur alten Anlage und gilt nicht mehr. */
    private void chooseSite(String slug) {
        if (!slug.equals(site())) prefs().edit().putString(KEY_SITE, slug).remove(KEY_SCREEN).apply();
        showSetup();
    }

    private void choose(int n) {
        prefs().edit().putInt(KEY_SCREEN, n).apply();
        permStep = 0;
        continuePermissions();
    }

    /**
     * Die zwei Erlaubnisse, die einmal von Hand gegeben werden müssen: Apps installieren
     * (Selbst-Update) und über anderen Apps anzeigen (Selbststart ab Android 10). Jede wird
     * höchstens einmal je Durchgang gefragt; danach kommt die Tafel, auch wenn eine fehlt.
     */
    private void continuePermissions() {
        if (permStep == 0) {
            permStep = 1;
            if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()
                    && open(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())))) return;
        }
        if (permStep == 1) {
            permStep = 2;
            if (Build.VERSION.SDK_INT >= 23 && !Settings.canDrawOverlays(this)
                    && open(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName())))) return;
        }
        permStep = -1;
        if (screen() > 0) showBoard();
    }

    /** Öffnet eine Einstellungsseite; manche Fernseher haben sie nicht (dann siehe README: adb). */
    private boolean open(Intent i) {
        try {
            startActivity(i);
            return true;
        } catch (ActivityNotFoundException | SecurityException e) {
            return false;
        }
    }

    private TextView text(String s, int sp, int color) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(sp);
        t.setTextColor(color);
        t.setPadding(0, 8, 0, 8);
        return t;
    }

    private Button button(String label, View.OnClickListener click) {
        Button b = new Button(this);
        b.setText(label);
        b.setAllCaps(false);
        b.setTextSize(18);
        b.setTextColor(Color.WHITE);
        GradientDrawable bg = new GradientDrawable();
        bg.setCornerRadius(12);
        bg.setColor(0xFF3A3E42);
        b.setBackground(bg);
        b.setOnFocusChangeListener((v, focus) -> {
            ((GradientDrawable) v.getBackground()).setColor(focus ? 0xFFFFB300 : 0xFF3A3E42);
            ((Button) v).setTextColor(focus ? 0xFF17110A : Color.WHITE);
        });
        b.setOnClickListener(click);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.setMargins(0, 8, 16, 8);
        b.setLayoutParams(lp);
        b.setPadding(32, 16, 32, 16);
        return b;
    }

    // ── Fernbedienung ───────────────────────────────────────

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (web == null) return super.onKeyDown(keyCode, event);
        if (keyCode == KeyEvent.KEYCODE_MENU || keyCode == KeyEvent.KEYCODE_SETTINGS) {
            showSetup();
            return true;
        }
        if (keyCode == KeyEvent.KEYCODE_BACK) {
            long now = System.currentTimeMillis();
            if (now - firstBack > 3000) {
                firstBack = now;
                backPresses = 0;
            }
            if (++backPresses >= 3) showSetup();
            return true; // Zurück beendet die Tafel nie
        }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    public void onBackPressed() {
        if (web == null && screen() > 0) showBoard();
    }
}
