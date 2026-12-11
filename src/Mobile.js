// Layout de celular: cada página é uma tela própria, com barra de abas embaixo (estilo app).
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { salao, depoimentos, linkAvaliacoes, categorias, cores as C } from './data';
import MapaGoogle from './MapaGoogle';
import { NATIVE, abrir, Reveal, useAgendar } from './shared';
import { Pagina, useNav } from './Navegacao';
import { F } from './tema';
import * as I from './Icones';
import { FotoTrabalho } from './Galeria';
import { Textura, TextoGigante, TesouraTraco, PenteTraco, MechasTraco, BrilhoTraco, Flutuante, Faixa } from './Decor';

const SERVICOS_FAIXA = categorias.flatMap((c) => c.itens.map((i) => i[0])).slice(0, 12);
const ICONE_CABECA = { Serviços: TesouraTraco, Sobre: MechasTraco, Avaliações: BrilhoTraco, Contato: PenteTraco };

/* ---------- toque com "mola" ---------- */
function Toque({ onPress, style, children, escala = 0.96, ...rest }) {
  const v = useRef(new Animated.Value(1)).current;
  const mola = (to) => Animated.spring(v, { toValue: to, friction: 6, tension: 220, useNativeDriver: NATIVE }).start();
  const flat = StyleSheet.flatten(style) || {};
  const externo = flat.flex ? { flex: flat.flex } : null;
  const interno = flat.flex ? { ...flat, flex: undefined } : style;
  return (
    <Pressable onPress={onPress} onPressIn={() => mola(escala)} onPressOut={() => mola(1)} style={externo} {...rest}>
      <Animated.View style={[interno, { transform: [{ scale: v }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

function TituloSecao({ titulo, acao, onAcao }) {
  return (
    <View style={m.secTopo}>
      <Text style={m.secTitulo}>{titulo}</Text>
      {acao ? (
        <Text style={m.secAcao} onPress={onAcao}>
          {acao} →
        </Text>
      ) : null}
    </View>
  );
}

function Cabeca({ rotulo, titulo, destaque, texto }) {
  const Icone = ICONE_CABECA[rotulo] || TesouraTraco;
  return (
    <Reveal style={m.cabeca}>
      <TextoGigante texto={rotulo} tamanho={110} opacidade={0.07} style={{ right: -20, top: -8 }} />
      <Flutuante style={{ right: 18, top: 26 }} giro={8}>
        <Icone size={88} />
      </Flutuante>
      <Text style={m.cabecaRot}>{rotulo.toUpperCase()}</Text>
      <Text style={m.cabecaTit}>
        {titulo} <Text style={m.em}>{destaque}</Text>
      </Text>
      {texto ? <Text style={m.cabecaTxt}>{texto}</Text> : null}
    </Reveal>
  );
}

function Estrelas({ size = 14 }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <I.Estrela key={i} size={size} color="#e2a93b" cheia />
      ))}
    </View>
  );
}

function Carrossel({ itens, largura, render }) {
  const [ativo, setAtivo] = useState(0);
  const gap = 12;
  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={largura + gap}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: 20, gap }}
        scrollEventThrottle={32}
        onScroll={(e) => setAtivo(Math.round(e.nativeEvent.contentOffset.x / (largura + gap)))}
      >
        {itens.map((it, i) => (
          <View key={i} style={{ width: largura }}>
            {render(it, i)}
          </View>
        ))}
      </ScrollView>
      <View style={m.pontos}>
        {itens.map((_, i) => (
          <View key={i} style={[m.pontoInd, i === ativo && m.pontoIndAtivo]} />
        ))}
      </View>
    </View>
  );
}

function LinhaServico({ item, i }) {
  const agendar = useAgendar();
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 380, delay: i * 55, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  }, []);
  const [nome, desc, valor] = item;
  return (
    <Animated.View style={{ opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>
      <Toque onPress={() => agendar(item)} style={m.servico} escala={0.98}>
        <View style={{ flex: 1 }}>
          <Text style={m.servNome}>{nome}</Text>
          <Text style={m.servDesc}>{desc}</Text>
        </View>
        <View style={{ alignItems: 'flex-end', marginRight: 12 }}>
          <Text style={m.servDe}>{valor === 'consulta' ? 'valor' : 'a partir de'}</Text>
          <Text style={m.servPreco}>{valor === 'consulta' ? 'sob consulta' : valor}</Text>
        </View>
        <View style={m.servMais}>
          <I.Mais size={16} color={C.branco} />
        </View>
      </Toque>
    </Animated.View>
  );
}

function CartaoDepo({ d }) {
  return (
    <View style={m.depo}>
      <Estrelas />
      <Text style={m.depoTxt}>“{d.texto}”</Text>
      <View style={m.depoAutor}>
        <View style={m.avatar}>
          <Text style={m.avatarTxt}>{d.autor ? d.autor[0] : 'G'}</Text>
        </View>
        <View style={{ flexShrink: 1 }}>
          <Text style={m.depoNome}>{d.autor || 'Cliente do salão'}</Text>
          <Text style={m.depoFonte}>Avaliação real · Google Maps</Text>
        </View>
      </View>
    </View>
  );
}

function Rodape() {
  return (
    <View style={m.rodape}>
      <Image source={require('../assets/logo-branco.png')} style={{ height: 58, width: 58 * 2.75, marginBottom: 12 }} resizeMode="contain" />
      <Text style={m.rodapeTxt}>{salao.endereco}</Text>
      <Text style={m.rodapeTxt}>{salao.telefones.map((t) => t.rotulo).join('  ·  ')}</Text>
      <Text style={[m.rodapeTxt, { textDecorationLine: 'underline', color: C.madeiraClara }]} onPress={() => abrir(salao.instagram)}>
        @neicabeleireiros_
      </Text>
      <Text style={[m.rodapeTxt, { fontSize: 11, marginTop: 10 }]}>Proposta de site · demonstração</Text>
    </View>
  );
}

/* ---------- PÁGINAS ---------- */
function MInicio() {
  const agendar = useAgendar();
  const { ir } = useNav();
  const { width } = useWindowDimensions();
  const atalhos = [
    { rotulo: 'Agendar', Icone: I.Calendario, acao: () => agendar(), destaque: true },
    { rotulo: 'Ligar', Icone: I.Telefone, acao: () => abrir(salao.telefones[0].link) },
    { rotulo: 'Rota', Icone: I.Pino, acao: () => abrir(salao.mapa) },
    { rotulo: 'Instagram', Icone: I.Insta, acao: () => abrir(salao.instagram) },
  ];
  const diferenciais = [
    { Icone: I.Relogio, t: 'Mais de 25 anos', d: 'Famílias inteiras da região cortam o cabelo aqui, de geração em geração.' },
    { Icone: I.Gota, t: 'Todo tipo de cabelo', d: 'Liso, ondulado, cacheado ou crespo, com a técnica certa para cada um.' },
    { Icone: I.Estrela, t: 'Nota 4,8 no Google', d: 'Quase 150 avaliações de clientes que voltam e indicam.' },
  ];
  const populares = categorias[0].itens.slice(0, 3);

  return (
    <Pagina fundo={C.off} conteudoStyle={{ paddingBottom: 150 }}>
      <Textura opacidade={0.06} />
      <View style={{ paddingHorizontal: 16, paddingTop: 10 }}>
        <Reveal>
          <LinearGradient colors={['#2a2a2a', C.preto]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={m.hero}>
            <View style={m.heroBrilho} />
            <Textura cor={C.branco} opacidade={0.09} espaco={14} />
            <Flutuante style={{ right: -6, bottom: 70 }} giro={-12} duracao={6500}>
              <TesouraTraco size={120} cor="rgba(255,255,255,0.16)" />
            </Flutuante>
            <View style={m.heroSelo}>
              <I.Tesoura size={14} color={C.madeiraClara} />
              <Text style={m.heroSeloTxt}>CAPÃO REDONDO · ZONA SUL</Text>
            </View>
            <Text style={m.heroTitulo}>
              Seu cabelo em boas mãos há <Text style={m.heroEm}>25 anos</Text>
            </Text>
            <Text style={m.heroTexto}>Corte, cor, mechas, mega hair e tratamentos para todos os tipos de cabelo.</Text>
            <View style={m.heroNota}>
              <Estrelas />
              <Text style={m.heroNotaTxt}>
                <Text style={{ color: C.branco, fontFamily: F.forte }}>{salao.nota}</Text> · {salao.avaliacoes} avaliações
              </Text>
            </View>
            <Toque onPress={() => agendar()} style={m.heroBtn} escala={0.97}>
              <Text style={m.heroBtnTxt}>Agendar meu horário</Text>
              <I.Seta size={18} color={C.preto} />
            </Toque>
          </LinearGradient>
        </Reveal>
        <Reveal delay={120} style={m.atalhos}>
          {atalhos.map(({ rotulo, Icone, acao, destaque }) => (
            <Toque key={rotulo} onPress={acao} style={m.atalho} escala={0.92}>
              <View style={[m.atalhoIc, destaque && { backgroundColor: C.madeira }]}>
                <Icone size={21} color={destaque ? C.branco : C.preto} />
              </View>
              <Text style={m.atalhoTxt}>{rotulo}</Text>
            </Toque>
          ))}
        </Reveal>
      </View>

      <View style={{ marginTop: 26 }}>
        <Faixa itens={SERVICOS_FAIXA} altura={50} tamanho={19} velocidade={34} />
      </View>

      <View style={m.secao}>
        <TituloSecao titulo="Trabalhos do salão" acao="Instagram" onAcao={() => abrir(salao.instagram)} />
        <Text style={[m.secSub, { marginBottom: 0 }]}>Fotos reais de clientes. Toque para ampliar.</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} decelerationRate="fast" snapToInterval={190} contentContainerStyle={{ paddingHorizontal: 16, gap: 10, paddingTop: 12 }}>
          {[1, 11, 3, 5, 7, 9, 12, 13, 0, 2].map((i) => (
            <FotoTrabalho key={i} indice={i} legenda={false} style={{ width: 180, height: 240 }} />
          ))}
        </ScrollView>
      </View>

      <View style={m.secao}>
        <TituloSecao titulo="Mais procurados" acao="Todos" onAcao={() => ir('servicos')} />
        <View style={{ paddingHorizontal: 16, gap: 8, marginTop: 10 }}>
          {populares.map((it, i) => (
            <LinhaServico key={it[0]} item={it} i={i} />
          ))}
        </View>
      </View>

      <View style={m.secao}>
        <TituloSecao titulo="Por que o Nei" acao="Nossa história" onAcao={() => ir('sobre')} />
        <Carrossel
          itens={diferenciais}
          largura={width * 0.72}
          render={({ Icone, t, d }) => (
            <View style={m.dif}>
              <View style={m.difIc}>
                <Icone size={20} color={C.madeiraClara} />
              </View>
              <Text style={m.difT}>{t}</Text>
              <Text style={m.difD}>{d}</Text>
            </View>
          )}
        />
      </View>

      <View style={m.secao}>
        <TituloSecao titulo="Quem vai, volta" acao="Avaliações" onAcao={() => ir('avaliacoes')} />
        <View style={{ paddingHorizontal: 16 }}>
          <CartaoDepo d={depoimentos[0]} />
        </View>
      </View>
      <Rodape />
    </Pagina>
  );
}

function MServicos() {
  const [cat, setCat] = useState(categorias[0].id);
  const catAtual = categorias.find((c) => c.id === cat);
  return (
    <Pagina fundo={C.off} conteudoStyle={{ paddingBottom: 150 }}>
      <Textura opacidade={0.06} />
      <Cabeca rotulo="Serviços" titulo="Serviços e" destaque="preços" texto="Toque em um serviço para já começar o agendamento." />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }} style={{ marginBottom: 14, flexGrow: 0 }}>
        {categorias.map((c) => (
          <Toque key={c.id} onPress={() => setCat(c.id)} style={[m.aba, cat === c.id && m.abaAtiva]} escala={0.94}>
            <Text style={[m.abaTxt, cat === c.id && { color: C.branco }]}>{c.nome}</Text>
          </Toque>
        ))}
      </ScrollView>
      <View key={cat} style={{ paddingHorizontal: 16, gap: 8 }}>
        {catAtual.itens.map((it, i) => (
          <LinhaServico key={it[0]} item={it} i={i} />
        ))}
      </View>
      <Text style={[m.secSub, { marginTop: 12, fontSize: 12 }]}>Preços ilustrativos para a demonstração.</Text>
      <View style={{ marginTop: 18 }}>
        <TituloSecao titulo="Alguns trabalhos" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} decelerationRate="fast" snapToInterval={170} contentContainerStyle={{ paddingHorizontal: 16, gap: 10, paddingTop: 12 }}>
          {[4, 8, 6, 10, 2].map((i) => (
            <FotoTrabalho key={i} indice={i} legenda={false} style={{ width: 160, height: 210 }} />
          ))}
        </ScrollView>
      </View>
      <Rodape />
    </Pagina>
  );
}

function MSobre() {
  const { ir } = useNav();
  const itens = [
    { Icone: I.Relogio, t: 'Mais de 25 anos', d: 'Experiência de quem já cortou o cabelo de famílias inteiras da região.' },
    { Icone: I.Gota, t: 'Todo tipo de cabelo', d: 'Liso, ondulado, cacheado ou crespo, com a técnica certa para cada curvatura.' },
    { Icone: I.Tesoura, t: 'Muito além do corte', d: 'Coloração, mechas, mega hair, tratamentos, unhas, sobrancelha e maquiagem.' },
    { Icone: I.Folha, t: 'Acolhedor e acessível', d: 'Atendimento atencioso e entrada acessível para cadeirantes.' },
  ];
  return (
    <Pagina fundo={C.off} conteudoStyle={{ paddingBottom: 150 }}>
      <Textura opacidade={0.06} />
      <Cabeca rotulo="Sobre" titulo="Uma história de" destaque="25 anos" />
      <Reveal style={{ paddingHorizontal: 20 }}>
        <Text style={m.texto}>
          No Parque Maria Helena, pertinho da Estação Capão Redondo, o Nei cuida do cabelo de famílias inteiras da Zona Sul. Muitos
          clientes começaram a vir ainda crianças e hoje trazem os filhos.
        </Text>
      </Reveal>
      <Reveal delay={100} style={m.numeros}>
        {[
          ['25+', 'anos'],
          [salao.nota, 'no Google'],
          [String(salao.avaliacoes), 'avaliações'],
        ].map(([n, t]) => (
          <View key={t} style={m.numero}>
            <Text style={m.numeroN}>{n}</Text>
            <Text style={m.numeroT}>{t}</Text>
          </View>
        ))}
      </Reveal>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 16, marginTop: 14 }}>
        {[0, 2, 13, 6].map((i, k) => (
          <FotoTrabalho key={i} indice={i} legenda={false} style={{ width: '48.4%', height: k === 0 || k === 3 ? 230 : 190 }} />
        ))}
      </View>
      <View style={{ paddingHorizontal: 16, gap: 10, marginTop: 24 }}>
        {itens.map(({ Icone, t, d }, i) => (
          <Reveal key={t} delay={i * 80} style={m.difLinha}>
            <View style={[m.difIc, { marginBottom: 0 }]}>
              <Icone size={20} color={C.madeiraClara} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={m.difT}>{t}</Text>
              <Text style={m.difD}>{d}</Text>
            </View>
          </Reveal>
        ))}
      </View>
      <Toque onPress={() => ir('avaliacoes')} style={[m.btnS, { marginHorizontal: 16, marginTop: 20 }]}>
        <Text style={m.btnSTxt}>Ver o que os clientes dizem</Text>
        <I.Seta size={17} />
      </Toque>
      <Rodape />
    </Pagina>
  );
}

function Barra({ rotulo, n, total, i }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: n / total, duration: 900, delay: 850 + i * 90, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, []);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Text style={[m.depoFonte, { width: 18 }]}>{rotulo}★</Text>
      <View style={m.barraFundo}>
        <Animated.View style={[m.barraCheia, { width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
      </View>
    </View>
  );
}

function MAvaliacoes() {
  const total = salao.distribuicao.reduce((a, b) => a + b, 0);
  return (
    <Pagina fundo={C.off} conteudoStyle={{ paddingBottom: 150 }}>
      <Textura opacidade={0.06} />
      <Cabeca rotulo="Avaliações" titulo="Quem vai," destaque="volta" texto="Comentários reais de clientes no Google Maps." />
      <Reveal style={m.resumo}>
        <View style={{ alignItems: 'center', paddingRight: 18, borderRightWidth: 1, borderRightColor: C.linha }}>
          <Text style={m.resumoNota}>{salao.nota}</Text>
          <Estrelas size={12} />
          <Text style={[m.depoFonte, { marginTop: 4 }]}>{salao.avaliacoes} avaliações</Text>
        </View>
        <View style={{ flex: 1, gap: 6 }}>
          {salao.distribuicao.map((n, i) => (
            <Barra key={i} rotulo={5 - i} n={n} total={total} i={i} />
          ))}
        </View>
      </Reveal>
      <View style={{ paddingHorizontal: 16, gap: 10, marginTop: 6 }}>
        {depoimentos.map((d, i) => (
          <Reveal key={i} delay={(i % 3) * 80}>
            <CartaoDepo d={d} />
          </Reveal>
        ))}
      </View>
      <Toque onPress={() => abrir(linkAvaliacoes)} style={[m.btnS, { marginHorizontal: 16, marginTop: 16 }]}>
        <Text style={m.btnSTxt}>Ver todas no Google</Text>
        <I.Seta size={17} />
      </Toque>
      <Rodape />
    </Pagina>
  );
}

function MContato() {
  return (
    <Pagina fundo={C.off} conteudoStyle={{ paddingBottom: 150 }}>
      <Textura opacidade={0.06} />
      <Cabeca rotulo="Contato" titulo="Venha nos" destaque="visitar" />
      <Reveal style={{ paddingHorizontal: 16 }}>
        <View style={m.onde}>
          <MapaGoogle altura={250} />
          <View style={{ padding: 18 }}>
            <Text style={m.ondeEnd}>{salao.endereco}</Text>
            <Text style={m.ondeBairro}>{salao.bairro}</Text>
            <View style={m.ondeRef}>
              <I.Metro size={15} color={C.madeira} />
              <Text style={m.ondeRefTxt}>{salao.referencia}</Text>
            </View>
            <Toque onPress={() => abrir(salao.mapa)} style={[m.btnP, { marginTop: 14 }]}>
              <I.Pino size={17} color={C.branco} />
              <Text style={m.btnPTxt}>Como chegar</Text>
            </Toque>
          </View>
        </View>
      </Reveal>
      <View style={{ paddingHorizontal: 16, gap: 10, marginTop: 12 }}>
        {salao.telefones.map((t, i) => (
          <Reveal key={t.link} delay={80 + i * 60}>
            <Toque onPress={() => abrir(t.link)} style={m.contato} escala={0.98}>
              <View style={m.contatoIc}>
                <I.Telefone size={19} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={m.contatoRot}>Telefone {i + 1}</Text>
                <Text style={m.contatoTxt}>{t.rotulo}</Text>
              </View>
              <Text style={m.secAcao}>Ligar</Text>
            </Toque>
          </Reveal>
        ))}
        <Reveal delay={220}>
          <View style={m.contato}>
            <View style={m.contatoIc}>
              <I.Relogio size={19} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={m.contatoRot}>Horário</Text>
              <Text style={m.contatoTxt}>{salao.horario}</Text>
            </View>
          </View>
        </Reveal>
        <Reveal delay={280}>
          <Toque onPress={() => abrir(salao.instagram)} style={m.contato} escala={0.98}>
            <View style={m.contatoIc}>
              <I.Insta size={19} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={m.contatoRot}>Instagram</Text>
              <Text style={m.contatoTxt}>@neicabeleireiros_</Text>
            </View>
            <Text style={m.secAcao}>Abrir</Text>
          </Toque>
        </Reveal>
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
  { id: 'avaliacoes', rotulo: 'Avaliações', Icone: I.Balao },
  { id: 'contato', rotulo: 'Contato', Icone: I.Pino },
];
const POSICAO = { inicio: 0, sobre: 0, servicos: 1, avaliacoes: 3, contato: 4 };

function BarraAbas() {
  const { pagina, ir } = useNav();
  const agendar = useAgendar();
  const [larg, setLarg] = useState(0);
  const pos = useRef(new Animated.Value(POSICAO[pagina])).current;
  const pulso = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(pos, { toValue: POSICAO[pagina], friction: 8, tension: 90, useNativeDriver: NATIVE }).start();
  }, [pagina]);
  useEffect(() => {
    Animated.loop(Animated.timing(pulso, { toValue: 1, duration: 2200, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE })).start();
  }, []);
  const slot = larg / 5;
  return (
    <View style={m.abas} onLayout={(e) => setLarg(e.nativeEvent.layout.width - 16)}>
      {larg > 0 && (
        <Animated.View
          style={[m.indicador, { width: slot - 10, transform: [{ translateX: pos.interpolate({ inputRange: [0, 4], outputRange: [5, 5 + slot * 4] }) }] }]}
        />
      )}
      {ABAS.map(({ id, rotulo, Icone }) => {
        if (id === 'agendar') {
          return (
            <View key={id} style={m.abaSlot}>
              <Animated.View
                pointerEvents="none"
                style={[
                  m.agendarAnel,
                  { opacity: pulso.interpolate({ inputRange: [0, 1], outputRange: [0.8, 0] }), transform: [{ scale: pulso.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] }) }] },
                ]}
              />
              <Toque onPress={() => agendar()} style={m.agendarBtn} escala={0.9} accessibilityLabel="Agendar horário">
                <I.Calendario size={22} color={C.branco} />
              </Toque>
            </View>
          );
        }
        const ativo = POSICAO[pagina] === POSICAO[id];
        return (
          <Pressable key={id} onPress={() => ir(id)} style={m.abaSlot} accessibilityLabel={rotulo}>
            <Icone size={21} color={ativo ? C.preto : C.cinza} />
            <Text style={[m.abaRot, ativo && { color: C.preto, fontFamily: F.forte }]}>{rotulo}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const TELAS = { inicio: MInicio, servicos: MServicos, sobre: MSobre, avaliacoes: MAvaliacoes, contato: MContato };

export default function Mobile() {
  const { pagina, ir } = useNav();
  const Tela = TELAS[pagina];
  return (
    <View style={{ flex: 1, backgroundColor: C.off }}>
      <View style={m.topo}>
        <Pressable onPress={() => ir('inicio')} accessibilityLabel="Nei Cabeleireiros, ir para o início">
          <Image source={require('../assets/logo-preto.png')} style={{ height: 46, width: 46 * 2.75 }} resizeMode="contain" />
        </Pressable>
        <View style={m.statusPill}>
          <View style={m.statusPonto} />
          <Text style={m.statusTxt}>Atende até 20h</Text>
        </View>
      </View>
      <View style={{ flex: 1, overflow: 'hidden' }}>
        <Tela key={pagina} />
      </View>
      <BarraAbas />
    </View>
  );
}

/* ---------- estilos ---------- */
const m = StyleSheet.create({
  topo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, backgroundColor: C.branco, borderBottomWidth: 1, borderBottomColor: C.linha, zIndex: 5 },
  logo: { fontFamily: F.titulo, fontSize: 25, color: C.preto, lineHeight: 27 },
  logoSub: { fontFamily: F.forte, fontSize: 8, letterSpacing: 3.8, color: C.madeira },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.off, borderRadius: 999, paddingVertical: 7, paddingHorizontal: 12 },
  statusPonto: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#2e9b5f' },
  statusTxt: { fontFamily: F.forte, fontSize: 12, color: C.preto },

  cabeca: { paddingHorizontal: 20, paddingTop: 30, paddingBottom: 18, overflow: 'hidden' },
  cabecaRot: { fontFamily: F.forte, fontSize: 11, letterSpacing: 2.2, color: C.madeira, marginBottom: 8 },
  cabecaTit: { fontFamily: F.titulo, fontSize: 40, lineHeight: 44, color: C.preto, letterSpacing: -0.8 },
  em: { fontFamily: F.italico, color: C.madeira },
  cabecaTxt: { fontFamily: F.texto, fontSize: 14.5, lineHeight: 21, color: C.cinza, marginTop: 8 },
  texto: { fontFamily: F.texto, fontSize: 15.5, lineHeight: 24, color: C.grafite },

  hero: { borderRadius: 26, padding: 22, paddingTop: 24, overflow: 'hidden' },
  heroBrilho: { position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: C.madeira, opacity: 0.18, right: -90, top: -110 },
  heroSelo: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 14 },
  heroSeloTxt: { fontFamily: F.forte, fontSize: 10.5, letterSpacing: 1.6, color: C.madeiraClara },
  heroTitulo: { fontFamily: F.titulo, fontSize: 33, lineHeight: 38, color: C.branco, marginBottom: 10, letterSpacing: -0.5 },
  heroEm: { fontFamily: F.italico, color: C.madeiraClara },
  heroTexto: { fontFamily: F.texto, fontSize: 14.5, lineHeight: 21, color: '#cfc9c2', marginBottom: 16 },
  heroNota: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 20 },
  heroNotaTxt: { fontFamily: F.texto, fontSize: 13, color: '#bdb6ad' },
  heroBtn: { backgroundColor: C.branco, borderRadius: 16, height: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  heroBtnTxt: { fontFamily: F.forte, fontSize: 16, color: C.preto },

  atalhos: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: C.branco, borderRadius: 22, paddingVertical: 16, paddingHorizontal: 10, marginTop: 12, borderWidth: 1, borderColor: C.linha },
  atalho: { alignItems: 'center', width: 72 },
  atalhoIc: { width: 50, height: 50, borderRadius: 16, backgroundColor: C.off, alignItems: 'center', justifyContent: 'center', marginBottom: 7 },
  atalhoTxt: { fontFamily: F.medio, fontSize: 12, color: C.preto },

  secao: { paddingTop: 34 },
  secTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 20, marginBottom: 4 },
  secTitulo: { fontFamily: F.titulo, fontSize: 26, color: C.preto, letterSpacing: -0.3 },
  secAcao: { fontFamily: F.forte, fontSize: 13, color: C.madeira },
  secSub: { fontFamily: F.texto, fontSize: 13.5, color: C.cinza, paddingHorizontal: 20, marginBottom: 14 },

  aba: { paddingVertical: 9, paddingHorizontal: 16, borderRadius: 999, backgroundColor: C.branco, borderWidth: 1, borderColor: C.linha },
  abaAtiva: { backgroundColor: C.preto, borderColor: C.preto },
  abaTxt: { fontFamily: F.forte, fontSize: 13.5, color: C.preto },

  servico: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.branco, borderRadius: 18, paddingVertical: 14, paddingLeft: 16, paddingRight: 12, borderWidth: 1, borderColor: C.linha },
  servNome: { fontFamily: F.titulo, fontSize: 17, color: C.preto },
  servDesc: { fontFamily: F.texto, fontSize: 12.5, color: C.cinza, marginTop: 1 },
  servDe: { fontFamily: F.texto, fontSize: 10.5, color: C.cinza },
  servPreco: { fontFamily: F.forte, fontSize: 15, color: C.preto },
  servMais: { width: 36, height: 36, borderRadius: 12, backgroundColor: C.preto, alignItems: 'center', justifyContent: 'center' },

  pontos: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 14 },
  pontoInd: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#d6cfc6' },
  pontoIndAtivo: { width: 20, backgroundColor: C.madeira },

  dif: { backgroundColor: C.preto, borderRadius: 22, padding: 20, minHeight: 170, marginTop: 10 },
  difLinha: { flexDirection: 'row', gap: 14, backgroundColor: C.preto, borderRadius: 20, padding: 16, alignItems: 'center' },
  difIc: { width: 42, height: 42, borderRadius: 13, backgroundColor: 'rgba(200,155,114,0.15)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  difT: { fontFamily: F.titulo, fontSize: 19, color: C.branco, marginBottom: 4 },
  difD: { fontFamily: F.texto, fontSize: 13.5, lineHeight: 20, color: '#b5b5b5' },

  numeros: { flexDirection: 'row', marginHorizontal: 16, marginTop: 20, backgroundColor: C.branco, borderRadius: 20, borderWidth: 1, borderColor: C.linha, paddingVertical: 18 },
  numero: { flex: 1, alignItems: 'center' },
  numeroN: { fontFamily: F.titulo, fontSize: 30, color: C.madeira },
  numeroT: { fontFamily: F.medio, fontSize: 12, color: C.cinza },

  depo: { backgroundColor: C.branco, borderRadius: 22, padding: 20, borderWidth: 1, borderColor: C.linha, marginTop: 10 },
  depoTxt: { fontFamily: F.tituloLeve, fontSize: 16.5, lineHeight: 24, color: C.preto, marginVertical: 12 },
  depoAutor: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.madeiraClara, alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { fontFamily: F.forte, color: C.branco, fontSize: 14 },
  depoNome: { fontFamily: F.forte, fontSize: 13.5, color: C.preto },
  depoFonte: { fontFamily: F.texto, fontSize: 11.5, color: C.cinza, marginTop: 1 },

  resumo: { flexDirection: 'row', alignItems: 'center', gap: 16, marginHorizontal: 16, backgroundColor: C.branco, borderRadius: 22, borderWidth: 1, borderColor: C.linha, padding: 18 },
  resumoNota: { fontFamily: F.titulo, fontSize: 46, lineHeight: 50, color: C.preto },
  barraFundo: { flex: 1, height: 8, borderRadius: 4, backgroundColor: C.off, overflow: 'hidden' },
  barraCheia: { height: 8, borderRadius: 4, backgroundColor: '#e2a93b' },

  onde: { backgroundColor: C.branco, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: C.linha },
  ondeEnd: { fontFamily: F.titulo, fontSize: 19, color: C.preto },
  ondeBairro: { fontFamily: F.texto, fontSize: 13.5, color: C.cinza, marginTop: 2 },
  ondeRef: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12, backgroundColor: C.off, padding: 10, borderRadius: 12 },
  ondeRefTxt: { fontFamily: F.medio, fontSize: 12.5, color: C.grafite, flexShrink: 1 },
  contato: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.branco, borderRadius: 18, borderWidth: 1, borderColor: C.linha, padding: 14 },
  contatoIc: { width: 42, height: 42, borderRadius: 13, backgroundColor: C.off, alignItems: 'center', justifyContent: 'center' },
  contatoRot: { fontFamily: F.texto, fontSize: 12, color: C.cinza },
  contatoTxt: { fontFamily: F.forte, fontSize: 15.5, color: C.preto },

  btnP: { height: 50, borderRadius: 15, backgroundColor: C.preto, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnPTxt: { fontFamily: F.forte, fontSize: 15, color: C.branco },
  btnS: { height: 50, borderRadius: 15, borderWidth: 1.5, borderColor: C.preto, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnSTxt: { fontFamily: F.forte, fontSize: 15, color: C.preto },

  rodape: { alignItems: 'center', backgroundColor: C.preto, marginTop: 40, marginHorizontal: 16, borderRadius: 24, paddingVertical: 28, gap: 4 },
  rodapeTxt: { fontFamily: F.texto, fontSize: 12.5, color: '#a5a5a5' },

  abas: {
    position: 'absolute', left: 12, right: 12, bottom: 12,
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.98)', borderRadius: 24, paddingVertical: 8, paddingHorizontal: 8,
    borderWidth: 1, borderColor: C.linha,
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 12,
  },
  indicador: { position: 'absolute', top: 8, bottom: 8, left: 8, borderRadius: 16, backgroundColor: C.off },
  abaSlot: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 52, gap: 3 },
  abaRot: { fontFamily: F.medio, fontSize: 10.5, color: C.cinza },
  agendarBtn: { width: 54, height: 54, borderRadius: 18, backgroundColor: C.madeira, alignItems: 'center', justifyContent: 'center', marginTop: -22, borderWidth: 4, borderColor: C.branco },
  agendarAnel: { position: 'absolute', top: -22, width: 54, height: 54, borderRadius: 18, borderWidth: 2, borderColor: C.madeira },
});
