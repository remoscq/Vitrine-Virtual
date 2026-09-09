import React from 'react';
import { Text as RNText } from 'react-native';

// Substitui o <Text> do galio-framework (AT-019).
// Implementa só as props que o app realmente usa hoje.
const MUTED_COLOR = '#9A9A9A';

const Text = ({
  size,
  color,
  bold,
  muted,
  type,
  style,
  children,
  ...rest
}) => {
  const computedStyle = [
    size ? { fontSize: size } : null,
    color ? { color } : null,
    (bold || type === 'bold') ? { fontWeight: 'bold' } : null,
    muted ? { color: MUTED_COLOR } : null,
    style
  ];

  return (
    <RNText style={computedStyle} {...rest}>
      {children}
    </RNText>
  );
};

export default Text;
