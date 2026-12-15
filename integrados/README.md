# Repositórios integrados

Código trazido de outros repositórios da conta, sem alterar o app principal (Kiddie English, em `src/` e `server.ts`).

| Pasta | Origem | Commit de origem |
|---|---|---|
| `lingo-americans/` | corretoresdabahiacom-create/lingo-americans | 459e7d0 |

## lingo-americans
App de inglês para adultos (LingoAmericans - Ultimate English): login, lições, quiz, ferramentas e verificação de sistema, com Gemini e Firestore.

- É um projeto **independente**: tem o próprio `package.json` (React 19, Firebase 12, Vite 6), o próprio `firestore.rules` e usa outro projeto Firebase (`gymgo-3f2ee`). Para rodar: `cd integrados/lingo-americans && npm install && npm run dev`.
- **Atenção antes de publicar:** ele chama o Gemini direto do navegador (`process.env.API_KEY`), sem servidor. Em produção a chave ficaria exposta ou não funcionaria. O caminho seguro é mover essas chamadas para um endpoint no `server.ts`, como o Kiddie English faz com `/api/chat`.
- Suas regras do Firestore (`firestore.rules`) são separadas das regras do Kiddie English, na raiz.
- A pasta não faz parte do build do Kiddie English (`npm run build` na raiz não a inclui).
