# Nei Cabeleireiros (Expo / React Native)

Site e app de demonstração. Roda na web, no Android e no iOS.

## Como rodar
npm install
npx expo start        # abre o menu (w = web, a = Android, i = iOS / Expo Go)
npx expo start --web  # direto no navegador

## Publicar como site
npx expo export --platform web   # gera a pasta dist/, pronta para Vercel ou Netlify

## Onde editar
- src/data.js: dados do salão, preços, depoimentos e cores
  - Itens marcados como ILUSTRATIVO (preços e WhatsApp) devem ser trocados pelos reais
- App.js: layout, seções e animações

## Agendamento
- Todo botão "Agendar" (e cada serviço da tabela de preços) abre o fluxo em 4 passos:
  serviço → data e hora → dados do cliente → confirmação.
- Ao confirmar, abre o WhatsApp do salão com a mensagem pronta.
  Para ativar, preencha `whatsapp` em src/data.js (só números, com 55 e DDD, ex.: 5511999999999).
  Enquanto estiver vazio, o fluxo roda em modo demonstração.
- Dias, horários de funcionamento, intervalo entre horários e antecedência mínima: `agenda` em src/data.js.
- Ainda não bloqueia horários já ocupados. Para isso é preciso um banco de dados
  (ponto de integração marcado em `confirmar()` em src/Agendamento.js).

## Layout de celular
- Telas com menos de 860px usam src/Mobile.js (layout próprio, estilo app).
- Telas maiores usam o layout de computador em App.js.
- Ícones em src/Icones.js (react-native-svg).
