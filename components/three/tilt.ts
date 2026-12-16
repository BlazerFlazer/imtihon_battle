// Device tilt permission (iOS). No three.js imports: used by the lightweight Scene3D wrapper.
type OrientationWithPermission = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

/** True on iOS Safari, where tilt needs an explicit permission prompt from a tap. */
export function tiltNeedsPermission(): boolean {
  if (typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') return false;
  return (
    typeof (DeviceOrientationEvent as OrientationWithPermission).requestPermission === 'function'
  );
}

export async function requestTiltPermission(): Promise<boolean> {
  const api = DeviceOrientationEvent as OrientationWithPermission;
  if (typeof api.requestPermission !== 'function') return true;
  try {
    return (await api.requestPermission()) === 'granted';
  } catch {
    return false;
  }
}
