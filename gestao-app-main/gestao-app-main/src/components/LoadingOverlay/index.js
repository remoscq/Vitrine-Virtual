import React from 'react'
import PropTypes from 'prop-types'
import Theme from '../../constants/Themes'

import { Block } from 'galio-framework'
import { If } from '../Conditional'
import { StyleSheet, ActivityIndicator } from 'react-native'
import { transparentize } from 'polished'

const LoadingOverlay = ({ visible }) => {
  return (
    <If condition={visible}>
      <Block style={styles.loading}>
        <ActivityIndicator
          size={'large'}
          color={Theme.COLORS.AMARELO_PADRAO}
        />
      </Block>
    </If>
  )
}

const styles = StyleSheet.create({
  loading: {
    position: 'absolute',
    zIndex: 9999,
    backgroundColor: transparentize(0.15, Theme.COLORS.BACKGROUND),
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center'
  }
})

LoadingOverlay.propTypes = {
  visible: PropTypes.bool
}

export default LoadingOverlay
