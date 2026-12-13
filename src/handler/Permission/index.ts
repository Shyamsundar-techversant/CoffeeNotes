import {
  check,
  openSettings,
  PERMISSIONS,
  request,
  RESULTS,
} from 'react-native-permissions';

export type CameraPermissionStatus = 'granted' | 'denied' | 'blocked';

export async function askCameraPermission(): Promise<CameraPermissionStatus> {
  const permission = PERMISSIONS.ANDROID.CAMERA;
  const currentStatus = await check(permission);

  if (currentStatus === RESULTS.GRANTED) return 'granted';
  if (currentStatus === RESULTS.BLOCKED) return 'blocked';

  const requestedStatus = await request(permission);
  if (requestedStatus === RESULTS.GRANTED) return 'granted';
  if (requestedStatus === RESULTS.BLOCKED) return 'blocked';

  return 'denied';
}

export { openSettings };
