import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'
import messaging from '@react-native-firebase/messaging'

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

const api = axios.create({
  adapter: enhacedAdapter,
  // eslint-disable-next-line no-undef
  baseURL: __DEV__
    ? 'https://6f8f-2804-7d74-ad-2b00-dc45-68c7-8085-fb2f.ngrok-free.app/api'
    : 'https://256ipy9dy6.execute-api.us-east-1.amazonaws.com/api'
})

const authorizationMiddleware = async (request) => {
  const [[, token], [, user]] = await AsyncStorage.multiGet([
    '@Uneb:token',
    '@Uneb:user'
  ])

  request.headers.common['X-Device-Token'] = await messaging().getToken()

  if (token && user) {
    request.headers.common['Authorization'] = `Bearer ${token}`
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
