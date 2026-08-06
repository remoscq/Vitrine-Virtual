import React from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { ListPlus, House, DotsThreeCircle } from 'phosphor-react-native'
import ProductService from '../../screens/ProductService'
import MenuOptions from '../../screens/MenuOptions/index.js'
import Theme from '../../constants/Themes.js'
import Home from '../../screens/Home/index.js'
import ProductServiceForm from '../../screens/ProductService/ProductServiceForm'
import Publicities from '../../screens/Publicities'
import Settings from '../../screens/Settings'
import UserProfile from '../../screens/UserProfile'
import ResetPassword from '../../screens/ResetPassword'
import EditAddress from '../../screens/EditAddress'

const Tab = createBottomTabNavigator()
const TabUser = () => {
  return (
    <Tab.Navigator>
      <Tab.Screen
        name='HOME'
        component={Home}
        options={{
          tabBarIcon: ({ focused }) =>
            (<House size={32} color={focused ? Theme.COLORS.AMARELO_IMPORTANTE : Theme.COLORS.AZUL_PRINCIPAL} weight='fill' />),
          headerShown: false
        }}
      />

      <Tab.Screen
        name='LISTA'
        component={ProductService}
        options={{
          title: 'PRODUTOS/SERVIÇOS',
          tabBarIcon: ({ focused }) =>
            (<ListPlus size={32} color={focused ? Theme.COLORS.AMARELO_IMPORTANTE : Theme.COLORS.AZUL_PRINCIPAL} weight='fill' />),
          headerShown: false
        }}
      />

      <Tab.Screen
        name='MINHA-LISTA'
        component={ProductService}
        options={{
          tabBarIcon: () => <></>,
          tabBarItemStyle: { position: 'absolute' },
          tabBarLabel: '',
          title: 'Minha Lista'

        }}
      />

      <Tab.Screen
        name='PUBLICITIES'
        component={Publicities}
        options={{
          tabBarIcon: () => <></>,
          tabBarItemStyle: { position: 'absolute' },
          tabBarLabel: '',
          headerShown: false
        }}
      />

      <Tab.Screen
        name='Product-Service-Form'
        component={ProductServiceForm}
        options={{
          tabBarIcon: () => <></>,
          tabBarItemStyle: { position: 'absolute' },
          tabBarLabel: '',
          title: 'Produto/Serviço'
        }}/>

      <Tab.Screen
        name='SETTINGS'
        component={Settings}
        options={{
          headerShown: false,
          tabBarIcon: () => <></>,
          tabBarItemStyle: { position: 'absolute' },
          tabBarLabel: '',
          title: 'Configurações do Sistema'
        }}
      />

      <Tab.Screen
        name='PERFIL'
        component={UserProfile}
        options={{
          headerShown: false,
          tabBarIcon: () => <></>,
          tabBarItemStyle: { position: 'absolute' },
          tabBarLabel: '',
          title: 'Perfil Usuário'
        }}
      />

     <Tab.Screen
        name='RESET-PASSWORD'
        component={ResetPassword}
        options={{
          headerShown: false,
          tabBarIcon: () => <></>,
          tabBarItemStyle: { position: 'absolute' },
          tabBarLabel: '',
          title: 'Alterar Senha'
        }}
      />

      <Tab.Screen
        name='EDIT-ADDRESS'
        component={EditAddress}
        options={{
          headerShown: false,
          tabBarIcon: () => <></>,
          tabBarItemStyle: { position: 'absolute' },
          tabBarLabel: '',
          title: 'Alterar Endereço'
        }}
      />

      <Tab.Screen
        name='OPTIONS'
        component={MenuOptions}
        options={{
          headerShown: false,
          tabBarLabel: 'MAIS',
          title: '',
          tabBarIcon: ({ focused }) =>
            (<DotsThreeCircle size={32} color={focused ? Theme.COLORS.AMARELO_IMPORTANTE : Theme.COLORS.AZUL_PRINCIPAL} weight='fill' />)
        }}
      />

    </Tab.Navigator>
  )
}

export default TabUser
