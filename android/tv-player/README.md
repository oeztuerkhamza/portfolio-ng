# TV-Player (Android TV) — erste App: „Palace"

Vollbild-Player für die TV-Menütafeln von breisgau-digital.de. Die App zeigt
`https://breisgau-digital.de/tv/<slug>/<n>`; was auf der Tafel steht, kommt live
aus der Datenbank (Preise: Inhaber unter `/kunde`, Aufbau: Portal `/admin` → TV ekranları).

- **Startet von selbst** nach dem Einschalten (BOOT_COMPLETED) und nach jedem Update.
- **Aktualisiert sich selbst**: prüft eine Minute nach dem Start und dann alle 6 Stunden
  `/tv/app/<slug>.json`; ist dort eine höhere `versionCode`, lädt sie die APK, prüft
  SHA-256 und Signatur und installiert sie. Ab Android 12 ohne Nachfrage, davor mit
  einem Dialog, den jemand mit OK bestätigt.
- **Inhalte** aktualisiert die Seite selbst (prüft alle 30 s), dafür braucht es kein App-Update.
- Ohne Netz zeigt sie den letzten Stand weiter (Service Worker) und versucht es alle 30 s neu.
- Dreht nicht selbst: Hochkant-Bildschirme stellt man im Portal auf 90° oder 270°.

## Erste Installation (einmal je Fernseher)

1. Auf dem Fernseher die App **Downloader** (AFTVnews) aus dem Play Store installieren.
   Alternativ: APK auf einen USB-Stick und mit einem Dateimanager öffnen.
2. In Downloader die Adresse `https://breisgau-digital.de/tv/app/palace.apk` eingeben.
3. Android fragt, ob Downloader Apps installieren darf → erlauben → **Installieren**.
4. „Palace" öffnen und die Nummer des Bildschirms wählen (1 = ganz links …).
5. Die App fragt nach zwei Erlaubnissen — beide einschalten:
   - **Unbekannte Apps installieren** (für die Selbst-Updates)
   - **Über anderen Apps anzeigen** (damit sie nach dem Einschalten von selbst startet)
6. Im Fernseher-Menü Energiesparen / automatisches Ausschalten prüfen; nach Wunsch
   „Palace" als Startbildschirm (Home-App) wählen, falls das Gerät das anbietet.

Zurück zur Bildschirmwahl: **Menütaste**, oder **dreimal Zurück** innerhalb von drei Sekunden.

Bietet der Fernseher eine der Erlaubnis-Seiten nicht an, per adb (Entwickleroptionen → USB/Netzwerk-Debugging):

```
adb connect <IP-des-Fernsehers>
adb shell appops set de.breisgaudigital.tv.palace REQUEST_INSTALL_PACKAGES allow
adb shell appops set de.breisgaudigital.tv.palace SYSTEM_ALERT_WINDOW allow
```

## Neue Version veröffentlichen

1. In `app/build.gradle` `versionCode` um 1 erhöhen (und `versionName` anpassen).
2. `node android/tv-player/release.mjs` — baut, signiert und schreibt
   `public/tv/app/palace.apk` und `public/tv/app/palace.json`.
3. Committen und deployen. Die Fernseher holen sich das Update innerhalb von 6 Stunden.

Voraussetzungen auf dem Rechner: JDK 17, Android SDK (Plattform 34, Build-Tools 34)
— hier unter `C:\Users\hamza\Android` — und `local.properties` mit `sdk.dir`.

## Signaturschlüssel — nicht verlieren, nicht committen

`~/.breisgau-tv/keystore.properties` und `~/.breisgau-tv/palace-release.jks` liegen
**außerhalb** des (öffentlichen) Repositorys. Android nimmt ein Update nur an, wenn es
mit demselben Schlüssel signiert ist. Geht der Schlüssel verloren, muss jede Installation
von Hand gelöscht und neu eingerichtet werden. Darum den Ordner sicher sichern
(z. B. Passwort-Manager + verschlüsseltes Backup).

## Weiterer Kunde

In `app/build.gradle` `applicationId`, `app_name` und `SITE_SLUG` ändern (z. B. per
Product-Flavor), im Portal eine TV-Anlage mit demselben Kurznamen anlegen, `release.mjs` ausführen.
