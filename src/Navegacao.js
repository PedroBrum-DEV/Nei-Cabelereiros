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

const COBRIR = 460;
const REVELAR = 620;

export function Navegacao({ children }) {
  const [pagina, setPagina] = useState(lerEndereco);
  const [destino, setDestino] = useState(pagina);
  const [abertura, setAbertura] = useState(true); // animação da tesoura na primeira visita
  // t: 0 = cortina abaixo da tela · 1 = cobrindo · 2 = saiu por cima
  const t = useRef(new Animated.Value(1)).current;
  const atual = useRef(pagina);
  const ocupado = useRef(true);
  const pilha = useRef([pagina]);
  const { height } = useWindowDimensions();

  const revelar = () =>
    Animated.timing(t, { toValue: 2, duration: REVELAR, easing: Easing.inOut(Easing.cubic), useNativeDriver: NATIVE }).start(() => {
      t.setValue(0);
      ocupado.current = false;
      setAbertura(false);
    });

  // abertura do site: a cortina começa fechada, a tesoura corta o nome e só então a cortina sobe
  // (a TesouraIntro chama revelar() quando termina)

  const ir = useCallback((id, { historico = true } = {}) => {
    if (id === atual.current || ocupado.current) return;
    ocupado.current = true;
    setDestino(id);
    t.setValue(0);
    Animated.timing(t, { toValue: 1, duration: COBRIR, easing: Easing.inOut(Easing.cubic), useNativeDriver: NATIVE }).start(() => {
      atual.current = id;
      setPagina(id);
      if (historico) {
        pilha.current.push(id);
        if (WEB) window.history.pushState(null, '', id === 'inicio' ? '#/' : `#/${id}`);
      }
      setTimeout(revelar, 160);
    });
  }, []);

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

  const H = height + 40;
  const camadaMadeira = t.interpolate({ inputRange: [0, 0.7, 1, 1.35, 2], outputRange: [H, 0, 0, 0, -H] });
  const camadaPreta = t.interpolate({ inputRange: [0, 0.3, 1, 1.65, 2], outputRange: [H, H, 0, -H, -H] });
  const texto = t.interpolate({ inputRange: [0.3, 1, 1.65], outputRange: [80, 0, -80], extrapolate: 'clamp' });
  const linha = t.interpolate({ inputRange: [0.5, 1, 1.4], outputRange: [0, 1, 0], extrapolate: 'clamp' });
  const titulo = PAGINAS.find((p) => p.id === destino)?.titulo;

  return (
    <NavCtx.Provider value={{ pagina, ir }}>
      {children}
      <Animated.View pointerEvents="none" style={[st.camada, { backgroundColor: C.madeira, transform: [{ translateY: camadaMadeira }] }]} />
      <Animated.View pointerEvents="none" style={[st.camada, st.preta, { transform: [{ translateY: camadaPreta }] }]}>
        {abertura ? (
          <TesouraIntro onFim={revelar} />
        ) : (
        <Animated.View style={{ alignItems: 'center', transform: [{ translateY: texto }] }}>
          <Image source={require('../assets/logo-branco.png')} style={{ height: 70, width: 70 * 2.75 }} resizeMode="contain" />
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
    atraso: 700, // espera a cortina sair antes de animar os blocos
  }).current;
  const entra = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(entra, { toValue: 1, duration: 800, delay: 260, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  }, []);
  return (
    <RevealCtx.Provider value={ctx}>
      <Animated.View
        style={{
          flex: 1,
          backgroundColor: fundo,
          opacity: entra.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }),
          transform: [
            { translateY: entra.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) },
            { scale: entra.interpolate({ inputRange: [0, 1], outputRange: [0.985, 1] }) },
          ],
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
