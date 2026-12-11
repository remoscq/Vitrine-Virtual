import React from 'react'
import { Text, TouchableOpacity } from 'react-native'
import { useAuth } from '../../hooks/auth'

import { Gear, PencilLine, Plus, Power, Storefront, User } from 'phosphor-react-native'
import Styles from './styles'
import { Block } from 'galio-framework'
import Header from '../../components/Header'
import Can from '../../components/Can'
import { If } from '../../components/Conditional'
import Themes from '../../constants/Themes'

const MenuOptions = ({ navigation }) => {
  const { user, signOut } = useAuth()

  const handleEditPress = () => {
    navigation.navigate('MINHA-LISTA', { paramKey: user.companies[0].id })
  }

  const goToPublicities = () => {
    navigation.navigate('PUBLICITIES')
  }

  const goToSettings = () => {
    navigation.navigate('SETTINGS')
  }

  const handleButtonPress = () => {
    navigation.navigate('Product-Service-Form')
  }

  const goToPerfil = () => {
    navigation.navigate('PERFIL')
  }

  return (
    <Block>
      <Header title={'Mais Opções'}/>
      <TouchableOpacity style={[Styles.btn, { borderTopWidth: 2 }]} onPress={handleButtonPress}>
        <Text style={Styles.text}>Novo Produto/Serviço</Text>
        <Plus size={32} weight="fill" color={Themes.COLORS.AZUL_PRINCIPAL} />
      </TouchableOpacity>

      <If condition={user?.companies?.length > 0}>
        <TouchableOpacity
          style={Styles.btn}
          onPress={handleEditPress}
        >
          <Text style={Styles.text}>Meus Produtos/Serviços</Text>
          <PencilLine size={32} weight="fill" color={Themes.COLORS.AZUL_PRINCIPAL} />
        </TouchableOpacity>
      </If>

      <TouchableOpacity onPress={goToPerfil}
        style={Styles.btn}
      >
        <Text style={Styles.text}>Perfil</Text>
        <User size={32} weight="regular" color={ Themes.COLORS.AZUL_PRINCIPAL} />
      </TouchableOpacity>

      <Can perform={'publicities:create'}>
        <TouchableOpacity
          style={Styles.btn}
          onPress={goToPublicities}
        >
          <Text style={Styles.text} >Gerenciar Propagandas</Text>
          <Storefront size={32} weight="regular" color={Themes.COLORS.AZUL_PRINCIPAL} />
        </TouchableOpacity>
      </Can>

      <Can perform={'settings:edit'}>
        <TouchableOpacity
          style={Styles.btn}
          onPress={goToSettings}
        >
          <Text style={Styles.text}>Configurações do Sistema</Text>
          <Gear size={32} weight="regular" color={Themes.COLORS.AZUL_PRINCIPAL} />
        </TouchableOpacity>
      </Can>

      <TouchableOpacity
        style={Styles.btn}
        onPress={signOut}
      >
        <Text style={[Styles.text, {color: Themes.COLORS.AMARELO_PADRAO, fontWeight: 'bold'}]}>Sair</Text>
        <Power size={32} weight="bold" color={Themes.COLORS.AMARELO_PADRAO} />
      </TouchableOpacity>

      {/* <Text style={Styles.nav}>Conta</Text> */}

      {/* <Text style={Styles.nav}>Sistema</Text> */}

    </Block>

  )
}

export default MenuOptions
