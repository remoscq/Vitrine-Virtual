import React from 'react'
import ToastMessage, { BaseToast } from 'react-native-toast-message'
import Themes from '../../constants/Themes'

const CustomToast = (props) => {
  const color = {
    success: Themes.COLORS.SUCCESS,
    error: Themes.COLORS.ERROR,
    info: Themes.COLORS.INFO
  }

  return (
        <BaseToast
        {...props} {...styles} style={{
          ...styles.container,
          borderLeftColor: color[props.type],
          backgroundColor: color[props.type]
        }}
            contentContainerStyle={{ paddingHorizontal: 16 }} onTrailingIconPress={props.hide}></BaseToast>
  )
}

const Config = {
  success: CustomToast,
  error: CustomToast,
  info: CustomToast
}

// eslint-disable-next-line react/display-name
const Toast = React.forwardRef((props, ref) => {
  return (
        <ToastMessage ref={ref} config={Config} autoHide={true} visibilityTime={5000}
        position={'top'} height={140} {...props} />
  )
})

const styles = {
  container: {
    height: 140,
    borderRadius: 12,
    
  },
  trailingIconContainerStyle: {
    position: 'absolute',
    top: 8,
    right: 8,
    borderRadius: 16,
    width: 24,
    height: 24,
    backgroundColor: Themes.COLORS.WHITE
  },
  text1Style: {
    fontSize: 22,
    fontFamily: 'Poppins-Bold',
    color: Themes.COLORS.WHITE
  },
  text2Style: {
    fontSize: 16,
    fontFamily: 'DM Sans',
    color: Themes.COLORS.WHITE,
    opacity: 0.85
  }
}

export default Toast
