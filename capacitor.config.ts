import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.example.medicineReminder',
  appName: '药点提醒',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  }
};

export default config;