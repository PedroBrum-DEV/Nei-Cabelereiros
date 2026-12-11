// Fotos reais dos trabalhos do salão (posts do Instagram @neicabeleireiros_)
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { cores as C } from './data';
import { NATIVE, Reveal } from './shared';
import { F } from './tema';

export const trabalhos = [
  { foto: require('../assets/fotos/trabalho-01.jpg'), titulo: 'Penteado de festa' },
  { foto: require('../assets/fotos/trabalho-02.jpg'), titulo: 'Mechas e ondas' },
  { foto: require('../assets/fotos/trabalho-03.jpg'), titulo: 'Penteado preso' },
  { foto: require('../assets/fotos/trabalho-04.jpg'), titulo: 'Loiro iluminado' },
  { foto: require('../assets/fotos/trabalho-05.jpg'), titulo: 'Mechas' },
  { foto: require('../assets/fotos/trabalho-06.jpg'), titulo: 'Escova modelada' },
  { foto: require('../assets/fotos/trabalho-07.jpg'), titulo: 'Loiro e escova' },
  { foto: require('../assets/fotos/trabalho-08.jpg'), titulo: 'Loiro com ondas' },
  { foto: require('../assets/fotos/trabalho-09.jpg'), titulo: 'Corte em camadas' },
  { foto: require('../assets/fotos/trabalho-10.jpg'), titulo: 'Iluminado' },
  { foto: require('../assets/fotos/trabalho-11.jpg'), titulo: 'Morena iluminada' },
  { foto: require('../assets/fotos/trabalho-12.jpg'), titulo: 'Mechas mel' },
  { foto: require('../assets/fotos/trabalho-13.jpg'), titulo: 'Loiro platinado' },
  { foto: require('../assets/fotos/trabalho-14.jpg'), titulo: 'Castanho com ondas' },
];

/* ---------- Ampliação (lightbox) ---------- */
const VerCtx = createContext(() => {});
export const useVerFoto = () => useContext(VerCtx);

export function VisualizadorFotos({ children }) {
  const [aberta, setAberta] = useState(null);
  const { width, height } = useWindowDimensions();
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (aberta !== null) {
      a.setValue(0);
      Animated.timing(a, { toValue: 1, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
    }
  }, [aberta]);
  const n = trabalhos.length;
  const passar = (d) => setAberta((i) => (i + d + n) % n);
  const larg = Math.min(width * 0.9, 620);
  const alt = Math.min(height * 0.78, larg * 1.25);
  const t = aberta !== null ? trabalhos[aberta] : null;
  return (
    <VerCtx.Provider value={setAberta}>
      {children}
      <Modal visible={aberta !== null} transparent animationType="fade" onRequestClose={() => setAberta(null)}>
        <Pressable style={st.fundo} onPress={() => setAberta(null)}>
          {t && (
            <Animated.View
              style={{ alignItems: 'center', opacity: a, transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }] }}
            >
              <Pressable onPress={() => {}}>
                <Image source={t.foto} style={{ width: larg, height: alt, borderRadius: 18 }} resizeMode="cover" />
              </Pressable>
              <Text style={st.legenda}>
                {t.titulo} <Text style={{ color: '#9a9a9a' }}>· {aberta + 1}/{n}</Text>
              </Text>
            </Animated.View>
          )}
          <Pressable style={[st.seta, { left: width < 700 ? 8 : 30 }]} onPress={() => passar(-1)} accessibilityLabel="Foto anterior">
            <Text style={st.setaTxt}>‹</Text>
          </Pressable>
          <Pressable style={[st.seta, { right: width < 700 ? 8 : 30 }]} onPress={() => passar(1)} accessibilityLabel="Próxima foto">
            <Text style={st.setaTxt}>›</Text>
          </Pressable>
          <Pressable style={st.fechar} onPress={() => setAberta(null)} accessibilityLabel="Fechar">
            <Text style={st.fecharTxt}>✕</Text>
          </Pressable>
        </Pressable>
      </Modal>
    </VerCtx.Provider>
  );
}

/* ---------- Uma foto clicável (zoom suave no hover) ---------- */
export function FotoTrabalho({ indice, style, legenda = true, raio = 16 }) {
  const ver = useVerFoto();
  const [hover, setHover] = useState(false);
  const z = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(z, { toValue: hover ? 1 : 0, duration: 450, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  }, [hover]);
  const t = trabalhos[indice % trabalhos.length];
  return (
    <Pressable
      onPress={() => ver(indice % trabalhos.length)}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      style={[{ borderRadius: raio, overflow: 'hidden', backgroundColor: '#ddd' }, style]}
      accessibilityLabel={`Ver foto: ${t.titulo}`}
    >
      <Animated.Image
        source={t.foto}
        resizeMode="cover"
        style={{ width: '100%', height: '100%', transform: [{ scale: z.interpolate({ inputRange: [0, 1], outputRange: [1, 1.07] }) }] }}
      />
      {legenda && (
        <Animated.View style={[st.faixaLegenda, { opacity: z.interpolate({ inputRange: [0, 1], outputRange: [0.0, 1] }) }]}>
          <Text style={st.legendaPeq}>{t.titulo}</Text>
          <Text style={st.legendaVer}>Ampliar ↗</Text>
        </Animated.View>
      )}
    </Pressable>
  );
}

/* ---------- Grade de fotos (desktop) ---------- */
export function GradeTrabalhos({ indices, colunas = 4, altura = 330, gap = 16 }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
      {indices.map((i, k) => (
        <Reveal key={i} delay={(k % colunas) * 90} style={{ width: `${(100 - (colunas - 1) * 1.6) / colunas}%` }}>
          <FotoTrabalho indice={i} style={{ height: k % 2 === 1 && colunas >= 4 ? altura + 40 : altura, marginTop: k % 2 === 1 && colunas >= 4 ? -20 : 0 }} />
        </Reveal>
      ))}
    </View>
  );
}

const st = StyleSheet.create({
  fundo: { flex: 1, backgroundColor: 'rgba(10,10,10,0.92)', alignItems: 'center', justifyContent: 'center' },
  legenda: { fontFamily: F.titulo, fontSize: 20, color: C.branco, marginTop: 14 },
  seta: { position: 'absolute', top: '50%', marginTop: -28, width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  setaTxt: { color: C.branco, fontSize: 36, lineHeight: 40, marginTop: -4 },
  fechar: { position: 'absolute', top: 24, right: 24, width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  fecharTxt: { color: C.branco, fontSize: 20 },
  faixaLegenda: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, backgroundColor: 'rgba(0,0,0,0.55)', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  legendaPeq: { fontFamily: F.titulo, color: C.branco, fontSize: 17 },
  legendaVer: { fontFamily: F.forte, color: '#d0d0d0', fontSize: 12 },
});
