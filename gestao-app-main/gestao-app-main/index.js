/**
 * @format
 */
if (typeof global.document === 'undefined') {
  global.document = {
    body: { appendChild: () => {}, removeChild: () => {} },
    createElement: () => ({ style: {}, setAttribute: () => {}, getAttribute: () => {} }),
    getElementsByTagName: () => [],
    getElementById: () => null,
  };
}
if (typeof window === 'undefined') {
  global.window = global;
}
if (typeof global.HTMLButtonElement === 'undefined') {
  global.HTMLButtonElement = class HTMLButtonElement {};
}
if (typeof global.HTMLElement === 'undefined') {
  global.HTMLElement = class HTMLElement {};
}
if (typeof global.HTMLDivElement === 'undefined') {
  global.HTMLDivElement = class HTMLDivElement {};
}

import { AppRegistry } from 'react-native'
import App from './src/App'
import { name as appName } from './app.json'

AppRegistry.registerComponent(appName, () => App)

// Bloco protegido do Firebase para evitar crash na inicialização
try {
  const messaging = require('@react-native-firebase/messaging').default;
  if (messaging && typeof messaging().setBackgroundMessageHandler === 'function') {
    messaging().setBackgroundMessageHandler(async remoteMessage => {
      console.log('Mensagem FCM recebida em background:', remoteMessage)
    });
  }
} catch (error) {
    console.warn('Firebase Messaging não inicializado ou indisponível:', error)
}