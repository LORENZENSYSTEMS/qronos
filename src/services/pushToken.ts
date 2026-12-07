import type * as ExpoNotifications from 'expo-notifications';

export interface PushTokenDependencies {
  notifications: typeof ExpoNotifications | null;
  isDevice: boolean;
  platformOS: string;
  projectId?: string;
  notify?: (message: string) => void;
  logError?: (...args: unknown[]) => void;
}

/**
 * Obtiene el token de Expo Push. Se mantiene separado de los módulos nativos
 * para poder testear la lógica sin cargar expo-notifications.
 */
export async function obtainExpoPushToken({
  notifications,
  isDevice,
  platformOS,
  projectId,
  notify = alert,
  logError = console.error,
}: PushTokenDependencies): Promise<string | undefined> {
  if (!notifications) return undefined;

  let token;

  if (platformOS === 'android') {
    await notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  if (!isDevice) {
    notify('Las notificaciones Push requieren un dispositivo físico (no funciona en emulador)');
    return undefined;
  }

  const { status: existingStatus } = await notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    notify('¡Permiso de notificaciones denegado!');
    return undefined;
  }

  if (!projectId) {
    logError('Error: No se encontró el Project ID en app.json. Asegúrate de tener configurado EAS.');
    return undefined;
  }

  try {
    token = (await notifications.getExpoPushTokenAsync({ projectId })).data;
  } catch (e) {
    logError('Error obteniendo el token de Expo:', e);
  }

  return token;
}
