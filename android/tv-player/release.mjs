/**
 * Baut die signierte APK und legt sie zum Selbst-Update der Fernseher auf die Website:
 *
 *   public/tv/app/<slug>.apk    die App (auch für die erste Installation: Downloader-App, USB)
 *   public/tv/app/<slug>.json   { versionCode, versionName, url, sha256 } — fragt Updater.java ab
 *
 * Ablauf für ein Update: in app/build.gradle versionCode um 1 erhöhen, `node android/tv-player/release.mjs`,
 * committen, deployen. Jeder Fernseher holt die neue Fassung innerhalb von sechs Stunden.
 *
 * Braucht JDK 17 und das Android SDK (JAVA_HOME, local.properties) sowie den Schlüssel in
 * ~/.breisgau-tv/keystore.properties — siehe README.md.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const gradle = readFileSync(join(here, 'app', 'build.gradle'), 'utf8');
const pick = (re) => {
  const m = re.exec(gradle);
  if (!m) throw new Error(`nicht gefunden in app/build.gradle: ${re}`);
  return m[1];
};
const versionCode = Number(pick(/versionCode\s+(\d+)/));
const versionName = pick(/versionName\s+'([^']+)'/);
const slug = pick(/'UPDATE_CHANNEL',\s*'"([a-z0-9-]+)"'/);

if (!process.env.JAVA_HOME) {
  const guess = join(process.env.USERPROFILE ?? process.env.HOME ?? '', 'Android', 'jdk-17');
  if (existsSync(guess)) process.env.JAVA_HOME = guess;
}
const win = process.platform === 'win32';
const run = spawnSync(join(here, win ? 'gradlew.bat' : 'gradlew'), ['assembleRelease', '--no-daemon', '-q'], { cwd: here, stdio: 'inherit', shell: win });
if (run.status !== 0) process.exit(run.status ?? 1);

const apk = join(here, 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk');
if (!existsSync(apk)) {
  console.error('Keine signierte APK — fehlt ~/.breisgau-tv/keystore.properties?');
  process.exit(1);
}
const out = join(here, '..', '..', 'public', 'tv', 'app');
mkdirSync(out, { recursive: true });
copyFileSync(apk, join(out, `${slug}.apk`));
const sha256 = createHash('sha256').update(readFileSync(apk)).digest('hex');
const meta = { versionCode, versionName, url: `/tv/app/${slug}.apk?v=${versionCode}`, sha256 };
writeFileSync(join(out, `${slug}.json`), JSON.stringify(meta, null, 2) + '\n');
console.log(`public/tv/app/${slug}.apk  Version ${versionName} (${versionCode})  sha256 ${sha256.slice(0, 16)}…`);
