/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// RASCUNHO PARA REVISÃO JURÍDICA.
// Os textos abaixo foram escritos para descrever com fidelidade o que o app
// faz hoje, mas não substituem a revisão de um advogado. Preencha os
// marcadores em src/legal.ts antes de publicar.

import React from 'react';
import { X } from 'lucide-react';
import { COMPANY, LEGAL_VERSION, LEGAL_PAGE_TITLES, LegalPageId } from '../legal';

const H = ({ children }: { children: React.ReactNode }) => (
  <h3 className="text-base font-black text-slate-800 mt-6 mb-2">{children}</h3>
);
const P = ({ children }: { children: React.ReactNode }) => (
  <p className="text-sm text-slate-600 leading-relaxed mb-3">{children}</p>
);
const L = ({ items }: { items: React.ReactNode[] }) => (
  <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600 leading-relaxed mb-3">
    {items.map((it, i) => <li key={i}>{it}</li>)}
  </ul>
);

const Controller = () => (
  <P>
    Controlador: <strong>{COMPANY.legalName}</strong>, CNPJ {COMPANY.cnpj}, {COMPANY.address}.
    Encarregado pelo tratamento de dados (DPO): {COMPANY.dpoName}, e-mail {COMPANY.dpoEmail}.
  </P>
);

export const PrivacyPolicy: React.FC = () => (
  <div>
    <P>
      Esta política explica quais dados o {COMPANY.appName} coleta, por que coleta, com quem
      compartilha e como você, responsável, pode exercer seus direitos. O app é feito para
      crianças, por isso todo dado da criança só é tratado com o consentimento específico de
      um dos pais ou do responsável legal, como pede o art. 14 da Lei Geral de Proteção de
      Dados (Lei 13.709/2018).
    </P>
    <Controller />

    <H>1. Quem usa o app</H>
    <P>
      A conta é sempre do adulto responsável, que entra com a própria conta Google. A criança
      não cria conta, não informa e-mail e usa o app dentro da conta do responsável.
    </P>

    <H>2. Dados que coletamos</H>
    <P><strong>Do responsável:</strong></P>
    <L items={[
      'Nome, e-mail e identificador da conta Google, recebidos no login.',
      'Preferências do painel dos pais: meta diária, sotaque preferido e aviso por e-mail.',
      'Registro do consentimento parental: versão dos termos aceita e data e hora do aceite.',
      'Somente se você pedir para sincronizar um lembrete: permissão temporária para criar eventos na sua Google Agenda.',
    ]} />
    <P><strong>Da criança (só depois do consentimento):</strong></P>
    <L items={[
      'Apelido ou primeiro nome escolhido por você. Recomendamos não usar nome completo.',
      'Avatar e cor escolhidos, pontos de experiência (XP), nível e moedas do jogo.',
      'Lições concluídas, pontuação e data de conclusão.',
      'Lembretes de estudo criados por você (título, horário e dias da semana).',
      'Mensagens digitadas na conversa com o tutor de IA. Elas são enviadas para gerar a resposta e não ficam guardadas no nosso banco de dados.',
    ]} />
    <P>
      Não coletamos localização, fotos, contatos, documentos, dados de saúde nem dados de
      pagamento. O app não usa ferramentas de análise de comportamento (analytics), pixels de
      publicidade nem anúncios, e não cria perfil da criança para fins comerciais.
    </P>

    <H>3. Para que usamos os dados e base legal</H>
    <L items={[
      'Dados da criança: oferecer as lições, o jogo da memória, o tutor de IA e o acompanhamento no painel dos pais. Base legal: consentimento específico e em destaque do responsável (LGPD art. 14, § 1º).',
      'Dados do responsável: criar e proteger a conta e guardar suas preferências. Base legal: execução do contrato (art. 7º, V) e cumprimento de obrigação legal (art. 7º, II), como guardar o registro do consentimento.',
      'Sincronização com a Google Agenda: apenas quando você pede. Base legal: consentimento (art. 7º, I).',
    ]} />

    <H>4. Com quem compartilhamos</H>
    <L items={[
      'Google Firebase (Google LLC): login e banco de dados onde ficam os perfis, o progresso e os lembretes.',
      'Google Gemini (Google LLC): recebe a mensagem da criança, o histórico da conversa em andamento, o apelido da criança e o nome do mascote para gerar a resposta do tutor.',
      'Google Agenda: recebe o título, o horário e os dias do lembrete, somente quando você pede a sincronização.',
      'Google Fonts: o navegador baixa as fontes do app dos servidores do Google, que recebem o endereço IP do aparelho.',
    ]} />
    <P>
      Esses serviços podem guardar dados fora do Brasil. A transferência internacional segue o
      art. 33 da LGPD [CONFIRMAR COM O ADVOGADO A HIPÓTESE APLICÁVEL]. Não vendemos dados e não
      compartilhamos dados da criança com anunciantes.
    </P>

    <H>5. Por quanto tempo guardamos</H>
    <P>
      Mantemos os dados enquanto a conta existir. Quando você exclui a conta no painel dos pais,
      apagamos perfis, progresso, lembretes e preferências na hora. Eventos já criados na sua
      Google Agenda ficam na sua agenda e podem ser apagados por você lá. Podemos guardar o
      registro do consentimento pelo prazo exigido em lei [CONFIRMAR PRAZO COM O ADVOGADO].
    </P>

    <H>6. Seus direitos</H>
    <P>
      Como responsável, você pode a qualquer momento: confirmar se tratamos dados, acessar e
      baixar uma cópia dos dados, corrigir, pedir a exclusão, revogar o consentimento e pedir
      informações sobre compartilhamento (LGPD art. 18). No app, abra Área dos Pais, depois
      Configurações gerais, depois Privacidade e dados, para baixar os dados ou excluir a conta.
      Revogar o consentimento equivale a excluir os dados da criança. Para qualquer outro pedido,
      escreva para {COMPANY.dpoEmail}. Você também pode reclamar à Autoridade Nacional de Proteção
      de Dados (ANPD).
    </P>

    <H>7. Segurança</H>
    <P>
      Cada conta só acessa os dados da própria família: as regras do banco de dados bloqueiam
      qualquer leitura de perfis de outras famílias. A conversa com o tutor exige login, e a
      chave do serviço de IA fica apenas no servidor. O tutor é instruído a não pedir dados
      pessoais e usa filtros de segurança de conteúdo.
    </P>

    <H>8. Mudanças nesta política</H>
    <P>
      Quando mudarmos esta política de forma relevante, vamos pedir um novo aceite no app antes
      de continuar tratando os dados da criança.
    </P>
    <P>Versão {LEGAL_VERSION}.</P>
  </div>
);

export const TermsOfUse: React.FC = () => (
  <div>
    <P>
      Estes termos regulam o uso do {COMPANY.appName}, app de aprendizado de inglês para
      crianças oferecido por <strong>{COMPANY.legalName}</strong>, CNPJ {COMPANY.cnpj},
      {' '}{COMPANY.address}, e-mail {COMPANY.contactEmail}.
    </P>

    <H>1. Quem pode usar</H>
    <P>
      A conta deve ser criada e administrada por um adulto, pai, mãe ou responsável legal pela
      criança. Ao aceitar estes termos, o responsável confirma que tem esse papel e que
      acompanhará o uso do app pela criança.
    </P>

    <H>2. O que o app oferece</H>
    <L items={[
      'Lições ilustradas de vocabulário com pronúncia.',
      'Jogo da memória com recompensas virtuais (XP e moedas), que não têm valor em dinheiro e não podem ser trocadas ou compradas.',
      'Conversa com um tutor de inteligência artificial. As respostas são geradas automaticamente, podem conter erros e não substituem professores. Recomendamos que um adulto acompanhe a conversa.',
      'Painel dos pais com progresso e lembretes de estudo, com sincronização opcional com a Google Agenda.',
    ]} />

    <H>3. Preço, renovação e cancelamento</H>
    <P>
      Hoje o {COMPANY.appName} não cobra pelo uso e não tem assinatura, renovação automática nem
      compras dentro do app. Você pode parar de usar e excluir a conta quando quiser, no painel
      dos pais, sem custo. Se no futuro houver planos pagos, o preço, a forma de renovação, como
      cancelar e a política de reembolso serão mostrados com destaque antes de qualquer
      contratação, e nada será cobrado sem a sua concordância expressa.
    </P>

    <H>4. Regras de uso</H>
    <L items={[
      'Não use o app para enviar dados pessoais de terceiros nem conteúdo ofensivo.',
      'Não tente acessar dados de outras contas, burlar limites ou atacar o serviço.',
      'Oriente a criança a não contar ao tutor de IA endereço, escola, telefone ou outros dados pessoais.',
    ]} />

    <H>5. Privacidade e cookies</H>
    <P>
      O tratamento de dados segue a Política de Privacidade e a Política de Cookies, que fazem
      parte destes termos.
    </P>

    <H>6. Responsabilidades</H>
    <P>
      Trabalhamos para manter o app disponível e seguro, mas ele pode ter interrupções. O
      conteúdo gerado pela IA é automático e pode conter imprecisões. [CLÁUSULA DE
      RESPONSABILIDADE A SER REVISADA PELO ADVOGADO, RESPEITANDO O CÓDIGO DE DEFESA DO
      CONSUMIDOR.]
    </P>

    <H>7. Encerramento</H>
    <P>
      O responsável pode encerrar a conta a qualquer momento no painel dos pais. Podemos
      suspender contas usadas em desacordo com estes termos, avisando o responsável.
    </P>

    <H>8. Lei e foro</H>
    <P>
      Aplica-se a lei brasileira. Fica eleito o foro do domicílio do consumidor ou, se não for
      relação de consumo, o foro de {COMPANY.forumCity}.
    </P>
    <P>Versão {LEGAL_VERSION}.</P>
  </div>
);

export const CookiePolicy: React.FC = () => (
  <div>
    <P>
      O {COMPANY.appName} usa apenas armazenamento essencial no navegador, necessário para o
      app funcionar. Não usamos cookies de publicidade, de análise de comportamento (analytics)
      nem pixels de rastreamento.
    </P>
    <H>O que fica guardado no seu navegador</H>
    <L items={[
      'Sessão de login do Firebase Authentication (IndexedDB/armazenamento local): mantém você conectado. Essencial.',
      `Aviso de cookies (localStorage, chave "ke_cookie_notice"): lembra que você já viu este aviso. Essencial.`,
    ]} />
    <H>Serviços de terceiros carregados pela página</H>
    <L items={[
      'Google Fonts: baixa as fontes do app. O Google recebe o endereço IP do aparelho.',
      'Login com Google: a janela de login é do Google e segue a política de privacidade do Google.',
    ]} />
    <P>
      Como tudo acima é essencial, não há opção de recusar sem deixar de usar o app. Você pode
      apagar esses dados nas configurações do navegador a qualquer momento; isso desconecta a
      sua conta. Se um dia usarmos cookies não essenciais, eles só serão ativados depois do seu
      aceite no aviso de cookies.
    </P>
    <P>Versão {LEGAL_VERSION}.</P>
  </div>
);

interface LegalPageModalProps {
  page: LegalPageId;
  onClose: () => void;
}

export const LegalPageModal: React.FC<LegalPageModalProps> = ({ page, onClose }) => (
  <div
    className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[70] flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="legal-page-title"
  >
    <div className="bg-white rounded-[2rem] w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <h2 id="legal-page-title" className="text-xl font-black text-slate-800">
          {LEGAL_PAGE_TITLES[page]}
        </h2>
        <button
          onClick={onClose}
          aria-label="Fechar"
          className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="overflow-y-auto p-6 md:p-8">
        {page === 'privacidade' && <PrivacyPolicy />}
        {page === 'termos' && <TermsOfUse />}
        {page === 'cookies' && <CookiePolicy />}
      </div>
    </div>
  </div>
);
