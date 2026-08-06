import React from 'react'
import PropTypes from 'react-proptypes'
import Theme from '../../../constants/Themes'

import { SimpleButton, SimpleText } from './styles'
import { ActivityIndicator, Platform } from 'react-native'

const Button = ({
  children,
  width,
  loading,
  disabled,
  style,
  iconRight: IconRight,
  ...props
}) => {
  return (
    <SimpleButton
      activeOpacity={0.85}
      disabled={disabled || loading}
      style={{ width, ...style }}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          size={Platform.OS === 'ios' ? 'large' : 40}
          color={Theme.COLORS.WHITE}
        />
      ) : (
        <SimpleText numberOfLines={1}>{children}</SimpleText>
      )}

      {IconRight && <IconRight />}
    </SimpleButton>
  )
}

Button.propTypes = {
  children: PropTypes.any,
  width: PropTypes.any,
  loading: PropTypes.bool,
  disabled: PropTypes.bool,
  style: PropTypes.object,
  iconRight: PropTypes.any
}

Button.defaultProps = {
  width: Theme.CONTAINER.CONTENT_WIDTH,
  loading: false,
  disabled: false,
  style: {}
}

export default Button
