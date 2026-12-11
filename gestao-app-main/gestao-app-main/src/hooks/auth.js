import React from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'

import { api, axiosCacheAdapter, reloadStorageService } from '../services/api'
import PropTypes from 'prop-types'
import Toast from 'react-native-toast-message'
import { getResponseError } from '../utils/Laravel'

const AuthContext = React.createContext({})

function useAuth () {
  const context = React.useContext(AuthContext)

  if (!context) {
    throw new Error('useContext must be used within an AuthProvider')
  }

  return context
}

const AuthProvider = ({ children }) => {
  const [authData, setAuthData] = React.useState({})
  const [loading, setLoading] = React.useState(true)

  const loadStoragedData = React.useCallback(
    async () => {
      try {
        const [[, token], [, user]] = await AsyncStorage.multiGet([
          '@Uneb:token',
          '@Uneb:user'
        ])

        if (token && user) {
          setAuthData({ token, user: JSON.parse(user) })
        } else {
          setAuthData({})
        }
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }, []
  )

  React.useEffect(
    () => {
      loadStoragedData()

      reloadStorageService.setCallback(loadStoragedData)

      return () => {
        setLoading(false)
      }
    }, [loadStoragedData]
  )

  const updateAuthData = React.useCallback(async (data) => {
    await AsyncStorage.multiSet([
      ['@Uneb:token', data.access_token],
      ['@Uneb:user', JSON.stringify(data.user)]
    ])

    setAuthData({ user: data.user })
  }, [])

  const signUp = React.useCallback(
    async (formData) => {
      // LEMBAR DE MUDAR A ROTA
      const { data } = await api.post('/stores/pre_registration', formData)
      updateAuthData(data)
    },
    [updateAuthData]
  )

  const signIn = React.useCallback(
    async ({ login, password }) => {
      const { data } = await api.post('/auth/login', { login, password })
        .catch((error) => {
          Toast.show({
            type: 'error',
            text1: 'Algo deu errado!',
            text2: getResponseError(error),
            position: 'bottom'
          })
        })
      updateAuthData(data)
    },
    [updateAuthData]
  )

  const signOut = React.useCallback(async () => {
    setLoading(true)
    try {
      await api.get('/auth/logout')
    } catch (error) {
      console.warn('Erro na API durante o logout (prosseguindo com limpeza local):', error)
    } finally {
      try {
        axiosCacheAdapter?.clear?.()
        await AsyncStorage.multiRemove([
          '@Uneb:token',
          '@Uneb:user'
        ])
      } catch (storageError) {
        console.error('Erro ao limpar dados locais no logout:', storageError)
      }
      setAuthData({})
      setLoading(false)
    }
  }, [])

  return (
        <AuthContext.Provider
            value={{
              user: authData.user,
              loading,
              signIn,
              signUp,
              signOut,
              updateAuthData
            }}>
            {children}
        </AuthContext.Provider>
  )
}

AuthProvider.propTypes = {
  children: PropTypes.node
}

export { useAuth, AuthProvider }
