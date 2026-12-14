/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { COOKIE_NOTICE_KEY, LEGAL_VERSION } from '../legal';

/**
 * Aviso de cookies.
 *
 * O app só usa armazenamento essencial (sessão de login e este próprio
 * aviso), então o banner é informativo. Se no futuro algum serviço não
 * essencial (analytics, pixel, anúncios) for adicionado, ele só pode ser
 * carregado depois de um aceite explícito aqui; nesse caso, acrescente o
 * botão "Recusar" e grave a escolha.
 */
export const CookieBanner: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      setVisible(localStorage.getItem(COOKIE_NOTICE_KEY) !== LEGAL_VERSION);
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(COOKIE_NOTICE_KEY, LEGAL_VERSION);
    } catch {
      // Navegador sem armazenamento: o aviso volta na próxima visita.
    }
    setVisible(false);
  };

  return (
    <div
      className="fixed bottom-4 inset-x-4 md:inset-x-auto md:right-6 md:max-w-md z-[60] bg-slate-900 text-white rounded-2xl p-5 shadow-2xl"
      role="region"
      aria-label="Aviso de cookies"
      id="cookie-banner"
    >
      <p className="text-xs font-bold leading-relaxed">
        Usamos apenas armazenamento essencial para manter você conectado. Não usamos cookies de
        publicidade nem de análise. Saiba mais na{' '}
        <a href="#/cookies" className="underline text-cyan-300">Política de Cookies</a> e na{' '}
        <a href="#/privacidade" className="underline text-cyan-300">Política de Privacidade</a>.
      </p>
      <button
        onClick={dismiss}
        className="mt-3 w-full py-2.5 bg-white text-slate-900 font-extrabold text-xs rounded-xl hover:bg-slate-100"
      >
        Entendi
      </button>
    </div>
  );
};
