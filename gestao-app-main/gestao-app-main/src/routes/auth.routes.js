import React from 'react'

import { createStackNavigator } from '@react-navigation/stack'
import Login from '../screens/Login'
import CompanySignUp from '../screens/CompanySignUp'
import ForgotPassword from '../screens/ForgotPassword'

const Auth = createStackNavigator()

const AuthRoutes = () => {
  return (
    <Auth.Navigator screenOptions={{ headerTitle: '', headerShown: false }}>
        <Auth.Screen component={Login} name='login'/>
        <Auth.Screen component={CompanySignUp} name='company-signup' />
        <Auth.Screen component={ForgotPassword} name='forgot-password' />
    </Auth.Navigator>
  )
}

export default AuthRoutes
