// src/utils/testFCM.js
import {
  AuthorizationStatus,
  getMessaging,
  getToken,
  onMessage,
  requestPermission,
} from '@react-native-firebase/messaging';

/**
 * Solicita permissão e obtém o token de registro FCM v1.
 * Deve ser chamado em um componente React Native ou no App.js para teste.
 */
export async function testFCMToken() {
  try {
    // 1. Solicitar permissão (obrigatório no iOS, recomendado no Android 13+)
    const messaging = getMessaging();
    const authStatus = await requestPermission(messaging);
    const enabled =
      authStatus === AuthorizationStatus.AUTHORIZED ||
      authStatus === AuthorizationStatus.PROVISIONAL;

    if (!enabled) {
      console.warn('❌ Permissão de notificação negada pelo usuário.');
      return;
    }

    // 2. Obter o token FCM (agora usa HTTP v1 internamente)
    const token = await getToken(messaging);
    console.log('✅ Token FCM v1 obtido com sucesso:');
    console.log(token);

    // 3. Listener para mensagens em foreground (FCM v1)
    const unsubscribe = onMessage(messaging, async remoteMessage => {
      console.log('📩 Mensagem FCM recebida em foreground:', remoteMessage);
    });

    return { token, unsubscribe };

  } catch (error) {
    console.error('❌ Erro ao obter token FCM:', error);
  }
}
