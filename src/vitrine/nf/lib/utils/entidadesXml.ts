// O XML da NF-e/NFS-e escapa & < > " ' e quebras de linha como entidades (&amp; &lt; &#xA; ...). Nossa leitura
// por regex devolve o texto CRU, então "C &amp; N COPIADORA" aparecia assim nas telas e no cadastro
// (29 notas em 2026-10-26) e "&#xA;" aparecia escrito na discriminação do DANFE. Só decodifique CAMPOS FOLHA de
// texto (nome, endereço, descrição): em um trecho que contém tags aninhadas isto corromperia o XML.
export function decodificarEntidadesXml(s: string): string {
  const cp = (n: number) => (n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '');
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => cp(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => cp(parseInt(d, 10)))
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
}
