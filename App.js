import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useFonts } from 'expo-font';
import { salao, depoimentos, linkAvaliacoes, categorias, cores as C } from './src/data';
import MapaGoogle from './src/MapaGoogle';
import Agendamento from './src/Agendamento';
import { NATIVE, abrir, AgendarCtx, useAgendar, Reveal } from './src/shared';
import { Navegacao, Pagina, PAGINAS, useNav } from './src/Navegacao';
import { fontes, F } from './src/tema';
import Mobile from './src/Mobile';
import { VisualizadorFotos, FotoTrabalho, GradeTrabalhos } from './src/Galeria';
import { TutorialProvider, BotaoAjuda } from './src/Tutorial';
import { Textura, TextoGigante, TesouraTraco, PenteTraco, MechasTraco, BrilhoTraco, Flutuante, Faixa } from './src/Decor';

const SERVICOS_FAIXA = categorias.flatMap((c) => c.itens.map((i) => i[0])).slice(0, 12);

/* ---------- Peças ---------- */
function Botao({ titulo, onPress, claro, branco, style }) {
  const [hover, setHover] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      style={({ pressed }) => [
        s.btn,
        claro ? s.btnClaro : s.btnEscuro,
        claro && hover && { backgroundColor: C.preto },
        !claro && !branco && hover && { backgroundColor: C.grafite },
        branco && { backgroundColor: hover ? '#e9e9e9' : C.branco },
        { transform: [{ translateY: hover || pressed ? -2 : 0 }] },
        style,
      ]}
    >
      <Text style={[s.btnTxt, { color: branco || (claro && !hover) ? C.preto : C.branco }]}>{titulo}</Text>
    </Pressable>
  );
}

function Logo({ claro }) {
  const { ir } = useNav();
  return (
    <Pressable onPress={() => ir('inicio')} accessibilityLabel="Nei Cabeleireiros, ir para o início">
      <Image
        source={claro ? require('./assets/logo-branco.png') : require('./assets/logo-preto.png')}
        style={{ height: claro ? 70 : 62, width: (claro ? 70 : 62) * 2.75 }}
        resizeMode="contain"
      />
    </Pressable>
  );
}

const Estrelas = () => <Text style={s.estrelas}>★★★★★</Text>;
const Wrap = ({ children, style }) => <View style={[s.wrap, style]}>{children}</View>;

function Titulo({ titulo, texto, centro, claro }) {
  return (
    <Reveal style={[s.titulo, centro && { alignItems: 'center', alignSelf: 'center' }]}>
      <Text style={[s.h2, centro && { textAlign: 'center' }, claro && { color: C.branco }]}>{titulo}</Text>
      {texto ? <Text style={[s.p, centro && { textAlign: 'center' }, claro && { color: '#a9a9a9' }]}>{texto}</Text> : null}
    </Reveal>
  );
}

function LinkSeta({ titulo, onPress, claro }) {
  const [hover, setHover] = useState(false);
  return (
    <Pressable onPress={onPress} onHoverIn={() => setHover(true)} onHoverOut={() => setHover(false)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Text style={[s.linkSeta, claro && { color: C.madeiraClara }]}>{titulo}</Text>
      <Text style={[s.linkSeta, claro && { color: C.madeiraClara }, { transform: [{ translateX: hover ? 6 : 0 }] }]}>→</Text>
    </Pressable>
  );
}

/* ---------- Cabeçalho (fica fixo; só o conteúdo troca) ---------- */
function ItemMenu({ id, titulo, ativo }) {
  const { ir } = useNav();
  const [hover, setHover] = useState(false);
  const a = useRef(new Animated.Value(ativo ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: ativo || hover ? 1 : 0, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
  }, [ativo, hover]);
  return (
    <Pressable onPress={() => ir(id)} onHoverIn={() => setHover(true)} onHoverOut={() => setHover(false)} style={{ paddingVertical: 8 }}>
      <Text style={[s.menuTxt, ativo && { color: C.madeira }]}>{titulo}</Text>
      <Animated.View style={[s.menuLinha, { transform: [{ scaleX: a }] }, !ativo && { backgroundColor: C.preto }]} />
    </Pressable>
  );
}

function Cabecalho() {
  const agendar = useAgendar();
  const { pagina } = useNav();
  return (
    <View style={s.header}>
      <Wrap style={s.nav}>
        <Logo />
        <View style={s.menu}>
          {PAGINAS.map((p) => (
            <ItemMenu key={p.id} {...p} ativo={pagina === p.id} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <BotaoAjuda comTexto />
          <Botao titulo="Agendar horário" onPress={() => agendar()} style={{ paddingVertical: 12, paddingHorizontal: 22 }} />
        </View>
      </Wrap>
    </View>
  );
}

/* ---------- Cabeça das páginas internas ---------- */
const ICONES = { tesoura: TesouraTraco, pente: PenteTraco, mechas: MechasTraco, brilho: BrilhoTraco };
function CabecaPagina({ numero, rotulo, titulo, destaque, texto, icone = 'tesoura' }) {
  const Icone = ICONES[icone];
  return (
    <View style={s.cabeca}>
      <Textura />
      <TextoGigante texto={rotulo} tamanho={240} style={{ right: -30, bottom: -70 }} />
      <Flutuante style={{ right: '12%', top: 50 }} giro={8}>
        <Icone size={190} />
      </Flutuante>
      <Flutuante style={{ right: '34%', top: 40 }} amplitude={8} duracao={4200} atraso={600}>
        <BrilhoTraco size={34} />
      </Flutuante>
      <Wrap>
        <Reveal>
          <View style={s.selo}>
            <Text style={s.seloNum}>{numero}</Text>
            <View style={s.seloLinha} />
            <Text style={s.seloTxt}>{rotulo.toUpperCase()}</Text>
          </View>
          <Text style={s.cabecaTitulo}>
            {titulo} {destaque ? <Text style={s.h1Em}>{destaque}</Text> : null}
          </Text>
          {texto ? <Text style={[s.p, { fontSize: 18, lineHeight: 28, maxWidth: 620, color: C.grafite }]}>{texto}</Text> : null}
        </Reveal>
      </Wrap>
    </View>
  );
}

/* ---------- Blocos ---------- */
function Hero() {
  const agendar = useAgendar();
  const { ir } = useNav();
  const flutua = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(flutua, { toValue: 1, duration: 4500, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
        Animated.timing(flutua, { toValue: 0, duration: 4500, easing: Easing.inOut(Easing.sin), useNativeDriver: NATIVE }),
      ])
    ).start();
  }, []);
  return (
    <View style={s.hero}>
      <Textura />
      <TextoGigante texto="Nei" tamanho={430} opacidade={0.06} style={{ left: -24, bottom: -150 }} />
      <Flutuante style={{ left: '44%', top: 26 }} giro={10}>
        <TesouraTraco size={120} />
      </Flutuante>
      <Flutuante style={{ left: '40%', bottom: 30 }} amplitude={10} duracao={7000} atraso={900}>
        <PenteTraco size={110} />
      </Flutuante>
      <Flutuante style={{ right: 70, bottom: 60 }} amplitude={6} duracao={3800}>
        <BrilhoTraco size={30} />
      </Flutuante>
      <Animated.View
        style={[
          s.bolha,
          {
            transform: [
              { translateX: flutua.interpolate({ inputRange: [0, 1], outputRange: [0, -30] }) },
              { translateY: flutua.interpolate({ inputRange: [0, 1], outputRange: [0, 40] }) },
            ],
          },
        ]}
      />
      <Wrap style={{ flexDirection: 'row', alignItems: 'center', gap: 48 }}>
        <Reveal style={{ flex: 1.15 }}>
          <View style={s.selo}>
            <View style={s.seloLinha} />
            <Text style={s.seloTxt}>CAPÃO REDONDO · ZONA SUL DE SP</Text>
          </View>
          <Text style={[s.h1, { fontSize: 64, lineHeight: 70 }]}>
            Cuidando do seu cabelo há <Text style={s.h1Em}>mais de 25 anos</Text>
          </Text>
          <Text style={[s.p, { fontSize: 18, lineHeight: 28, marginBottom: 30, maxWidth: 540, color: C.grafite }]}>
            Corte, coloração, mechas, mega hair e tratamentos. Do liso aos cachos, do clássico ao moderno, com a equipe que já
            atende avós, mães e filhos da região.
          </Text>
          <View style={s.acoes}>
            <Botao titulo="Agendar horário" onPress={() => agendar()} />
            <Botao titulo="Ver serviços e preços" claro onPress={() => ir('servicos')} />
          </View>
          <View style={s.nota}>
            <Estrelas />
            <Text style={s.notaTxt}>
              <Text style={{ fontFamily: F.forte, color: C.preto }}>{salao.nota}</Text> de nota com {salao.avaliacoes} avaliações no
              Google
            </Text>
          </View>
        </Reveal>
        <Reveal delay={150} style={{ flex: 0.85, height: 540 }}>
          <FotoTrabalho indice={11} legenda={false} raio={20} style={[s.polaroid, { width: '52%', height: 330, right: 0, top: 0, transform: [{ rotate: '5deg' }] }]} />
          <FotoTrabalho indice={1} legenda={false} raio={20} style={[s.polaroid, { width: '58%', height: 410, left: 0, top: 50, transform: [{ rotate: '-4deg' }] }]} />
          <FotoTrabalho indice={0} legenda={false} raio={20} style={[s.polaroid, { width: '44%', height: 250, right: '6%', bottom: 0, transform: [{ rotate: '-2deg' }] }]} />
          <View style={[s.selinho, { left: -18, bottom: 70 }]}>
            <Text style={s.selinhoN}>25+</Text>
            <Text style={s.selinhoT}>anos de{'\n'}salão</Text>
          </View>
          <View style={[s.selinho, s.selinhoClaro, { right: -10, top: 300 }]}>
            <Text style={[s.selinhoN, { color: C.preto, fontSize: 26 }]}>★ {salao.nota}</Text>
            <Text style={[s.selinhoT, { color: C.cinza }]}>{salao.avaliacoes} avaliações</Text>
          </View>
        </Reveal>
      </Wrap>
    </View>
  );
}

function CartaoLink({ numero, titulo, texto, id, delay }) {
  const { ir } = useNav();
  const [hover, setHover] = useState(false);
  return (
    <Reveal delay={delay} style={{ flex: 1 }}>
      <Pressable
        onPress={() => ir(id)}
        onHoverIn={() => setHover(true)}
        onHoverOut={() => setHover(false)}
        style={[s.cartaoLink, hover && { backgroundColor: C.preto, borderColor: C.preto, transform: [{ translateY: -6 }] }]}
      >
        <Text style={[s.cartaoNum, hover && { color: C.madeiraClara }]}>{numero}</Text>
        <Text style={[s.cartaoLinkT, hover && { color: C.branco }]}>{titulo}</Text>
        <Text style={[s.p, { fontSize: 15, lineHeight: 23 }, hover && { color: '#bdbdbd' }]}>{texto}</Text>
        <Text style={[s.cartaoSeta, hover && { color: C.madeiraClara, transform: [{ translateX: 6 }] }]}>Abrir página →</Text>
      </Pressable>
    </Reveal>
  );
}

function ItemPreco({ item, i }) {
  const agendar = useAgendar();
  const [hover, setHover] = useState(false);
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 420, delay: i * 60, useNativeDriver: NATIVE }).start();
  }, []);
  const [nome, desc, valor] = item;
  return (
    <Pressable onPress={() => agendar(item)} onHoverIn={() => setHover(true)} onHoverOut={() => setHover(false)}>
      <Animated.View
        style={[s.item, hover && { borderBottomColor: C.madeira }, { opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }, { translateX: hover ? 4 : 0 }] }]}
      >
        <View style={{ flexShrink: 1 }}>
          <Text style={[s.itemNome, hover && { color: C.madeira }]}>{nome}</Text>
          <Text style={s.itemDesc}>{hover ? 'Clique para agendar' : desc}</Text>
        </View>
        <View style={s.pontilhado} />
        <Text style={s.valor}>
          <Text style={s.valorPre}>{valor === 'consulta' ? 'sob ' : 'a partir de '}</Text>
          {valor}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

function ListaServicos() {
  const [ativa, setAtiva] = useState(categorias[0].id);
  const cat = categorias.find((c) => c.id === ativa);
  return (
    <View style={s.secao}>
      <Wrap>
        <Reveal style={s.abas}>
          {categorias.map((c) => (
            <Pressable key={c.id} onPress={() => setAtiva(c.id)} style={[s.aba, ativa === c.id && s.abaAtiva]}>
              <Text style={[s.abaTxt, ativa === c.id && { color: C.branco }]}>{c.nome}</Text>
            </Pressable>
          ))}
        </Reveal>
        <View key={ativa} style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 56 }}>
          {cat.itens.map((it, i) => (
            <View key={it[0]} style={{ width: '46%' }}>
              <ItemPreco item={it} i={i} />
            </View>
          ))}
        </View>
        <Text style={s.aviso}>Clique em um serviço para agendar. Preços ilustrativos para a demonstração; no site final entram os valores reais do salão.</Text>
      </Wrap>
    </View>
  );
}

function Card({ icone, titulo, texto, delay }) {
  const [hover, setHover] = useState(false);
  return (
    <Reveal delay={delay} style={{ flex: 1 }}>
      <Pressable
        onHoverIn={() => setHover(true)}
        onHoverOut={() => setHover(false)}
        style={[s.card, hover && { borderColor: C.madeira, backgroundColor: '#1b1b1b', transform: [{ translateY: -6 }] }]}
      >
        <View style={s.cardIc}>
          <Text style={{ color: C.madeiraClara, fontSize: 20 }}>{icone}</Text>
        </View>
        <Text style={s.cardTit}>{titulo}</Text>
        <Text style={s.cardTxt}>{texto}</Text>
      </Pressable>
    </Reveal>
  );
}

function Diferenciais() {
  return (
    <View style={[s.secao, { backgroundColor: C.preto }]}>
      <Wrap>
        <Titulo claro titulo="Por que gerações confiam no Nei" texto="Uma equipe especializada em todos os tipos e texturas de cabelo, com atendimento acolhedor do começo ao fim." />
        <View style={{ gap: 20, flexDirection: 'row' }}>
          <Card icone="◷" titulo="Mais de 25 anos" texto="Experiência de quem já cortou o cabelo de famílias inteiras da região, com o mesmo carinho de sempre." />
          <Card delay={100} icone="◍" titulo="Todos os tipos de cabelo" texto="Liso, ondulado, cacheado ou crespo: técnicas certas para cada curvatura e cada objetivo." />
          <Card delay={200} icone="★" titulo="Nota 4,8 no Google" texto="Quase 150 avaliações de clientes que voltam e indicam para a família e os amigos." />
        </View>
      </Wrap>
    </View>
  );
}

function CartaoDepo({ d, delay, style }) {
  return (
    <Reveal delay={delay} style={[s.depo, style]}>
      <Text style={s.aspas}>“</Text>
      <Estrelas />
      <Text style={s.depoTxt}>{d.texto}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 'auto' }}>
        <View style={s.avatar}>
          <Text style={s.avatarTxt}>{d.autor ? d.autor[0] : 'G'}</Text>
        </View>
        <View>
          <Text style={s.depoNome}>{d.autor || 'Cliente do salão'}</Text>
          <Text style={s.depoAutor}>Avaliação real · Google Maps</Text>
        </View>
      </View>
    </Reveal>
  );
}

function ResumoNotas() {
  const total = salao.distribuicao.reduce((a, b) => a + b, 0);
  return (
    <Reveal style={s.resumo}>
      <View style={{ alignItems: 'center', paddingRight: 40, borderRightWidth: 1, borderRightColor: C.linha }}>
        <Text style={s.resumoNota}>{salao.nota}</Text>
        <Estrelas />
        <Text style={[s.depoAutor, { marginTop: 6 }]}>{salao.avaliacoes} avaliações no Google</Text>
      </View>
      <View style={{ flex: 1, gap: 8 }}>
        {salao.distribuicao.map((n, i) => (
          <Barra key={i} rotulo={5 - i} n={n} total={total} i={i} />
        ))}
      </View>
    </Reveal>
  );
}

function Barra({ rotulo, n, total, i }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: n / total, duration: 1000, delay: 900 + i * 90, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, []);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Text style={[s.depoAutor, { width: 24 }]}>{rotulo}★</Text>
      <View style={s.barraFundo}>
        <Animated.View style={[s.barraCheia, { width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
      </View>
      <Text style={[s.depoAutor, { width: 32, textAlign: 'right' }]}>{n}</Text>
    </View>
  );
}

function LinhaInfo({ icone, rotulo, children }) {
  return (
    <View style={s.linhaInfo}>
      <View style={s.infoIc}>
        <Text style={{ fontSize: 16 }}>{icone}</Text>
      </View>
      <View style={{ flexShrink: 1 }}>
        <Text style={s.infoRot}>{rotulo}</Text>
        {children}
      </View>
    </View>
  );
}

function Chamada() {
  const agendar = useAgendar();
  return (
    <View style={[s.secao, { paddingTop: 0 }]}>
      <Wrap>
        <Reveal>
          <LinearGradient colors={[C.grafite, C.madeiraEscura]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.cta}>
            <Textura cor={C.branco} opacidade={0.08} />
            <Flutuante style={{ left: 50, top: 30 }} giro={-10}>
              <TesouraTraco size={150} cor="rgba(255,255,255,0.22)" />
            </Flutuante>
            <Flutuante style={{ right: 60, bottom: 20 }} duracao={7000} atraso={500}>
              <PenteTraco size={140} cor="rgba(255,255,255,0.18)" />
            </Flutuante>
            <Text style={[s.h2, { color: C.branco, textAlign: 'center' }]}>
              Bora renovar o <Text style={{ fontFamily: F.italico }}>visual?</Text>
            </Text>
            <Text style={[s.p, { color: '#f3e8de', textAlign: 'center', marginBottom: 24 }]}>Escolha o serviço, o dia e o horário em menos de um minuto.</Text>
            <Botao titulo="Agendar agora" branco onPress={() => agendar()} />
          </LinearGradient>
        </Reveal>
      </Wrap>
    </View>
  );
}

function Rodape() {
  const { ir } = useNav();
  return (
    <View style={s.rodape}>
      <Wrap style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 40 }}>
        <View style={{ gap: 14, maxWidth: 300 }}>
          <Logo claro />
          <Text style={s.rodapeTxt}>
            {salao.endereco}
            {'\n'}
            {salao.bairro}
          </Text>
        </View>
        <View style={{ gap: 10 }}>
          <Text style={s.rodapeRot}>PÁGINAS</Text>
          {PAGINAS.map((p) => (
            <Text key={p.id} style={s.rodapeLink} onPress={() => ir(p.id)}>
              {p.titulo}
            </Text>
          ))}
        </View>
        <View style={{ gap: 10 }}>
          <Text style={s.rodapeRot}>CONTATO</Text>
          {salao.telefones.map((t) => (
            <Text key={t.link} style={s.rodapeLink} onPress={() => abrir(t.link)}>
              {t.rotulo}
            </Text>
          ))}
          <Text style={s.rodapeLink} onPress={() => abrir(salao.instagram)}>
            @neicabeleireiros_
          </Text>
        </View>
      </Wrap>
      <Wrap style={{ borderTopWidth: 1, borderTopColor: '#2a2a2a', marginTop: 40, paddingTop: 20 }}>
        <Text style={[s.rodapeTxt, { fontSize: 12.5 }]}>Proposta de site para Nei Cabeleireiros · demonstração, preços ilustrativos.</Text>
      </Wrap>
    </View>
  );
}

/* ---------- Páginas ---------- */
function PaginaInicio() {
  return (
    <Pagina>
      <Hero />
      <Faixa itens={SERVICOS_FAIXA} />
      <View style={s.secao}>
        <Flutuante style={{ right: '6%', top: 40 }} giro={-6} duracao={7000}>
          <MechasTraco size={170} />
        </Flutuante>
        <Wrap>
          <Titulo titulo="Conheça o salão" texto="Cada parte do site é uma página: escolha por onde começar." />
          <View style={{ flexDirection: 'row', gap: 20 }}>
            <CartaoLink id="servicos" numero="01" titulo="Serviços e preços" texto="Cabelo, coloração, tratamentos e unhas, com valores de referência." />
            <CartaoLink id="sobre" delay={100} numero="02" titulo="Nossa história" texto="Mais de 25 anos atendendo famílias do Capão Redondo." />
            <CartaoLink id="avaliacoes" delay={200} numero="03" titulo="Avaliações" texto={`Nota ${salao.nota} com ${salao.avaliacoes} avaliações reais no Google.`} />
          </View>
        </Wrap>
      </View>
      <View style={[s.secao, { backgroundColor: C.off }]}>
        <Textura />
        <Wrap>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 34 }}>
            <Titulo titulo="Trabalhos do salão" texto="Fotos reais de clientes do Nei. Clique para ampliar." />
            <View style={{ marginBottom: 40 }}>
              <Botao titulo="Ver mais no Instagram" claro onPress={() => abrir(salao.instagram)} />
            </View>
          </View>
          <GradeTrabalhos indices={[3, 5, 7, 9, 10, 12, 13, 2]} colunas={4} altura={300} />
        </Wrap>
      </View>
      <View style={[s.secao]}>
        <TextoGigante texto="25 anos" tamanho={200} opacidade={0.05} style={{ left: '8%', top: -60 }} />
        <Wrap style={{ flexDirection: 'row', gap: 20, alignItems: 'stretch' }}>
          <CartaoDepo d={depoimentos[0]} style={{ flex: 1.4 }} />
          <CartaoDepo d={depoimentos[1]} delay={120} style={{ flex: 1 }} />
        </Wrap>
      </View>
      <Chamada />
      <Rodape />
    </Pagina>
  );
}

function PaginaServicos() {
  return (
    <Pagina>
      <CabecaPagina numero="01" rotulo="Serviços" titulo="Serviços e" destaque="preços" icone="tesoura" texto="Escolha a categoria e veja os valores de referência. O valor final depende do comprimento e do volume do cabelo." />
      <Faixa itens={SERVICOS_FAIXA} />
      <ListaServicos />
      <View style={[s.secao, { paddingTop: 10 }]}>
        <Wrap>
          <Titulo titulo="Alguns trabalhos" texto="Resultados reais feitos no salão." />
          <GradeTrabalhos indices={[4, 8, 6, 10]} colunas={4} altura={280} />
        </Wrap>
      </View>
      <Chamada />
      <Rodape />
    </Pagina>
  );
}

function PaginaSobre() {
  const { ir } = useNav();
  return (
    <Pagina>
      <CabecaPagina numero="02" rotulo="Sobre" titulo="Uma história de" destaque="mais de 25 anos" icone="mechas" texto="No Parque Maria Helena, pertinho da Estação Capão Redondo, o Nei cuida do cabelo de famílias inteiras da Zona Sul." />
      <View style={s.secao}>
        <Wrap style={{ flexDirection: 'row', gap: 64, alignItems: 'center' }}>
          <Reveal style={{ flex: 1.1, gap: 18 }}>
            <Text style={s.h2}>
              Gente que vai, <Text style={s.h1Em}>volta</Text>
            </Text>
            <Text style={[s.p, { fontSize: 17, lineHeight: 28 }]}>
              Muitos clientes começaram a frequentar o salão ainda crianças e hoje levam os filhos. É esse tipo de relação que o Nei
              construiu: atendimento próximo, profissionais atenciosos e cuidado com cada tipo de cabelo.
            </Text>
            <Text style={[s.p, { fontSize: 17, lineHeight: 28 }]}>
              Além do cabelo, o salão atende unhas, sobrancelha e maquiagem, com entrada acessível para cadeirantes.
            </Text>
            <LinkSeta titulo="Ler o que os clientes dizem" onPress={() => ir('avaliacoes')} />
          </Reveal>
          <Reveal delay={150} style={{ flex: 0.9, gap: 16 }}>
            {[
              ['25+', 'anos de salão'],
              [salao.nota, 'de nota no Google'],
              [String(salao.avaliacoes), 'avaliações de clientes'],
            ].map(([n, t]) => (
              <View key={t} style={s.numero}>
                <Text style={s.numeroN}>{n}</Text>
                <Text style={[s.p, { fontSize: 16 }]}>{t}</Text>
              </View>
            ))}
          </Reveal>
        </Wrap>
      </View>
      <View style={[s.secao, { paddingTop: 0 }]}>
        <Wrap>
          <GradeTrabalhos indices={[0, 2, 13]} colunas={3} altura={380} />
        </Wrap>
      </View>
      <Diferenciais />
      <View style={{ height: 80 }} />
      <Chamada />
      <Rodape />
    </Pagina>
  );
}

function PaginaAvaliacoes() {
  return (
    <Pagina>
      <CabecaPagina numero="03" rotulo="Avaliações" titulo="Quem vai," destaque="volta" icone="brilho" texto="Comentários reais deixados por clientes no Google Maps, com a nota e a distribuição das avaliações." />
      <View style={s.secao}>
        <Wrap>
          <ResumoNotas />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginTop: 40 }}>
            {depoimentos.map((d, i) => (
              <CartaoDepo key={i} d={d} delay={(i % 3) * 100} style={{ width: '31.8%' }} />
            ))}
          </View>
          <View style={{ alignItems: 'center', marginTop: 36 }}>
            <Botao titulo="Ver todas as avaliações no Google" claro onPress={() => abrir(linkAvaliacoes)} />
          </View>
        </Wrap>
      </View>
      <Chamada />
      <Rodape />
    </Pagina>
  );
}

function PaginaContato() {
  return (
    <Pagina>
      <CabecaPagina numero="04" rotulo="Contato" titulo="Venha nos" destaque="visitar" icone="pente" texto={salao.referencia + '. Ligue para confirmar o horário ou agende pelo site.'} />
      <View style={s.secao}>
        <Wrap style={{ flexDirection: 'row', gap: 40 }}>
          <Reveal style={{ flex: 0.8, gap: 26 }}>
            <LinhaInfo icone="📍" rotulo="ENDEREÇO">
              <Text style={s.infoTxt}>{salao.endereco}</Text>
              <Text style={s.infoTxt}>{salao.bairro}</Text>
            </LinhaInfo>
            <LinhaInfo icone="📞" rotulo="TELEFONES">
              {salao.telefones.map((t) => (
                <Text key={t.link} style={[s.infoTxt, s.sublinha]} onPress={() => abrir(t.link)}>
                  {t.rotulo}
                </Text>
              ))}
            </LinhaInfo>
            <LinhaInfo icone="🕗" rotulo="HORÁRIO">
              <Text style={s.infoTxt}>{salao.horario}</Text>
              <Text style={[s.infoTxt, { color: C.cinza, fontSize: 14 }]}>Ligue para confirmar o dia</Text>
            </LinhaInfo>
            <LinhaInfo icone="📷" rotulo="INSTAGRAM">
              <Text style={[s.infoTxt, s.sublinha]} onPress={() => abrir(salao.instagram)}>
                @neicabeleireiros_
              </Text>
            </LinhaInfo>
          </Reveal>
          <Reveal delay={120} style={[s.mapaCard, { flex: 1.2 }]}>
            <MapaGoogle altura={420} />
            <View style={s.mapaRodape}>
              <View style={{ flexShrink: 1 }}>
                <Text style={[s.h3, { fontSize: 19 }]}>Nei Cabeleireiros</Text>
                <Text style={[s.infoTxt, { color: C.cinza, fontSize: 14 }]}>{salao.endereco}</Text>
              </View>
              <Botao titulo="Como chegar" onPress={() => abrir(salao.mapa)} />
            </View>
          </Reveal>
        </Wrap>
      </View>
      <Chamada />
      <Rodape />
    </Pagina>
  );
}

const TELAS = { inicio: PaginaInicio, servicos: PaginaServicos, sobre: PaginaSobre, avaliacoes: PaginaAvaliacoes, contato: PaginaContato };

function Desktop() {
  const { pagina, fade } = useNav();
  const Tela = TELAS[pagina];
  return (
    <View style={{ flex: 1, backgroundColor: C.branco }}>
      <Cabecalho />
      <Animated.View style={{ flex: 1, overflow: 'hidden', opacity: fade }}>
        <Tela key={pagina} />
      </Animated.View>
    </View>
  );
}

/* ---------- App ---------- */
export default function App() {
  const [carregou] = useFonts(fontes);
  const { width } = useWindowDimensions();
  const largo = width >= 860;
  const [agendando, setAgendando] = useState(false);
  const [servicoInicial, setServicoInicial] = useState(null);
  const agendar = useRef((item) => {
    setServicoInicial(Array.isArray(item) ? item : null);
    setAgendando(true);
  }).current;

  if (!carregou) return <View style={{ flex: 1, backgroundColor: C.preto }} />;

  return (
    <AgendarCtx.Provider value={agendar}>
      <StatusBar style="dark" />
      <Navegacao>
        <VisualizadorFotos>
          <TutorialProvider>{largo ? <Desktop /> : <Mobile />}</TutorialProvider>
        </VisualizadorFotos>
        <Agendamento aberto={agendando} fechar={() => setAgendando(false)} servicoInicial={servicoInicial} />
      </Navegacao>
    </AgendarCtx.Provider>
  );
}

/* ---------- Estilos ---------- */
const s = StyleSheet.create({
  wrap: { width: '92%', maxWidth: 1160, alignSelf: 'center' },

  header: { backgroundColor: C.branco, borderBottomWidth: 1, borderBottomColor: C.linha, zIndex: 10 },
  nav: { height: 86, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  logoNome: { fontFamily: F.titulo, fontSize: 28, color: C.preto, lineHeight: 30 },
  logoSub: { fontFamily: F.forte, fontSize: 9, letterSpacing: 4.2, color: C.madeira },
  menu: { flexDirection: 'row', gap: 34 },
  menuTxt: { fontFamily: F.medio, fontSize: 15, color: C.preto },
  menuLinha: { height: 2, backgroundColor: C.madeira, marginTop: 4, borderRadius: 1 },

  btn: { paddingVertical: 15, paddingHorizontal: 26, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  btnEscuro: { backgroundColor: C.preto },
  btnClaro: { borderWidth: 1.5, borderColor: C.preto, backgroundColor: 'transparent' },
  btnTxt: { fontFamily: F.forte, fontSize: 15 },

  hero: { backgroundColor: C.off, paddingVertical: 84, overflow: 'hidden' },
  bolha: { position: 'absolute', right: -140, top: -180, width: 560, height: 560, borderRadius: 280, backgroundColor: C.madeiraClara, opacity: 0.22 },
  selo: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  seloNum: { fontFamily: F.italico, fontSize: 18, color: C.madeira },
  seloLinha: { width: 30, height: 1.5, backgroundColor: C.madeira },
  seloTxt: { fontFamily: F.forte, fontSize: 12, letterSpacing: 2.2, color: C.madeira },
  h1: { fontFamily: F.titulo, color: C.preto, marginBottom: 20, letterSpacing: -1 },
  h1Em: { fontFamily: F.italico, color: C.madeira },
  h2: { fontFamily: F.titulo, fontSize: 40, lineHeight: 46, color: C.preto, marginBottom: 10, letterSpacing: -0.5 },
  h3: { fontFamily: F.titulo, fontSize: 22, color: C.preto },
  p: { fontFamily: F.texto, fontSize: 16, lineHeight: 26, color: C.cinza },
  acoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  nota: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 32, flexWrap: 'wrap' },
  notaTxt: { fontFamily: F.texto, fontSize: 14, color: C.cinza },
  estrelas: { color: '#e2a93b', letterSpacing: 2, fontSize: 16 },
  linkSeta: { fontFamily: F.forte, fontSize: 15, color: C.madeira },

  cabeca: { backgroundColor: C.off, paddingTop: 90, paddingBottom: 70, overflow: 'hidden' },
  cabecaBolha: { position: 'absolute', right: -120, bottom: -260, width: 520, height: 520, borderRadius: 260, borderWidth: 70, borderColor: C.madeiraClara, opacity: 0.16 },
  cabecaTitulo: { fontFamily: F.titulo, fontSize: 72, lineHeight: 78, color: C.preto, letterSpacing: -1.5, marginBottom: 18, maxWidth: 900 },

  polaroid: { position: 'absolute', borderWidth: 6, borderColor: C.branco, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 30, shadowOffset: { width: 0, height: 18 }, elevation: 8 },
  selinho: { position: 'absolute', zIndex: 5, backgroundColor: C.preto, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 10, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 20, shadowOffset: { width: 0, height: 10 } },
  selinhoClaro: { backgroundColor: C.branco, flexDirection: 'column', alignItems: 'flex-start', gap: 2 },
  selinhoN: { fontFamily: F.titulo, fontSize: 36, color: C.branco },
  selinhoT: { fontFamily: F.medio, fontSize: 12.5, lineHeight: 16, color: '#cfcfcf' },
  cartaoHero: { backgroundColor: C.preto, borderRadius: 26, padding: 36, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 40, shadowOffset: { width: 0, height: 24 }, elevation: 10 },
  anos: { fontFamily: F.titulo, fontSize: 86, lineHeight: 92, color: C.madeiraClara },
  cartaoP: { fontFamily: F.texto, fontSize: 15, color: '#cfcfcf', marginTop: 6, marginBottom: 22, lineHeight: 23 },
  li: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 11 },
  ponto: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.madeiraClara },
  liTxt: { fontFamily: F.texto, color: C.branco, fontSize: 15 },

  secao: { paddingVertical: 80, overflow: 'hidden' },
  titulo: { maxWidth: 640, marginBottom: 40 },

  cartaoLink: { borderWidth: 1, borderColor: C.linha, borderRadius: 20, padding: 30, gap: 10, height: '100%', backgroundColor: C.branco },
  cartaoNum: { fontFamily: F.italico, fontSize: 22, color: C.madeira },
  cartaoLinkT: { fontFamily: F.titulo, fontSize: 26, color: C.preto },
  cartaoSeta: { fontFamily: F.forte, fontSize: 14, color: C.preto, marginTop: 10 },

  abas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 28 },
  aba: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 999, borderWidth: 1.5, borderColor: C.linha },
  abaAtiva: { backgroundColor: C.preto, borderColor: C.preto },
  abaTxt: { fontFamily: F.forte, fontSize: 14, color: C.preto },
  item: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, paddingVertical: 19, borderBottomWidth: 1, borderBottomColor: C.linha },
  itemNome: { fontFamily: F.titulo, fontSize: 20, color: C.preto },
  itemDesc: { fontFamily: F.texto, fontSize: 13, color: C.cinza, marginTop: 2 },
  pontilhado: { flex: 1, borderBottomWidth: 1.5, borderStyle: 'dotted', borderColor: '#cfc8bf', marginBottom: 6, minWidth: 16 },
  valor: { fontFamily: F.forte, fontSize: 17, color: C.preto },
  valorPre: { fontFamily: F.texto, fontSize: 12, color: C.cinza },
  aviso: { fontFamily: F.texto, fontSize: 13, color: C.cinza, marginTop: 26 },

  card: { borderWidth: 1, borderColor: '#2f2f2f', borderRadius: 16, padding: 30, height: '100%' },
  cardIc: { width: 46, height: 46, borderRadius: 12, backgroundColor: 'rgba(200,155,114,0.15)', alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  cardTit: { fontFamily: F.titulo, fontSize: 22, color: C.branco, marginBottom: 8 },
  cardTxt: { fontFamily: F.texto, fontSize: 15, lineHeight: 23, color: '#b5b5b5' },

  numero: { flexDirection: 'row', alignItems: 'baseline', gap: 16, borderBottomWidth: 1, borderBottomColor: C.linha, paddingBottom: 16 },
  numeroN: { fontFamily: F.titulo, fontSize: 54, color: C.madeira, minWidth: 130 },

  depo: { backgroundColor: C.off, borderRadius: 18, padding: 30, overflow: 'hidden' },
  aspas: { position: 'absolute', top: -6, right: 22, fontFamily: F.titulo, fontSize: 90, color: C.madeiraClara, opacity: 0.45 },
  depoTxt: { fontFamily: F.tituloLeve, fontSize: 19, lineHeight: 29, color: C.preto, marginVertical: 16 },
  depoNome: { fontFamily: F.forte, fontSize: 14, color: C.preto },
  depoAutor: { fontFamily: F.texto, fontSize: 13, color: C.cinza },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.madeiraClara, alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { fontFamily: F.forte, color: C.branco, fontSize: 15 },

  resumo: { flexDirection: 'row', alignItems: 'center', gap: 40, borderWidth: 1, borderColor: C.linha, borderRadius: 20, padding: 32 },
  resumoNota: { fontFamily: F.titulo, fontSize: 76, lineHeight: 80, color: C.preto },
  barraFundo: { flex: 1, height: 10, borderRadius: 5, backgroundColor: C.off, overflow: 'hidden' },
  barraCheia: { height: 10, borderRadius: 5, backgroundColor: '#e2a93b' },

  linhaInfo: { flexDirection: 'row', gap: 16 },
  infoIc: { width: 46, height: 46, borderRadius: 23, borderWidth: 1.5, borderColor: C.linha, alignItems: 'center', justifyContent: 'center' },
  infoRot: { fontFamily: F.forte, fontSize: 12, letterSpacing: 1.6, color: C.cinza, marginBottom: 3 },
  infoTxt: { fontFamily: F.texto, fontSize: 16.5, color: C.preto, lineHeight: 25 },
  sublinha: { textDecorationLine: 'underline' },
  mapaCard: { borderRadius: 18, borderWidth: 1, borderColor: C.linha, overflow: 'hidden', backgroundColor: C.branco },
  mapaRodape: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: 18 },

  cta: { borderRadius: 30, paddingVertical: 64, paddingHorizontal: 28, alignItems: 'center', overflow: 'hidden' },

  rodape: { backgroundColor: C.preto, paddingTop: 56, paddingBottom: 32 },
  rodapeRot: { fontFamily: F.forte, fontSize: 11.5, letterSpacing: 2, color: C.madeiraClara, marginBottom: 4 },
  rodapeLink: { fontFamily: F.texto, fontSize: 15, color: '#d8d8d8' },
  rodapeTxt: { fontFamily: F.texto, fontSize: 14, lineHeight: 22, color: '#9b9b9b' },
});
