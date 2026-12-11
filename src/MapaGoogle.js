import React from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';
import { salao } from './data';

// Android / iOS: o mesmo mapa do Google Maps dentro de um WebView.
export default function MapaGoogle({ style, altura = 320 }) {
  const html = `<html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0"><iframe src="${salao.mapaEmbed}" style="border:0;width:100%;height:100%" allowfullscreen></iframe></body></html>`;
  return (
    <View style={[{ height: altura, overflow: 'hidden' }, style]}>
      <WebView originWhitelist={['*']} source={{ html }} style={{ flex: 1 }} scrollEnabled={false} />
    </View>
  );
}
