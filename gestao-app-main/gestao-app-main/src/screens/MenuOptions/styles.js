import { StyleSheet } from 'react-native'
import Themes from '../../constants/Themes'
import { color } from 'react-native-reanimated'
const Styles = StyleSheet.create({
  container: {

  },
  nav: {
    margin: 5,
    borderBottomWidth: 2,
    borderColor: Themes.COLORS.BLOCK
  },
  btn: {
    display: 'flex',
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
    margin: 5,
    paddingVertical: 8,
    borderBottomWidth: 2,
    borderColor: Themes.COLORS.AMARELO_IMPORTANTE,
    color: Themes.COLORS.AZUL_PRINCIPAL
  },
  text: {
    color: Themes.COLORS.AZUL_PRINCIPAL
  }

})

export default Styles
