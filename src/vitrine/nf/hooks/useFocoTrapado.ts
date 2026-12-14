'use client';
import { useEffect, useRef, type RefObject } from 'react';

const SELETOR_FOCAVEL = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function elementosFocaveis(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(SELETOR_FOCAVEL))
    .filter(el => el.offsetParent !== null); // exclui elementos escondidos (display:none/ancestral oculto)
}

// Achado de auditoria de acessibilidade 2026-09-10: nenhum dos ~12 modais/drawers do app trapeava
// foco — Tab continuava navegando pela tabela por trás do overlay (só bloqueado visualmente/por
// clique, não pro teclado), e fechar não devolvia o foco pra quem abriu o modal, obrigando um
// usuário de teclado a recomeçar a navegação do topo da página. Hook (não reescrita de cada modal)
// mesmo espírito de useFecharComEsc — menor risco de regressão que mexer no JSX de cada um.
export function useFocoTrapado(ref: RefObject<HTMLElement | null>) {
  // Capturado aqui (corpo do componente, executa no RENDER), não dentro do useEffect abaixo —
  // achado ao aplicar isto: StatusModal e ObservacoesDrawer usam autoFocus num campo específico
  // (pedido de UX, ex: focar direto o campo de comentário), e autoFocus do React roda no commit,
  // ANTES de qualquer useEffect disparar. Capturando dentro do efeito, document.activeElement já
  // seria o próprio campo autoFocado (dentro do modal), não quem estava focado antes — devolveria o
  // foco pro lugar errado ao fechar. No render, o modal ainda nem existe no DOM, então isto pega o
  // elemento de fora que estava focado no instante em que o modal começou a montar.
  const elementoAnteriorRef = useRef<HTMLElement | null>(
    typeof document !== 'undefined' ? (document.activeElement as HTMLElement | null) : null
  );

  useEffect(() => {
    const painel = ref.current;
    if (!painel) return;

    // tabIndex="-1" incondicional (não só quando falta elemento focável) — alvo de fallback
    // sempre disponível pro listener de focusin mais abaixo, pro caso de TODOS os elementos
    // focáveis ficarem desabilitados no meio da interação (ex: `busy`), não só na montagem.
    // Excluído de elementosFocaveis() de propósito (o seletor já ignora tabindex="-1"), então não
    // aparece na navegação por Tab normal — só alcançável via .focus() programático mesmo.
    const jaTinhaTabIndex = painel.hasAttribute('tabindex');
    if (!jaTinhaTabIndex) painel.setAttribute('tabindex', '-1');

    // Se algo dentro do painel já está focado (autoFocus do próprio campo, ver comentário acima),
    // respeita essa escolha em vez de mover pro 1º elemento focável — só move quando NADA dentro
    // do painel tem foco ainda (os outros ~10 modais, sem autoFocus próprio).
    if (!painel.contains(document.activeElement)) {
      const focaveis = elementosFocaveis(painel);
      if (focaveis.length > 0) focaveis[0].focus();
      else painel.focus();
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== 'Tab' || !painel) return;
      const itens = elementosFocaveis(painel);
      if (itens.length === 0) return;
      const primeiro = itens[0];
      const ultimo = itens[itens.length - 1];
      // Trapeia só quando o foco está prestes a SAIR do painel pelas pontas — Tab dentro do meio
      // da lista segue o fluxo normal do navegador, sem interferência.
      if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiro.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);

    // Achado do Codex CLI: o onKeyDown acima só trapeia enquanto o foco JÁ está em algo dentro do
    // painel — mas um botão focado pode ficar `disabled` no meio da interação (ex: "Confirmar"
    // durante `busy`), e o navegador tira o foco dele pra `<body>` automaticamente. Nesse instante
    // não há mais "primeiro"/"último" pra comparar, e o próximo Tab escaparia do modal sem
    // interferência nenhuma. Um listener de `focusin` no documento inteiro é a técnica padrão mais
    // robusta: sempre que o foco pousar em QUALQUER lugar fora do painel enquanto o modal existe
    // (não só via Tab — inclui esse caso do botão desabilitado), traz de volta pra dentro.
    function onFocusIn(e: FocusEvent) {
      if (!painel || painel.contains(e.target as Node)) return;
      const itens = elementosFocaveis(painel);
      if (itens.length > 0) itens[0].focus();
      else painel.focus();
    }
    document.addEventListener('focusin', onFocusIn);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('focusin', onFocusIn);
      // Devolve o foco pra quem abriu o modal — só se o elemento ainda existir no DOM (pode ter
      // sido removido pela própria ação que fechou o modal, ex: excluir o item que tinha o botão).
      const elementoAnterior = elementoAnteriorRef.current;
      if (elementoAnterior && document.body.contains(elementoAnterior)) {
        elementoAnterior.focus();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
