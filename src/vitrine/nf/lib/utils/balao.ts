// O balão de ajuda abre para baixo. Na última linha de uma tabela isso o deixava cortado pela borda; aí ele abre para cima,
// desde que lá caiba.
export function balaoParaCima({ gatilhoTopo, gatilhoBase, alturaBalao, areaTopo, areaBase }: {
  gatilhoTopo: number; gatilhoBase: number; alturaBalao: number; areaTopo: number; areaBase: number;
}) {
  const precisa = alturaBalao + 8; // 8 px de distância do gatilho
  return gatilhoBase + precisa > areaBase && gatilhoTopo - precisa >= areaTopo;
}

// Área visível para o balão: a da janela, apertada por cada elemento em volta que corta o que passa dele.
export function areaVisivel(el: HTMLElement) {
  let topo = 0;
  let base = window.innerHeight;
  for (let pai = el.parentElement; pai && pai !== document.body; pai = pai.parentElement) {
    if (getComputedStyle(pai).overflowY === 'visible') continue;
    const r = pai.getBoundingClientRect();
    topo = Math.max(topo, r.top);
    base = Math.min(base, r.bottom);
  }
  return { areaTopo: topo, areaBase: base };
}
