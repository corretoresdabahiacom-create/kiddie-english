# Segurança e LGPD no Kiddie English

O app atende crianças, então todo dado da criança depende do consentimento de um dos pais
ou do responsável legal (LGPD art. 14). Este arquivo resume o que está implementado e o que
ainda depende de você.

## Checklist

| Item | Onde está |
| --- | --- |
| Regras de acesso (equivalente ao RLS) | `firestore.rules`: cada conta lê e grava só os dados da própria família |
| Consentimento parental com checkbox | `src/components/ParentalConsent.tsx`, gravado em `parentConfig` e exigido pelas regras para criar perfil |
| Política de Privacidade | `src/components/LegalPages.tsx` (`#/privacidade`) |
| Termos de Uso | `src/components/LegalPages.tsx` (`#/termos`) |
| Política e banner de cookies | `#/cookies` e `src/components/CookieBanner.tsx` |
| Dados da empresa no rodapé | `src/components/SiteFooter.tsx`, valores em `src/legal.ts` |
| Transparência sobre coleta de dados | Política, tela de consentimento e Área dos Pais > Configurações gerais > Privacidade e dados |
| Baixar e excluir dados (LGPD art. 18) | Área dos Pais > Configurações gerais > Privacidade e dados |
| Analytics, pixel, anúncios | Nenhum no app; a política declara isso |
| Preço, renovação, cancelamento, reembolso | O app não cobra; os Termos dizem isso e o que vale se houver planos pagos |
| Tutor de IA | `/api/chat` exige login, tem limite de uso, valida entradas e usa filtros de segurança |

## Pendências

1. Publicar as novas regras do Firestore (veja o pull request).
2. Preencher os marcadores em `src/legal.ts` e os trechos `[CONFIRMAR ...]` em `LegalPages.tsx`.
3. Revisão dos textos por advogado.
4. Se já houver dados reais, rodar `scripts/backfill-owner-ids.mjs`.

## Testar as regras

```
npm run test:rules
```

Precisa de Java 21 ou mais novo (o emulador do Firestore roda em Java).
