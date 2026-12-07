/* GERADO por _tools/montar_entrega.py a partir de _tools/entrega.json — nao edite aqui.
   Prazo de entrega: pronta entrega em 2 dias uteis, o resto em 7. O servidor
   (supabase/functions/_shared/entrega.ts) faz a mesma conta e grava a data no pedido. */
window.CAYA_ENTREGA = (function () {
  const E = {
  "dias_pronta": 2,
  "dias_producao": 7,
  "pronta_entrega": [
    "caya-colors",
    "colors-collection"
  ],
  "feriados": [
    "2026-12-25",
    "2027-01-01",
    "2027-01-25",
    "2027-02-08",
    "2027-02-09",
    "2027-03-26",
    "2027-04-21",
    "2027-05-01",
    "2027-05-27",
    "2027-07-09",
    "2027-09-07",
    "2027-10-12",
    "2027-11-02",
    "2027-11-15",
    "2027-11-20",
    "2027-12-25"
  ]
};
  /* a variacao escolhida esta na lista de pronta entrega? */
  E.pronta = function (id, escolha) {
    escolha = escolha || {};
    return E.pronta_entrega.some(function (r) {
      const partes = r.split('|');
      if (partes[0] !== id) return false;
      return partes.slice(1).every(function (kv) { const i = kv.indexOf('='); return String(escolha[kv.slice(0, i)]) === kv.slice(i + 1); });
    });
  };
  E.dias = function (id, escolha) { return E.pronta(id, escolha) ? E.dias_pronta : E.dias_producao; };
  /* a peca tem alguma variacao de pronta entrega? (para o texto "a partir de") */
  E.algumaPronta = function (id) { return E.pronta_entrega.some(function (r) { return r.split('|')[0] === id; }); };
  E.todaPronta = function (id) { return E.pronta_entrega.indexOf(id) >= 0; };
  const iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  E.util = function (d) { const s = d.getDay(); return s !== 0 && s !== 6 && E.feriados.indexOf(iso(d)) < 0; };
  /* data de entrega: n dias uteis depois de hoje (hoje nao conta) */
  E.data = function (n, desde) {
    const d = desde ? new Date(desde) : new Date(); d.setHours(12, 0, 0, 0);
    let falta = n; while (falta > 0) { d.setDate(d.getDate() + 1); if (E.util(d)) falta--; }
    return d;
  };
  /* "sex., 11/12" */
  E.texto = function (d) {
    return d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
  };
  return E;
})();
