import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { salao, categorias, agenda, cores as C } from './data';

const NATIVE = Platform.OS !== 'web';
const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const PASSOS = ['Serviço', 'Data e hora', 'Seus dados', 'Confirmar'];

/* ---------- utilidades ---------- */
const doisDigitos = (n) => String(n).padStart(2, '0');
const minutos = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
const paraHora = (min) => `${doisDigitos(Math.floor(min / 60))}:${doisDigitos(min % 60)}`;
const dataLonga = (d) => `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`;

function proximosDias() {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const lista = [];
  for (let i = 0; lista.length < agenda.diasAFrente && i < 60; i++) {
    const d = new Date(hoje);
    d.setDate(hoje.getDate() + i);
    if (agenda.funcionamento[d.getDay()]) lista.push(d);
  }
  return lista;
}

function horariosDoDia(dia) {
  const f = agenda.funcionamento[dia.getDay()];
  if (!f) return [];
  const agora = new Date();
  const ehHoje = dia.toDateString() === agora.toDateString();
  const limite = agora.getHours() * 60 + agora.getMinutes() + agenda.antecedenciaMin;
  const lista = [];
  for (let m = minutos(f[0]); m <= minutos(f[1]) - agenda.intervalo; m += agenda.intervalo) {
    lista.push({ hora: paraHora(m), livre: !(ehHoje && m < limite) });
  }
  return lista;
}

function mascaraTelefone(v) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function montarMensagem({ servicos, dia, hora, nome, telefone, obs }) {
  const linhas = [
    `Olá! Quero agendar no ${salao.nome} ${salao.subtitulo}.`,
    '',
    `*Serviço:* ${servicos.map((s) => s[0]).join(', ')}`,
    `*Data:* ${dataLonga(dia)}`,
    `*Horário:* ${hora}`,
    `*Nome:* ${nome}`,
    `*Telefone:* ${telefone}`,
  ];
  if (obs.trim()) linhas.push(`*Observação:* ${obs.trim()}`);
  return linhas.join('\n');
}

/* ---------- peças ---------- */
function Chip({ ativo, desabilitado, onPress, children, style }) {
  const escala = useRef(new Animated.Value(1)).current;
  const toque = () => {
    Animated.sequence([
      Animated.timing(escala, { toValue: 0.94, duration: 70, useNativeDriver: NATIVE }),
      Animated.spring(escala, { toValue: 1, friction: 4, useNativeDriver: NATIVE }),
    ]).start();
    onPress?.();
  };
  return (
    <Animated.View style={[{ transform: [{ scale: escala }] }, style]}>
      <Pressable
        disabled={desabilitado}
        onPress={toque}
        style={[e.chip, ativo && e.chipAtivo, desabilitado && e.chipOff]}
        accessibilityState={{ selected: ativo, disabled: desabilitado }}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

function Campo({ rotulo, erro, ...props }) {
  const [foco, setFoco] = useState(false);
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={e.rotulo}>{rotulo}</Text>
      <TextInput
        {...props}
        onFocus={() => setFoco(true)}
        onBlur={() => setFoco(false)}
        placeholderTextColor="#a8a29a"
        style={[e.input, foco && { borderColor: C.preto }, erro && { borderColor: '#c0392b' }, props.multiline && { height: 84, textAlignVertical: 'top', paddingTop: 12 }]}
      />
      {erro ? <Text style={e.erro}>{erro}</Text> : null}
    </View>
  );
}

function Check() {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(a, { toValue: 1, friction: 5, tension: 60, useNativeDriver: NATIVE }).start();
  }, []);
  return (
    <Animated.View style={[e.check, { opacity: a, transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] }]}>
      <Text style={{ color: C.branco, fontSize: 38, lineHeight: 42 }}>✓</Text>
    </Animated.View>
  );
}

/* ---------- componente principal ---------- */
export default function Agendamento({ aberto, fechar, servicoInicial }) {
  const { width, height } = useWindowDimensions();
  const largo = width >= 700;
  const dias = useMemo(proximosDias, [aberto]);

  const [passo, setPasso] = useState(0);
  const [cat, setCat] = useState(categorias[0].id);
  const [escolhidos, setEscolhidos] = useState([]);
  const [dia, setDia] = useState(null);
  const [hora, setHora] = useState(null);
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [obs, setObs] = useState('');
  const [erros, setErros] = useState({});
  const [enviado, setEnviado] = useState(false);

  // animações: entrada da janela e troca de passo
  const entrada = useRef(new Animated.Value(0)).current;
  const troca = useRef(new Animated.Value(1)).current;
  const direcao = useRef(1);
  const barra = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (aberto) {
      setPasso(0);
      setEnviado(false);
      setErros({});
      setDia(null);
      setHora(null);
      setEscolhidos(servicoInicial ? [servicoInicial] : []);
      entrada.setValue(0);
      Animated.timing(entrada, { toValue: 1, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
    }
  }, [aberto]);

  useEffect(() => {
    Animated.timing(barra, { toValue: (passo + 1) / PASSOS.length, duration: 350, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [passo]);

  const irPara = (n) => {
    direcao.current = n > passo ? 1 : -1;
    troca.setValue(0);
    setPasso(n);
    Animated.timing(troca, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  };

  const alternarServico = (item) =>
    setEscolhidos((atual) => (atual.some((s) => s[0] === item[0]) ? atual.filter((s) => s[0] !== item[0]) : [...atual, item]));

  const podeAvancar = [escolhidos.length > 0, !!(dia && hora), true, true][passo];

  const validarDados = () => {
    const er = {};
    if (nome.trim().length < 2) er.nome = 'Digite seu nome.';
    if (telefone.replace(/\D/g, '').length < 10) er.telefone = 'Digite um telefone com DDD.';
    setErros(er);
    return Object.keys(er).length === 0;
  };

  const avancar = () => {
    if (passo === 2 && !validarDados()) return;
    if (passo < 3) irPara(passo + 1);
  };

  const confirmar = async () => {
    const pedido = { servicos: escolhidos, dia, hora, nome: nome.trim(), telefone, obs };
    const texto = montarMensagem(pedido);
    if (salao.whatsapp) {
      const url = `https://wa.me/${salao.whatsapp}?text=${encodeURIComponent(texto)}`;
      Linking.openURL(url);
    }
    // Ponto de integração: aqui o pedido pode ser salvo num banco de dados
    // (ex.: Supabase) para bloquear horários já ocupados.
    setEnviado(true);
  };

  const fechar_ = () => {
    Animated.timing(entrada, { toValue: 0, duration: 220, useNativeDriver: NATIVE }).start(() => fechar());
  };

  const catAtual = categorias.find((c) => c.id === cat);
  const horarios = dia ? horariosDoDia(dia) : [];

  /* ---------- conteúdo de cada passo ---------- */
  const conteudo = [
    // 0. Serviço
    <View key="0">
      <Text style={e.h}>Qual serviço você quer?</Text>
      <Text style={e.sub}>Pode escolher mais de um.</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }} style={{ marginBottom: 14, flexGrow: 0 }}>
        {categorias.map((c) => (
          <Chip key={c.id} ativo={cat === c.id} onPress={() => setCat(c.id)}>
            <Text style={[e.chipTxt, cat === c.id && { color: C.branco }]}>{c.nome}</Text>
          </Chip>
        ))}
      </ScrollView>
      {catAtual.itens.map((it) => {
        const marcado = escolhidos.some((s) => s[0] === it[0]);
        return (
          <Pressable key={it[0]} onPress={() => alternarServico(it)} style={[e.servico, marcado && e.servicoAtivo]}>
            <View style={[e.caixa, marcado && { backgroundColor: C.preto, borderColor: C.preto }]}>
              {marcado ? <Text style={{ color: C.branco, fontSize: 13 }}>✓</Text> : null}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={e.servNome}>{it[0]}</Text>
              <Text style={e.servDesc}>{it[1]}</Text>
            </View>
            <Text style={e.servPreco}>{it[2] === 'consulta' ? 'sob consulta' : it[2]}</Text>
          </Pressable>
        );
      })}
    </View>,

    // 1. Data e hora
    <View key="1">
      <Text style={e.h}>Escolha o dia</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }} style={{ marginBottom: 22, flexGrow: 0 }}>
        {dias.map((d) => {
          const ativo = dia && d.getTime() === dia.getTime();
          return (
            <Chip key={d.getTime()} ativo={ativo} onPress={() => { setDia(d); setHora(null); }} style={{ width: 70 }}>
              <View style={{ alignItems: 'center' }}>
                <Text style={[e.diaSem, ativo && { color: C.madeiraClara }]}>{DIAS[d.getDay()]}</Text>
                <Text style={[e.diaNum, ativo && { color: C.branco }]}>{d.getDate()}</Text>
                <Text style={[e.diaMes, ativo && { color: '#cfcfcf' }]}>{MESES[d.getMonth()]}</Text>
              </View>
            </Chip>
          );
        })}
      </ScrollView>
      <Text style={e.h}>Escolha o horário</Text>
      {!dia ? (
        <Text style={e.sub}>Selecione um dia para ver os horários.</Text>
      ) : horarios.every((h) => !h.livre) ? (
        <Text style={e.sub}>Não há mais horários hoje. Escolha outro dia.</Text>
      ) : (
        [
          ['Manhã', 0, 12 * 60],
          ['Tarde', 12 * 60, 18 * 60],
          ['Noite', 18 * 60, 24 * 60],
        ].map(([periodo, ini, fim]) => {
          const doPeriodo = horarios.filter((h) => minutos(h.hora) >= ini && minutos(h.hora) < fim);
          if (!doPeriodo.length) return null;
          return (
            <View key={periodo} style={{ marginBottom: 14 }}>
              <Text style={e.periodo}>{periodo}</Text>
              <View style={e.grade}>
                {doPeriodo.map((h) => (
                  <Chip key={h.hora} ativo={hora === h.hora} desabilitado={!h.livre} onPress={() => setHora(h.hora)} style={{ width: largo ? '18.4%' : '23%' }}>
                    <Text style={[e.chipTxt, { textAlign: 'center' }, hora === h.hora && { color: C.branco }, !h.livre && { color: '#bdb6ad', textDecorationLine: 'line-through' }]}>{h.hora}</Text>
                  </Chip>
                ))}
              </View>
            </View>
          );
        })
      )}
    </View>,

    // 2. Dados
    <View key="2">
      <Text style={e.h}>Seus dados</Text>
      <Text style={e.sub}>Usamos só para confirmar o seu horário.</Text>
      <Campo rotulo="Nome" placeholder="Como podemos te chamar?" value={nome} onChangeText={setNome} erro={erros.nome} autoComplete="name" />
      <Campo rotulo="WhatsApp ou telefone" placeholder="(11) 90000-0000" value={telefone} onChangeText={(v) => setTelefone(mascaraTelefone(v))} keyboardType="phone-pad" erro={erros.telefone} autoComplete="tel" />
      <Campo rotulo="Observação (opcional)" placeholder="Ex.: cabelo comprido, quero falar com o Nei..." value={obs} onChangeText={setObs} multiline />
    </View>,

    // 3. Confirmar
    <View key="3">
      <Text style={e.h}>Confira seu agendamento</Text>
      <View style={e.resumo}>
        {[
          ['Serviço', escolhidos.map((s) => s[0]).join(', ')],
          ['Data', dia ? dataLonga(dia) : ''],
          ['Horário', hora],
          ['Nome', nome],
          ['Telefone', telefone],
          ...(obs.trim() ? [['Observação', obs.trim()]] : []),
        ].map(([k, v], i) => (
          <Pressable key={k} onPress={() => irPara(k === 'Serviço' ? 0 : k === 'Data' || k === 'Horário' ? 1 : 2)} style={[e.linhaRes, i > 0 && { borderTopWidth: 1, borderTopColor: C.linha }]}>
            <Text style={e.resK}>{k}</Text>
            <Text style={e.resV}>{v}</Text>
            <Text style={e.editar}>editar</Text>
          </Pressable>
        ))}
      </View>
      <Text style={[e.sub, { marginTop: 14 }]}>
        {salao.whatsapp
          ? 'Ao confirmar, abrimos o WhatsApp do salão com a mensagem pronta. É só enviar.'
          : 'Demonstração: no site final, o pedido vai direto para o WhatsApp do salão.'}
      </Text>
    </View>,
  ];

  /* ---------- render ---------- */
  const deslize = troca.interpolate({ inputRange: [0, 1], outputRange: [direcao.current * 36, 0] });

  return (
    <Modal visible={aberto} transparent animationType="none" onRequestClose={fechar_}>
      <Animated.View style={[e.fundo, { opacity: entrada }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={fechar_} accessibilityLabel="Fechar" />
      </Animated.View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[e.posicao, largo && { justifyContent: 'center', alignItems: 'center' }]} pointerEvents="box-none">
        <Animated.View
          style={[
            e.janela,
            largo ? { width: 620, maxHeight: height * 0.88, borderRadius: 24 } : { maxHeight: height * 0.94, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
            {
              opacity: entrada,
              transform: [{ translateY: entrada.interpolate({ inputRange: [0, 1], outputRange: [largo ? 30 : 120, 0] }) }],
            },
          ]}
        >
          {!largo && <View style={e.alca} />}
          {/* topo */}
          <View style={e.topo}>
            <View>
              <Text style={e.titulo}>Agendar horário</Text>
              {!enviado && <Text style={e.passoTxt}>Passo {passo + 1} de 4 · {PASSOS[passo]}</Text>}
            </View>
            <Pressable onPress={fechar_} style={e.x} accessibilityLabel="Fechar agendamento">
              <Text style={{ fontSize: 20, color: C.preto }}>×</Text>
            </Pressable>
          </View>
          {!enviado && (
            <View style={e.trilho}>
              <Animated.View style={[e.barra, { width: barra.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
            </View>
          )}

          {enviado ? (
            <View style={e.sucesso}>
              <Check />
              <Text style={[e.h, { textAlign: 'center', fontSize: 24 }]}>{salao.whatsapp ? 'Pedido enviado!' : 'Agendamento simulado'}</Text>
              <Text style={[e.sub, { textAlign: 'center' }]}>
                {escolhidos.map((s) => s[0]).join(', ')}{'\n'}
                {dia && dataLonga(dia)} às {hora}
              </Text>
              <Text style={[e.sub, { textAlign: 'center', marginTop: 6 }]}>
                {salao.whatsapp
                  ? `O salão vai confirmar o horário pelo seu telefone. Qualquer dúvida, ligue ${salao.telefones[0].rotulo}.`
                  : 'Na versão final, este pedido chega no WhatsApp do salão, que confirma o horário com o cliente.'}
              </Text>
              <Pressable onPress={fechar_} style={[e.btn, { alignSelf: 'center', marginTop: 18, paddingHorizontal: 40 }]}>
                <Text style={e.btnTxt}>Fechar</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={{ padding: 22, paddingTop: 18 }} keyboardShouldPersistTaps="handled">
                <Animated.View style={{ opacity: troca, transform: [{ translateX: deslize }] }}>{conteudo[passo]}</Animated.View>
              </ScrollView>

              {/* rodapé */}
              <View style={e.rodape}>
                <Text style={[e.selecao, !largo && passo === 3 && { display: 'none' }]} numberOfLines={1}>
                  {escolhidos.length ? `${escolhidos.length} serviço${escolhidos.length > 1 ? 's' : ''}` : 'Nenhum serviço'}
                  {hora ? ` · ${hora}` : ''}
                </Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {passo > 0 && (
                    <Pressable onPress={() => irPara(passo - 1)} style={[e.btn, e.btnClaro]}>
                      <Text style={[e.btnTxt, { color: C.preto }]}>Voltar</Text>
                    </Pressable>
                  )}
                  {passo < 3 ? (
                    <Pressable onPress={avancar} disabled={!podeAvancar} style={[e.btn, !podeAvancar && { opacity: 0.35 }]}>
                      <Text style={e.btnTxt}>Continuar</Text>
                    </Pressable>
                  ) : (
                    <Pressable onPress={confirmar} style={[e.btn, { backgroundColor: C.madeira }]}>
                      <Text style={e.btnTxt}>Confirmar agendamento</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            </>
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/* ---------- estilos ---------- */
const e = StyleSheet.create({
  fundo: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(20,20,20,0.55)' },
  posicao: { flex: 1, justifyContent: 'flex-end' },
  janela: { backgroundColor: C.branco, overflow: 'hidden', width: '100%' },
  alca: { width: 42, height: 5, borderRadius: 3, backgroundColor: '#d9d3cb', alignSelf: 'center', marginTop: 10 },
  periodo: { fontFamily: 'Manrope_700Bold', fontSize: 12, letterSpacing: 1.2, color: C.cinza, textTransform: 'uppercase', marginBottom: 8 },
  topo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 22, paddingTop: 20, paddingBottom: 14 },
  titulo: { fontFamily: 'Fraunces_600SemiBold', fontSize: 24, color: C.preto },
  passoTxt: { fontFamily: 'Manrope_600SemiBold', fontSize: 13, color: C.madeira, marginTop: 2 },
  x: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.off, alignItems: 'center', justifyContent: 'center' },
  trilho: { height: 3, backgroundColor: C.linha },
  barra: { height: 3, backgroundColor: C.madeira },

  h: { fontFamily: 'Manrope_700Bold', fontSize: 17, color: C.preto, marginBottom: 6 },
  sub: { fontFamily: 'Manrope_500Medium', fontSize: 14, color: C.cinza, marginBottom: 14, lineHeight: 21 },

  chip: { paddingVertical: 12, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1.5, borderColor: C.linha, backgroundColor: C.branco },
  chipAtivo: { backgroundColor: C.preto, borderColor: C.preto },
  chipOff: { backgroundColor: C.off, borderColor: C.off },
  chipTxt: { fontFamily: 'Manrope_700Bold', fontSize: 14, color: C.preto },
  diaSem: { fontFamily: 'Manrope_600SemiBold', fontSize: 11, color: C.cinza, textTransform: 'uppercase' },
  diaNum: { fontFamily: 'Fraunces_600SemiBold', fontSize: 22, color: C.preto, lineHeight: 28 },
  diaMes: { fontFamily: 'Manrope_500Medium', fontSize: 11, color: C.cinza },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },

  servico: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, borderWidth: 1.5, borderColor: C.linha, marginBottom: 8 },
  servicoAtivo: { borderColor: C.preto, backgroundColor: C.off },
  caixa: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: '#bdb6ad', alignItems: 'center', justifyContent: 'center' },
  servNome: { fontFamily: 'Manrope_700Bold', fontSize: 15, color: C.preto },
  servDesc: { fontFamily: 'Manrope_500Medium', fontSize: 12.5, color: C.cinza },
  servPreco: { fontFamily: 'Manrope_700Bold', fontSize: 14, color: C.preto },

  rotulo: { fontFamily: 'Manrope_700Bold', fontSize: 13, color: C.preto, marginBottom: 6 },
  input: { borderWidth: 1.5, borderColor: C.linha, borderRadius: 12, paddingHorizontal: 14, height: 48, fontFamily: 'Manrope_500Medium', fontSize: 15, color: C.preto, backgroundColor: C.branco },
  erro: { fontFamily: 'Manrope_600SemiBold', fontSize: 12.5, color: '#c0392b', marginTop: 5 },

  resumo: { borderWidth: 1, borderColor: C.linha, borderRadius: 14, marginTop: 6 },
  linhaRes: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, paddingHorizontal: 16, gap: 10 },
  resK: { fontFamily: 'Manrope_600SemiBold', fontSize: 13, color: C.cinza, width: 84 },
  resV: { fontFamily: 'Manrope_700Bold', fontSize: 14.5, color: C.preto, flex: 1 },
  editar: { fontFamily: 'Manrope_600SemiBold', fontSize: 12, color: C.madeira, textDecorationLine: 'underline' },

  rodape: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: 16, paddingHorizontal: 22, borderTopWidth: 1, borderTopColor: C.linha, backgroundColor: C.branco },
  selecao: { fontFamily: 'Manrope_600SemiBold', fontSize: 13, color: C.cinza, flexShrink: 1 },
  btn: { backgroundColor: C.preto, paddingVertical: 13, paddingHorizontal: 20, borderRadius: 999, alignItems: 'center' },
  btnClaro: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: C.preto },
  btnTxt: { fontFamily: 'Manrope_700Bold', fontSize: 14.5, color: C.branco },

  sucesso: { padding: 30, paddingBottom: 36, alignItems: 'stretch' },
  check: { width: 76, height: 76, borderRadius: 38, backgroundColor: '#2e7d4f', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 18 },
});
