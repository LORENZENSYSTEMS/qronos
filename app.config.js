const appConfig = {
  expo: {
    name: 'Qronos',
    slug: 'qronos',
    version: '1.2.0',
    orientation: 'portrait',
    icon: './assets/images/ICONONewQronnos.png',
    scheme: 'qronos',
    userInterfaceStyle: 'automatic',
    newArchEnabled: true,
    ios: {
      supportsTablet: false,
      buildNumber: '8',
      bundleIdentifier: 'com.sebas.qronos',
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
      },
    },
    android: {
      versionCode: 8,
      package: 'com.sebas.qronos',
      googleServicesFile: './google-services.json',
      adaptiveIcon: {
        foregroundImage: './assets/images/ICONONewQronnos.png',
        backgroundColor: '#090a0c',
      },
      predictiveBackGestureEnabled: false,
      permissions: [
        'android.permission.CAMERA',
        'android.permission.RECORD_AUDIO',
        'android.permission.ACCESS_FINE_LOCATION',
        'android.permission.ACCESS_COARSE_LOCATION',
      ],
    },
    plugins: [
      [
        'expo-camera',
        {
          cameraPermission:
            'Se utilizará para que los perfiles de empresa puedan escanear códigos QR de clientes.',
          microphonePermission:
            'Permite $(PRODUCT_NAME) grabar audio al capturar videos.',
          recordAudioAndroid: true,
        },
      ],
      [
        'expo-image-picker',
        {
          photosPermission:
            'Se utilizará para que los perfiles de empresa puedan subir imágenes de su tienda o empresa.',
        },
      ],
      'expo-router',
      'expo-notifications',
      [
        'expo-splash-screen',
        {
          image: './assets/images/QronnosIcon.png',
          resizeMode: 'contain',
          backgroundColor: '#090a0c',
          dark: {
            image: './assets/images/QronnosIcon.png',
            backgroundColor: '#090a0c',
          },
        },
      ],
      'expo-dev-client',
      'expo-font',
      [
        'expo-secure-store',
        {
          configureAndroidBackup: true,
          faceIDPermission:
            'Permita usar Face ID por Qronos para mayor seguridad.',
        },
      ],
      [
        'expo-location',
        {
          locationWhenInUsePermission:
            'Qronos usará tu ubicación para guardar la posición de tu empresa.',
        },
      ],
      'expo-web-browser',
      'expo-apple-authentication',
      '@react-native-community/datetimepicker',
      '@react-native-google-signin/google-signin',
      'expo-image',
      'expo-status-bar',
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true,
    },
    extra: {
      router: {},
      eas: {
        projectId: '60bafa47-7ad8-4d14-b6c8-9b05333a55f7',
      },
    },
    owner: 'qronos',
  },
};

if (process.env.EXPO_PUBLIC_GOOGLE_MAPS) {
  if (!appConfig.expo.android) appConfig.expo.android = {};
  if (!appConfig.expo.android.config) appConfig.expo.android.config = {};
  appConfig.expo.android.config.googleMaps = {
    apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS,
  };
}

module.exports = appConfig;
