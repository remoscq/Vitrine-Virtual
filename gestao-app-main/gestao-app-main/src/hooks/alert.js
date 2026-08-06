import React from 'react'

import PropTypes from 'prop-types'
import AwesomeAlert from 'react-native-awesome-alerts'
import Theme from '../constants/Themes'
import { StyleSheet } from 'react-native'

/**
 * @see https://github.com/rishabhbhatia/react-native-awesome-alerts
 *
 * @param show bool
 * @param animatedValue number
 * @param useNativeDriver bool
 * @param showProgress bool
 * @param title string
 * @param message string
 * @param closeOnTouchOutside bool
 * @param closeOnHardwareBackPress bool
 * @param showCancelButton bool
 * @param showConfirmButton bool
 * @param cancelText string
 * @param confirmText string
 * @param onCancelPressed func
 * @param onConfirmPressed func
 * @param onDismiss func
 * @param customView object
 * @param modalProps object
 * @param confirmButtonTestID string
 * @param cancelButtonTestID string
 *
 * @param alertContainerStyle object
 * @param overlayStyle object
 * @param progressSize object
 * @param progressColor object
 * @param contentContainerStyle object
 * @param contentStyle object
 * @param titleStyle object
 * @param messageStyle object
 * @param actionContainerStyle object
 * @param cancelButtonColor string
 * @param confirmButtonColor string
 * @param cancelButtonStyle object
 * @param cancelButtonTextStyle object
 * @param confirmButtonStyle object
 * @param confirmButtonTextStyle objec
 */
const defaultOptions = {
  title: '',
  message: '',
  closeOnTouchOutside: true,
  closeOnHardwareBackPress: true,
  showCancelButton: false,
  showConfirmButton: false,
  cancelText: 'Cancelar',
  confirmText: 'Confirmar',
  cancelButtonColor: Theme.COLORS.GRAY,
  confirmButtonColor: Theme.COLORS.AZUL_PRINCIPAL,
  onCancelPressed: () => {},
  onConfirmPressed: () => {},
  onDismiss: () => {},
  onClose: () => {},
  onCancelOrDismiss: () => {}
}

const AlertContext = React.createContext({})

function useAlert () {
  const context = React.useContext(AlertContext)

  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider')
  }

  return context
}

function withAlert (Component) {
  const AlertWrapper = (props) => {
    const alert = useAlert()
    return <Component alert={alert} {...props} />
  }

  AlertWrapper.displayName = Component.displayName || 'AlertWrapper'

  return AlertWrapper
}

const AlertProvider = ({ children }) => {
  const [isOpen, setIsOpen] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)

  const [options, setOptions] = React.useState({ ...defaultOptions })

  const toggleLoading = React.useCallback((status) => {
    setIsLoading((loading) => (status !== undefined ? status : !loading))
  }, [])

  const close = React.useCallback(() => {
    setIsOpen(false)
    setIsLoading(false)
    setOptions({ ...defaultOptions })
  }, [])

  const open = React.useCallback(
    (alertProps) => {
      close()
      setIsOpen(true)
      setOptions((state) => ({ ...state, ...alertProps }))
    },
    [close]
  )

  return (
    <AlertContext.Provider value={{ open, close, toggleLoading }}>
      {children}
      <AwesomeAlert
        {...options}
        show={isOpen}
        showProgress={isLoading}
        titleStyle={[styles.text]}
        messageStyle={[styles.message]}
        cancelButtonStyle={[styles.button]}
        confirmButtonStyle={[styles.button]}
        cancelButtonTextStyle={[styles.text]}
        confirmButtonTextStyle={[styles.text]}
        onCancelPressed={() => {
          setIsOpen(false)
          options.onClose()
          options.onCancelPressed()
          options.onCancelOrDismiss()
          close()
        }}
        onDismiss={() => {
          setIsOpen(false)
          options.onClose()
          options.onDismiss()
          options.onCancelOrDismiss()
          close()
        }}
        onConfirmPressed={() => {
          setIsOpen(false)
          options.onClose()
          options.onConfirmPressed()
          close()
        }}
      />
    </AlertContext.Provider>
  )
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 2,
    paddingHorizontal: 24,
    paddingVertical: 6
  },
  text: {
    fontFamily: 'Poppins-Medium',
    textAlign: 'center'
  },
  message: {
    textAlign: 'center',
    fontFamily: 'Poppins-Medium'
  }
})

AlertProvider.propTypes = {
  children: PropTypes.any
}

export { useAlert, withAlert, AlertProvider }
