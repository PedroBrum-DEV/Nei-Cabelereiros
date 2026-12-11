// Dados do salão.
// REAL = confirmado no Google Maps / Instagram público do salão.
// ILUSTRATIVO = preencher com os dados reais antes de publicar.

export const salao = {
  nome: 'Nei',
  subtitulo: 'Cabeleireiros',
  // REAL
  anos: '25+',
  endereco: 'R. Dr. Flávio M. Nobre Campos, 57',
  bairro: 'Parque Maria Helena · São Paulo, SP',
  referencia: 'Pertinho da Estação Capão Redondo (Linha 5-Lilás)',
  telefones: [
    { rotulo: '(11) 5511-5485', link: 'tel:+551155115485' },
    { rotulo: '(11) 5812-5316', link: 'tel:+551158125316' },
  ],
  horario: 'Atendimento até as 20h',
  nota: '4,8',
  // REAL: distribuição das notas no Google Maps (5★ a 1★)
  distribuicao: [126, 17, 3, 1, 2],
  avaliacoes: 149,
  instagram: 'https://www.instagram.com/neicabeleireiros_/',
  mapa:
    'https://www.google.com/maps/dir/?api=1&destination=R.+Dr.+Fl%C3%A1vio+M.+Nobre+Campos,+57+-+Parque+Maria+Helena,+S%C3%A3o+Paulo+-+SP',
  // REAL: mapa do Google Maps centralizado no endereço do salão
  mapaEmbed:
    'https://maps.google.com/maps?q=Nei+Cabeleireiros,+R.+Dr.+Fl%C3%A1vio+M.+Nobre+Campos,+57+-+Parque+Maria+Helena,+S%C3%A3o+Paulo+-+SP,+05854-120&z=16&hl=pt-BR&output=embed',
  // ILUSTRATIVO: trocar pelo número de WhatsApp do salão
  whatsapp: null,
};

// REAL: avaliações públicas do salão no Google Maps (texto original dos clientes)
export const depoimentos = [
  {
    texto:
      'Passei minha infância e adolescência indo no Nei fazer cabelo, já indiquei tias e amigas para serviços e sigo indicando de olhos fechados. Sem sombra de dúvidas é o melhor profissional que existe.',
    autor: 'Li T.',
    quando: 'há 7 meses',
    estrelas: 5,
  },
  {
    texto: 'Ótimo profissional, recomendo! Preço muito bom e tem ótima flexibilidade de horário.',
    autor: 'Maicon A.',
    quando: 'Local Guide',
    estrelas: 5,
  },
  { texto: 'Bons produtos, muito profissionalismo, rápido e eficaz.', autor: 'Surley C.', quando: 'Google', estrelas: 5 },
  { texto: 'Lugar super confortável e profissionais atenciosos.', autor: null, quando: 'Google', estrelas: 5 },
  { texto: 'Adorei o trabalho feito no cabelo.', autor: null, quando: 'Google', estrelas: 5 },
];
export const linkAvaliacoes = 'https://www.google.com/maps/search/?api=1&query=Nei+Cabeleireiros+R.+Dr.+Fl%C3%A1vio+M.+Nobre+Campos+57+S%C3%A3o+Paulo';

// ILUSTRATIVO: valores de referência, trocar pela tabela real do salão
export const categorias = [
  {
    id: 'cabelo',
    nome: 'Cabelo',
    itens: [
      ['Corte feminino', 'lavagem e finalização', 'R$ 70'],
      ['Corte masculino', 'máquina e tesoura', 'R$ 40'],
      ['Corte infantil', 'até 12 anos', 'R$ 35'],
      ['Escova', 'curto, médio ou longo', 'R$ 45'],
      ['Penteado', 'festas e eventos', 'R$ 120'],
      ['Barba', 'toalha quente', 'R$ 30'],
    ],
  },
  {
    id: 'cor',
    nome: 'Coloração e mechas',
    itens: [
      ['Retoque de raiz', 'coloração', 'R$ 90'],
      ['Coloração completa', 'cabelo todo', 'R$ 150'],
      ['Mechas / luzes', 'técnica a combinar', 'R$ 250'],
      ['Reflexo', 'iluminação suave', 'R$ 180'],
      ['Tonalização', 'matização', 'R$ 80'],
      ['Mega hair', 'aplicação e manutenção', 'consulta'],
    ],
  },
  {
    id: 'trat',
    nome: 'Tratamentos',
    itens: [
      ['Hidratação', 'reposição de água', 'R$ 60'],
      ['Reconstrução', 'fios danificados', 'R$ 90'],
      ['Progressiva', 'alinhamento dos fios', 'R$ 200'],
      ['Botox capilar', 'redução de volume', 'R$ 150'],
      ['Cronograma capilar', '4 sessões', 'R$ 220'],
      ['Tratamento para cachos', 'definição e nutrição', 'R$ 90'],
    ],
  },
  {
    id: 'unhas',
    nome: 'Unhas e beleza',
    itens: [
      ['Manicure', 'cutilagem e esmaltação', 'R$ 30'],
      ['Pedicure', 'cutilagem e esmaltação', 'R$ 35'],
      ['Pé e mão', 'combo', 'R$ 60'],
      ['Design de sobrancelha', 'pinça ou linha', 'R$ 35'],
      ['Depilação', 'áreas variadas', 'R$ 25'],
      ['Maquiagem', 'social ou festa', 'R$ 120'],
    ],
  },
];

// Cores tiradas do interior do salão (fotos no Google Maps): branco, preto e madeira
export const cores = {
  // Cores do logo (preto e branco) com cinzas de apoio
  preto: '#111111',
  grafite: '#2a2a2a',
  cinza: '#6b6b6b',
  linha: '#e5e5e5',
  off: '#f5f5f4',
  madeira: '#4a4a4a', // destaque (antes madeira) agora cinza-grafite
  madeiraClara: '#c9c9c9', // destaque sobre fundo escuro
  madeiraEscura: '#000000',
  branco: '#ffffff',
};

// ILUSTRATIVO: horários de funcionamento e regras da agenda.
// Índice = dia da semana (0 = domingo ... 6 = sábado). null = fechado.
// Confirmado no Google: o salão atende até as 20h. Dias e abertura: confirmar com o salão.
export const agenda = {
  funcionamento: {
    0: null,
    1: null,
    2: ['09:00', '20:00'],
    3: ['09:00', '20:00'],
    4: ['09:00', '20:00'],
    5: ['09:00', '20:00'],
    6: ['08:00', '18:00'],
  },
  intervalo: 30, // minutos entre horários
  antecedenciaMin: 60, // não deixa marcar com menos de 1h de antecedência
  diasAFrente: 30, // até quantos dias à frente o calendário deixa marcar
};
