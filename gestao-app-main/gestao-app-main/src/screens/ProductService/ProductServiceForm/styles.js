import { StyleSheet } from 'react-native'
import Theme from '../../../constants/Themes'
const Styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: Theme.AZUL_SECUNDARIO,
    justifyContent: 'center',
    alignItems: 'center'

  },
  label: {
    fontSize: 16,
    marginBottom: 5
  },
  input: {
    width: '85%',
    borderWidth: 1,
    borderColor: Theme.COLORS.AZUL_SECUNDARIO,
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 5,
    marginBottom: 5,
    marginLeft: 10,
    marginRight: 10,
    fontSize: 16
  },
  inputFocus: {
    borderColor: Theme.COLORS.AMARELO_SECUDARIO
  },
  error: {
    fontSize: 14,
    color: 'red',
    marginBottom: 5,
    marginLeft: 10,
    marginRight: 10

  },
  button: {
    backgroundColor: '#007aff',
    borderRadius: 5,
    padding: 10,
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 5,
    marginBottom: 5,
    marginLeft: 10,
    marginRight: 10,
    fontSize: 16
  },
  buttonText: {
    color: '#fff',
    fontSize: 18
  },
  image: {
    width: '85%',
    aspectRatio: 350 / 300,
    resizeMode: 'contain',
    borderRadius: 5,
    marginVertical: 5,
    backgroundColor: Theme.COLORS.BACKGROUND
  }
})

export default Styles
