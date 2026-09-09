import React from 'react'

import AuthRoutes from './auth.routes'
import { Block } from '../components/UI'
import { ActivityIndicator, Platform } from 'react-native'
import { useAuth } from '../hooks/auth'
import AdminRoutes from './admin.routes'
import CompanyRoutes from './company.routes'

const routes = {
  SUPER_ADMIN: AdminRoutes,
  COMPANY: CompanyRoutes
}

const Routes = () => {
  const { loading, user } = useAuth()

  const AppRoutes = React.useMemo(() => {
    return routes[user?.role]
  }, [user])

  if (loading) {
    return (
            <Block center middle style={{ flex: 1 }}>
                <ActivityIndicator
                    size={Platform.OS === 'ios' ? 'large' : 40}
                    color="#999"
                />
            </Block>
    )
  }

  return user && AppRoutes ? <AppRoutes/> : <AuthRoutes />
}

export default Routes
