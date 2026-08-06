import React from 'react'
import { createStackNavigator } from '@react-navigation/stack'
import TabUser from '../components/TabUser'

const Stack = createStackNavigator()

const StackNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Tab"
      screenOptions={{ headerTitle: '', headerShown: false }}>
      <Stack.Screen name='Tab' component={TabUser} />
    </Stack.Navigator>
  )
}

export default StackNavigator
