import React from 'react'

import { Formik } from 'formik'
import { Block } from '../../components/UI'
import { Image, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity } from 'react-native'
import Input from '../../components/Form/Input'
import { useAuth } from '../../hooks/auth'
import Header from '../../components/Header'
import NormalButton from '../../components/NormalButton'
import Theme from '../../constants/Themes'
import * as Yup from 'yup'

const Login = ({ navigation }) => {
  const { signIn } = useAuth()
  const [isLoading, setIsLoading] = React.useState(false)
  const onLogin = React.useCallback(async (data) => {
    try {
      setIsLoading(true)
      await signIn(data)
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoading(false)
    }
  }, [signIn])

  const schema = Yup.object().shape({
    login: Yup.string().required('Email obrigatório').email('Digite um e-mail válido'),
    password: Yup.string()
      .required('A senha é obrigatória')
  })

  return (
    <>
      <Header
        showBackButton={false}
        style={{
          borderBottomLeftRadius: 200
        }}
      />

      <KeyboardAvoidingView
        enabled
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={10}
        style={{ flex: 1, alignItems: 'center' }}>

        <Image style={{ width: 100, height: 100, marginTop: 12 }} source={require('../../../assets/logo.png')} />
        <Text style={{ color: Theme.COLORS.AMARELO_PADRAO }}>Vitrine Virtual</Text>

        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <Block style={{ flex: 1, alignItems: 'center' }}>
            <Formik
              initialValues={{ login: '', password: '' }}
              onSubmit={onLogin}
              validationSchema={schema}
            >
              {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                <Block>
                  <Input
                    value={values.login}
                    onChangeText={handleChange('login')}
                    onBlur={handleBlur('login')}
                    label='E-mail'
                    errors={errors.login}
                    touched={touched.login}
                    style={{ marginTop: 18 }}
                  />
                  <Input
                    value={values.password}
                    onChangeText={handleChange('password')}
                    onBlur={handleBlur('password')}
                    label='Senha'
                    secureTextEntry={true}
                    errors={errors.password}
                    touched={touched.password}
                  />

                  <Block row bottom>
                    <TouchableOpacity
                      style={{ width: '50%' }}
                      onPress={() => navigation.navigate('forgot-password')}
                    >
                      <Text style={{ textAlign: 'right' }}>
                        Esqueci a minha senha
                      </Text>
                    </TouchableOpacity>
                  </Block>

                  <NormalButton style={{ marginTop: 20 }} marginBottom={12} onPress={handleSubmit} title="ENTRAR" loading={isLoading} />
                  <NormalButton
                    onPress={() => navigation.navigate('company-signup')}
                    title="CRIAR MINHA CONTA"
                    backgroundColor={Theme.COLORS.WHITE}
                    textColor={Theme.COLORS.AMARELO_PADRAO}
                    style={{
                      borderWidth: 2,
                      borderColor: Theme.COLORS.AMARELO_PADRAO
                    }}
                  />
                </Block>

              )}
            </Formik>
          </Block>
        </ScrollView>

      </KeyboardAvoidingView>

    </>

  )
}

export default Login
