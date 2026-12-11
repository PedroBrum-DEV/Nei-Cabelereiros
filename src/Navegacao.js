// Navegação entre páginas com transição de "cortina".
// Cada página é uma tela nova (rolagem própria, endereço próprio no navegador: #/servicos, #/sobre...).
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, Image, Platform, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { cores as C, salao } from './data';
import { NATIVE, RevealCtx } from './shared';
import { F } from './tema';
import TesouraIntro from './TesouraIntro';

export const PAGINAS = [
  { id: 'inicio', titulo: 'Início' },
  { id: 'servicos', titulo: 'Serviços' },
  { id: 'sobre', titulo: 'Sobre' },
  { id: 'avaliacoes', titulo: 'Avaliações' },
  { id: 'contato', titulo: 'Contato' },
];

const WEB = Platform.OS === 'web';
const NavCtx = createContext({ pagina: 'inicio', ir: () => {} });
export const useNav = () => useContext(NavCtx);

function lerEndereco() {
  if (!WEB || typeof window === 'undefined') return 'inicio';
  const id = (window.location.hash || '').replace(/^#\/?/, '');
  return PAGINAS.some((p) => p.id === id) ? id : 'inicio';
}

const COBRIR = 620;
const REVELAR = 780;

export function Navegacao({ children }) {
  const [pagina, setPagina] = useState(lerEndereco);
  const [destino, setDestino] = useState(pagina);
  const [abertura, setAbertura] = useState(true); // animação da tesoura na primeira visita
  // t: 0 = cortina abaixo da tela · 1 = cobrindo · 2 = saiu por cima
  const t = useRef(new Animated.Value(1)).current;
  const atual = useRef(pagina);
  const ocupado = useRef(true);
  const pilha = useRef([pagina]);
  const { height, width } = useWindowDimensions();

  const introOpac = useRef(new Animated.Value(1)).current;
  const revelar = () =>
    Animated.parallel([
      // o logo some logo no começo, enquanto as colunas sobem
      Animated.timing(introOpac, { toValue: 0, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }),
      Animated.timing(t, { toValue: 2, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE }),
    ]).start(() => {
      t.setValue(0);
      ocupado.current = false;
      setAbertura(false);
    });

  // abertura do site: a cortina começa fechada, a tesoura corta o nome e só então a cortina sobe
  // (a TesouraIntro chama revelar() quando termina)

  // troca de página discreta: a página atual some rápido e a nova aparece com um leve fade
  const fade = useRef(new Animated.Value(1)).current;
  const ir = useCallback((id, { historico = true } = {}) => {
    if (id === atual.current || ocupado.current) return;
    ocupado.current = true;
    Animated.timing(fade, { toValue: 0, duration: 150, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }).start(() => {
      atual.current = id;
      setPagina(id);
      setDestino(id);
      if (historico) {
        pilha.current.push(id);
        if (WEB) window.history.pushState(null, '', id === 'inicio' ? '#/' : `#/${id}`);
      }
      Animated.timing(fade, { toValue: 1, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start(() => {
        ocupado.current = false;
      });
    });
  }, []);

  // nome da página na aba do navegador
  useEffect(() => {
    if (!WEB || typeof document === 'undefined') return;
    const t = PAGINAS.find((p) => p.id === pagina)?.titulo;
    document.title = pagina === 'inicio' ? 'Nei Cabeleireiros · Capão Redondo' : `${t} · Nei Cabeleireiros`;
  }, [pagina]);

  // voltar do navegador (web) e botão voltar do Android
  useEffect(() => {
    if (WEB) {
      const f = () => ir(lerEndereco(), { historico: false });
      window.addEventListener('popstate', f);
      return () => window.removeEventListener('popstate', f);
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (pilha.current.length < 2) return false;
      pilha.current.pop();
      ir(pilha.current[pilha.current.length - 1], { historico: false });
      return true;
    });
    return () => sub.remove();
  }, [ir]);

  // Transição em escada: colunas pretas sobem uma após a outra, cobrem a tela e saem por cima
  const H = height + 40;
  const N = width < 700 ? 4 : 6;
  const d = 0.09; // atraso entre colunas (fração de cada fase)
  const w = 1 - (N - 1) * d; // duração de cada coluna dentro da fase
  const colunas = Array.from({ length: N }, (_, i) => {
    const pts = [
      [0, H],
      [i * d, H],
      [i * d + w, 0],
      [1 + i * d, 0],
      [1 + i * d + w, -H],
      [2, -H],
    ].filter((p, k, arr) => k === 0 || p[0] > arr[k - 1][0] + 1e-6);
    return t.interpolate({ inputRange: pts.map((p) => p[0]), outputRange: pts.map((p) => p[1]) });
  });
  const conteudo = t.interpolate({ inputRange: [0.7, 1, 1.18], outputRange: [0, 1, 0], extrapolate: 'clamp' });
  const subida = t.interpolate({ inputRange: [0.7, 1, 1.3], outputRange: [30, 0, -30], extrapolate: 'clamp' });
  const linha = t.interpolate({ inputRange: [0.8, 1], outputRange: [0, 1], extrapolate: 'clamp' });
  const titulo = PAGINAS.find((p) => p.id === destino)?.titulo;

  return (
    <NavCtx.Provider value={{ pagina, ir, fade, abertura }}>
      {children}
      {abertura && (
      <View pointerEvents="none" style={[st.camada, { flexDirection: 'row' }]}>
        {colunas.map((y, i) => (
          <Animated.View
            key={i}
            style={{ flex: 1, marginRight: -1, backgroundColor: i % 2 ? '#161616' : C.preto, transform: [{ translateY: y }] }}
          />
        ))}
      </View>
      )}
      <Animated.View pointerEvents="none" style={[st.camada, { alignItems: 'center', justifyContent: 'center', opacity: abertura ? introOpac : conteudo }, !abertura && { display: 'none' }]}>
        {abertura ? (
          <TesouraIntro onFim={revelar} />
        ) : (
          <Animated.View style={{ alignItems: 'center', transform: [{ translateY: subida }] }}>
            <Image source={require('../assets/logo-branco.png')} style={{ height: 64, width: 64 * 2.75 }} resizeMode="contain" />
            <Animated.View style={[st.linha, { transform: [{ scaleX: linha }] }]} />
            <Text style={st.titulo}>{titulo}</Text>
          </Animated.View>
        )}
      </Animated.View>
    </NavCtx.Provider>
  );
}

/* Uma página: rolagem própria, começa sempre no topo e entra com fade + subida. */
export function Pagina({ children, fundo = C.branco, conteudoStyle }) {
  const ouvintes = useRef(new Set());
  const ctx = useRef({
    adicionar: (f) => ouvintes.current.add(f),
    remover: (f) => ouvintes.current.delete(f),
    atraso: 120,
  }).current;
  const entra = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(entra, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  }, []);
  return (
    <RevealCtx.Provider value={ctx}>
      <Animated.View
        style={{
          flex: 1,
          backgroundColor: fundo,
          transform: [{ translateY: entra.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
        }}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={conteudoStyle}
          scrollEventThrottle={32}
          onScroll={() => ouvintes.current.forEach((f) => f())}
        >
          {children}
        </ScrollView>
      </Animated.View>
    </RevealCtx.Provider>
  );
}

const st = StyleSheet.create({
  camada: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 50 },
  preta: { backgroundColor: C.preto, alignItems: 'center', justifyContent: 'center' },
  marca: { fontFamily: F.titulo, fontSize: 30, color: C.branco, letterSpacing: 1 },
  linha: { width: 120, height: 1.5, backgroundColor: C.madeiraClara, marginVertical: 16 },
  titulo: { fontFamily: F.italico, fontSize: 46, color: C.madeiraClara },
});
