
/* Dizionario strade del paese + alias/errori comuni: config/tenant.js (TEMPLATE_TENANT.streetDb). I nomi resolveLodiVecchio* restano per compatibilità */
function _lvStopRe(){ var w = _lvNorm(String(bpTplGet('restaurant.city','') || '') + ' ' + String(bpTplGet('restaurant.province','') || '')).split(' ').filter(Boolean).map(function(x){ return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }); return new RegExp('\\b(via|viale|vicolo|piazza|p zza|pza' + (w.length ? '|' + w.join('|') : '') + ')\\b', 'g'); }
function _lvTail(){ var p = [bpTplGet('restaurant.postalCode',''), bpTplGet('restaurant.city',''), bpTplGet('restaurant.province','')].map(function(x){ return String(x || '').trim(); }).filter(Boolean); return p.length ? ', ' + p.join(' ') : ''; }
const LODI_VECCHIO_STREETS_DB = (window.TEMPLATE_TENANT && window.TEMPLATE_TENANT.streetDb) || [];

/* Distanza di Levenshtein */
function getLevenshteinDistance(a, b) {
  const matrix = Array.from({ length: a.length + 1 }, () => []);
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(matrix[i - 1][j] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j - 1] + cost);
    }
  }
  return matrix[a.length][b.length];
}
function _lvNorm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }

/* Motore: riconosce la strada (anche con errori) e il civico. Restituisce le migliori corrispondenze. */
function resolveLodiVecchioStreets(rawInput, limit) {
  const raw = String(rawInput || '').split(',')[0].trim();
  if (!raw) return [];
  /* il civico è SOLO il numero finale (così "25 aprile" o "4 novembre" non diventano civici) */
  const m = raw.match(/^(.*?)\s+(\d+\s*[a-zA-Z]?(?:\/\w+)?)$/);
  const civicNumber = (m && m[1]) ? m[2].replace(/\s+/g, '') : '';
  const body = (m && m[1]) ? m[1] : raw;
  const cleanInput = _lvNorm(body).replace(_lvStopRe(), ' ').replace(/\s+/g, ' ').trim();
  if (cleanInput.length < 3) return [];
  const out = [];
  for (const entry of LODI_VECCHIO_STREETS_DB) {
    const names = entry.aliases.map(_lvNorm);
    names.push(_lvNorm(entry.official).replace(/^(via|viale|vicolo|piazza)\s+/, ''));
    let best = 0;
    for (const alias of names) {
      if (!alias) continue;
      let sc = 0;
      if (cleanInput === alias) sc = 1;
      else if (alias.length >= 4 && cleanInput.includes(alias)) sc = 0.97;
      else if (alias.indexOf(cleanInput) === 0) sc = 0.9 + (cleanInput.length / alias.length) * 0.05;
      else if (cleanInput.length >= 4 && alias.includes(cleanInput)) sc = 0.8;
      else {
        const sim = 1 - getLevenshteinDistance(cleanInput, alias) / Math.max(cleanInput.length, alias.length);
        if (sim >= 0.60) sc = sim;
      }
      if (sc > best) best = sc;
    }
    if (best > 0) out.push({
      officialStreet: entry.official, civic: civicNumber,
      fullFormatted: `${entry.official}${civicNumber ? ' ' + civicNumber : ''}${_lvTail()}`,
      exact: best >= 0.97, score: best
    });
  }
  out.sort((a, b) => b.score - a.score || a.officialStreet.length - b.officialStreet.length);
  return out.slice(0, limit || 3);
}
function resolveLodiVecchioStreet(rawInput) { return resolveLodiVecchioStreets(rawInput, 1)[0] || null; }
