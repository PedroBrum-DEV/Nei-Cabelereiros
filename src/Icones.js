import React from 'react';
import Svg, { Path, Circle, Rect } from 'react-native-svg';

const base = (size, color) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: color,
  strokeWidth: 1.9,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
});

export const Calendario = ({ size = 22, color = '#141414' }) => (
  <Svg {...base(size, color)}>
    <Rect x="3" y="4.5" width="18" height="16.5" rx="3" />
    <Path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
    <Path d="M8 14h2M14 14h2M8 17.5h2" />
  </Svg>
);
export const Telefone = ({ size = 22, color = '#141414' }) => (
  <Svg {...base(size, color)}>
    <Path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
  </Svg>
);
export const Pino = ({ size = 22, color = '#141414' }) => (
  <Svg {...base(size, color)}>
    <Path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" />
    <Circle cx="12" cy="10" r="2.5" />
  </Svg>
);
export const Insta = ({ size = 22, color = '#141414' }) => (
  <Svg {...base(size, color)}>
    <Rect x="3" y="3" width="18" height="18" rx="5" />
    <Circle cx="12" cy="12" r="4" />
    <Circle cx="17.5" cy="6.5" r="0.6" fill={color} />
  </Svg>
);
export const Tesoura = ({ size = 22, color = '#141414' }) => (
  <Svg {...base(size, color)}>
    <Circle cx="6" cy="6" r="3" />
    <Circle cx="6" cy="18" r="3" />
    <Path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" />
  </Svg>
);
export const Relogio = ({ size = 22, color = '#141414' }) => (
  <Svg {...base(size, color)}>
    <Circle cx="12" cy="12" r="9" />
    <Path d="M12 7v5l3 2" />
  </Svg>
);
export const Estrela = ({ size = 22, color = '#141414', cheia }) => (
  <Svg {...base(size, color)} fill={cheia ? color : 'none'}>
    <Path d="M12 2.5l2.9 6.2 6.8.7-5.1 4.6 1.5 6.7L12 17.2l-6.1 3.5 1.5-6.7-5.1-4.6 6.8-.7z" />
  </Svg>
);
export const Gota = ({ size = 22, color = '#141414' }) => (
  <Svg {...base(size, color)}>
    <Path d="M12 3c-4 5-6 8-6 11a6 6 0 0 0 12 0c0-3-2-6-6-11z" />
  </Svg>
);
export const Mais = ({ size = 18, color = '#fff' }) => (
  <Svg {...base(size, color)} strokeWidth={2.4}>
    <Path d="M12 5v14M5 12h14" />
  </Svg>
);
export const Seta = ({ size = 18, color = '#141414' }) => (
  <Svg {...base(size, color)}>
    <Path d="M5 12h14M13 6l6 6-6 6" />
  </Svg>
);
export const Metro = ({ size = 22, color = '#141414' }) => (
  <Svg {...base(size, color)}>
    <Rect x="5" y="3" width="14" height="14" rx="3" />
    <Path d="M5 11h14M9 21l-2-4M15 21l2-4" />
    <Circle cx="9" cy="14" r=".6" fill={color} />
    <Circle cx="15" cy="14" r=".6" fill={color} />
  </Svg>
);
export const Casa = ({ size = 22, color = '#141414' }) => (
  <Svg {...base(size, color)}>
    <Path d="M3 10.5 12 3l9 7.5" />
    <Path d="M5 9v11a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9" />
  </Svg>
);
export const Balao = ({ size = 22, color = '#141414' }) => (
  <Svg {...base(size, color)}>
    <Path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.6A8.5 8.5 0 1 1 21 11.5z" />
  </Svg>
);
export const Folha = ({ size = 22, color = '#141414' }) => (
  <Svg {...base(size, color)}>
    <Path d="M11 20A7 7 0 0 1 4 13c0-6 7-10 16-10 0 9-4 17-9 17z" />
    <Path d="M4 21c3-6 7-9 11-11" />
  </Svg>
);
export const Fechar = ({ size = 22, color = '#141414' }) => (
  <Svg {...base(size, color)}>
    <Path d="M6 6l12 12M18 6 6 18" />
  </Svg>
);
export const Pessoa = ({ size = 22, color = '#141414' }) => (
  <Svg {...base(size, color)}>
    <Circle cx="12" cy="8" r="4" />
    <Path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
  </Svg>
);
export const SetaEsq = ({ size = 18, color = '#141414' }) => (
  <Svg {...base(size, color)}>
    <Path d="M15 5l-7 7 7 7" />
  </Svg>
);
export const SetaDir = ({ size = 18, color = '#141414' }) => (
  <Svg {...base(size, color)}>
    <Path d="M9 5l7 7-7 7" />
  </Svg>
);
export const Check = ({ size = 18, color = '#141414' }) => (
  <Svg {...base(size, color)}>
    <Path d="M5 12.5l4.5 4.5L19 7.5" />
  </Svg>
);
