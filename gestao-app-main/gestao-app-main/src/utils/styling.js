import { Image } from 'react-native'

const GRID_COLUMNS = 12

export const space = (number) => {
  return 8 * number
}

export const image = {
  autoHeight(picture, { width: visibleWidth }) {
    const { width, height } = Image.resolveAssetSource(picture)
    return {
      flex: 1,
      width: visibleWidth,
      height: (visibleWidth / width) * height,
      resizeMode: 'cover'
    }
  }
}

export const grid = {
  one: {
    flex: 1
  },

  row: {
    flexDirection: 'row'
  },

  column: {
    flexDirection: 'column'
  },

  grow: {
    flexGrow: 1
  },

  wrap: {
    flexWrap: 'wrap'
  },

  fluid: {
    width: '100%'
  },

  middle: {
    alignItems: 'center',
    justifyContent: 'center'
  },

  center: {
    alignItems: 'center',
    alignSelf: 'center'
  },

  left: {
    alignItems: 'flex-start'
  },

  right: {
    alignItems: 'flex-end'
  },

  top: {
    alignItems: 'flex-start',
    alignSelf: 'flex-start'
  },

  bottom: {
    alignItems: 'flex-end',
    alignSelf: 'flex-end'
  },

  col: (number = GRID_COLUMNS, gap = 0) => {
    return {
      width: `${(100 / GRID_COLUMNS) * number - space(gap / 2)}%`
    }
  }
}

export const spacing = {
  p: (number) => ({
    paddingVertical: space(number),
    paddingHorizontal: space(number)
  }),
  px: (number) => ({
    paddingHorizontal: space(number)
  }),
  py: (number) => ({
    paddingVertical: space(number)
  }),
  pt: (number) => ({
    paddingTop: space(number)
  }),
  pb: (number) => ({
    paddingBottom: space(number)
  }),
  pr: (number) => ({
    paddingRight: space(number)
  }),
  pl: (number) => ({
    paddingLeft: space(number)
  }),
  m: (number) => ({
    margin: space(number)
  }),
  mx: (number) => ({
    marginHorizontal: space(number)
  }),
  my: (number) => ({
    marginVertical: space(number)
  }),
  mt: (number) => ({
    marginTop: space(number)
  }),
  mb: (number) => ({
    marginBottom: space(number)
  }),
  mr: (number) => ({
    marginRight: space(number)
  }),
  ml: (number) => ({
    marginLeft: space(number)
  })
}
