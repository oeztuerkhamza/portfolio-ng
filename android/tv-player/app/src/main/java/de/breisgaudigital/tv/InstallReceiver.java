package de.breisgaudigital.tv;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.util.Log;

/**
 * Ergebnis des PackageInstallers. Verlangt das Gerät eine Bestätigung, öffnet es den
 * Systemdialog (jemand drückt OK auf der Fernbedienung); sonst steht das Ergebnis im Log.
 */
public class InstallReceiver extends BroadcastReceiver {
    @Override
    @SuppressWarnings("deprecation")
    public void onReceive(Context ctx, Intent intent) {
        int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent confirm = intent.getParcelableExtra(Intent.EXTRA_INTENT);
            if (confirm != null) {
                confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                try {
                    ctx.startActivity(confirm);
                } catch (Exception e) {
                    Log.w("BreisgauTV", "Bestätigung ließ sich nicht öffnen", e);
                }
            }
            return;
        }
        Log.i("BreisgauTV", "Update: Status " + status + " " + intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
    }
}
