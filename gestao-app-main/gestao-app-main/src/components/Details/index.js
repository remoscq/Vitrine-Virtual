import React from 'react'
import Style from './styles'
import { Block, Text } from 'galio-framework'
import {
  Image,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Linking, ToastAndroid, Alert
} from 'react-native'
import { XCircle, WhatsappLogo, ChatsTeardrop, InstagramLogo } from 'phosphor-react-native'
import Theme from '../../constants/Themes'
import { Rating } from 'react-native-stock-star-rating'
import { Else, If } from '../Conditional'
import { centsToBRL } from '../../utils/TextMask'
import Button from '../Form/Button'
import * as Yup from 'yup'
import { Formik } from 'formik'
import Styles from '../../screens/ProductService/ProductServiceForm/styles'
import { RatingInput } from 'react-native-stock-star-rating/index'
import { api } from '../../services/api'
import { useAuth } from '../../hooks/auth'
import NormalButton from '../NormalButton'
import Toast from 'react-native-toast-message'
import { getResponseError } from '../../utils/Laravel'
import LoadingOverlay from '../LoadingOverlay'

// // esse Component detalhes creio que pode ser colocado como Screen
// já a parte das estrelas vou criar um Component mesmo creio que fica mais lógico

const Details = ({
  itemSelecionado,
  onClose = () => {},
  navigation
}) => {
  /**
   * 1 - O retorno da data vem com os comentários, id de quem comentou, rate, e text,
   * falta o nome de quem comentou: Pegar direto na hora de salvar e ja vir junto ou
   * pegar pelo id
   *
   * 2 - Criar um componente para comentários que receba os parametros e depois interar sobre eles
   * mostrando apenas uma quantidade e depois descobrindo o restante caso precise
   *
   * 3 vamos colocar a data do comentário?
   */

  const formRef = React.useRef()

  const [showForm, setShowForm] = React.useState(false)
  const [commentLoading, setCommentLoading] = React.useState(false)
  const { user } = useAuth()
  const [isLoading, setIsLoading] = React.useState(false)

  const handleWhatsAppPress = () => {
    if (itemSelecionado?.company?.cel_phone) {
      const url = `https://api.whatsapp.com/send?phone=+55${itemSelecionado?.company?.cel_phone}&text=Oi, vi o seu anúcio no app Vitrine Virtual!`
      Linking.openURL(url).catch(() => {
        console.log('não foi possível abrir o whats', '+55' + itemSelecionado?.company?.cel_phone)
      })
    }
  }

  const handleInstagramPress = () => {
    if (itemSelecionado?.company?.instagram) {
      const urlInsta = `instagram://user?username=${itemSelecionado?.company?.instagram}&text=Oi, vi o seu anúcio no app Vitrine Virtual!`
      Linking.openURL(urlInsta).catch(() => {
        Linking.openURL(`https://www.instagram.com/${itemSelecionado?.company?.instagram}/`).catch(() => {
          console.log('erro ao abrir o insta')
        })
      })
    }
  }

  const schema = Yup.object().shape({
    text: Yup.string().required('Informe o seu comentário.')
  })

  const handleSubmit = React.useCallback(async (data) => {
    try {
      setCommentLoading(true)

      const { data: response } = await api.post(`products-services/${itemSelecionado?.id}/comment`, data)

      itemSelecionado.comments = response
      formRef?.current?.resetForm()
      ToastAndroid.showWithGravity(
        'Avaliação registrada!',
        ToastAndroid.LONG,
        ToastAndroid.CENTER
      )
      setShowForm(false)
    } catch (error) {
      ToastAndroid.showWithGravity(
        'Erro ao enviar avaliação.',
        ToastAndroid.SHORT,
        ToastAndroid.CENTER
      )
    } finally {
      setCommentLoading(false)
    }
  }, [itemSelecionado])

  const handleEdit = React.useCallback(() => {
    onClose()
    const product = itemSelecionado
    delete product.comments
    delete product.company
    delete product.category

    product.value = product.value / 100
    product.quantity = String(product.quantity)

    navigation.navigate('Product-Service-Form', { product })
  }, [onClose, itemSelecionado, navigation])

  const handleDelete = React.useCallback(async () => {
    Alert.alert('Excluir Propaganda', 'Deseja realmente excluir o produto/serviço?', [
      { text: 'Voltar', onPress: () => {} },
      {
        text: 'Sim, excluir',
        onPress: () => {
          setIsLoading(true)

          api
            .delete(`products-services/${itemSelecionado?.id}`)
            .then(() => {
              ToastAndroid.showWithGravity(
                'Excluído!',
                ToastAndroid.LONG,
                ToastAndroid.CENTER
              )

              onClose(true)
            })
            .catch((error) => {
              Toast.show({
                type: 'error',
                text1: 'Algo deu errado!',
                text2: getResponseError(error),
                position: 'bottom'
              })
            })
            .finally(() => {
              setIsLoading(false)
            })
        }
      }
    ])
  }, [itemSelecionado, onClose])

  return (
    <Block style={Style.container}>
      <LoadingOverlay visible={isLoading} />

      <ScrollView>
        <If condition={itemSelecionado.img_url}>
          <Image style={Style.image} source={{ uri: itemSelecionado.img_url }} />
          <Else>
            <Image style={Style.image} source={require('../../../assets/product-service/sem-foto.jpg')} />
          </Else>
        </If>

        <Text style={Style.title}>{itemSelecionado.name} {centsToBRL(itemSelecionado.value)}</Text>
        <Block style={Style.rating}>
          <Rating
            stars={itemSelecionado.rating}
            color={Theme.COLORS.AMARELO_IMPORTANTE}
            style={Style.rating}
          />
          <Text style={Style.ratingText}>{'(' + itemSelecionado.rating + ')'}</Text>
        </Block>
        <Block style={Style.description}>
          <Text style={Style.subtitles}>
            Descrição:
          </Text>
          <Text>
            {itemSelecionado.description}
          </Text>
          <Text style={Style.subtitles}>
            Anunciante:
          </Text>
          <Text>
            {itemSelecionado?.company?.name}
          </Text>
          <Text style={Style.subtitles}>
            Cidade:
          </Text>
          <Text>
            {itemSelecionado?.city?.name} - {itemSelecionado?.state?.name}
          </Text>

          <If condition={itemSelecionado?.company?.id != user.companies[0]?.id && itemSelecionado?.company?.instagram}>
            <Block style={Style.blockButons}>
              <TouchableOpacity onPress={handleInstagramPress} style={Style.buttonChat}>
                <InstagramLogo size={32} weight="fill" color="#DD2A7B"/>
                <Text style={Style.textButton} >Instagram</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleWhatsAppPress} style={Style.buttonChat}>
                <WhatsappLogo size={32} weight="fill" color="#25D366" />
                <Text style={Style.textButton} >WhatsApp</Text>
              </TouchableOpacity>
            </Block>
            <Else>
              <Block row space="between">
                <TouchableOpacity
                  onPress={handleEdit}
                  style={Style.buttonEdit}
                >
                  <Text size={15} bold color={Theme.COLORS.WHITE}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleDelete}
                  style={Style.buttonDelete}
                >
                  <Text size={15} bold color={Theme.COLORS.WHITE}>Excluir</Text>
                </TouchableOpacity>
              </Block>
            </Else>
          </If>

          <Block>
            <Text style={Style.subtitles}>Comentarios</Text>
            {/* OBS.: Aqui vou usar FlatList para fazer a lista das mensagens
            tenho que ver uma forma de mostrar só algumas mensagens */}
            {itemSelecionado?.comments?.map((message, index) => (
              <Block key={`comment-${index}`}>
                <Rating
                  stars={message.rating}
                  color={Theme.COLORS.AMARELO_IMPORTANTE}
                  key={message.id}
                  size={15}
                />
                <Text
                style={{
                  borderBottomWidth: 0.5,
                  paddingBottom: 10
                }}
                key={index}>
                  {message.text}
                  </Text>
              </Block>
            ))}
            <If condition ={itemSelecionado?.comments?.length === 0}>
              <Text>Nenhum comentário ainda.</Text>
            </If>

          </Block>

          <If condition={!showForm && itemSelecionado?.company?.id != user.companies[0]?.id}>
            <Block style={{ marginTop: 16, marginBottom: 48 }}>
              <Formik
                innerRef={formRef}
                initialValues={{ text: '', rating: 3 }}
                validationSchema={schema}
                onSubmit={handleSubmit}
              >
                {(form) => (
                  <>
                    <Text muted>
                      Avalie com uma nota de 1 a 5.
                    </Text>

                    <Text muted>
                      Escolha quantas estrelas o produto/serviço merece.
                    </Text>
                    <RatingInput
                      rating={form.values.rating}
                      setRating={(value) => form.setFieldValue('rating', value)}
                      maxStars={5}
                    />

                    <TextInput
                      style={[Styles.input]}
                      onChangeText={form.handleChange('text')}
                      onBlur={() => {
                        form.handleBlur('text')
                      }}
                      value={form.values.name}
                      placeholder="Seu comentário..."
                    />
                    {
                      form.errors.text &&
                      <Text style={Styles.error}>{form.errors.text}</Text>
                    }

                    <NormalButton onPress={form.handleSubmit} title='Enviar' loading={commentLoading} />

                  </>
                )}
              </Formik>
            </Block>
          </If>

          <If condition={showForm && itemSelecionado?.company?.id == user.companies[0].id}>
            <Button onPress={() => setShowForm(true)}>
              <Block flex fluid row style={{ alignItems: 'center' }} space={'between'}>
                <ChatsTeardrop color={Theme.COLORS.WHITE} />
                <Block style={{ marginLeft: 8 }}>
                  <Text color={Theme.COLORS.WHITE}>Comentar</Text>
                </Block>
              </Block>
            </Button>
          </If>
        </Block>

      </ScrollView>
      <TouchableOpacity onPress={onClose} style={Style.buttonClose}>
        <XCircle size={32} weight="fill" color={Theme.COLORS.AMARELO_PADRAO} />
      </TouchableOpacity>
    </Block>
  )
}

export default Details
