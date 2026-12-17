/* GERADO por _tools/montar_promocao.py a partir de _tools/promocao.json — nao edite aqui.
   Promocao global do site: o preco do catalogo ja sai com o desconto em comum.js,
   e o servidor (supabase/functions/_shared/promo.ts) usa a mesma conta no checkout. */
window.CAYA_PROMO = (function () {
  const P = {
  "ativa": true,
  "nome": "Promoção de Novembro",
  "percentual": 15,
  "especiais": {},
  "precos": {
    "colors-collection|pts=10": 1900,
    "colors-collection|pts=30": 4030,
    "colors-collection|pts=40": 4790,
    "colors-collection|pts=50": 6090,
    "noivado-amarelo-retangular-399": 210536,
    "noivado-espiral-300": 126011,
    "noivado-cushion-halo-425": 340258,
    "noivado-amarelo-oval-410": 46090,
    "noivado-redondo-374": 118133,
    "noivado-amarelo-retangular-360": 121183,
    "noivado-amarelo-pera-425": 100130,
    "halo-stud|pts=10": 2190,
    "halo-stud|pts=20": 3990,
    "halo-stud|pts=30": 5790,
    "halo-stud|pts=50": 8990
  },
  "inicio": "2026-11-01T00:00:00-03:00",
  "fim": "2026-11-30T23:59:59-03:00",
  "passo": 10,
  "acumula_primeira": false,
  "faixa": {
    "titulo": "Novembro Caya · 15% off em todas as peças",
    "detalhe": "até 30 de novembro"
  },
  "segundo": {
    "ativa": true,
    "nome": "Campanha Natal Caya",
    "inicio": "2026-12-16T00:00:00-03:00",
    "fim": "2026-12-24T23:59:59-03:00",
    "regras": {
      "caya-colors|pts=10": 1300,
      "colors-collection|pts=10": 1800,
      "solitario-ay01|pts=100": 16005.5,
      "solitario-ay01|pts=30": 5497.9,
      "solitario-ay01|pts=50": 7897.6,
      "halo-half": 11190,
      "halo-half-15": 17540
    },
    "faixa": {
      "titulo": "Campanha Natal Caya · na compra do primeiro, o segundo sai com preço especial",
      "detalhe": "até 24 de dezembro"
    }
  }
};
  const quando = (s) => (s ? Date.parse(s) : null);
  /* dentro da janela da promocao (datas com o fuso de Brasilia no proprio texto) */
  P.vigente = function () {
    if (!P.ativa) return false;
    const agora = Date.now(), i = quando(P.inicio), f = quando(P.fim);
    return (i === null || agora >= i) && (f === null || agora <= f);
  };
  /* percentual da peca: o de "especiais" ou, sem ele, o geral */
  P.percentualDe = function (id) { return (P.especiais || {})[id] || P.percentual; };
  /* preco com desconto, arredondado para baixo em multiplos de `passo` reais */
  P.preco = function (cheio, id, pts) {
    /* preco final exato definido por peca ou por tamanho vale antes do percentual */
    const fixo = (P.precos || {})[id] || (P.precos || {})[id + '|pts=' + pts];
    if (fixo && fixo < cheio) return fixo;
    const passo = P.passo || 1;
    const novo = Math.floor((cheio * (100 - P.percentualDe(id))) / 100 / passo) * passo;
    return novo > 0 && novo < cheio ? novo : cheio;
  };
  /* "na compra do primeiro, o segundo sai por X" (Campanha Natal Caya).
     Regra por peca e tamanho ("id|pts=10"), em qualquer cor: a cada 2 unidades
     do mesmo grupo, 1 sai pelo preco especial. Mesma conta em promo.ts. */
  const S = P.segundo || null;
  P.segundoVigente = function () {
    if (!S || !S.ativa) return false;
    const agora = Date.now(), i = quando(S.inicio), f = quando(S.fim);
    return (i === null || agora >= i) && (f === null || agora <= f);
  };
  /* chave da regra que vale para a peca/tamanho, ou null */
  P.segundoChave = function (id, pts) {
    if (!P.segundoVigente()) return null;
    const R = S.regras || {};
    if (R[id + '|pts=' + pts]) return id + '|pts=' + pts;
    return R[id] ? id : null;
  };
  /* valor da regra: numero = preco fixo da 2a unidade; "15%" = desconto sobre o preco dela */
  P.segundoValor = function (k, cheio) {
    const r = S.regras[k];
    if (typeof r === 'string' && /%$/.test(r)) return Math.round(cheio * (100 - parseFloat(r))) / 100;
    return r;
  };
  P.segundoPct = function (id, pts) { const k = P.segundoChave(id, pts), r = k && S.regras[k];
    return typeof r === 'string' && /%$/.test(r) ? parseFloat(r) : null; };
  P.segundoPreco = function (id, pts, cheio) { const k = P.segundoChave(id, pts); return k ? P.segundoValor(k, cheio) : null; };
  /* desconto em reais de uma lista [{id, pts, preco, qtd}] */
  P.segundoDesconto = function (itens) {
    const g = {};
    itens.forEach(function (i) {
      const k = P.segundoChave(i.id, i.pts);
      if (!k) return;
      g[k] = g[k] || { n: 0, precos: [] };
      for (let q = 0; q < i.qtd; q++) g[k].precos.push(i.preco);
      g[k].n += i.qtd;
    });
    let d = 0;
    Object.keys(g).forEach(function (k) {
      /* as unidades mais baratas do grupo sao as que saem pelo preco especial */
      const ps = g[k].precos.sort(function (a, b) { return a - b; });
      for (let n = 0; n < Math.floor(ps.length / 2); n++) d += Math.max(0, ps[n] - P.segundoValor(k, ps[n]));
    });
    return d;
  };
  return P;
})();
