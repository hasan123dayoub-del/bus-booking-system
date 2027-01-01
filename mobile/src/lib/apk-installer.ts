import { File, Paths } from 'expo-file-system';
import * as IntentLauncher from 'expo-intent-launcher';

/** Android Intent.FLAG_GRANT_READ_URI_PERMISSION: lets the package installer read our content:// file */
const FLAG_GRANT_READ_URI_PERMISSION = 1;
const APK_MIME = 'application/vnd.android.package-archive';

/** Size of the file at `url` from a HEAD request (redirects followed), or null if unknown. */
async function remoteSize(url: string): Promise<number | null> {
  try {
    const res = await fetch(url, { method: 'HEAD' });
    const size = Number(res.headers.get('content-length'));
    return res.ok && size > 0 ? size : null;
  } catch {
    return null;
  }
}

/**
 * Downloads a new APK into the app's cache, reporting progress (0 to 1), then opens the Android
 * package installer on it. Needs android.permission.REQUEST_INSTALL_PACKAGES in app.json; the first
 * time, Android asks the user to allow installs from this app.
 *
 * The file is kept per version: if the user leaves the installer (for example to allow installs in
 * Settings) and taps update again, a complete copy is reused and the installer opens at once.
 */
export async function downloadAndInstallApk(
  url: string,
  version: string,
  onProgress: (fraction: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  const legacy = new File(Paths.cache, 'rihlati-update.apk'); // name used before 1.2.3
  if (legacy.exists) legacy.delete();

  const dest = new File(Paths.cache, `rihlati-${version}.apk`);
  // On Android an interrupted download can leave a partial file: reuse it only if it is complete.
  if (dest.exists) {
    const expected = await remoteSize(url);
    if (expected === null || dest.size !== expected) dest.delete();
  }

  let file: File | null = dest;
  if (!dest.exists) {
    const task = File.createDownloadTask(url, dest, {
      signal,
      onProgress: ({ bytesWritten, totalBytes }) => {
        if (totalBytes > 0) onProgress(bytesWritten / totalBytes);
      },
    });
    file = await task.downloadAsync();
    if (!file) throw new Error('download paused');
  }
  onProgress(1);

  await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
    data: file.contentUri,
    type: APK_MIME,
    flags: FLAG_GRANT_READ_URI_PERMISSION,
  });
}
