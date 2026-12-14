/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { COMPANY } from '../legal';

/** Rodapé com os dados da empresa e links para os textos legais. */
export const SiteFooter: React.FC = () => (
  <footer className="border-t border-slate-200 bg-white/80 px-4 py-5 text-center text-[11px] font-bold text-slate-500" id="site-footer">
    <nav className="flex flex-wrap justify-center gap-x-4 gap-y-1 mb-2" aria-label="Documentos legais">
      <a href="#/privacidade" className="hover:text-indigo-600 underline-offset-2 hover:underline">Política de Privacidade</a>
      <a href="#/termos" className="hover:text-indigo-600 underline-offset-2 hover:underline">Termos de Uso</a>
      <a href="#/cookies" className="hover:text-indigo-600 underline-offset-2 hover:underline">Política de Cookies</a>
    </nav>
    <p>
      © {new Date().getFullYear()} {COMPANY.legalName} · CNPJ {COMPANY.cnpj}
    </p>
    <p>{COMPANY.address}</p>
    <p>
      Contato: <a className="hover:text-indigo-600" href={`mailto:${COMPANY.contactEmail}`}>{COMPANY.contactEmail}</a>
      {' · '}Encarregado de dados (DPO): <a className="hover:text-indigo-600" href={`mailto:${COMPANY.dpoEmail}`}>{COMPANY.dpoEmail}</a>
    </p>
  </footer>
);
