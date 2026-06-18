import { Platform } from 'react-native';
import { checkMultiple, requestMultiple, PERMISSIONS, RESULTS } from 'react-native-permissions';

export const requestNearbyPermissions = async () => {
  if (Platform.OS !== 'android') return true;

  const permissions = [
    PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION,
    PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
  ];

  // Android 12+ Bluetooth permissions
  if (Platform.Version >= 31) {
    permissions.push(
      PERMISSIONS.ANDROID.BLUETOOTH_ADVERTISE,
      PERMISSIONS.ANDROID.BLUETOOTH_CONNECT,
      PERMISSIONS.ANDROID.BLUETOOTH_SCAN,
    );
  }

  // Android 13+ Wifi permissions
  if (Platform.Version >= 33) {
    permissions.push(PERMISSIONS.ANDROID.NEARBY_WIFI_DEVICES);
  }

  const statuses = await requestMultiple(permissions);

  const allGranted = permissions.every(
    (p) => statuses[p] === RESULTS.GRANTED || statuses[p] === RESULTS.UNAVAILABLE
  );

  return allGranted;
};
