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
// The fake `document` above makes axios think it is running in a browser,
// and it reads `window.location.href` while loading.
if (typeof global.location === 'undefined') {
  global.location = { href: 'http://localhost', origin: 'http://localhost', protocol: 'http:', host: 'localhost', hostname: 'localhost', port: '' };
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
  const { getMessaging, setBackgroundMessageHandler } = require('@react-native-firebase/messaging');
  setBackgroundMessageHandler(getMessaging(), async remoteMessage => {
    console.log('Mensagem FCM recebida em background:', remoteMessage)
  });
} catch (error) {
    console.warn('Firebase Messaging não inicializado ou indisponível:', error)
}