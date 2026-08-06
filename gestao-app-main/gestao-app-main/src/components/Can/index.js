import React, { useMemo } from 'react'

import PropTypes from 'prop-types'

import { useAuth } from '@/hooks/auth'

export const can = (user, perform) => {
  return user?.permissions?.includes?.(perform)
}

const Can = ({ perform, children }) => {
  const { user } = useAuth()

  const hasPermission = useMemo(() => can(user, perform), [user, perform])

  return hasPermission ? children : <></>
}

Can.propTypes = {
  perform: PropTypes.string.isRequired,
  children: PropTypes.any.isRequired
}

export default Can