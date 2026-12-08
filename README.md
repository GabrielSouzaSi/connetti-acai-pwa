# Connetti Açaí PWA

Versão web do Connetti Açaí com Expo SDK 54. Usa a mesma API do app móvel.

## Desenvolvimento

1. Use Node.js 20.19 ou superior e execute `npm ci`.
2. Copie `.env.example` para `.env.local` e preencha `EXPO_PUBLIC_API_URL` com a URL da API.
3. Execute `npm start`.

Use `npm run build` para gerar `dist/` e `npm run preview` para testar o resultado em localhost.

## Publicação

Hospede o conteúdo de `dist/` na raiz de um domínio HTTPS. Configure as rotas da aplicação para servir `index.html` quando não houver um arquivo correspondente. O arquivo `_redirects` já configura esse comportamento no Netlify. A API deve aceitar a origem do PWA via CORS, e o chat usa WebSocket seguro (WSS) quando a URL da API é HTTPS.

No iPhone, abra o link no Safari e use **Compartilhar → Adicionar à Tela de Início**. No Android, abra no Chrome e use **Instalar app** ou **Adicionar à tela inicial**.

As ofertas, negociações e o chat dependem de conexão. O service worker guarda apenas a página de aviso offline. As novas propostas são anunciadas dentro do app enquanto ele está ativo. Web Push em segundo plano ainda requer integração.
