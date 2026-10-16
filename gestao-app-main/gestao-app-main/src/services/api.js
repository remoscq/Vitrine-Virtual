import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getMessaging, getToken } from '@react-native-firebase/messaging'
import { API_URL_DEV, API_URL_PROD } from '@env'

import {
  Cache,
  cacheAdapterEnhancer,
  throttleAdapterEnhancer
} from 'axios-extensions'

const CACHE_DURATION = 1000 * 60 * 5 // 5 minutes

export const axiosCacheAdapter = new Cache({
  options: {
    ttl: CACHE_DURATION
  },
  max: 100
})

const enhacedAdapter = throttleAdapterEnhancer(
  cacheAdapterEnhancer(
    axios.defaults.adapter,
    {
      cacheFlag: 'useCache',
      enabledByDefault: false,
      defaultCache: axiosCacheAdapter
    }
  )
)

export const reloadStorageService = {
  execute: () => { },
  setCallback (reloadCallback) {
    this.execute = reloadCallback
  }
}

const http = axios.create({
  adapter: enhacedAdapter
})

// URL definida via variável de ambiente (.env)
// eslint-disable-next-line no-undef
const BASE_URL = __DEV__
  ? API_URL_DEV
  : API_URL_PROD

const api = axios.create({
  adapter: enhacedAdapter,
  baseURL: BASE_URL
})

const authorizationMiddleware = async (request) => {
  const [[, token], [, user]] = await AsyncStorage.multiGet([
    '@Uneb:token',
    '@Uneb:user'
  ])

  try {
    const fcmToken = await getToken(getMessaging())
    if (fcmToken) {
      request.headers['X-Device-Token'] = fcmToken
    }
  } catch (error) {
    console.warn('Erro ao obter FCM token no interceptor:', error)
  }

  if (token && user) {
    request.headers['Authorization'] = `Bearer ${token}`
  }
  return request
}

const refreshTokenMiddleware = async (error) => {
  if (error.response?.status === 401) {
    await AsyncStorage.multiRemove(['@Uneb:token', '@Uneb:user'])
    reloadStorageService.execute()
  }

  return Promise.reject(error)
}

api.interceptors.request.use(authorizationMiddleware)
api.interceptors.response.use((res) => res, refreshTokenMiddleware)

export { api, http }
