interface CapacitorAppConfig {
  appId: string;
  appName: string;
  webDir: string;
  backgroundColor?: string;
  server?: {
    androidScheme?: 'http' | 'https';
    iosScheme?: string;
  };
  ios?: {
    contentInset?: 'automatic' | 'scrollableAxes' | 'never' | 'always';
    backgroundColor?: string;
    allowsLinkPreview?: boolean;
  };
  android?: {
    backgroundColor?: string;
    allowMixedContent?: boolean;
    webContentsDebuggingEnabled?: boolean;
  };
  plugins?: {
    SplashScreen?: {
      launchShowDuration?: number;
      backgroundColor?: string;
      showSpinner?: boolean;
    };
    StatusBar?: {
      style?: 'DARK' | 'LIGHT' | 'DEFAULT';
      backgroundColor?: string;
      overlaysWebView?: boolean;
    };
  };
}

const config: CapacitorAppConfig = {
  appId: 'com.fluttroom.studio',
  appName: 'Fluttroom',
  webDir: 'dist',
  backgroundColor: '#0c1f19',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
  },
  ios: {
    contentInset: 'never',
    backgroundColor: '#0c1f19',
    allowsLinkPreview: false,
  },
  android: {
    backgroundColor: '#0c1f19',
    allowMixedContent: false,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
      backgroundColor: '#0c1f19',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0c1f19',
      overlaysWebView: true,
    },
  },
};

export default config;
