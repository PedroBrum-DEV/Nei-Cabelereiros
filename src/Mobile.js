// Layout de celular: limpo, com bastante respiro, uma ideia por bloco.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { salao, depoimentos, linkAvaliacoes, categorias, cores as C } from './data';
import MapaGoogle from './MapaGoogle';
import { NATIVE, abrir, Reveal, useAgendar } from './shared';
import { Pagina, PAGINAS, useNav } from './Navegacao';
import { F } from './tema';
import * as I from './Icones';
import { FotoTrabalho, trabalhos, useVerFoto } from './Galeria';
import { BotaoAjuda } from './Tutorial';

const ASPECTO_LOGO = 2.75;

/* ---------- toque com "mola" ---------- */
function Toque({ onPress, style, children, escala = 0.97, ...rest }) {
  const v = useRef(new Animated.Value(1)).current;
  const mola = (to) => Animated.spring(v, { toValue: to, friction: 7, tension: 240, useNativeDriver: NATIVE }).start();
  const flat = StyleSheet.flatten(style) || {};
  const externo = flat.flex ? { flex: flat.flex } : null;
  const interno = flat.flex ? { ...flat, flex: undefined } : style;
  return (
    <Pressable onPress={onPress} onPressIn={() => mola(escala)} onPressOut={() => mola(1)} style={externo} {...rest}>
      <Animated.View style={[interno, { transform: [{ scale: v }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

function Secao({ titulo, acao, onAcao, children, style }) {
  return (
    <View style={[m.secao, style]}>
      {titulo ? (
        <View style={m.secTopo}>
          <Text style={m.secTitulo}>{titulo}</Text>
          {acao ? (
            <Pressable onPress={onAcao} hitSlop={10}>
              <Text style={m.secAcao}>{acao}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

function Cabeca({ rotulo, titulo, texto }) {
  return (
    <Reveal style={m.cabeca}>
      <Text style={m.cabecaRot}>{rotulo}</Text>
      <Text style={m.cabecaTit}>{titulo}</Text>
      {texto ? <Text style={m.cabecaTxt}>{texto}</Text> : null}
    </Reveal>
  );
}

function Estrelas({ size = 13, cor = '#e2a93b' }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <I.Estrela key={i} size={size} color={cor} cheia />
      ))}
    </View>
  );
}

/* Linha de serviço: limpa, com divisória */
function LinhaServico({ item, ultimo }) {
  const agendar = useAgendar();
  const [nome, desc, valor] = item;
  return (
    <Pressable onPress={() => agendar(item)} style={({ pressed }) => [m.servico, !ultimo && m.servicoDiv, pressed && { backgroundColor: C.off }]}>
      <View style={{ flex: 1 }}>
        <Text style={m.servNome}>{nome}</Text>
        <Text style={m.servDesc}>{desc}</Text>
      </View>
      <Text style={m.servPreco}>{valor === 'consulta' ? 'consulta' : valor}</Text>
      <I.SetaDir size={16} color="#b5b5b5" />
    </Pressable>
  );
}

function Depoimento({ d }) {
  return (
    <View style={m.depo}>
      <Estrelas />
      <Text style={m.depoTxt}>“{d.texto}”</Text>
      <Text style={m.depoAutor}>
        {d.autor || 'Cliente do salão'} <Text style={{ color: '#a5a5a5' }}>· Google</Text>
      </Text>
    </View>
  );
}

function LinhaLista({ Icone, rotulo, valor, onPress, ultimo }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [m.lista, !ultimo && m.listaDiv, pressed && { backgroundColor: C.off }]}>
      <View style={m.listaIc}>
        <Icone size={18} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={m.listaRot}>{rotulo}</Text>
        <Text style={m.listaVal}>{valor}</Text>
      </View>
      {onPress ? <I.SetaDir size={16} color="#b5b5b5" /> : null}
    </Pressable>
  );
}

function Rodape() {
  return (
    <View style={m.rodape}>
      <Image source={require('../assets/logo-preto.png')} style={{ height: 34, width: 34 * ASPECTO_LOGO, opacity: 0.8 }} resizeMode="contain" />
      <Text style={m.rodapeTxt}>
        {salao.endereco} · {salao.telefones[0].rotulo}
      </Text>
      <Text style={[m.rodapeTxt, { fontSize: 11, color: '#b0b0b0' }]}>Proposta de site · demonstração</Text>
    </View>
  );
}

/* ---------- PÁGINAS ---------- */
function MInicio() {
  const agendar = useAgendar();
  const { ir } = useNav();
  const ver = useVerFoto();
  const populares = [categorias[0].itens[0], categorias[1].itens[2], categorias[0].itens[3]];
  const { width } = useWindowDimensions();
  const larguraHero = Math.min(width - 32, 520);
  const alturaHero = Math.round(larguraHero * 1.22); // mesma proporção da foto: aparece inteira, sem zoom

  return (
    <Pagina conteudoStyle={{ paddingBottom: 140 }}>
      {/* Destaque com foto */}
      <Reveal style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <View style={[m.hero, { height: alturaHero }]}>
          <Image source={trabalhos[1].foto} style={{ position: 'absolute', top: 0, left: 0, width: larguraHero, height: alturaHero }} resizeMode="cover" />
          <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.1)', 'rgba(0,0,0,0.85)']} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
          <View style={m.heroSelo}>
            <Estrelas size={11} />
            <Text style={m.heroSeloTxt}>
              {salao.nota} · {salao.avaliacoes} avaliações
            </Text>
          </View>
          <View style={{ flex: 1 }} />
          <Text style={m.heroTitulo}>
            Seu cabelo em boas mãos há <Text style={m.heroEm}>25 anos</Text>
          </Text>
          <Text style={m.heroTexto}>Corte, cor, mechas e tratamentos no Capão Redondo.</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
            <Toque onPress={() => agendar()} style={[m.heroBtn, { flex: 1 }]}>
              <Text style={m.heroBtnTxt}>Agendar horário</Text>
            </Toque>
            <Toque onPress={() => abrir(salao.telefones[0].link)} style={m.heroIc} accessibilityLabel="Ligar">
              <I.Telefone size={20} color={C.branco} />
            </Toque>
            <Toque onPress={() => abrir(salao.mapa)} style={m.heroIc} accessibilityLabel="Como chegar">
              <I.Pino size={20} color={C.branco} />
            </Toque>
          </View>
        </View>
      </Reveal>

      <Secao titulo="Trabalhos" acao="Ver fotos" onAcao={() => ver(0)}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} decelerationRate="fast" snapToInterval={152} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
          {[1, 3, 5, 7, 9, 12, 13, 2].map((i) => (
            <FotoTrabalho key={i} indice={i} legenda={false} raio={18} style={{ width: 142, height: 186 }} />
          ))}
        </ScrollView>
      </Secao>

      <Secao titulo="Mais pedidos" acao="Todos" onAcao={() => ir('servicos')}>
        <View style={m.cartao}>
          {populares.map((it, i) => (
            <LinhaServico key={it[0]} item={it} ultimo={i === populares.length - 1} />
          ))}
        </View>
      </Secao>

      <Secao titulo="Quem vai, volta" acao="Avaliações" onAcao={() => ir('avaliacoes')}>
        <View style={{ paddingHorizontal: 20 }}>
          <Depoimento d={depoimentos[0]} />
        </View>
      </Secao>

      <Secao>
        <Toque onPress={() => ir('sobre')} style={m.conheca}>
          <Image source={trabalhos[0].foto} style={m.conhecaFoto} resizeMode="cover" />
          <View style={{ flex: 1 }}>
            <Text style={m.conhecaTit}>Conheça o salão</Text>
            <Text style={m.conhecaTxt}>25 anos no Parque Maria Helena</Text>
          </View>
          <I.SetaDir size={18} />
        </Toque>
      </Secao>
      <Rodape />
    </Pagina>
  );
}

function MServicos() {
  const [cat, setCat] = useState(categorias[0].id);
  const catAtual = categorias.find((c) => c.id === cat);
  return (
    <Pagina conteudoStyle={{ paddingBottom: 140 }}>
      <Cabeca rotulo="Serviços" titulo="Serviços e preços" texto="Toque em um serviço para agendar." />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }} style={{ flexGrow: 0, marginBottom: 16 }}>
        {categorias.map((c) => (
          <Toque key={c.id} onPress={() => setCat(c.id)} style={[m.aba, cat === c.id && m.abaAtiva]} escala={0.94}>
            <Text style={[m.abaTxt, cat === c.id && { color: C.branco }]}>{c.nome}</Text>
          </Toque>
        ))}
      </ScrollView>
      <View key={cat} style={m.cartao}>
        {catAtual.itens.map((it, i) => (
          <LinhaServico key={it[0]} item={it} ultimo={i === catAtual.itens.length - 1} />
        ))}
      </View>
      <Text style={m.nota}>Valores de referência (ilustrativos). O preço final depende do comprimento e volume.</Text>
      <Rodape />
    </Pagina>
  );
}

function MSobre() {
  const agendar = useAgendar();
  const itens = [
    { Icone: I.Relogio, t: 'Mais de 25 anos', d: 'Atendendo famílias da região de geração em geração.' },
    { Icone: I.Gota, t: 'Todo tipo de cabelo', d: 'Liso, ondulado, cacheado ou crespo.' },
    { Icone: I.Tesoura, t: 'Além do cabelo', d: 'Unhas, sobrancelha e maquiagem.' },
  ];
  return (
    <Pagina conteudoStyle={{ paddingBottom: 140 }}>
      <Cabeca
        rotulo="Sobre"
        titulo="Uma história de 25 anos"
        texto="No Parque Maria Helena, pertinho da Estação Capão Redondo, o Nei cuida do cabelo de famílias inteiras. Muitos clientes começaram a vir ainda crianças e hoje trazem os filhos."
      />
      <Reveal style={m.numeros}>
        {[
          ['25+', 'anos'],
          [salao.nota, 'no Google'],
          [String(salao.avaliacoes), 'avaliações'],
        ].map(([n, t], i) => (
          <View key={t} style={[m.numero, i > 0 && { borderLeftWidth: 1, borderLeftColor: C.linha }]}>
            <Text style={m.numeroN}>{n}</Text>
            <Text style={m.numeroT}>{t}</Text>
          </View>
        ))}
      </Reveal>
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginTop: 24 }}>
        <FotoTrabalho indice={2} legenda={false} raio={18} style={{ flex: 1, height: 210 }} />
        <FotoTrabalho indice={13} legenda={false} raio={18} style={{ flex: 1, height: 210 }} />
      </View>
      <Secao titulo="Por que o Nei">
        <View style={{ paddingHorizontal: 20, gap: 18 }}>
          {itens.map(({ Icone, t, d }) => (
            <View key={t} style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}>
              <View style={m.listaIc}>
                <Icone size={18} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={m.itemT}>{t}</Text>
                <Text style={m.itemD}>{d}</Text>
              </View>
            </View>
          ))}
        </View>
      </Secao>
      <View style={{ paddingHorizontal: 20, marginTop: 28 }}>
        <Toque onPress={() => agendar()} style={m.btnP}>
          <Text style={m.btnPTxt}>Agendar horário</Text>
        </Toque>
      </View>
      <Rodape />
    </Pagina>
  );
}

function Barra({ rotulo, n, total, i }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: n / total, duration: 800, delay: 200 + i * 80, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, []);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Text style={[m.numeroT, { width: 12 }]}>{rotulo}</Text>
      <View style={m.barraFundo}>
        <Animated.View style={[m.barraCheia, { width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
      </View>
    </View>
  );
}

function MAvaliacoes() {
  const total = salao.distribuicao.reduce((a, b) => a + b, 0);
  return (
    <Pagina conteudoStyle={{ paddingBottom: 140 }}>
      <Cabeca rotulo="Avaliações" titulo="Quem vai, volta" texto="Comentários reais de clientes no Google." />
      <Reveal style={m.resumo}>
        <View style={{ alignItems: 'center', paddingRight: 20 }}>
          <Text style={m.resumoNota}>{salao.nota}</Text>
          <Estrelas size={11} />
          <Text style={[m.numeroT, { marginTop: 4 }]}>{salao.avaliacoes} avaliações</Text>
        </View>
        <View style={{ flex: 1, gap: 5 }}>
          {salao.distribuicao.map((n, i) => (
            <Barra key={i} rotulo={5 - i} n={n} total={total} i={i} />
          ))}
        </View>
      </Reveal>
      <View style={{ paddingHorizontal: 20, gap: 12, marginTop: 20 }}>
        {depoimentos.map((d, i) => (
          <Reveal key={i} delay={(i % 3) * 60}>
            <Depoimento d={d} />
          </Reveal>
        ))}
      </View>
      <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
        <Toque onPress={() => abrir(linkAvaliacoes)} style={m.btnS}>
          <Text style={m.btnSTxt}>Ver todas no Google</Text>
        </Toque>
      </View>
      <Rodape />
    </Pagina>
  );
}

function MContato() {
  return (
    <Pagina conteudoStyle={{ paddingBottom: 140 }}>
      <Cabeca rotulo="Contato" titulo="Venha nos visitar" texto={salao.referencia + '.'} />
      <Reveal style={{ paddingHorizontal: 20 }}>
        <View style={m.mapa}>
          <MapaGoogle altura={220} />
        </View>
      </Reveal>
      <View style={[m.cartao, { marginTop: 16 }]}>
        <LinhaLista Icone={I.Pino} rotulo="Endereço" valor={`${salao.endereco}, ${salao.bairro.split('·')[0].trim()}`} onPress={() => abrir(salao.mapa)} />
        {salao.telefones.map((t, i) => (
          <LinhaLista key={t.link} Icone={I.Telefone} rotulo={`Telefone ${salao.telefones.length > 1 ? i + 1 : ''}`} valor={t.rotulo} onPress={() => abrir(t.link)} />
        ))}
        <LinhaLista Icone={I.Relogio} rotulo="Horário" valor={salao.horario} />
        <LinhaLista Icone={I.Insta} rotulo="Instagram" valor="@neicabeleireiros_" onPress={() => abrir(salao.instagram)} ultimo />
      </View>
      <Rodape />
    </Pagina>
  );
}

/* ---------- barra de abas ---------- */
const ABAS = [
  { id: 'inicio', rotulo: 'Início', Icone: I.Casa },
  { id: 'servicos', rotulo: 'Serviços', Icone: I.Tesoura },
  { id: 'agendar' },
  { id: 'avaliacoes', rotulo: 'Avaliações', Icone: I.Estrela },
  { id: 'contato', rotulo: 'Contato', Icone: I.Pino },
];
const GRUPO = { inicio: 'inicio', sobre: 'inicio', servicos: 'servicos', avaliacoes: 'avaliacoes', contato: 'contato' };

function ItemAba({ id, rotulo, Icone, ativo, onPress }) {
  const a = useRef(new Animated.Value(ativo ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: ativo ? 1 : 0, duration: 220, useNativeDriver: NATIVE }).start();
  }, [ativo]);
  return (
    <Pressable onPress={onPress} style={m.abaSlot} accessibilityLabel={rotulo} accessibilityState={{ selected: ativo }}>
      <Animated.View style={[m.abaMarca, { opacity: a, transform: [{ scaleX: a }] }]} />
      <Icone size={22} color={ativo ? C.preto : '#a3a3a3'} />
      <Text style={[m.abaRot, ativo && { color: C.preto, fontFamily: F.forte }]}>{rotulo}</Text>
    </Pressable>
  );
}

function BarraAbas() {
  const { pagina, ir } = useNav();
  const agendar = useAgendar();
  return (
    <View style={m.abas}>
      {ABAS.map(({ id, rotulo, Icone }) =>
        id === 'agendar' ? (
          <View key={id} style={m.abaSlot}>
            <Toque onPress={() => agendar()} style={m.agendarBtn} escala={0.9} accessibilityLabel="Agendar horário">
              <I.Calendario size={21} color={C.branco} />
            </Toque>
          </View>
        ) : (
          <ItemAba key={id} id={id} rotulo={rotulo} Icone={Icone} ativo={GRUPO[pagina] === id} onPress={() => ir(id)} />
        )
      )}
    </View>
  );
}

/* Topo: logo + nome da página atual */
function Topo() {
  const { pagina, ir } = useNav();
  const titulo = PAGINAS.find((p) => p.id === pagina)?.titulo;
  const a = useRef(new Animated.Value(1)).current;
  const [mostrado, setMostrado] = useState(titulo);
  useEffect(() => {
    if (titulo === mostrado) return;
    Animated.timing(a, { toValue: 0, duration: 120, useNativeDriver: NATIVE }).start(() => {
      setMostrado(titulo);
      Animated.timing(a, { toValue: 1, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
    });
  }, [titulo]);
  return (
    <View style={m.topo}>
      <Pressable onPress={() => ir('inicio')} accessibilityLabel="Nei Cabeleireiros, ir para o início">
        <Image source={require('../assets/logo-preto.png')} style={{ height: 40, width: 40 * ASPECTO_LOGO }} resizeMode="contain" />
      </Pressable>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Animated.View
          style={[m.paginaPill, { opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [6, 0] }) }] }]}
          accessibilityLabel={`Página atual: ${mostrado}`}
        >
          <View style={m.paginaPonto} />
          <Text style={m.paginaTxt}>{mostrado}</Text>
        </Animated.View>
        <BotaoAjuda />
      </View>
    </View>
  );
}

const TELAS = { inicio: MInicio, servicos: MServicos, sobre: MSobre, avaliacoes: MAvaliacoes, contato: MContato };

export default function Mobile() {
  const { pagina, fade } = useNav();
  const Tela = TELAS[pagina];
  return (
    <View style={{ flex: 1, backgroundColor: C.branco }}>
      <Topo />
      <Animated.View style={{ flex: 1, overflow: 'hidden', opacity: fade }}>
        <Tela key={pagina} />
      </Animated.View>
      <BarraAbas />
    </View>
  );
}

/* ---------- estilos ---------- */
const m = StyleSheet.create({
  topo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    paddingTop: Platform.OS === 'web' ? 'calc(10px + env(safe-area-inset-top))' : 10,
    backgroundColor: C.branco,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e2e2e2',
    zIndex: 5,
  },
  paginaPill: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: C.off, borderRadius: 999, paddingVertical: 7, paddingHorizontal: 13 },
  paginaPonto: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.preto },
  paginaTxt: { fontFamily: F.forte, fontSize: 13, color: C.preto },

  cabeca: { paddingHorizontal: 20, paddingTop: 26, paddingBottom: 20 },
  cabecaRot: { fontFamily: F.forte, fontSize: 11.5, letterSpacing: 1.6, color: '#9a9a9a', textTransform: 'uppercase', marginBottom: 8 },
  cabecaTit: { fontFamily: F.titulo, fontSize: 32, lineHeight: 37, color: C.preto, letterSpacing: -0.6 },
  cabecaTxt: { fontFamily: F.texto, fontSize: 15, lineHeight: 23, color: C.cinza, marginTop: 10 },

  hero: { borderRadius: 26, overflow: 'hidden', padding: 22, backgroundColor: '#ddd' },
  heroSelo: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 999, paddingVertical: 7, paddingHorizontal: 12 },
  heroSeloTxt: { fontFamily: F.forte, fontSize: 12, color: C.preto },
  heroTitulo: { fontFamily: F.titulo, fontSize: 32, lineHeight: 37, color: C.branco, letterSpacing: -0.5 },
  heroEm: { fontFamily: F.italico, color: '#e9e9e9' },
  heroTexto: { fontFamily: F.texto, fontSize: 14.5, lineHeight: 21, color: 'rgba(255,255,255,0.85)', marginTop: 8 },
  heroBtn: { backgroundColor: C.branco, borderRadius: 16, height: 52, alignItems: 'center', justifyContent: 'center' },
  heroBtnTxt: { fontFamily: F.forte, fontSize: 15.5, color: C.preto },
  heroIc: { width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)', alignItems: 'center', justifyContent: 'center' },

  secao: { marginTop: 36 },
  secTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 20, marginBottom: 14 },
  secTitulo: { fontFamily: F.titulo, fontSize: 23, color: C.preto, letterSpacing: -0.3 },
  secAcao: { fontFamily: F.medio, fontSize: 13.5, color: C.cinza },

  cartao: { marginHorizontal: 20, borderRadius: 20, backgroundColor: C.branco, borderWidth: 1, borderColor: C.linha, overflow: 'hidden' },
  servico: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 15, paddingHorizontal: 16 },
  servicoDiv: { borderBottomWidth: 1, borderBottomColor: C.linha },
  servNome: { fontFamily: F.medio, fontSize: 15.5, color: C.preto },
  servDesc: { fontFamily: F.texto, fontSize: 12.5, color: '#9a9a9a', marginTop: 1 },
  servPreco: { fontFamily: F.forte, fontSize: 14.5, color: C.preto },

  depo: { backgroundColor: C.off, borderRadius: 20, padding: 20 },
  depoTxt: { fontFamily: F.tituloLeve, fontSize: 16, lineHeight: 24, color: C.preto, marginVertical: 12 },
  depoAutor: { fontFamily: F.forte, fontSize: 13, color: C.preto },

  conheca: { marginHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: 20, backgroundColor: C.off },
  conhecaFoto: { width: 64, height: 64, borderRadius: 14 },
  conhecaTit: { fontFamily: F.titulo, fontSize: 18, color: C.preto },
  conhecaTxt: { fontFamily: F.texto, fontSize: 13, color: C.cinza, marginTop: 2 },

  aba: { paddingVertical: 9, paddingHorizontal: 16, borderRadius: 999, backgroundColor: C.off },
  abaAtiva: { backgroundColor: C.preto },
  abaTxt: { fontFamily: F.forte, fontSize: 13.5, color: C.preto },
  nota: { fontFamily: F.texto, fontSize: 12, lineHeight: 18, color: '#a3a3a3', paddingHorizontal: 20, marginTop: 12 },

  numeros: { flexDirection: 'row', marginHorizontal: 20, borderRadius: 20, borderWidth: 1, borderColor: C.linha, paddingVertical: 16 },
  numero: { flex: 1, alignItems: 'center' },
  numeroN: { fontFamily: F.titulo, fontSize: 26, color: C.preto },
  numeroT: { fontFamily: F.medio, fontSize: 12, color: '#9a9a9a' },
  itemT: { fontFamily: F.forte, fontSize: 15, color: C.preto },
  itemD: { fontFamily: F.texto, fontSize: 13.5, lineHeight: 20, color: C.cinza, marginTop: 2 },

  resumo: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, borderRadius: 20, backgroundColor: C.off, padding: 20 },
  resumoNota: { fontFamily: F.titulo, fontSize: 44, lineHeight: 48, color: C.preto },
  barraFundo: { flex: 1, height: 6, borderRadius: 3, backgroundColor: '#e5e5e5', overflow: 'hidden' },
  barraCheia: { height: 6, borderRadius: 3, backgroundColor: C.preto },

  mapa: { borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: C.linha },
  lista: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 16 },
  listaDiv: { borderBottomWidth: 1, borderBottomColor: C.linha },
  listaIc: { width: 38, height: 38, borderRadius: 12, backgroundColor: C.off, alignItems: 'center', justifyContent: 'center' },
  listaRot: { fontFamily: F.texto, fontSize: 12, color: '#9a9a9a' },
  listaVal: { fontFamily: F.medio, fontSize: 15, color: C.preto, marginTop: 1 },

  btnP: { height: 54, borderRadius: 16, backgroundColor: C.preto, alignItems: 'center', justifyContent: 'center' },
  btnPTxt: { fontFamily: F.forte, fontSize: 15.5, color: C.branco },
  btnS: { height: 52, borderRadius: 16, backgroundColor: C.off, alignItems: 'center', justifyContent: 'center' },
  btnSTxt: { fontFamily: F.forte, fontSize: 15, color: C.preto },

  rodape: { alignItems: 'center', gap: 6, marginTop: 44, paddingTop: 26, marginHorizontal: 20, borderTopWidth: 1, borderTopColor: C.linha },
  rodapeTxt: { fontFamily: F.texto, fontSize: 12, color: '#8f8f8f', textAlign: 'center' },

  abas: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.97)',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#dcdcdc',
    paddingTop: 6,
    paddingBottom: Platform.OS === 'web' ? 'calc(10px + env(safe-area-inset-bottom))' : 14,
    paddingHorizontal: 6,
  },
  abaSlot: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 54, gap: 4 },
  abaMarca: { position: 'absolute', top: -6, width: 22, height: 3, borderRadius: 2, backgroundColor: C.preto },
  abaRot: { fontFamily: F.medio, fontSize: 10.5, color: '#a3a3a3' },
  agendarBtn: { width: 50, height: 50, borderRadius: 25, backgroundColor: C.preto, alignItems: 'center', justifyContent: 'center' },
});
