import React from 'react'
import { TouchableOpacity, Text } from 'react-native';

/* eu vi que tem o proprios Phosphoricon no projeto, mas estava em outra linha de
raciocinio e não quiz quebrar */
import {Icon} from 'phosphor-react-native'

const Button = ({ onPress, title, icon, type }) => {
    const buttonStyles = {
      common: {
        backgroundColor: '#e0e0e0',
        // outros estilos específicos para o botão comum
      },
      primary: {
        backgroundColor: '#007bff',
        // outros estilos específicos para o botão principal
      },
    };

    const iconStyles = {
      common: {
        color: '#000000',
        // outros estilos específicos para o ícone no botão comum
      },
      primary: {
        color: '#ffffff',
        // outros estilos específicos para o ícone no botão principal
      },
    };

    return (
      <TouchableOpacity
        style={[buttonStyles[type], { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: 5 }]}
        onPress={onPress}
      >
        {icon && <Icon name={Icon.icon} size={20} style={iconStyles[type]} />}
        <Text style={{ marginLeft: icon ? 5 : 0, color: type === 'primary' ? '#ffffff' : '#000000' }}>{title}</Text>
      </TouchableOpacity>
    );
  };


export default Button;