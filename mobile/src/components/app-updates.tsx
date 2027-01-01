import { useEffect, useState } from 'react';
import { Linking, Modal, Platform, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { downloadAndInstallApk } from '../lib/apk-installer';
import { colors, shadow } from '../theme';
import { Button, T } from './ui';

/**
 * Two kinds of updates:
 * 1. Over the air (EAS Update): JS and screen changes. expo-updates downloads them in the background
 *    at launch; when one is ready we offer "Update now", otherwise it applies on the next launch.
 * 2. A new APK (native changes): the app compares its version with the latest GitHub release, downloads
 *    the APK inside the app with a progress bar and opens the installer. Android only, because the
 *    iPhone version is the web app and updates itself.
 */

const LATEST_RELEASE = 'https://api.github.com/repos/hasan123dayoub-del/bus-booking-system/releases/latest';

// Release builds on a phone only: no checks in development, Expo Go or the web version
const nativeRelease = !__DEV__ && Platform.OS !== 'web';

/** "1.10.0" > "1.9.2" */
export function isNewer(latest: string, current: string): boolean {
  const a = latest.replace(/^v/, '').split('.').map(Number);
  const b = current.replace(/^v/, '').split('.').map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] || 0, y = b[i] || 0;
    if (x !== y) return x > y;
  }
  return false;
}

interface NewApk {
  version: string;
  url: string;
}

async function findNewApk(): Promise<NewApk | null> {
  const current = Constants.expoConfig?.version;
  if (!current) return null;
  const res = await fetch(LATEST_RELEASE, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) return null;
  const release = (await res.json()) as {
    tag_name?: string;
    html_url?: string;
    assets?: { name: string; browser_download_url: string }[];
  };
  if (!release.tag_name || !isNewer(release.tag_name, current)) return null;
  const apk = release.assets?.find((a) => a.name.endsWith('.apk'));
  return { version: release.tag_name.replace(/^v/, ''), url: apk?.browser_download_url ?? release.html_url ?? '' };
}

export function AppUpdates() {
  if (!nativeRelease) return null;
  return (
    <>
      {Updates.isEnabled ? <OtaBanner /> : null}
      {Platform.OS === 'android' ? <NewVersionPrompt /> : null}
    </>
  );
}

/** Shown when an over-the-air update has been downloaded and waits for a restart. */
function OtaBanner() {
  const { isUpdatePending } = Updates.useUpdates();
  const insets = useSafeAreaInsets();
  const [hidden, setHidden] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!isUpdatePending || hidden) return null;

  return (
    <View style={[styles.banner, shadow, { bottom: insets.bottom + 96 }]}>
      <View style={styles.bannerText}>
        <Ionicons name="sparkles-outline" size={22} color={colors.accent} />
        <View style={{ flex: 1 }}>
          <T w="bold" size={15} color="#fff">تحديث جديد جاهز</T>
          <T size={12} color="#CDE8DE">يطبَّق تلقائياً عند فتح التطبيق المرة القادمة</T>
        </View>
      </View>
      <View style={styles.bannerActions}>
        <Button
          label="تحديث الآن"
          busy={busy}
          onPress={() => {
            setBusy(true);
            Updates.reloadAsync().catch(() => setBusy(false));
          }}
          style={styles.bannerButton}
        />
        <Button label="لاحقاً" variant="link" onPress={() => setHidden(true)} style={styles.later} />
      </View>
    </View>
  );
}

/** Offers the new APK, downloads it inside the app with a progress bar, then opens the installer. */
function NewVersionPrompt() {
  const [apk, setApk] = useState<NewApk | null>(null);
  const [progress, setProgress] = useState<number | null>(null); // null = not downloading
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    findNewApk()
      .then((found) => alive && setApk(found))
      .catch(() => {}); // offline or rate limited: try again next launch
    return () => {
      alive = false;
    };
  }, []);

  async function update(target: NewApk) {
    setError('');
    setProgress(0);
    try {
      await downloadAndInstallApk(target.url, target.version, setProgress);
      // The installer is open. If the user comes back without installing, offer it again.
      setProgress(null);
    } catch {
      setProgress(null);
      setError('تعذّر التحميل داخل التطبيق. جرّب مرة أخرى أو حمّله من المتصفح.');
    }
  }

  if (!apk) return null;
  const downloading = progress !== null;
  return (
    <Modal transparent animationType="fade" visible onRequestClose={() => {
      if (!downloading) setApk(null);
    }}>
      <View style={styles.backdrop}>
        <View style={[styles.card, shadow]}>
          <View style={styles.iconWrap}>
            <Ionicons name="cloud-download-outline" size={34} color={colors.primary} />
          </View>
          <T w="extraBold" size={20} style={styles.center}>نسخة جديدة من رحلتي</T>
          <T size={14} color={colors.muted} style={styles.center}>
            {downloading
              ? 'جارٍ تحميل التحديث، وستظهر شاشة التثبيت عند انتهائه.'
              : `النسخة ${apk.version} متوفرة. تثبَّت فوق النسخة الحالية، وتبقى بياناتك وحجوزاتك كما هي.`}
          </T>

          {downloading ? (
            <View style={styles.progressWrap}>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
              </View>
              <T w="bold" size={14} color={colors.primary} style={styles.center}>{`${Math.round(progress * 100)}٪`}</T>
            </View>
          ) : (
            <>
              {error ? <T size={13} color={colors.bad} style={[styles.center, { marginTop: 8 }]}>{error}</T> : null}
              <Button
                label={error ? 'إعادة المحاولة' : 'تحديث الآن'}
                icon="download-outline"
                onPress={() => void update(apk)}
                style={{ marginTop: 18, alignSelf: 'stretch' }}
              />
              {error ? (
                <Button
                  label="التحميل من المتصفح"
                  variant="link"
                  onPress={() => {
                    void Linking.openURL(apk.url);
                    setApk(null);
                  }}
                  style={{ alignSelf: 'stretch' }}
                />
              ) : null}
              <Button label="لاحقاً" variant="link" onPress={() => setApk(null)} style={{ alignSelf: 'stretch' }} />
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    left: 16,
    right: 16,
    padding: 14,
    borderRadius: 20,
    backgroundColor: colors.deep,
    gap: 10,
  },
  bannerText: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12 },
  bannerActions: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  bannerButton: { flex: 1, height: 46 },
  later: { height: 46, paddingHorizontal: 12 },
  backdrop: { flex: 1, backgroundColor: 'rgba(6,74,59,0.45)', justifyContent: 'center', padding: 24 },
  card: { backgroundColor: colors.surface, borderRadius: 28, padding: 24, alignItems: 'center', gap: 6 },
  iconWrap: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  center: { textAlign: 'center' },
  progressWrap: { alignSelf: 'stretch', marginTop: 18, gap: 8 },
  progressTrack: { height: 10, borderRadius: 5, backgroundColor: colors.sunk, overflow: 'hidden', flexDirection: 'row-reverse' },
  progressFill: { height: '100%', borderRadius: 5, backgroundColor: colors.primary },
});
