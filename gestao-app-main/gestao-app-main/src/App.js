import React from 'react'
import { StatusBar, View } from 'react-native'
import AppProvider from './hooks'
import Routes from './routes'

import { SafeAreaProvider } from 'react-native-safe-area-context'
import { NavigationContainer } from '@react-navigation/native'
import Toast from './components/Toast'
import ToastProvider from 'react-native-toast-message'
import messaging from '@react-native-firebase/messaging'
import { AlertProvider } from './hooks/alert'
import { testFCMToken } from './src/utils/testFCM'

async function requestUserPermission () {
  const authStatus = await messaging().requestPermission()
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL

  if (enabled) {
    console.info('Authorization status:', authStatus)
  }
}

const App = () => {
  React.useEffect(() => {
    const unsubscribe = messaging().onMessage(async (remoteMessage) => { console.log(remoteMessage) })
    requestUserPermission()
    testFCMToken()
    return unsubscribe
  }, [])

  return (
    <NavigationContainer>
       <SafeAreaProvider>
         <StatusBar
           animated={true}
           backgroundColor="#f8f8fa"
           barStyle={'dark-content'}
           showHideTransition={'slide'}
         />
         <AppProvider>
           <AlertProvider>
             <View style={{ flex: 1 }}>
               <Routes />
               <Toast ref={(ref) => ToastProvider.setRef(ref)}/>
             </View>
           </AlertProvider>
         </AppProvider>

       </SafeAreaProvider>
    </NavigationContainer>

  )
}

export default App