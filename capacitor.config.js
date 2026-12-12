// CAPPYLORD - Stack B - Plain HTML + JS - NEVER use capacitor.config.ts
// appId MUST match Java package in overlay/ + AndroidManifest
const config = {
  appId: 'com.wavelord.cappylord',
  appName: 'CappyLord',
  webDir: 'www',
  backgroundColor: '#0A0A0F',
  server: {
    androidScheme: 'https',
    allowMixedContent: true
  },
  android: {
    allowMixedContent: true
  }
};
module.exports = config;