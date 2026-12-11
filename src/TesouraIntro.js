// Abertura: a tesoura passa "cortando" e o nome da empresa vai aparecendo atrás dela.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { NATIVE } from './shared';

const ASPECTO = 2.75; // proporção do logo (largura / altura)
const T = 84; // tamanho da tesoura

// Metade da tesoura (lâmina + argola). O pivô fica no centro da caixa, então a rotação abre/fecha a lâmina.
function Lamina({ inferior }) {
  const y = (v) => (inferior ? 64 - v : v);
  return (
    <Svg width={T} height={T} viewBox="0 0 64 64">
      {/* lâmina apontando para a direita (sentido do corte) */}
      <Path d={`M30 ${y(32)} Q46 ${y(22)} 62 ${y(31)} L31 ${y(35)} Z`} fill="#ffffff" />
      {/* haste até a argola */}
      <Path d={`M31 ${y(32)} L17 ${y(23)}`} stroke="#ffffff" strokeWidth={3.2} strokeLinecap="round" />
      {/* argola */}
      <Circle cx={11} cy={y(19)} r={7.5} stroke="#ffffff" strokeWidth={3.2} fill="none" />
    </Svg>
  );
}

export default function TesouraIntro({ onFim }) {
  const { width } = useWindowDimensions();
  const W = Math.min(380, width * 0.72);
  const H = W / ASPECTO;

  const p = useRef(new Animated.Value(0)).current; // progresso do corte 0 → 1
  const corte = useRef(new Animated.Value(0)).current; // abre/fecha das lâminas
  const fimTesoura = useRef(new Animated.Value(0)).current; // tesoura sai de cena
  const brilho = useRef(new Animated.Value(0)).current; // "pop" do logo no final

  useEffect(() => {
    const tic = Animated.loop(
      Animated.sequence([
        Animated.timing(corte, { toValue: 1, duration: 130, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }),
        Animated.timing(corte, { toValue: 0, duration: 130, easing: Easing.in(Easing.quad), useNativeDriver: NATIVE }),
      ])
    );
    tic.start();
    Animated.sequence([
      Animated.delay(150),
      Animated.timing(p, { toValue: 1, duration: 1700, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }),
    ]).start(() => {
      tic.stop();
      Animated.parallel([
        Animated.timing(corte, { toValue: 0.35, duration: 120, useNativeDriver: NATIVE }),
        Animated.timing(fimTesoura, { toValue: 1, duration: 520, easing: Easing.in(Easing.cubic), useNativeDriver: NATIVE }),
        Animated.sequence([
          Animated.timing(brilho, { toValue: 1, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }),
          Animated.timing(brilho, { toValue: 0, duration: 380, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE }),
        ]),
      ]).start();
      setTimeout(() => onFim && onFim(), 280);
    });
    return () => tic.stop();
  }, []);

  const largura = p.interpolate({ inputRange: [0, 1], outputRange: [0, W] });
  const xTesoura = p.interpolate({ inputRange: [0, 1], outputRange: [-T / 2 - 40, W - T / 2] });
  const anguloSup = corte.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-22deg'] });
  const anguloInf = corte.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '22deg'] });

  return (
    <View style={{ width: W, height: H, alignItems: 'flex-start', justifyContent: 'center' }}>
      {/* linha tracejada: o caminho que a tesoura ainda vai cortar */}
      <Animated.View
        style={{
          position: 'absolute',
          top: H / 2,
          left: largura,
          right: 0,
          borderTopWidth: 1.5,
          borderStyle: 'dashed',
          borderColor: 'rgba(255,255,255,0.35)',
        }}
      />

      {/* o nome aparece só até onde a tesoura já passou */}
      <Animated.View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          height: H,
          width: largura,
          overflow: 'hidden',
          transform: [{ scale: brilho.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) }],
        }}
      >
        <Image source={require('../assets/logo-branco.png')} style={{ width: W, height: H }} resizeMode="contain" />
      </Animated.View>

      {/* tesoura */}
      <Animated.View
        style={{
          position: 'absolute',
          top: H / 2 - T / 2,
          left: xTesoura,
          width: T,
          height: T,
          opacity: fimTesoura.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
          transform: [
            { translateX: fimTesoura.interpolate({ inputRange: [0, 1], outputRange: [0, 90] }) },
            { rotate: fimTesoura.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-25deg'] }) },
          ],
        }}
      >
        <Animated.View style={{ position: 'absolute', width: T, height: T, transform: [{ rotate: anguloSup }] }}>
          <Lamina />
        </Animated.View>
        <Animated.View style={{ position: 'absolute', width: T, height: T, transform: [{ rotate: anguloInf }] }}>
          <Lamina inferior />
        </Animated.View>
        {/* parafuso central */}
        <View style={{ position: 'absolute', left: T / 2 - 3.5, top: T / 2 - 3.5, width: 7, height: 7, borderRadius: 4, backgroundColor: '#9a9a9a', borderWidth: 1.5, borderColor: '#ffffff' }} />
      </Animated.View>
    </View>
  );
}
