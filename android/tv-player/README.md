# TV-Player (Android TV) — eine App für alle Kunden („Breisgau TV")

Vollbild-Player für die TV-Menütafeln von breisgau-digital.de. Die App zeigt
`https://breisgau-digital.de/tv/<slug>/<n>`; was auf der Tafel steht, kommt live
aus der Datenbank (Preise: Inhaber unter `/kunde`, Aufbau: Portal `/admin` → TV ekranları).

**Eine APK für alle Kunden** (Palace, Divan, …): Bei der Einrichtung wählt man den Kunden und den
Bildschirm. Ein App-Update (`release.mjs`) erreicht darum jeden Fernseher aller Kunden.
Inhalte der Tafeln sind davon unabhängig und werden je Kunde im Portal geändert.

- **Startet von selbst** nach dem Einschalten (BOOT_COMPLETED) und nach jedem Update.
- **Aktualisiert sich selbst**: prüft eine Minute nach dem Start und dann alle 6 Stunden
  `/tv/app/palace.json` (der Name stammt aus der ersten App und bleibt, weil die schon
  installierten Fernseher diese Adresse abfragen); ist dort eine höhere `versionCode`, lädt sie
  die APK, prüft SHA-256 und Signatur und installiert sie. Ab Android 12 ohne Nachfrage, davor mit
  einem Dialog, den jemand mit OK bestätigt.
- **Inhalte** aktualisiert die Seite selbst (prüft alle 30 s), dafür braucht es kein App-Update.
- Ohne Netz zeigt sie den letzten Stand weiter (Service Worker) und versucht es alle 30 s neu.
- **Bleibt vorn**: Verschwindet die Tafel (Startbildschirm, Bildschirmschoner, andere App), holt sie
  sich nach 30 s zurück (ab Version 1.1). In der Einrichtung (Menütaste) nicht — von dort über
  „Android-Einstellungen" an die Fernseher-Einstellungen.
- Dreht nicht selbst: Hochkant-Bildschirme stellt man im Portal auf 90° oder 270°.

## Erste Installation (einmal je Fernseher)

1. Auf dem Fernseher die App **Downloader** (AFTVnews) aus dem Play Store installieren.
   Alternativ: APK auf einen USB-Stick und mit einem Dateimanager öffnen.
2. In Downloader die Adresse `https://breisgau-digital.de/tv/app/palace.apk` eingeben.
3. Android fragt, ob Downloader Apps installieren darf → erlauben → **Installieren**.
4. „Breisgau TV" öffnen, den **Kunden** wählen (Palace, Divan …), dann die Nummer des Bildschirms (1 = ganz links …).
5. Die App fragt nach zwei Erlaubnissen — beide einschalten:
   - **Unbekannte Apps installieren** (für die Selbst-Updates)
   - **Über anderen Apps anzeigen** (damit sie nach dem Einschalten von selbst startet)
6. Im Fernseher-Menü **Bildschirmschoner / Ambient-Modus aus**, **Bildschirm ausschalten: nie**,
   automatisches Ausschalten / Eco aus; „Palace" als Startbildschirm (Home-App) wählen, falls das
   Gerät das anbietet. Per adb, falls das Menü es nicht anbietet:
   `settings put secure screensaver_enabled 0`, `settings put secure sleep_timeout 0`,
   `settings put system screen_off_timeout 2147483647`.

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

Im Portal eine TV-Anlage mit dem Kurznamen anlegen, in `app/build.gradle` bei `SITES` den Eintrag
`slug=Anzeigename` ergänzen und eine neue Version veröffentlichen (siehe oben). Danach taucht der
Kunde bei der Einrichtung auf. `applicationId` und `UPDATE_CHANNEL` bleiben unverändert (`palace`):
beide hängen an den schon installierten Fernsehern.
