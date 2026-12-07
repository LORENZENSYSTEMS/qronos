import { describe, expect, it, vi } from 'vitest';
import { obtainExpoPushToken } from '../src/services/pushToken';

const createNotifications = () => ({
  AndroidImportance: { MAX: 5 },
  setNotificationChannelAsync: vi.fn().mockResolvedValue(undefined),
  getPermissionsAsync: vi.fn(),
  requestPermissionsAsync: vi.fn(),
  getExpoPushTokenAsync: vi.fn(),
});

const createDependencies = (
  notifications: ReturnType<typeof createNotifications>,
  overrides: Partial<Parameters<typeof obtainExpoPushToken>[0]> = {}
) => ({
  notifications: notifications as unknown as Parameters<typeof obtainExpoPushToken>[0]['notifications'],
  isDevice: true,
  platformOS: 'android',
  projectId: 'test-project-id',
  notify: vi.fn(),
  logError: vi.fn(),
  ...overrides,
});

describe('obtainExpoPushToken', () => {
  it('devuelve el token cuando el permiso ya está concedido', async () => {
    const notifications = createNotifications();
    notifications.getPermissionsAsync.mockResolvedValue({ status: 'granted' });
    notifications.getExpoPushTokenAsync.mockResolvedValue({
      data: 'ExponentPushToken[abc123]',
    });

    const dependencies = createDependencies(notifications);
    const token = await obtainExpoPushToken(dependencies);

    expect(token).toBe('ExponentPushToken[abc123]');
    expect(notifications.getExpoPushTokenAsync).toHaveBeenCalledWith({
      projectId: 'test-project-id',
    });
    expect(notifications.requestPermissionsAsync).not.toHaveBeenCalled();
  });

  it('solicita permiso y devuelve el token cuando el usuario lo concede', async () => {
    const notifications = createNotifications();
    notifications.getPermissionsAsync.mockResolvedValue({ status: 'undetermined' });
    notifications.requestPermissionsAsync.mockResolvedValue({ status: 'granted' });
    notifications.getExpoPushTokenAsync.mockResolvedValue({
      data: 'ExponentPushToken[nuevo]',
    });

    const token = await obtainExpoPushToken(createDependencies(notifications));

    expect(token).toBe('ExponentPushToken[nuevo]');
    expect(notifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
  });

  it('devuelve undefined y avisa si el usuario deniega el permiso', async () => {
    const notifications = createNotifications();
    notifications.getPermissionsAsync.mockResolvedValue({ status: 'denied' });
    notifications.requestPermissionsAsync.mockResolvedValue({ status: 'denied' });

    const dependencies = createDependencies(notifications);
    const token = await obtainExpoPushToken(dependencies);

    expect(token).toBeUndefined();
    expect(notifications.getExpoPushTokenAsync).not.toHaveBeenCalled();
    expect(dependencies.notify).toHaveBeenCalledWith('¡Permiso de notificaciones denegado!');
  });

  it('devuelve undefined si no hay Project ID configurado', async () => {
    const notifications = createNotifications();
    notifications.getPermissionsAsync.mockResolvedValue({ status: 'granted' });

    const dependencies = createDependencies(notifications, { projectId: undefined });
    const token = await obtainExpoPushToken(dependencies);

    expect(token).toBeUndefined();
    expect(notifications.getExpoPushTokenAsync).not.toHaveBeenCalled();
    expect(dependencies.logError).toHaveBeenCalled();
  });

  it('devuelve undefined y registra el error si Expo falla al obtener el token', async () => {
    const notifications = createNotifications();
    notifications.getPermissionsAsync.mockResolvedValue({ status: 'granted' });
    notifications.getExpoPushTokenAsync.mockRejectedValue(new Error('sin red'));

    const dependencies = createDependencies(notifications);
    const token = await obtainExpoPushToken(dependencies);

    expect(token).toBeUndefined();
    expect(dependencies.logError).toHaveBeenCalledWith(
      'Error obteniendo el token de Expo:',
      expect.any(Error)
    );
  });

  it('devuelve undefined en emulador sin intentar obtener el token', async () => {
    const notifications = createNotifications();

    const dependencies = createDependencies(notifications, { isDevice: false });
    const token = await obtainExpoPushToken(dependencies);

    expect(token).toBeUndefined();
    expect(notifications.getPermissionsAsync).not.toHaveBeenCalled();
    expect(dependencies.notify).toHaveBeenCalled();
  });
});
