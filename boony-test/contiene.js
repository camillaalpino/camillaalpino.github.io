/* elenco scritto a mano, indipendente dalle etichette del database */
const CONTIENE = {
  glutine: 'pasta pastaint farro cous gnocchi pane piad avena seitan',
  latte: 'yog yogsl ricotta fiocchi mozz feta latte lattesl parm granav fond gnocchi',
  lattosio: 'yog ricotta fiocchi mozz feta latte fond gnocchi',
  uova: 'uova gnocchi',
  noci: 'mand noci fond',
  arachidi: 'arach',
  soia: 'tofu tempeh seitan edam soiag yogsoia bsoia fond',
  pesce: 'salmone merl tonno sgom',
  crostacei: 'gamb',
  sesamo: 'tahin',
  solfiti: 'gamb',
  carne: 'pollo tacch manzo maiale bres',
  caglio: 'parm',
  miele: 'miele'
};
const DIETE = {
  tutto: [],
  nocarne: ['carne'],
  nopesce: ['pesce', 'crostacei'],
  veg: ['carne', 'pesce', 'crostacei', 'caglio'],
  vegan: ['carne', 'pesce', 'crostacei', 'caglio', 'uova', 'latte', 'miele']
};
module.exports = { CONTIENE, DIETE };
