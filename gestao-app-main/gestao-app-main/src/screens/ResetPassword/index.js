import Styles from '../ProductService/ProductServiceForm/styles'
import { Formik } from 'formik'
import { ScrollView } from 'react-native'
import { Block } from '../../components/UI'
import React, { useState } from 'react'
import * as Yup from 'yup'
import { api } from '../../services/api'
import Toast from 'react-native-toast-message'
import { getResponseError } from '../../utils/Laravel'
import NormalButton from '../../components/NormalButton'
import Input from '../../components/Form/Input'
import { useAuth } from '../../hooks/auth'
import Header from '../../components/Header'

const ResetPassword = () => {
  const [isLoading, setIsLoading] = useState(false)
  const formRef = React.useRef()

  const { signOut } = useAuth()

  const checkPasswords = {
    is: (val) => Boolean(val),
    then: () => Yup.string().required('Campo Obrigatório'),
    otherwise: () => Yup.string()
  }

  const ChangePasswordSchema = Yup.object().shape({
    password_current: Yup.string().required('Informe a senha atual'),
    password: Yup.string().when('password_current', checkPasswords),
    password_confirmation: Yup.string()
      .when('password_current', checkPasswords)
      .oneOf([Yup.ref('password'), undefined], 'As senhas não coicidem')
  })

  const handleSubmit = React.useCallback(
    async (data) => {
      try {
        setIsLoading(true)

        await api.post('/auth/change_password', data)

        Toast.show({
          type: 'success',
          text1: 'Senha Resetada com Sucesso!',
          position: 'bottom'
        })
        await signOut()
      } catch (error) {
        console.log(error)

        Toast.show({
          type: 'error',
          text1: 'Algo deu errado!',
          text2: getResponseError(error),
          position: 'bottom'
        })
      } finally {
        setIsLoading(false)
      }
    }, [signOut])

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <Header
        showBackButton={false}
        title={'Alterar Senha'}
      />

      <Block style={{ flex: 1, alignItems: 'center', marginTop: 24 }}>
        <Formik
          innerRef={formRef}
          style={Styles.container}
          initialValues={{
            password_current: '',
            password: '',
            password_confirmation: ''
          }}
          validationSchema={ChangePasswordSchema}
          onSubmit={handleSubmit}
        >
          {(form) => (
            <>
              <Input
                name="password_current"
                label="Senha Atual"
                secureTextEntry
                placeholder=" "
                onBlur={form.handleBlur('password_current')}
                value={form.values.password_current}
                errors={form.errors.password_current}
                touched={form.touched.password_current}
                onChangeText={form.handleChange('password_current')}
              />
              <Input
                name="password"
                label="Nova Senha"
                secureTextEntry
                placeholder=" "
                onBlur={form.handleBlur('password')}
                value={form.values.password}
                errors={form.errors.password}
                touched={form.touched.password}
                onChangeText={form.handleChange('password')}
              />

              <Input
                name="password_confirmation"
                label="Confirmar Senha"
                secureTextEntry
                placeholder=" "
                onBlur={form.handleBlur('password_confirmation')}
                value={form.values.password_confirmation}
                errors={form.errors.password_confirmation}
                touched={form.touched.password_confirmation}
                onChangeText={form.handleChange('password_confirmation')}
              />

              <NormalButton
                onPress={() => form.handleSubmit()}
                loading={isLoading}
                title='Alterar'
                width='85%'
              />
            </>
          )}
        </Formik>
      </Block>
    </ScrollView>
  )
}

export default ResetPassword
