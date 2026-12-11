// Tutorial: mostra na primeira visita como navegar e como agendar (pode ser reaberto pelo botão "?")
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { cores as C } from './data';
import { NATIVE, useAgendar } from './shared';
import { useNav } from './Navegacao';
import { F } from './tema';
import * as I from './Icones';

const CHAVE = 'nei_tutorial_visto_v1';
const lerVisto = () => {
  try {
    return Platform.OS === 'web' && window.localStorage.getItem(CHAVE) === '1';
  } catch {
    return false;
  }
};
const marcarVisto = () => {
  try {
    if (Platform.OS === 'web') window.localStorage.setItem(CHAVE, '1');
  } catch {}
};

const Ctx = createContext({ abrir: () => {} });
export const useTutorial = () => useContext(Ctx);

/* ---------- animação em laço ---------- */
function useLaco(duracao = 2400, atraso = 0) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(
      Animated.sequence([
        Animated.delay(atraso),
        Animated.timing(v, { toValue: 1, duration: duracao, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }),
        Animated.delay(500),
        Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: false }),
      ])
    );
    a.start();
    return () => a.stop();
  }, []);
  return v;
}

/* Toque: círculo que "aperta" */
function Dedo({ v, inicio = 0.55, style }) {
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        il.dedo,
        style,
        {
          opacity: v.interpolate({ inputRange: [0, inicio - 0.15, inicio, inicio + 0.25, 1], outputRange: [0, 0.9, 1, 0, 0], extrapolate: 'clamp' }),
          transform: [{ scale: v.interpolate({ inputRange: [0, inicio, inicio + 0.25, 1], outputRange: [1.4, 0.8, 1.6, 1.6], extrapolate: 'clamp' }) }],
        },
      ]}
    />
  );
}

/* 1. Navegação */
function IlNavegar({ largo }) {
  const v = useLaco(3200);
  const itens = largo ? ['Início', 'Serviços', 'Sobre', 'Avaliações', 'Contato'] : null;
  if (largo) {
    const x = v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 64, 128, 192, 256] });
    return (
      <View style={[il.palco, { justifyContent: 'center' }]}>
        <View style={il.menuMock}>
          {itens.map((t) => (
            <Text key={t} style={il.menuTxt}>
              {t}
            </Text>
          ))}
          <Animated.View style={[il.menuLinha, { transform: [{ translateX: x }] }]} />
        </View>
        <Text style={il.legenda}>O item sublinhado é a página em que você está</Text>
      </View>
    );
  }
  const x = v.interpolate({ inputRange: [0, 0.3, 0.6, 1], outputRange: [0, 52, 156, 208] });
  const icones = [I.Casa, I.Tesoura, null, I.Estrela, I.Pino];
  return (
    <View style={[il.palco, { justifyContent: 'flex-end', paddingBottom: 0 }]}>
      <View style={il.topoMock}>
        <View style={il.logoMock} />
        <View style={il.pillMock}>
          <View style={il.pontoMock} />
          <Text style={il.pillTxt}>Serviços</Text>
        </View>
      </View>
      <View style={{ flex: 1 }} />
      <View style={il.abasMock}>
        <Animated.View style={[il.abaMarca, { transform: [{ translateX: x }] }]} />
        {icones.map((Ic, i) =>
          Ic ? (
            <View key={i} style={il.abaMockSlot}>
              <Ic size={18} color={C.preto} />
            </View>
          ) : (
            <View key={i} style={il.abaMockSlot}>
              <View style={il.abaAgendar}>
                <I.Calendario size={15} color={C.branco} />
              </View>
            </View>
          )
        )}
      </View>
    </View>
  );
}

/* 2. Serviço */
function IlServico() {
  const v = useLaco(2200, 200);
  const marcado = v.interpolate({ inputRange: [0, 0.6, 0.62, 1], outputRange: [0, 0, 1, 1] });
  return (
    <View style={[il.palco, { justifyContent: 'center', paddingHorizontal: 26 }]}>
      <View style={il.listaMock}>
        {[
          ['Corte feminino', 'R$ 70'],
          ['Mechas / luzes', 'R$ 250'],
          ['Escova', 'R$ 45'],
        ].map(([n, p], i) => (
          <View key={n} style={[il.linhaMock, i < 2 && { borderBottomWidth: 1, borderBottomColor: C.linha }]}>
            {i === 1 && <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: C.preto, opacity: marcado }]} />}
            <Animated.Text style={[il.linhaNome, i === 1 && { color: marcado.interpolate({ inputRange: [0, 1], outputRange: [C.preto, C.branco] }) }]}>{n}</Animated.Text>
            <Animated.Text style={[il.linhaPreco, i === 1 && { color: marcado.interpolate({ inputRange: [0, 1], outputRange: [C.preto, C.branco] }) }]}>{p}</Animated.Text>
          </View>
        ))}
        <Dedo v={v} inicio={0.6} style={{ top: 50, right: 70 }} />
      </View>
    </View>
  );
}

/* 3. Calendário + horário */
function IlCalendario() {
  const v = useLaco(3000, 200);
  const dia = v.interpolate({ inputRange: [0, 0.3, 0.33, 1], outputRange: [0, 0, 1, 1] });
  const horas = v.interpolate({ inputRange: [0, 0.38, 0.55, 1], outputRange: [0, 0, 1, 1], extrapolate: 'clamp' });
  const hora = v.interpolate({ inputRange: [0, 0.75, 0.77, 1], outputRange: [0, 0, 1, 1] });
  const nums = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
  return (
    <View style={[il.palco, { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 }]}>
      <View style={il.calMock}>
        <Text style={il.calMes}>Dezembro</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: 7 * 22 }}>
          {nums.map((n) => (
            <View key={n} style={il.calCel}>
              {n === 17 && <Animated.View style={[il.calSel, { opacity: dia, transform: [{ scale: dia }] }]} />}
              <Animated.Text
                style={[il.calNum, (n === 13 || n === 14 || n === 20 || n === 21) && { color: '#cfcfcf' }, n === 17 && { color: dia.interpolate({ inputRange: [0, 1], outputRange: [C.preto, C.branco] }) }]}
              >
                {n}
              </Animated.Text>
            </View>
          ))}
        </View>
        <Dedo v={v} inicio={0.32} style={{ top: 40, left: 66 }} />
      </View>
      <Animated.View style={{ gap: 6, opacity: horas, transform: [{ translateX: horas.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }}>
        {['09:00', '10:30', '15:30'].map((h) => (
          <View key={h} style={il.horMock}>
            {h === '15:30' && <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: C.preto, borderRadius: 9, opacity: hora }]} />}
            <Animated.Text style={[il.horTxt, h === '15:30' && { color: hora.interpolate({ inputRange: [0, 1], outputRange: [C.preto, C.branco] }) }]}>{h}</Animated.Text>
          </View>
        ))}
        <Dedo v={v} inicio={0.76} style={{ top: 66, left: 10 }} />
      </Animated.View>
    </View>
  );
}

/* 4. Confirmação */
function IlConfirmar() {
  const v = useLaco(2400, 200);
  const ok = v.interpolate({ inputRange: [0, 0.45, 0.6, 1], outputRange: [0, 0, 1, 1], extrapolate: 'clamp' });
  return (
    <View style={[il.palco, { alignItems: 'center', justifyContent: 'center' }]}>
      <View style={il.ticketMock}>
        <View style={il.ticketTopo}>
          <View style={il.ticketData}>
            <Text style={il.ticketMes}>DEZ</Text>
            <Text style={il.ticketDia}>17</Text>
          </View>
          <View>
            <Text style={il.ticketSem}>Quinta</Text>
            <Text style={il.ticketHora}>15:30</Text>
          </View>
        </View>
        <View style={{ padding: 12, gap: 6 }}>
          <View style={il.barraMock} />
          <View style={[il.barraMock, { width: '60%' }]} />
        </View>
      </View>
      <Animated.View style={[il.okMock, { opacity: ok, transform: [{ scale: ok.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }] }]}>
        <I.Check size={22} color={C.branco} />
      </Animated.View>
    </View>
  );
}

/* ---------- provedor + janela ---------- */
export function TutorialProvider({ children }) {
  const { abertura } = useNav();
  const agendar = useAgendar();
  const { width, height } = useWindowDimensions();
  const largo = width >= 860;
  const [aberto, setAberto] = useState(false);
  const [passo, setPasso] = useState(0);
  const entrada = useRef(new Animated.Value(0)).current;
  const troca = useRef(new Animated.Value(1)).current;

  // abre sozinho na primeira visita, depois da animação da tesoura
  useEffect(() => {
    if (!abertura && !lerVisto()) {
      const t = setTimeout(() => abrir(), 700);
      return () => clearTimeout(t);
    }
  }, [abertura]);

  const abrir = () => {
    setPasso(0);
    setAberto(true);
    entrada.setValue(0);
    Animated.spring(entrada, { toValue: 1, friction: 9, tension: 60, useNativeDriver: NATIVE }).start();
  };
  const fechar = (depois) => {
    marcarVisto();
    Animated.timing(entrada, { toValue: 0, duration: 200, useNativeDriver: NATIVE }).start(() => {
      setAberto(false);
      depois && depois();
    });
  };
  const ir = (n) => {
    troca.setValue(0);
    setPasso(n);
    Animated.timing(troca, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  };

  const passos = [
    {
      titulo: 'Bem-vindo ao Nei',
      texto: largo
        ? 'Use o menu do topo para ir às páginas. O item sublinhado mostra onde você está.'
        : 'Use a barra de baixo para ir às páginas. O topo sempre mostra em qual página você está.',
      Il: () => <IlNavegar largo={largo} />,
    },
    {
      titulo: 'Escolha o serviço',
      texto: 'Em Serviços, toque em qualquer item para começar o agendamento com ele já escolhido. Dá para marcar mais de um.',
      Il: IlServico,
    },
    {
      titulo: 'Dia e horário',
      texto: 'Toque no dia no calendário e os horários livres aparecem. Depois é só escolher o melhor para você.',
      Il: IlCalendario,
    },
    {
      titulo: 'Confirme e pronto',
      texto: 'Coloque seu nome e telefone, confira o resumo e confirme. O salão confirma seu horário pelo WhatsApp.',
      Il: IlConfirmar,
    },
  ];
  const atual = passos[passo];
  const ultimo = passo === passos.length - 1;

  return (
    <Ctx.Provider value={{ abrir }}>
      {children}
      <Modal visible={aberto} transparent animationType="none" onRequestClose={() => fechar()}>
        <Animated.View style={[tu.fundo, { opacity: entrada }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => fechar()} accessibilityLabel="Fechar tutorial" />
        </Animated.View>
        <View style={[{ flex: 1, justifyContent: largo ? 'center' : 'flex-end', alignItems: 'center' }]} pointerEvents="box-none">
          <Animated.View
            style={[
              tu.janela,
              largo ? { width: 440, borderRadius: 28 } : { width: '100%', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingBottom: 26 },
              {
                opacity: entrada,
                transform: [{ translateY: entrada.interpolate({ inputRange: [0, 1], outputRange: [largo ? 24 : height * 0.4, 0] }) }],
              },
            ]}
          >
            <View style={tu.topo}>
              <Text style={tu.rot}>COMO FUNCIONA · {passo + 1}/4</Text>
              <Pressable onPress={() => fechar()} hitSlop={10}>
                <Text style={tu.pular}>Pular</Text>
              </Pressable>
            </View>
            <Animated.View style={{ opacity: troca, transform: [{ translateX: troca.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }}>
              <atual.Il key={passo} />
              <Text style={tu.titulo}>{atual.titulo}</Text>
              <Text style={tu.texto}>{atual.texto}</Text>
            </Animated.View>
            <View style={tu.rodape}>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {passos.map((_, i) => (
                  <Pressable key={i} onPress={() => ir(i)} hitSlop={6}>
                    <View style={[tu.ponto, i === passo && tu.pontoAtivo]} />
                  </Pressable>
                ))}
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {passo > 0 && (
                  <Pressable onPress={() => ir(passo - 1)} style={[tu.btn, tu.btnClaro]} accessibilityLabel="Voltar">
                    <I.SetaEsq size={18} />
                  </Pressable>
                )}
                <Pressable onPress={() => (ultimo ? fechar(() => agendar()) : ir(passo + 1))} style={tu.btn}>
                  <Text style={tu.btnTxt}>{ultimo ? 'Agendar agora' : 'Próximo'}</Text>
                  {!ultimo && <I.SetaDir size={16} color={C.branco} />}
                </Pressable>
              </View>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </Ctx.Provider>
  );
}

/* Botão "?" para reabrir */
export function BotaoAjuda({ comTexto }) {
  const { abrir } = useTutorial();
  return (
    <Pressable onPress={abrir} style={({ hovered }) => [tu.ajuda, comTexto && tu.ajudaTexto, hovered && { backgroundColor: '#ececec' }]} accessibilityLabel="Como funciona o site">
      <Text style={tu.ajudaIc}>?</Text>
      {comTexto ? <Text style={tu.ajudaTxt}>Como agendar</Text> : null}
    </Pressable>
  );
}

const tu = StyleSheet.create({
  fundo: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(10,10,10,0.55)' },
  janela: { backgroundColor: C.branco, padding: 22, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 40, shadowOffset: { width: 0, height: 20 } },
  topo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  rot: { fontFamily: F.forte, fontSize: 11, letterSpacing: 1.6, color: '#9a9a9a' },
  pular: { fontFamily: F.medio, fontSize: 13.5, color: C.cinza },
  titulo: { fontFamily: F.titulo, fontSize: 26, color: C.preto, marginTop: 18, letterSpacing: -0.4 },
  texto: { fontFamily: F.texto, fontSize: 15, lineHeight: 22, color: C.cinza, marginTop: 6, minHeight: 66 },
  rodape: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 },
  ponto: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#dcdcdc' },
  pontoAtivo: { width: 22, backgroundColor: C.preto },
  btn: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', height: 48, paddingHorizontal: 22, borderRadius: 999, backgroundColor: C.preto },
  btnClaro: { backgroundColor: C.off, paddingHorizontal: 15 },
  btnTxt: { fontFamily: F.forte, fontSize: 15, color: C.branco },
  ajuda: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.off, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 },
  ajudaTexto: { width: 'auto', paddingHorizontal: 14, height: 40, borderRadius: 999 },
  ajudaIc: { fontFamily: F.titulo, fontSize: 17, color: C.preto, lineHeight: 20 },
  ajudaTxt: { fontFamily: F.medio, fontSize: 14, color: C.preto },
});

const il = StyleSheet.create({
  palco: { height: 190, borderRadius: 22, backgroundColor: C.off, overflow: 'hidden', padding: 16 },
  legenda: { fontFamily: F.texto, fontSize: 12, color: '#9a9a9a', textAlign: 'center', marginTop: 16 },
  dedo: { position: 'absolute', width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(0,0,0,0.18)', borderWidth: 2, borderColor: 'rgba(0,0,0,0.35)' },

  menuMock: { flexDirection: 'row', alignSelf: 'center', gap: 0, backgroundColor: C.branco, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 8 },
  menuTxt: { width: 64, textAlign: 'center', fontFamily: F.medio, fontSize: 11.5, color: C.preto },
  menuLinha: { position: 'absolute', left: 8 + 14, bottom: 8, width: 36, height: 2, borderRadius: 1, backgroundColor: C.preto },

  topoMock: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: C.branco, borderRadius: 12, padding: 10 },
  logoMock: { width: 70, height: 16, borderRadius: 8, backgroundColor: '#e3e3e3' },
  pillMock: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.off, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 9 },
  pontoMock: { width: 5, height: 5, borderRadius: 3, backgroundColor: C.preto },
  pillTxt: { fontFamily: F.forte, fontSize: 10.5, color: C.preto },
  abasMock: { flexDirection: 'row', backgroundColor: C.branco, borderTopLeftRadius: 14, borderTopRightRadius: 14, paddingVertical: 10, marginHorizontal: -16 + 30, width: 260, alignSelf: 'center' },
  abaMockSlot: { width: 52, alignItems: 'center', justifyContent: 'center' },
  abaMarca: { position: 'absolute', top: 2, left: 52 / 2 - 9, width: 18, height: 3, borderRadius: 2, backgroundColor: C.preto },
  abaAgendar: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.preto, alignItems: 'center', justifyContent: 'center' },

  listaMock: { backgroundColor: C.branco, borderRadius: 14, overflow: 'hidden' },
  linhaMock: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 13, paddingHorizontal: 14 },
  linhaNome: { fontFamily: F.medio, fontSize: 13, color: C.preto },
  linhaPreco: { fontFamily: F.forte, fontSize: 13, color: C.preto },

  calMock: { backgroundColor: C.branco, borderRadius: 14, padding: 10 },
  calMes: { fontFamily: F.titulo, fontSize: 13, color: C.preto, marginBottom: 6 },
  calCel: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  calSel: { position: 'absolute', width: 20, height: 20, borderRadius: 10, backgroundColor: C.preto },
  calNum: { fontFamily: F.forte, fontSize: 10, color: C.preto },
  horMock: { width: 62, paddingVertical: 7, borderRadius: 9, backgroundColor: C.branco, alignItems: 'center', borderWidth: 1, borderColor: C.linha },
  horTxt: { fontFamily: F.forte, fontSize: 11.5, color: C.preto },

  ticketMock: { width: 210, borderRadius: 16, backgroundColor: C.branco, overflow: 'hidden' },
  ticketTopo: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.preto, padding: 12 },
  ticketData: { width: 42, height: 46, borderRadius: 10, backgroundColor: C.branco, alignItems: 'center', justifyContent: 'center' },
  ticketMes: { fontFamily: F.forte, fontSize: 8.5, color: C.cinza, letterSpacing: 1 },
  ticketDia: { fontFamily: F.titulo, fontSize: 20, lineHeight: 22, color: C.preto },
  ticketSem: { fontFamily: F.medio, fontSize: 10, color: '#bdbdbd' },
  ticketHora: { fontFamily: F.titulo, fontSize: 20, color: C.branco },
  barraMock: { height: 7, borderRadius: 4, backgroundColor: '#ececec', width: '85%' },
  okMock: { position: 'absolute', right: 70, top: 24, width: 44, height: 44, borderRadius: 22, backgroundColor: '#2e9b5f', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: C.branco },
});
