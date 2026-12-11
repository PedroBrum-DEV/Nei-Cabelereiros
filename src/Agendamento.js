// Agendamento online: serviço → calendário + horário → dados → confirmação (ticket)
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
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
import { F } from './tema';
import { Textura, TesouraTraco } from './Decor';
import * as I from './Icones';

const NATIVE = Platform.OS !== 'web';
const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const DIAS_CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const PASSOS = [
  { titulo: 'Serviço', Icone: I.Tesoura },
  { titulo: 'Data e hora', Icone: I.Calendario },
  { titulo: 'Seus dados', Icone: I.Pessoa },
  { titulo: 'Confirmar', Icone: I.Check },
];

/* ---------- utilidades ---------- */
const dd = (n) => String(n).padStart(2, '0');
const minutos = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
const paraHora = (min) => `${dd(Math.floor(min / 60))}:${dd(min % 60)}`;
const dataLonga = (d) => `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`;
const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const mesmoDia = (a, b) => a && b && a.toDateString() === b.toDateString();
const valorNum = (v) => (typeof v === 'string' && v.startsWith('R$') ? Number(v.replace(/\D/g, '')) : 0);
const hoje0 = () => {
  const h = new Date();
  h.setHours(0, 0, 0, 0);
  return h;
};
const limiteData = () => {
  const d = hoje0();
  d.setDate(d.getDate() + agenda.diasAFrente);
  return d;
};

function horariosDoDia(dia) {
  const f = agenda.funcionamento[dia.getDay()];
  if (!f) return [];
  const agora = new Date();
  const ehHoje = mesmoDia(dia, agora);
  const limite = agora.getHours() * 60 + agora.getMinutes() + agenda.antecedenciaMin;
  const lista = [];
  for (let m = minutos(f[0]); m <= minutos(f[1]) - agenda.intervalo; m += agenda.intervalo) {
    lista.push({ hora: paraHora(m), livre: !(ehHoje && m < limite) });
  }
  return lista;
}
const diaDisponivel = (d) => {
  if (d < hoje0() || d > limiteData() || !agenda.funcionamento[d.getDay()]) return false;
  return horariosDoDia(d).some((h) => h.livre);
};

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
function Mola({ onPress, disabled, style, caixa, children, escala = 0.95, ...rest }) {
  const v = useRef(new Animated.Value(1)).current;
  const [hover, setHover] = useState(false);
  const ir = (to) => Animated.spring(v, { toValue: to, friction: 6, tension: 260, useNativeDriver: NATIVE }).start();
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => ir(escala)}
      onPressOut={() => ir(1)}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      style={caixa}
      {...rest}
    >
      <Animated.View style={[typeof style === 'function' ? style(hover) : style, { transform: [{ scale: v }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

/* Etapas: vertical (desktop, no painel escuro) ou horizontal (celular) */
function Etapas({ passo, valores, vertical, irPara }) {
  const prog = useRef(new Animated.Value(passo)).current;
  useEffect(() => {
    Animated.spring(prog, { toValue: passo, friction: 9, tension: 70, useNativeDriver: false }).start();
  }, [passo]);
  if (vertical) {
    return (
      <View style={{ marginTop: 34 }}>
        <View style={ag.etapaTrilhoV}>
          <Animated.View style={[ag.etapaTrilhoVCheio, { height: prog.interpolate({ inputRange: [0, 3], outputRange: ['0%', '100%'], extrapolate: 'clamp' }) }]} />
        </View>
        {PASSOS.map(({ titulo, Icone }, i) => {
          const feito = i < passo;
          const atual = i === passo;
          return (
            <Pressable key={titulo} disabled={i > passo} onPress={() => irPara(i)} style={ag.etapaV}>
              <View style={[ag.etapaBola, feito && ag.etapaBolaFeita, atual && ag.etapaBolaAtual]}>
                {feito ? <I.Check size={15} color={C.preto} /> : <Icone size={15} color={atual ? C.preto : '#8d8d8d'} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[ag.etapaTit, (atual || feito) && { color: C.branco }]}>{titulo}</Text>
                <Text style={ag.etapaVal} numberOfLines={2}>
                  {valores[i] || (atual ? 'Em andamento' : '—')}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    );
  }
  return (
    <View style={ag.etapasH}>
      {PASSOS.map(({ titulo }, i) => (
        <View key={titulo} style={{ flex: 1, gap: 6 }}>
          <View style={ag.segFundo}>
            <Animated.View
              style={[ag.segCheio, { width: prog.interpolate({ inputRange: [i - 1, i, i + 1], outputRange: ['0%', '55%', '100%'], extrapolate: 'clamp' }) }]}
            />
          </View>
          <Text style={[ag.segTxt, i <= passo && { color: C.branco }]} numberOfLines={1}>
            {titulo}
          </Text>
        </View>
      ))}
    </View>
  );
}

/* Calendário mensal */
function Calendario({ dia, aoEscolher, celula }) {
  const hoje = hoje0();
  const lim = limiteData();
  const [mes, setMes] = useState(() => {
    const base = dia || hoje;
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const anim = useRef(new Animated.Value(1)).current;
  const dir = useRef(1);
  const podeVoltar = mes > new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const podeAvancar = mes < new Date(lim.getFullYear(), lim.getMonth(), 1);
  const trocar = (d) => {
    dir.current = d;
    anim.setValue(0);
    setMes((m) => new Date(m.getFullYear(), m.getMonth() + d, 1));
    Animated.timing(anim, { toValue: 1, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  };
  const celulas = [];
  for (let i = 0; i < mes.getDay(); i++) celulas.push(null);
  const total = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  for (let n = 1; n <= total; n++) celulas.push(new Date(mes.getFullYear(), mes.getMonth(), n));
  while (celulas.length % 7) celulas.push(null);

  return (
    <View>
      <View style={ag.calTopo}>
        <Text style={ag.calMes}>
          {MESES[mes.getMonth()]} <Text style={{ color: C.cinza, fontFamily: F.tituloLeve }}>{mes.getFullYear()}</Text>
        </Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Mola disabled={!podeVoltar} onPress={() => trocar(-1)} style={[ag.calSeta, !podeVoltar && { opacity: 0.3 }]} accessibilityLabel="Mês anterior">
            <I.SetaEsq size={16} />
          </Mola>
          <Mola disabled={!podeAvancar} onPress={() => trocar(1)} style={[ag.calSeta, !podeAvancar && { opacity: 0.3 }]} accessibilityLabel="Próximo mês">
            <I.SetaDir size={16} />
          </Mola>
        </View>
      </View>
      <View style={ag.calLinha}>
        {SEMANA.map((s, i) => (
          <Text key={i} style={[ag.calSem, { width: celula }]}>
            {s}
          </Text>
        ))}
      </View>
      <Animated.View
        style={{
          opacity: anim,
          transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [dir.current * 24, 0] }) }],
        }}
      >
        {Array.from({ length: celulas.length / 7 }).map((_, l) => (
          <View key={l} style={ag.calLinha}>
            {celulas.slice(l * 7, l * 7 + 7).map((d, k) => {
              if (!d) return <View key={k} style={{ width: celula, height: celula }} />;
              const livre = diaDisponivel(d);
              const sel = mesmoDia(d, dia);
              const ehHoje = mesmoDia(d, hoje);
              return (
                <Mola
                  key={k}
                  disabled={!livre}
                  onPress={() => aoEscolher(d)}
                  escala={0.86}
                  accessibilityLabel={`${d.getDate()} de ${MESES[d.getMonth()]}${livre ? '' : ', indisponível'}`}
                  style={(hover) => [
                    ag.calDia,
                    { width: celula - 4, height: celula - 4, borderRadius: (celula - 4) / 2, margin: 2 },
                    livre && hover && !sel && { backgroundColor: C.off },
                    ehHoje && !sel && { borderWidth: 1.5, borderColor: C.preto },
                    sel && ag.calDiaSel,
                  ]}
                >
                  <Text style={[ag.calNum, !livre && ag.calNumOff, sel && { color: C.branco }]}>{d.getDate()}</Text>
                  {livre && !sel && <View style={ag.calPonto} />}
                </Mola>
              );
            })}
          </View>
        ))}
      </Animated.View>
      <View style={ag.legenda}>
        <View style={ag.legItem}>
          <View style={[ag.calPonto, { position: 'relative', bottom: 0 }]} />
          <Text style={ag.legTxt}>Com horários</Text>
        </View>
        <View style={ag.legItem}>
          <View style={{ width: 12, height: 12, borderRadius: 6, borderWidth: 1.5, borderColor: C.preto }} />
          <Text style={ag.legTxt}>Hoje</Text>
        </View>
        <View style={ag.legItem}>
          <Text style={[ag.legTxt, { textDecorationLine: 'line-through', color: '#bdbdbd' }]}>12</Text>
          <Text style={ag.legTxt}>Fechado</Text>
        </View>
      </View>
    </View>
  );
}

/* Horários do dia escolhido */
function Horarios({ dia, hora, aoEscolher, colunas }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    anim.setValue(0);
    Animated.timing(anim, { toValue: 1, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  }, [dia && dia.getTime()]);

  if (!dia) {
    return (
      <View style={ag.vazio}>
        <View style={ag.vazioIc}>
          <I.Relogio size={26} color={C.cinza} />
        </View>
        <Text style={ag.vazioTit}>Escolha um dia</Text>
        <Text style={ag.vazioTxt}>Toque numa data do calendário para ver os horários livres.</Text>
      </View>
    );
  }
  const lista = horariosDoDia(dia);
  const livres = lista.filter((h) => h.livre).length;
  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }}>
      <Text style={ag.horDia}>{maiuscula(dataLonga(dia))}</Text>
      <Text style={ag.horQtd}>
        {livres} horário{livres === 1 ? '' : 's'} disponíve{livres === 1 ? 'l' : 'is'}
      </Text>
      {[
        ['Manhã', 0, 12 * 60],
        ['Tarde', 12 * 60, 18 * 60],
        ['Noite', 18 * 60, 24 * 60],
      ].map(([periodo, ini, fim]) => {
        const doPeriodo = lista.filter((h) => minutos(h.hora) >= ini && minutos(h.hora) < fim);
        if (!doPeriodo.length) return null;
        return (
          <View key={periodo} style={{ marginBottom: 14 }}>
            <Text style={ag.periodo}>{periodo}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
              {doPeriodo.map((h) => {
                const sel = hora === h.hora;
                return (
                  <Mola
                    key={h.hora}
                    disabled={!h.livre}
                    onPress={() => aoEscolher(h.hora)}
                    escala={0.9}
                    caixa={{ width: `${100 / colunas - 2.4}%` }}
                    style={(hover) => [
                      ag.hor,
                      hover && h.livre && !sel && { borderColor: C.preto },
                      sel && ag.horSel,
                      !h.livre && ag.horOff,
                    ]}
                  >
                    <Text style={[ag.horTxt, sel && { color: C.branco }, !h.livre && { color: '#c4c4c4', textDecorationLine: 'line-through' }]}>{h.hora}</Text>
                  </Mola>
                );
              })}
            </View>
          </View>
        );
      })}
    </Animated.View>
  );
}

function Campo({ rotulo, Icone, erro, ...props }) {
  const [foco, setFoco] = useState(false);
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={ag.rotulo}>{rotulo}</Text>
      <View style={[ag.campo, foco && ag.campoFoco, erro && { borderColor: '#c0392b' }, props.multiline && { alignItems: 'flex-start', paddingTop: 12 }]}>
        <Icone size={18} color={foco ? C.preto : '#9a9a9a'} />
        <TextInput
          {...props}
          onFocus={() => setFoco(true)}
          onBlur={() => setFoco(false)}
          placeholderTextColor="#a8a8a8"
          style={[ag.input, props.multiline && { height: 70, textAlignVertical: 'top' }, Platform.OS === 'web' && { outlineStyle: 'none' }]}
        />
      </View>
      {erro ? <Text style={ag.erro}>{erro}</Text> : null}
    </View>
  );
}

function Ticket({ escolhidos, dia, hora, nome, telefone, obs, total, irPara }) {
  return (
    <View style={ag.ticket}>
      <View style={ag.ticketTopo}>
        <Textura cor={C.branco} opacidade={0.08} espaco={14} />
        <View style={{ position: 'absolute', right: -12, top: -8, opacity: 0.18 }}>
          <TesouraTraco size={120} cor={C.branco} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
          <View style={ag.ticketData}>
            <Text style={ag.ticketMes}>{dia ? MESES[dia.getMonth()].slice(0, 3).toUpperCase() : ''}</Text>
            <Text style={ag.ticketDia}>{dia ? dia.getDate() : ''}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={ag.ticketSem}>{dia ? maiuscula(DIAS[dia.getDay()]) : ''}</Text>
            <Text style={ag.ticketHora}>{hora}</Text>
            <Text style={ag.ticketLocal} numberOfLines={1}>
              {salao.endereco}
            </Text>
          </View>
        </View>
        <Pressable onPress={() => irPara(1)} style={ag.ticketEditar}>
          <Text style={ag.ticketEditarTxt}>alterar</Text>
        </Pressable>
      </View>
      {/* picote */}
      <View style={ag.picote}>
        <View style={[ag.furo, { left: -12 }]} />
        <View style={ag.tracejado} />
        <View style={[ag.furo, { right: -12 }]} />
      </View>
      <View style={{ padding: 20, paddingTop: 6 }}>
        <View style={ag.ticketLinhaTopo}>
          <Text style={ag.ticketRot}>SERVIÇOS</Text>
          <Text style={ag.ticketLink} onPress={() => irPara(0)}>
            alterar
          </Text>
        </View>
        {escolhidos.map((s) => (
          <View key={s[0]} style={ag.ticketServ}>
            <Text style={ag.ticketServNome}>{s[0]}</Text>
            <Text style={ag.ticketServPreco}>{s[2] === 'consulta' ? 'sob consulta' : s[2]}</Text>
          </View>
        ))}
        {total > 0 && (
          <View style={[ag.ticketServ, { borderBottomWidth: 0, paddingTop: 12 }]}>
            <Text style={[ag.ticketServNome, { fontFamily: F.forte }]}>Total estimado</Text>
            <Text style={[ag.ticketServPreco, { fontSize: 18 }]}>a partir de R$ {total}</Text>
          </View>
        )}
        <View style={[ag.ticketLinhaTopo, { marginTop: 14 }]}>
          <Text style={ag.ticketRot}>CLIENTE</Text>
          <Text style={ag.ticketLink} onPress={() => irPara(2)}>
            alterar
          </Text>
        </View>
        <Text style={ag.ticketCliente}>{nome}</Text>
        <Text style={ag.ticketTel}>{telefone}</Text>
        {obs.trim() ? <Text style={[ag.ticketTel, { fontStyle: 'italic', marginTop: 6 }]}>“{obs.trim()}”</Text> : null}
      </View>
    </View>
  );
}

function Sucesso({ resumo, fechar }) {
  const a = useRef(new Animated.Value(0)).current;
  const anel = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(a, { toValue: 1, friction: 5, tension: 60, useNativeDriver: NATIVE }).start();
    Animated.loop(Animated.timing(anel, { toValue: 1, duration: 1800, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE })).start();
  }, []);
  return (
    <View style={{ alignItems: 'center', padding: 30, paddingTop: 40 }}>
      <View style={{ width: 96, height: 96, alignItems: 'center', justifyContent: 'center', marginBottom: 22 }}>
        <Animated.View
          style={[
            ag.sucAnel,
            { opacity: anel.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }), transform: [{ scale: anel.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] }) }] },
          ]}
        />
        <Animated.View style={[ag.sucBola, { opacity: a, transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }] }]}>
          <I.Check size={40} color={C.branco} />
        </Animated.View>
      </View>
      <Text style={ag.sucTit}>{salao.whatsapp ? 'Pedido enviado!' : 'Agendamento simulado'}</Text>
      <Text style={ag.sucTxt}>{resumo}</Text>
      <Text style={[ag.sucTxt, { fontSize: 13.5, marginTop: 4 }]}>
        {salao.whatsapp
          ? `O salão confirma pelo seu telefone. Dúvidas: ${salao.telefones[0].rotulo}.`
          : 'Na versão final, este pedido chega no WhatsApp do salão, que confirma o horário.'}
      </Text>
      <Mola onPress={fechar} style={[ag.btn, { marginTop: 22, paddingHorizontal: 44 }]}>
        <Text style={ag.btnTxt}>Fechar</Text>
      </Mola>
    </View>
  );
}

/* ---------- componente principal ---------- */
export default function Agendamento({ aberto, fechar, servicoInicial }) {
  const { width, height } = useWindowDimensions();
  const largo = width >= 860;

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

  const rolagem = useRef(null);
  const yHorarios = useRef(0);
  const entrada = useRef(new Animated.Value(0)).current;
  const troca = useRef(new Animated.Value(1)).current;
  const direcao = useRef(1);

  useEffect(() => {
    if (aberto) {
      setPasso(0);
      setEnviado(false);
      setErros({});
      setDia(null);
      setHora(null);
      setEscolhidos(servicoInicial ? [servicoInicial] : []);
      if (servicoInicial) setCat(categorias.find((c) => c.itens.some((i) => i[0] === servicoInicial[0]))?.id || categorias[0].id);
      entrada.setValue(0);
      Animated.spring(entrada, { toValue: 1, friction: 9, tension: 60, useNativeDriver: NATIVE }).start();
    }
  }, [aberto]);

  const irPara = (n) => {
    if (n === passo) return;
    direcao.current = n > passo ? 1 : -1;
    troca.setValue(0);
    setPasso(n);
    Animated.timing(troca, { toValue: 1, duration: 360, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  };

  const alternarServico = (item) =>
    setEscolhidos((atual) => (atual.some((s) => s[0] === item[0]) ? atual.filter((s) => s[0] !== item[0]) : [...atual, item]));

  const total = escolhidos.reduce((t, s) => t + valorNum(s[2]), 0);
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
  const confirmar = () => {
    const texto = montarMensagem({ servicos: escolhidos, dia, hora, nome: nome.trim(), telefone, obs });
    if (salao.whatsapp) Linking.openURL(`https://wa.me/${salao.whatsapp}?text=${encodeURIComponent(texto)}`);
    // Ponto de integração: salvar o pedido num banco (ex.: Supabase) para bloquear horários ocupados.
    setEnviado(true);
  };
  const fechar_ = () => {
    Animated.timing(entrada, { toValue: 0, duration: 220, useNativeDriver: NATIVE }).start(() => fechar());
  };

  const valores = [
    escolhidos.length ? escolhidos.map((s) => s[0]).join(', ') : '',
    dia ? `${DIAS_CURTO[dia.getDay()]}, ${dia.getDate()} ${MESES[dia.getMonth()].slice(0, 3)}${hora ? ` · ${hora}` : ''}` : '',
    nome.trim(),
    '',
  ];

  const larguraJanela = Math.min(980, width - 40);
  const larguraConteudo = largo ? larguraJanela - 300 - 64 : width - 40;
  const lado = largo && larguraConteudo > 560; // calendário e horários lado a lado
  const celula = lado ? 44 : Math.floor(Math.min(larguraConteudo, 420) / 7);
  const catAtual = categorias.find((c) => c.id === cat);

  /* ---------- passos ---------- */
  const conteudo = [
    <View key="0">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 4 }} style={{ marginBottom: 16, flexGrow: 0 }}>
        {categorias.map((c) => {
          const n = escolhidos.filter((s) => c.itens.some((i) => i[0] === s[0])).length;
          return (
            <Mola key={c.id} onPress={() => setCat(c.id)} style={[ag.pill, cat === c.id && ag.pillAtiva]}>
              <Text style={[ag.pillTxt, cat === c.id && { color: C.branco }]}>{c.nome}</Text>
              {n > 0 && (
                <View style={[ag.pillNum, cat === c.id && { backgroundColor: C.branco }]}>
                  <Text style={[ag.pillNumTxt, cat === c.id && { color: C.preto }]}>{n}</Text>
                </View>
              )}
            </Mola>
          );
        })}
      </ScrollView>
      <View key={cat} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {catAtual.itens.map((it) => {
          const marcado = escolhidos.some((s) => s[0] === it[0]);
          return (
            <Mola
              key={it[0]}
              onPress={() => alternarServico(it)}
              escala={0.97}
              caixa={{ width: largo ? '48.5%' : '100%' }}
              style={(hover) => [ag.serv, hover && !marcado && { borderColor: '#bdbdbd' }, marcado && ag.servSel]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[ag.servNome, marcado && { color: C.branco }]}>{it[0]}</Text>
                <Text style={[ag.servDesc, marcado && { color: '#bdbdbd' }]}>{it[1]}</Text>
                <Text style={[ag.servPreco, marcado && { color: C.branco }]}>
                  {it[2] === 'consulta' ? 'Sob consulta' : <Text>a partir de <Text style={{ fontFamily: F.forte }}>{it[2]}</Text></Text>}
                </Text>
              </View>
              <View style={[ag.servMarca, marcado && ag.servMarcaSel]}>{marcado ? <I.Check size={15} color={C.preto} /> : <I.Mais size={15} color={C.preto} />}</View>
            </Mola>
          );
        })}
      </View>
    </View>,

    <View key="1" style={lado ? { flexDirection: 'row', gap: 28 } : null}>
      <View style={lado ? { width: celula * 7 } : { alignSelf: 'center', width: celula * 7 }}>
        <Calendario
          dia={dia}
          celula={celula}
          aoEscolher={(d) => {
            setDia(d);
            setHora(null);
            if (!lado) setTimeout(() => rolagem.current?.scrollTo({ y: Math.max(0, yHorarios.current - 8), animated: true }), 120);
          }}
        />
      </View>
      <View style={[{ flex: 1 }, lado ? ag.horPainel : { marginTop: 22 }]} onLayout={(e) => (yHorarios.current = e.nativeEvent.layout.y)}>
        <Horarios dia={dia} hora={hora} aoEscolher={setHora} colunas={lado ? 3 : 4} />
      </View>
    </View>,

    <View key="2" style={{ maxWidth: 520 }}>
      <Campo rotulo="Nome" Icone={I.Pessoa} placeholder="Como podemos te chamar?" value={nome} onChangeText={setNome} erro={erros.nome} autoComplete="name" />
      <Campo
        rotulo="WhatsApp ou telefone"
        Icone={I.Telefone}
        placeholder="(11) 90000-0000"
        value={telefone}
        onChangeText={(v) => setTelefone(mascaraTelefone(v))}
        keyboardType="phone-pad"
        erro={erros.telefone}
        autoComplete="tel"
      />
      <Campo rotulo="Observação (opcional)" Icone={I.Balao} placeholder="Ex.: cabelo comprido, quero falar com o Nei..." value={obs} onChangeText={setObs} multiline />
      <View style={ag.aviso}>
        <I.Estrela size={16} color={C.cinza} />
        <Text style={ag.avisoTxt}>Seus dados são usados só para confirmar o horário.</Text>
      </View>
    </View>,

    <View key="3" style={{ maxWidth: 520, alignSelf: largo ? 'flex-start' : 'stretch', width: '100%' }}>
      <Ticket escolhidos={escolhidos} dia={dia} hora={hora} nome={nome} telefone={telefone} obs={obs} total={total} irPara={irPara} />
      <Text style={[ag.avisoTxt, { marginTop: 14 }]}>
        {salao.whatsapp ? 'Ao confirmar, abrimos o WhatsApp do salão com a mensagem pronta.' : 'Demonstração: no site final, o pedido vai direto para o WhatsApp do salão.'}
      </Text>
    </View>,
  ];

  const titulos = ['O que vamos fazer?', 'Quando fica bom?', 'Quase lá!', 'Confira seu horário'];
  const subtitulos = [
    'Escolha um ou mais serviços.',
    'Escolha o dia no calendário e depois o horário.',
    'Seus dados para a confirmação.',
    'Se estiver tudo certo, é só confirmar.',
  ];

  const deslize = troca.interpolate({ inputRange: [0, 1], outputRange: [direcao.current * 40, 0] });
  const corpo = enviado ? (
    <Sucesso resumo={`${escolhidos.map((s) => s[0]).join(', ')}\n${dia ? dataLonga(dia) : ''} às ${hora}`} fechar={fechar_} />
  ) : (
    <>
      <View style={[ag.cabeca, !largo && { paddingTop: 18 }]}>
        <Text style={ag.passoRot}>
          PASSO {passo + 1} DE 4 · {PASSOS[passo].titulo.toUpperCase()}
        </Text>
        <Animated.Text style={[ag.passoTit, { opacity: troca }]}>{titulos[passo]}</Animated.Text>
        <Text style={ag.passoSub}>{subtitulos[passo]}</Text>
      </View>
      <ScrollView ref={rolagem} style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: largo ? 32 : 20, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        <Animated.View style={{ opacity: troca, transform: [{ translateX: deslize }] }}>{conteudo[passo]}</Animated.View>
      </ScrollView>
      <View style={[ag.rodape, !largo && { paddingHorizontal: 20 }]}>
        <View style={{ flexShrink: 1 }}>
          <Text style={ag.rodapeRot} numberOfLines={1}>
            {escolhidos.length ? `${escolhidos.length} serviço${escolhidos.length > 1 ? 's' : ''}` : 'Nenhum serviço'}
            {total > 0 ? ' · a partir de' : ''}
          </Text>
          <Text style={ag.rodapeVal} numberOfLines={1}>
            {total > 0 ? `R$ ${total}` : '—'}
            {hora && !largo ? `  ·  ${hora}` : ''}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {passo > 0 && (
            <Mola onPress={() => irPara(passo - 1)} style={[ag.btn, ag.btnClaro]} accessibilityLabel="Voltar">
              <I.SetaEsq size={18} />
            </Mola>
          )}
          {passo < 3 ? (
            <Mola onPress={avancar} disabled={!podeAvancar} style={[ag.btn, !podeAvancar && { opacity: 0.3 }]}>
              <Text style={ag.btnTxt}>Continuar</Text>
              <I.SetaDir size={16} color={C.branco} />
            </Mola>
          ) : (
            <Mola onPress={confirmar} style={ag.btn}>
              <Text style={ag.btnTxt}>Confirmar</Text>
              <I.Check size={16} color={C.branco} />
            </Mola>
          )}
        </View>
      </View>
    </>
  );

  return (
    <Modal visible={aberto} transparent animationType="none" onRequestClose={fechar_}>
      <Animated.View style={[ag.fundo, { opacity: entrada }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={fechar_} accessibilityLabel="Fechar" />
      </Animated.View>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[{ flex: 1, justifyContent: 'flex-end' }, largo && { justifyContent: 'center', alignItems: 'center' }]}
        pointerEvents="box-none"
      >
        <Animated.View
          style={[
            ag.janela,
            largo
              ? { width: larguraJanela, height: Math.min(680, height - 40), borderRadius: 28, flexDirection: 'row' }
              : { height: height - 24, borderTopLeftRadius: 26, borderTopRightRadius: 26 },
            {
              opacity: entrada.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }),
              transform: largo
                ? [{ scale: entrada.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }, { translateY: entrada.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }]
                : [{ translateY: entrada.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) }],
            },
          ]}
        >
          {largo ? (
            <>
              {/* painel escuro */}
              <View style={ag.painel}>
                <Textura cor={C.branco} opacidade={0.07} espaco={15} />
                <View style={{ position: 'absolute', right: -40, bottom: -30, opacity: 0.12 }}>
                  <TesouraTraco size={240} cor={C.branco} />
                </View>
                <Image source={require('../assets/logo-branco.png')} style={{ width: 150, height: 150 / 2.75 }} resizeMode="contain" />
                <Text style={ag.painelTit}>
                  Agende seu <Text style={{ fontFamily: F.italico, color: '#cfcfcf' }}>horário</Text>
                </Text>
                <Etapas passo={enviado ? 4 : passo} valores={valores} vertical irPara={enviado ? () => {} : irPara} />
                <View style={{ flex: 1 }} />
                <View style={ag.painelContato}>
                  <I.Telefone size={16} color="#bdbdbd" />
                  <Text style={ag.painelContatoTxt}>Prefere ligar? {salao.telefones[0].rotulo}</Text>
                </View>
              </View>
              <View style={{ flex: 1, backgroundColor: C.branco }}>
                <Mola onPress={fechar_} style={ag.x} accessibilityLabel="Fechar agendamento">
                  <I.Fechar size={18} />
                </Mola>
                {corpo}
              </View>
            </>
          ) : (
            <>
              <View style={ag.topoMob}>
                <Textura cor={C.branco} opacidade={0.07} espaco={14} />
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Image source={require('../assets/logo-branco.png')} style={{ width: 112, height: 112 / 2.75 }} resizeMode="contain" />
                  <Mola onPress={fechar_} style={[ag.x, ag.xEscuro, { position: 'relative', top: 0, right: 0 }]} accessibilityLabel="Fechar agendamento">
                    <I.Fechar size={18} color={C.branco} />
                  </Mola>
                </View>
                {!enviado && <Etapas passo={passo} valores={valores} irPara={irPara} />}
              </View>
              <View style={{ flex: 1 }}>{corpo}</View>
            </>
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/* ---------- estilos ---------- */
const ag = StyleSheet.create({
  fundo: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(12,12,12,0.6)' },
  janela: { backgroundColor: C.branco, overflow: 'hidden', width: '100%', shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 50, shadowOffset: { width: 0, height: 30 } },

  painel: { width: 300, backgroundColor: C.preto, padding: 30, overflow: 'hidden' },
  painelTit: { fontFamily: F.titulo, fontSize: 30, lineHeight: 34, color: C.branco, marginTop: 26 },
  painelContato: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#2a2a2a' },
  painelContatoTxt: { fontFamily: F.medio, fontSize: 12.5, color: '#bdbdbd' },

  etapaTrilhoV: { position: 'absolute', left: 17, top: 18, bottom: 40, width: 2, backgroundColor: '#2c2c2c' },
  etapaTrilhoVCheio: { width: 2, backgroundColor: C.branco },
  etapaV: { flexDirection: 'row', gap: 14, marginBottom: 22, alignItems: 'flex-start' },
  etapaBola: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#1f1f1f', borderWidth: 1.5, borderColor: '#333', alignItems: 'center', justifyContent: 'center' },
  etapaBolaFeita: { backgroundColor: '#d9d9d9', borderColor: '#d9d9d9' },
  etapaBolaAtual: { backgroundColor: C.branco, borderColor: C.branco },
  etapaTit: { fontFamily: F.forte, fontSize: 14.5, color: '#7d7d7d', marginTop: 2 },
  etapaVal: { fontFamily: F.texto, fontSize: 12.5, color: '#9a9a9a', marginTop: 2, lineHeight: 17 },

  topoMob: { backgroundColor: C.preto, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16, overflow: 'hidden' },
  etapasH: { flexDirection: 'row', gap: 8, marginTop: 16 },
  segFundo: { height: 4, borderRadius: 2, backgroundColor: '#333', overflow: 'hidden' },
  segCheio: { height: 4, borderRadius: 2, backgroundColor: C.branco },
  segTxt: { fontFamily: F.medio, fontSize: 10.5, color: '#7d7d7d' },

  x: { position: 'absolute', top: 18, right: 18, zIndex: 5, width: 40, height: 40, borderRadius: 20, backgroundColor: C.off, alignItems: 'center', justifyContent: 'center' },
  xEscuro: { backgroundColor: '#262626' },

  cabeca: { paddingHorizontal: 32, paddingTop: 30, paddingBottom: 18 },
  passoRot: { fontFamily: F.forte, fontSize: 11, letterSpacing: 1.8, color: C.cinza },
  passoTit: { fontFamily: F.titulo, fontSize: 32, lineHeight: 38, color: C.preto, marginTop: 6, letterSpacing: -0.5 },
  passoSub: { fontFamily: F.texto, fontSize: 14.5, color: C.cinza, marginTop: 4 },

  pill: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999, backgroundColor: C.off },
  pillAtiva: { backgroundColor: C.preto },
  pillTxt: { fontFamily: F.forte, fontSize: 13.5, color: C.preto },
  pillNum: { minWidth: 20, height: 20, borderRadius: 10, backgroundColor: C.preto, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  pillNumTxt: { fontFamily: F.forte, fontSize: 11, color: C.branco },

  serv: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 18, borderWidth: 1.5, borderColor: C.linha, backgroundColor: C.branco },
  servSel: { backgroundColor: C.preto, borderColor: C.preto },
  servNome: { fontFamily: F.titulo, fontSize: 18, color: C.preto },
  servDesc: { fontFamily: F.texto, fontSize: 12.5, color: C.cinza, marginTop: 1 },
  servPreco: { fontFamily: F.texto, fontSize: 13, color: C.preto, marginTop: 8 },
  servMarca: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.off, alignItems: 'center', justifyContent: 'center' },
  servMarcaSel: { backgroundColor: C.branco },

  calTopo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  calMes: { fontFamily: F.titulo, fontSize: 22, color: C.preto, textTransform: 'capitalize' },
  calSeta: { width: 36, height: 36, borderRadius: 18, borderWidth: 1.5, borderColor: C.linha, alignItems: 'center', justifyContent: 'center' },
  calLinha: { flexDirection: 'row' },
  calSem: { textAlign: 'center', fontFamily: F.forte, fontSize: 11.5, color: '#a3a3a3', paddingVertical: 6 },
  calDia: { alignItems: 'center', justifyContent: 'center' },
  calDiaSel: { backgroundColor: C.preto, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 10, shadowOffset: { width: 0, height: 5 } },
  calNum: { fontFamily: F.forte, fontSize: 14.5, color: C.preto },
  calNumOff: { color: '#cfcfcf', textDecorationLine: 'line-through', fontFamily: F.texto },
  calPonto: { position: 'absolute', bottom: 5, width: 4, height: 4, borderRadius: 2, backgroundColor: '#2e9b5f' },
  legenda: { flexDirection: 'row', gap: 16, marginTop: 12, flexWrap: 'wrap' },
  legItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legTxt: { fontFamily: F.medio, fontSize: 11.5, color: C.cinza },

  horPainel: { backgroundColor: C.off, borderRadius: 20, padding: 18, minHeight: 330 },
  horDia: { fontFamily: F.titulo, fontSize: 19, color: C.preto },
  horQtd: { fontFamily: F.medio, fontSize: 12.5, color: '#2e9b5f', marginTop: 2, marginBottom: 14 },
  periodo: { fontFamily: F.forte, fontSize: 11, letterSpacing: 1.4, color: C.cinza, textTransform: 'uppercase', marginBottom: 8 },
  hor: { paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, borderColor: C.linha, backgroundColor: C.branco, alignItems: 'center' },
  horSel: { backgroundColor: C.preto, borderColor: C.preto },
  horOff: { backgroundColor: 'transparent', borderColor: 'transparent' },
  horTxt: { fontFamily: F.forte, fontSize: 14, color: C.preto },
  vazio: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40, paddingHorizontal: 20 },
  vazioIc: { width: 60, height: 60, borderRadius: 30, backgroundColor: C.branco, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  vazioTit: { fontFamily: F.titulo, fontSize: 19, color: C.preto },
  vazioTxt: { fontFamily: F.texto, fontSize: 13.5, color: C.cinza, textAlign: 'center', marginTop: 4, lineHeight: 19 },

  rotulo: { fontFamily: F.forte, fontSize: 13, color: C.preto, marginBottom: 7 },
  campo: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderColor: C.linha, borderRadius: 16, paddingHorizontal: 14, minHeight: 52, backgroundColor: C.off },
  campoFoco: { borderColor: C.preto, backgroundColor: C.branco },
  input: { flex: 1, fontFamily: F.medio, fontSize: 16, color: C.preto, paddingVertical: 12 },
  erro: { fontFamily: F.medio, fontSize: 12.5, color: '#c0392b', marginTop: 5 },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  avisoTxt: { fontFamily: F.texto, fontSize: 13, color: C.cinza, lineHeight: 19 },

  ticket: { borderRadius: 22, backgroundColor: C.off, overflow: 'hidden', borderWidth: 1, borderColor: C.linha },
  ticketTopo: { backgroundColor: C.preto, padding: 22, overflow: 'hidden' },
  ticketData: { width: 72, height: 80, borderRadius: 16, backgroundColor: C.branco, alignItems: 'center', justifyContent: 'center' },
  ticketMes: { fontFamily: F.forte, fontSize: 12, letterSpacing: 1.5, color: C.cinza },
  ticketDia: { fontFamily: F.titulo, fontSize: 36, lineHeight: 40, color: C.preto },
  ticketSem: { fontFamily: F.medio, fontSize: 13, color: '#bdbdbd', textTransform: 'capitalize' },
  ticketHora: { fontFamily: F.titulo, fontSize: 34, lineHeight: 40, color: C.branco },
  ticketLocal: { fontFamily: F.texto, fontSize: 12.5, color: '#9a9a9a' },
  ticketEditar: { position: 'absolute', top: 14, right: 16 },
  ticketEditarTxt: { fontFamily: F.medio, fontSize: 12, color: '#bdbdbd', textDecorationLine: 'underline' },
  picote: { height: 24, justifyContent: 'center' },
  furo: { position: 'absolute', width: 24, height: 24, borderRadius: 12, backgroundColor: C.branco, top: 0, borderWidth: 1, borderColor: C.linha },
  tracejado: { marginHorizontal: 20, borderTopWidth: 2, borderStyle: 'dashed', borderColor: '#d6d6d6' },
  ticketLinhaTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  ticketRot: { fontFamily: F.forte, fontSize: 11, letterSpacing: 1.6, color: C.cinza },
  ticketLink: { fontFamily: F.medio, fontSize: 12, color: C.preto, textDecorationLine: 'underline' },
  ticketServ: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.linha, gap: 10 },
  ticketServNome: { fontFamily: F.medio, fontSize: 15, color: C.preto, flexShrink: 1 },
  ticketServPreco: { fontFamily: F.titulo, fontSize: 16, color: C.preto },
  ticketCliente: { fontFamily: F.titulo, fontSize: 19, color: C.preto },
  ticketTel: { fontFamily: F.texto, fontSize: 13.5, color: C.cinza },

  rodape: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 16, paddingHorizontal: 32, borderTopWidth: 1, borderTopColor: C.linha, backgroundColor: C.branco },
  rodapeRot: { fontFamily: F.medio, fontSize: 12, color: C.cinza },
  rodapeVal: { fontFamily: F.titulo, fontSize: 18, color: C.preto },
  btn: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: C.preto, height: 50, paddingHorizontal: 24, borderRadius: 999 },
  btnClaro: { backgroundColor: C.off, paddingHorizontal: 16 },
  btnTxt: { fontFamily: F.forte, fontSize: 15, color: C.branco },

  sucAnel: { position: 'absolute', width: 96, height: 96, borderRadius: 48, borderWidth: 3, borderColor: '#2e9b5f' },
  sucBola: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#2e9b5f', alignItems: 'center', justifyContent: 'center' },
  sucTit: { fontFamily: F.titulo, fontSize: 30, color: C.preto, textAlign: 'center' },
  sucTxt: { fontFamily: F.texto, fontSize: 15, lineHeight: 22, color: C.cinza, textAlign: 'center', marginTop: 8, maxWidth: 420 },
});
