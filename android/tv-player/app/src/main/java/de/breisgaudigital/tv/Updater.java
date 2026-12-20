package de.breisgaudigital.tv;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.util.Log;

import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.security.MessageDigest;

/**
 * Selbst-Update: fragt &lt;SITE_URL&gt;/tv/app/&lt;UPDATE_CHANNEL&gt;.json (erzeugt von android/tv-player/release.mjs).
 * Alle Kunden teilen diese eine App und diese eine Datei: ein Update erreicht jeden Fernseher.
 *
 *   { "versionCode": 3, "versionName": "1.2", "url": "/tv/app/palace.apk?v=3", "sha256": "…" }
 *
 * Ist die Nummer höher als die eigene, lädt es die APK, prüft die Prüfsumme und spielt sie über
 * den PackageInstaller ein. Android nimmt nur eine APK mit derselben Signatur an — eine fremde
 * Datei kann die App also nicht ersetzen. Ab Android 12 geht das ohne Nachfrage; davor (oder wenn
 * das Gerät es verlangt) erscheint ein Dialog, den jemand mit OK bestätigt (InstallReceiver).
 */
final class Updater {
    private static final String TAG = "BreisgauTV";
    private static volatile boolean running;

    private Updater() {
    }

    static void checkAsync(Context ctx) {
        final Context app = ctx.getApplicationContext();
        if (running) return;
        running = true;
        new Thread(() -> {
            try {
                check(app);
            } catch (Exception e) {
                Log.w(TAG, "Update-Prüfung fehlgeschlagen", e);
            } finally {
                running = false;
            }
        }, "updater").start();
    }

    @SuppressWarnings("deprecation")
    private static long ownVersion(Context ctx) throws Exception {
        PackageInfo pi = ctx.getPackageManager().getPackageInfo(ctx.getPackageName(), 0);
        return Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : pi.versionCode;
    }

    private static void check(Context ctx) throws Exception {
        JSONObject meta = new JSONObject(Http.getText(BuildConfig.SITE_URL + "/tv/app/" + BuildConfig.UPDATE_CHANNEL + ".json"));
        long latest = meta.getLong("versionCode");
        if (latest <= ownVersion(ctx)) return;
        String url = meta.getString("url");
        if (url.startsWith("/")) url = BuildConfig.SITE_URL + url;
        if (!url.startsWith(BuildConfig.SITE_URL + "/")) throw new SecurityException("fremde Adresse: " + url);

        File apk = new File(ctx.getCacheDir(), "update.apk");
        Http.download(url, apk);
        String want = meta.getString("sha256").toLowerCase();
        if (!want.equals(sha256(apk))) {
            apk.delete();
            throw new SecurityException("Prüfsumme stimmt nicht");
        }
        install(ctx, apk, latest);
    }

    private static String sha256(File f) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        try (InputStream in = new FileInputStream(f)) {
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) > 0) md.update(buf, 0, n);
        }
        StringBuilder sb = new StringBuilder();
        for (byte b : md.digest()) sb.append(String.format("%02x", b));
        return sb.toString();
    }

    private static void install(Context ctx, File apk, long version) throws Exception {
        PackageInstaller pi = ctx.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        params.setAppPackageName(ctx.getPackageName());
        if (Build.VERSION.SDK_INT >= 31) params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = pi.createSession(params);
        try (PackageInstaller.Session session = pi.openSession(id)) {
            try (OutputStream out = session.openWrite("app.apk", 0, apk.length()); InputStream in = new FileInputStream(apk)) {
                byte[] buf = new byte[65536];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                session.fsync(out);
            }
            Intent done = new Intent(ctx, InstallReceiver.class);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            PendingIntent pending = PendingIntent.getBroadcast(ctx, id, done, flags);
            Log.i(TAG, "Installiere Version " + version);
            session.commit(pending.getIntentSender());
        }
    }
}
