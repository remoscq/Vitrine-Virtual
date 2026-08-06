import { Dimensions, Platform, PixelRatio } from 'react-native'

const { width, height } = Dimensions.get('window')

export default {
  COLORS: {
    BACKGROUND: '#F8F8FA',
    FOREGROUND: '#fff', /* '#f2f4f7', */
    TITLE: '#31383D',
    TEXT: '#41484C',
    BLACK: '#000000',
    INPUT_BOTTOM_LINE: '#D8D8D8',
    DEFAULT: '#DCDCDC',
    PRIMARY: '#17213C',
    GRAY: '#41484C',
    GRAY_SECONDARY: '#504f4e',
    PRIMARY_LIGHTEST: '#ef5a4b',
    LABEL: '#FE2472',
    INFO: '#004F9E',
    ERROR: '#F44336',
    SUCCESS: '#0aad41',
    WARNING: '#FF9800',
    MUTED: '#AAAAAA',
    DIVIDER: '#BDBDBD',
    INPUT: '#DCDCDC',
    ACTIVE: '#EA4338',
    BUTTON_COLOR: '#EA4338',
    PLACEHOLDER: '#FFF9C4',
    TOUCHABLE: '#004F9E',
    SWITCH_ON: '#EA4338',
    SWITCH_OFF: '#D4D9DD',
    GRADIENT_START: '#6B24AA',
    GRADIENT_END: '#AC2688',
    PRICE_COLOR: '#EAD5FB',
    BORDER_COLOR: '#E7E7E7',
    BLOCK: '#E7E7E7',
    CAPTION: '#4A4A4A',
    DARK_GREEN: '#198F21',
    WHITE: '#FFFFFF',
    PAGGUE_GREEN: '#16EF96',
    MUITO_GREEN: '#00e277',
    MUITO_PINK: '#FF1057',
    MUITO_YELLOW: '#FFC600',
    MUITO_PURPLE: '#BC0DFF',
    /* cores para adicionadas ideia para a paleta do projeto:
         #1b325f #9cc4e4 #e9f2f9 #3a89c9  #f26c4f #27539c */
    AZUL_PRINCIPAL: '#17378e',
    AZUL_SECUNDARIO: '#3168f9',
    AMARELO_IMPORTANTE: '#ffcb37',
    AMARELO_PADRAO: '#ed9121',
    AMARELO_SECUDARIO: '#a78420',
    VERMELHO: '#dc362e',
    AZUL_SEGUNDO: '#3a89c9',
    CINZA: '#9cc4e4',
    AREIA: '#e9f2f9'

  },
  SCREEN: {
    WIDTH: width,
    HEIGHT: height
  },
  CONTAINER: {
    PADDING: width * 0.085,
    CONTENT_WIDTH: width - width * 0.085 * 2, // width - paddingHorizontal,
    KEYBOARD_SPACEMENT: Platform.OS === 'ios' ? 'padding' : 'height'
  },

  pixels (pixels) {
    const screenWidth = width > 420 ? 420 : width

    // based on generic android scale
    const scale = screenWidth / 360

    let normalizedPixels = Math.round(
      PixelRatio.roundToNearestPixel(pixels * scale)
    )

    if (isNaN(normalizedPixels)) {
      console.warn(`getPixelSize(${pixels}) -> NaN | scale: ${scale} | normalized: ${normalizedPixels}`)
      normalizedPixels = 16
    }

    return Platform.select({
      ios: normalizedPixels,
      android: normalizedPixels - 2
    })
  }
}
