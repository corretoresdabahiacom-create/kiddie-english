/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Dados da empresa e versão dos textos legais.
 *
 * ATENÇÃO: os valores entre colchetes são marcadores e precisam ser
 * preenchidos antes de publicar o app. Os textos da Política de Privacidade
 * e dos Termos (src/components/LegalPages.tsx) são RASCUNHOS e devem ser
 * revisados por um advogado.
 */
export const COMPANY = {
  appName: 'Kiddie English',
  legalName: '[RAZÃO SOCIAL]',
  cnpj: '[CNPJ]',
  address: '[ENDEREÇO COMPLETO]',
  contactEmail: '[E-MAIL DE CONTATO]',
  dpoName: '[NOME DO ENCARREGADO (DPO)]',
  dpoEmail: '[E-MAIL DO ENCARREGADO]',
  forumCity: '[CIDADE/UF DO FORO]',
};

/**
 * Versão dos Termos de Uso e da Política de Privacidade.
 * Ao mudar os textos de forma relevante, troque esta data: todos os
 * responsáveis verão de novo a tela de consentimento.
 */
export const LEGAL_VERSION = '2026-12-14';

export type LegalPageId = 'privacidade' | 'termos' | 'cookies';

export const LEGAL_PAGE_TITLES: Record<LegalPageId, string> = {
  privacidade: 'Política de Privacidade',
  termos: 'Termos de Uso',
  cookies: 'Política de Cookies',
};

/** Lê a página legal pedida no endereço (#/privacidade, #/termos, #/cookies). */
export function legalPageFromHash(hash: string): LegalPageId | null {
  const id = hash.replace(/^#\/?/, '');
  return id === 'privacidade' || id === 'termos' || id === 'cookies' ? id : null;
}

export const COOKIE_NOTICE_KEY = 'ke_cookie_notice';
