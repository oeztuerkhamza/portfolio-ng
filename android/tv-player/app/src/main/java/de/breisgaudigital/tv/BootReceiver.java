package de.breisgaudigital.tv;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;

/**
 * Nach dem Einschalten und nach einem Selbst-Update die Tafel wieder nach vorn holen.
 * Ab Android 10 lässt das System das nur zu, wenn die App „über anderen Apps anzeigen"
 * darf (in der Einrichtung gefragt) oder Startbildschirm ist.
 */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (ctx.getSharedPreferences(MainActivity.PREFS, Context.MODE_PRIVATE).getInt(MainActivity.KEY_SCREEN, 0) <= 0) return;
        Intent start = new Intent(ctx, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
        try {
            ctx.startActivity(start);
        } catch (Exception e) {
            Log.w("BreisgauTV", "Start nach " + intent.getAction() + " nicht erlaubt", e);
        }
    }
}
