import { File, Paths } from 'expo-file-system';
import * as IntentLauncher from 'expo-intent-launcher';

/** Android Intent.FLAG_GRANT_READ_URI_PERMISSION: lets the package installer read our content:// file */
const FLAG_GRANT_READ_URI_PERMISSION = 1;
const APK_MIME = 'application/vnd.android.package-archive';

/**
 * Downloads a new APK into the app's cache, reporting progress (0 to 1), then opens the Android
 * package installer on it. Needs android.permission.REQUEST_INSTALL_PACKAGES in app.json; the first
 * time, Android asks the user to allow installs from this app.
 */
export async function downloadAndInstallApk(
  url: string,
  onProgress: (fraction: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  const dest = new File(Paths.cache, 'rihlati-update.apk');
  if (dest.exists) dest.delete(); // an older or half-finished download

  const task = File.createDownloadTask(url, dest, {
    signal,
    onProgress: ({ bytesWritten, totalBytes }) => {
      if (totalBytes > 0) onProgress(bytesWritten / totalBytes);
    },
  });
  const file = await task.downloadAsync();
  if (!file) throw new Error('download paused');
  onProgress(1);

  await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
    data: file.contentUri,
    type: APK_MIME,
    flags: FLAG_GRANT_READ_URI_PERMISSION,
  });
}
