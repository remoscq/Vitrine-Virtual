import React from 'react'
import PropTypes from 'react-proptypes'

import { StyleSheet } from 'react-native'
import { createIconSetFromIcoMoon } from 'react-native-vector-icons'

import phosphorConfig from './phosphor.json'

const BaseIcon = createIconSetFromIcoMoon(
  phosphorConfig,
  'Phosphor',
  'Phosphor.ttf'
)

export const PhosporIcon = ({ name, size, style, ...props }) => {
  const boxStyle = StyleSheet.compose({ width: size, height: size * 1.25 }, style)
  return (
        <BaseIcon
            name={name}
            size={size}
            style={StyleSheet.compose(styles.icon, boxStyle)}
            {...props}
        />
  )
}

export const createIcon = (name, params = {}) => function Icon ({ ...props }) {
  return (
        <PhosporIcon name={name} {...params} {...props} />
  )
}

const styles = StyleSheet.create({
  icon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center'
  }
})

PhosporIcon.defaultProps = {
  style: {},
  size: 28
}

PhosporIcon.propTypes = {
  name: PropTypes.string.isRequired,
  style: PropTypes.object,
  size: PropTypes.number
}

export default PhosporIcon
