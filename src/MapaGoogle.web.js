import React from 'react';
import { View } from 'react-native';
import { salao } from './data';

// Web: mapa do Google Maps incorporado (iframe), sem precisar de chave de API.
export default function MapaGoogle({ style, altura = 320 }) {
  return (
    <View style={[{ height: altura, overflow: 'hidden' }, style]}>
      <iframe
        title="Mapa do Nei Cabeleireiros no Google Maps"
        src={salao.mapaEmbed}
        style={{ border: 0, width: '100%', height: '100%' }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </View>
  );
}
