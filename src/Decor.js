// Elementos decorativos: textura de fundo, ilustrações em traço, palavras gigantes vazadas e faixa animada.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Path, Pattern, Rect, Text as SvgText } from 'react-native-svg';
import { cores as C } from './data';
import { NATIVE } from './shared';
import { F } from './tema';

let contador = 0;

/* Textura de pontinhos cobrindo o fundo da seção */
export function Textura({ cor = C.preto, opacidade = 0.07, espaco = 16, raio = 1.1 }) {
  const id = useRef(`tx${++contador}`).current;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id={id} x="0" y="0" width={espaco} height={espaco} patternUnits="userSpaceOnUse">
            <Circle cx={espaco / 2} cy={espaco / 2} r={raio} fill={cor} fillOpacity={opacidade} />
          </Pattern>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/* Palavra gigante só com o contorno (fica atrás do conteúdo) */
export function TextoGigante({ texto, tamanho = 220, cor = C.preto, opacidade = 0.07, style }) {
  const largura = Math.ceil(texto.length * tamanho * 0.62) + 20;
  const altura = Math.ceil(tamanho * 1.1);
  return (
    <View pointerEvents="none" style={[{ position: 'absolute' }, style]}>
      <Svg width={largura} height={altura}>
        <SvgText
          x="4"
          y={tamanho * 0.86}
          fontSize={tamanho}
          fontFamily={F.titulo}
          fill="none"
          stroke={cor}
          strokeOpacity={opacidade}
          strokeWidth={1.6}
        >
          {texto}
        </SvgText>
      </Svg>
    </View>
  );
}

/* Ilustrações em traço fino */
const base = (size, cor, largura = 1.8) => ({
  width: size,
  height: size,
  viewBox: '0 0 120 120',
  fill: 'none',
  stroke: cor,
  strokeWidth: largura,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
});

export function TesouraTraco({ size = 140, cor = C.preto }) {
  return (
    <Svg {...base(size, cor)}>
      <Path d="M58 62 Q80 30 108 12 Q90 40 64 66 Z" />
      <Path d="M58 58 Q92 48 114 50 Q86 60 62 64 Z" />
      <Path d="M57 63 L38 77" />
      <Circle cx={28} cy={86} r={13} />
      <Path d="M60 65 L55 90" />
      <Circle cx={52} cy={102} r={11} />
      <Circle cx={60} cy={62} r={2.6} />
    </Svg>
  );
}

export function PenteTraco({ size = 140, cor = C.preto }) {
  const dentes = [];
  for (let x = 16; x <= 104; x += 8) dentes.push(<Path key={x} d={`M${x} 58 L${x} ${x % 16 === 0 ? 92 : 84}`} />);
  return (
    <Svg {...base(size, cor)}>
      <Path d="M8 40 Q60 30 112 40 L112 58 L8 58 Z" />
      {dentes}
    </Svg>
  );
}

export function MechasTraco({ size = 140, cor = C.preto }) {
  return (
    <Svg {...base(size, cor, 1.6)}>
      <Path d="M34 6 C54 34 18 62 38 90 C46 102 40 112 36 116" />
      <Path d="M50 6 C70 34 34 62 54 90 C62 102 56 112 52 116" />
      <Path d="M66 6 C86 34 50 62 70 90 C78 102 72 112 68 116" />
      <Path d="M82 6 C102 34 66 62 86 90 C94 102 88 112 84 116" />
    </Svg>
  );
}

export function BrilhoTraco({ size = 60, cor = C.preto }) {
  return (
    <Svg {...base(size, cor)}>
      <Path d="M60 14 L67 53 L106 60 L67 67 L60 106 L53 67 L14 60 L53 53 Z" />
    </Svg>
  );
}

/* Flutua e gira devagar, sem chamar atenção */
export function Flutuante({ children, style, amplitude = 12, giro = 6, duracao = 6000, atraso = 0 }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: duracao, delay: atraso, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
        Animated.timing(v, { toValue: 0, duration: duracao, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        { position: 'absolute' },
        style,
        {
          transform: [
            { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -amplitude] }) },
            { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${giro}deg`] }) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

/* Faixa preta com os serviços passando sem parar */
export function Faixa({ itens, altura = 64, tamanho = 26, velocidade = 40 }) {
  const [largura, setLargura] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!largura) return;
    x.setValue(0);
    const anim = Animated.loop(
      Animated.timing(x, { toValue: -largura, duration: (largura / velocidade) * 1000, easing: Easing.linear, useNativeDriver: NATIVE })
    );
    anim.start();
    return () => anim.stop();
  }, [largura]);
  const grupo = (chave, medir) => (
    <View key={chave} style={st.grupo} onLayout={medir ? (e) => setLargura(e.nativeEvent.layout.width) : undefined}>
      {itens.map((t, i) => (
        <View key={i} style={st.item}>
          <Text style={[st.txt, { fontSize: tamanho }, i % 2 === 1 && st.txtItalico]}>{t}</Text>
          <Text style={[st.sep, { fontSize: tamanho * 0.6 }]}>✂</Text>
        </View>
      ))}
    </View>
  );
  return (
    <View style={[st.faixa, { height: altura }]}>
      <Animated.View style={{ flexDirection: 'row', transform: [{ translateX: x }] }}>
        {grupo('a', true)}
        {grupo('b')}
        {grupo('c')}
      </Animated.View>
    </View>
  );
}

const st = StyleSheet.create({
  faixa: { backgroundColor: C.preto, overflow: 'hidden', justifyContent: 'center' },
  grupo: { flexDirection: 'row', alignItems: 'center' },
  item: { flexDirection: 'row', alignItems: 'center' },
  txt: { fontFamily: F.titulo, color: C.branco, paddingHorizontal: 22 },
  txtItalico: { fontFamily: F.italico, color: '#cfcfcf' },
  sep: { color: '#8a8a8a' },
});
