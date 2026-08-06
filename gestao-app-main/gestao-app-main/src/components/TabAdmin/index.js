import React from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { ListPlus, House, GearSix } from 'phosphor-react-native'
import ProductService from '../../screens/ProductService'
import ProductServiceForm from '../../screens/ProductService/ProductServiceForm'
import Settings from '../../screens/Settings'

const Tab = createBottomTabNavigator()
const TabAdmin = () => {
  return (
      <Tab.Navigator>
      <Tab.Screen
      name='Home'
      component={ProductServiceForm}
      options={{
        tabBarIcon: () =>
          (<House size={32} />),
        headerShown: false
      }}/>

      <Tab.Screen
      name='Lista'
        component={ProductService}
      options={{
        tabBarIcon: () =>
          (<ListPlus size={32} />),
        headerShown: false
      }}/>

      <Tab.Screen
        name='Cadastros'
        component={Settings}
        options={{
          tabBarIcon: () =>
            (<GearSix size={32} />),
          headerShown: false

        }}
      />

    </Tab.Navigator>
  )
}

export default TabAdmin
