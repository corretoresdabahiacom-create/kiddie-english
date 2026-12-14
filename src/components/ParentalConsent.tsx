/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { COMPANY } from '../legal';

interface ParentalConsentProps {
  isUpdate: boolean;
  onAccept: () => Promise<void>;
  onDecline: () => void;
}

/**
 * Tela de consentimento parental (LGPD art. 14, § 1º).
 * Aparece antes de qualquer dado da criança ser cadastrado e de novo sempre
 * que LEGAL_VERSION mudar. O aceite fica gravado em parentConfig e as regras
 * do Firestore só deixam criar perfis de criança depois dele.
 */
export const ParentalConsent: React.FC<ParentalConsentProps> = ({ isUpdate, onAccept, onDecline }) => {
  const [isGuardian, setIsGuardian] = useState(false);
  const [acceptsTerms, setAcceptsTerms] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const canContinue = isGuardian && acceptsTerms && !saving;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canContinue) return;
    setSaving(true);
    setError('');
    try {
      await onAccept();
    } catch {
      setError('Não foi possível registrar o consentimento. Tente de novo.');
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-tr from-indigo-50 via-white to-purple-50" id="consent-screen">
      <form onSubmit={handleSubmit} className="max-w-lg w-full bg-white rounded-[2.5rem] p-8 shadow-2xl border border-slate-100">
        <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mb-4">
          <ShieldCheck className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-black text-slate-800">
          {isUpdate ? 'Atualizamos nossos termos' : 'Antes de começar'}
        </h1>
        <p className="text-sm text-slate-500 font-bold mt-2 leading-relaxed">
          O {COMPANY.appName} é usado por crianças. Por isso, precisamos do consentimento de um dos
          pais ou do responsável legal antes de guardar qualquer dado da criança.
        </p>

        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mt-5 text-xs text-slate-600 font-semibold leading-relaxed">
          <p className="font-black text-slate-700 mb-1.5">O que vamos guardar sobre a criança</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>Apelido ou primeiro nome, avatar, pontos, nível e moedas do jogo.</li>
            <li>Lições concluídas, pontuação e lembretes de estudo que você criar.</li>
            <li>As mensagens da conversa com o tutor de IA são enviadas ao Google Gemini para gerar a resposta e não ficam no nosso banco.</li>
          </ul>
          <p className="mt-2">
            Não usamos publicidade, analytics nem pixels. Você pode baixar ou excluir tudo na Área dos Pais.
          </p>
        </div>

        <label className="flex items-start gap-3 mt-5 cursor-pointer">
          <input
            type="checkbox"
            checked={isGuardian}
            onChange={(e) => setIsGuardian(e.target.checked)}
            className="mt-0.5 w-5 h-5 accent-indigo-600 shrink-0"
            id="consent-guardian"
          />
          <span className="text-sm text-slate-700 font-bold leading-snug">
            Sou pai, mãe ou responsável legal pela(s) criança(s) que vou cadastrar e autorizo o
            tratamento dos dados dela(s) para as finalidades descritas na{' '}
            <a href="#/privacidade" className="text-indigo-600 underline">Política de Privacidade</a>.
          </span>
        </label>

        <label className="flex items-start gap-3 mt-4 cursor-pointer">
          <input
            type="checkbox"
            checked={acceptsTerms}
            onChange={(e) => setAcceptsTerms(e.target.checked)}
            className="mt-0.5 w-5 h-5 accent-indigo-600 shrink-0"
            id="consent-terms"
          />
          <span className="text-sm text-slate-700 font-bold leading-snug">
            Li e aceito os <a href="#/termos" className="text-indigo-600 underline">Termos de Uso</a> e a{' '}
            <a href="#/cookies" className="text-indigo-600 underline">Política de Cookies</a>.
          </span>
        </label>

        {error && <p className="text-xs text-rose-600 font-bold mt-4" role="alert">{error}</p>}

        <div className="flex gap-3 mt-6">
          <button
            type="button"
            onClick={onDecline}
            className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-2xl text-sm"
          >
            Não aceito, sair
          </button>
          <button
            type="submit"
            disabled={!canContinue}
            className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-extrabold rounded-2xl text-sm"
          >
            {saving ? 'Salvando...' : 'Concordo e continuar'}
          </button>
        </div>
      </form>
    </div>
  );
};
