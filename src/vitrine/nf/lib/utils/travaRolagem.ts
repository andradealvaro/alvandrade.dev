// Trava a rolagem da página enquanto uma janela, menu do celular ou painel está aberto.
//
// Por que não é `document.body.style.overflow = 'hidden'` (como era): o `html` tem `overflow-x: clip` no CSS
// global, então o overflow do `body` NÃO sobe para a janela do navegador. O `body` vira uma área própria que
// não rola, e o menu lateral (`position: sticky`) deixa de grudar no topo: com a página rolada, ele subia junto
// com o conteúdo e aparecia cortado atrás da busca (achado do usuário, 2026-10-29). Aqui a trava é um atributo
// no `<html>` (ver `html[data-rolagem-travada]` em globals.css), que trava a rolagem da janela de verdade,
// mantém a barra de rolagem reservada (sem a página "pular" de largura) e não mexe no sticky.
//
// Com contador: se duas coisas travam ao mesmo tempo (ex.: busca sobre o menu do celular), a página só destrava
// quando a última soltar. `liberar` é idempotente.
export const ATRIBUTO_ROLAGEM_TRAVADA = 'data-rolagem-travada';

export interface ElementoTravavel {
  setAttribute(nome: string, valor: string): void;
  removeAttribute(nome: string): void;
  hasAttribute(nome: string): boolean;
}

export function criarTravaRolagem(elemento: ElementoTravavel) {
  let travas = 0;
  return {
    travar(): () => void {
      travas++;
      elemento.setAttribute(ATRIBUTO_ROLAGEM_TRAVADA, '1');
      let liberado = false;
      return () => {
        if (liberado) return;
        liberado = true;
        travas = Math.max(0, travas - 1);
        if (travas === 0) elemento.removeAttribute(ATRIBUTO_ROLAGEM_TRAVADA);
      };
    },
    estaTravada(): boolean {
      return elemento.hasAttribute(ATRIBUTO_ROLAGEM_TRAVADA);
    },
  };
}

// Instância do navegador, criada só quando usada (o módulo também é importado no servidor).
let doDocumento: ReturnType<typeof criarTravaRolagem> | null = null;
function noDocumento() {
  if (!doDocumento) doDocumento = criarTravaRolagem(document.documentElement);
  return doDocumento;
}

/** Trava a rolagem da página e devolve a função que solta. Chame o retorno no cleanup do efeito. */
export function travarRolagem(): () => void {
  return noDocumento().travar();
}

/** Há alguma trava de rolagem ativa (janela ou menu aberto)? */
export function rolagemTravada(): boolean {
  return typeof document !== 'undefined' && document.documentElement.hasAttribute(ATRIBUTO_ROLAGEM_TRAVADA);
}
