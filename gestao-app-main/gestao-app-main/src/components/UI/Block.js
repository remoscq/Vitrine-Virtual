import React from 'react';
import { View } from 'react-native';

// Substitui o <Block> do galio-framework (AT-019).
// Implementa só as props que o app realmente usa hoje — se precisar de mais
// alguma (ex: top, left, right), adicione seguindo o mesmo padrão do galio.
const SPACE_MAP = {
  between: 'space-between',
  around: 'space-around',
  evenly: 'space-evenly'
};

const CARD_STYLE = {
  borderRadius: 3,
  backgroundColor: '#FFFFFF',
  shadowColor: 'black',
  shadowOffset: { width: 0, height: 2 },
  shadowRadius: 6,
  shadowOpacity: 0.1,
  elevation: 2
};

const Block = ({
  row,
  center,
  middle,
  bottom,
  flex,
  fluid,
  card,
  space,
  width,
  style,
  children,
  ...rest
}) => {
  const computedStyle = [
    flex ? { flex: typeof flex === 'number' ? flex : 1 } : null,
    row ? { flexDirection: 'row' } : null,
    center ? { alignItems: 'center', justifyContent: 'center' } : null,
    middle ? { alignItems: 'center' } : null,
    bottom ? { justifyContent: 'flex-end' } : null,
    fluid ? { width: '100%' } : null,
    card ? CARD_STYLE : null,
    space ? { justifyContent: SPACE_MAP[space] || space } : null,
    width != null ? { width } : null,
    style
  ];

  return (
    <View style={computedStyle} {...rest}>
      {children}
    </View>
  );
};

export default Block;
