import { StyleSheet } from 'react-native'
import Themes from '../../constants/Themes'

const Styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white' // Fundo branco
  },
  header: {
    backgroundColor: Themes.COLORS.AZUL_PRINCIPAL,
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'row'
  },
  titulo: {
    fontSize: 24,
    color: 'white' // Texto amarelo
  },
  formulario: {
    padding: 20
  },
  input: {
    borderWidth: 1,
    borderColor: Themes.COLORS.AZUL_SECUNDARIO,
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 5,
    marginBottom: 5,
    marginLeft: 10,
    marginRight: 10,
    fontSize: 16
  },
  botao: {
    backgroundColor: Themes.COLORS.AZUL_PRINCIPAL,
    padding: 10,
    alignItems: 'center',
    margin: 10

  },
  textoBotao: {
    color: 'white', // Texto branco
    fontSize: 18
  },
  listaContainer: {
    flex: 1,
    backgroundColor: 'white' // Cor de fundo da lista
  },
  cadastroItem: {
    borderWidth: 1, // Adiciona uma linha separadora entre os itens
    borderColor: '#ccc', // Cor da linha separadora
    padding: 10, // Preenchimento interno
    margin: 6,
    borderRadius: 8
  },
  cadastroNome: {
    fontSize: 18 // Tamanho da fonte do nome do cadastro
  },
  cadastroAtivo: {
    color: 'green' // Cor do texto "Ativo: Sim"
  },
  cadastroInativo: {
    color: 'red' // Cor do texto "Ativo: Não" se inativo
  },
  buttonContainer: {
    marginTop: 8,
    flexDirection: 'row', // Alinhar os botões na mesma linha
    justifyContent: 'flex-end'
  },
  buttonInativar: {
    display: 'flex',
    flexDirection: 'row',
    padding: 5,
    backgroundColor: 'red', // Cor de fundo do botão
    borderRadius: 5 // Borda arredondada
  },
  buttonRestaurar: {
    display: 'flex',
    flexDirection: 'row',
    padding: 5,
    backgroundColor: Themes.COLORS.AZUL_SECUNDARIO, // Cor de fundo do botão
    borderRadius: 5 // Borda arredondada
  },
  buttonReset: {
    color: 'black',
    padding: 5,
    backgroundColor: Themes.COLORS.AMARELO_IMPORTANTE, // Cor de fundo do botão
    borderRadius: 5 // Borda arredondada
  },
  buttonTextSenha: {
    color: 'black' // Cor do texto do botão
  },
  buttonText: {
    color: 'black' // Cor do texto do botão
  }
})

export default Styles
