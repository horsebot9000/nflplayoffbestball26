/**
 * Live Kalshi odds relay for the playoff best ball research page.
 * Kalshi refuses requests made from web pages, but Apps Script fetches server side,
 * so this web app pulls Kalshi on demand and hands the page the same JSON as odds.json.
 * Deploy: Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone.
 */
const KALSHI = 'https://api.elections.kalshi.com/trade-api/v2';
const SERIES = {make: 'KXNFLPLAYOFF', sb: 'KXSB', afc: 'KXNFLAFCCHAMP', nfc: 'KXNFLNFCCHAMP', seed: 'KXNFLSEED', rq: 'KXNFLROUNDQUAL'};
const ALIAS = {JAX: 'JAC', LA: 'LAR', WSH: 'WAS', LVR: 'LV'};
const CACHE_S = 20; // shields Kalshi and your Apps Script quota if the page is refreshed a lot

function doGet() {
  const cache = CacheService.getScriptCache();
  let body = cache.get('odds');
  if (!body) {
    try {
      body = JSON.stringify(build());
      if (body.length < 100000) cache.put('odds', body, CACHE_S);
    } catch (e) {
      body = JSON.stringify({error: String(e && e.message || e)});
    }
  }
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}

function markets(series, status) {
  let out = [], cursor = '';
  for (let i = 0; i < 20; i++) {
    const url = KALSHI + '/markets?series_ticker=' + series + '&limit=1000' + (status ? '&status=' + status : '') + (cursor ? '&cursor=' + encodeURIComponent(cursor) : '');
    const r = UrlFetchApp.fetch(url, {muteHttpExceptions: true, headers: {Accept: 'application/json'}});
    if (r.getResponseCode() !== 200) throw new Error('Kalshi HTTP ' + r.getResponseCode() + ' for ' + series);
    const d = JSON.parse(r.getContentText());
    out = out.concat(d.markets || []);
    cursor = d.cursor;
    if (!cursor) break;
  }
  return out;
}

function num(m, k) {
  const hasD = (k + '_dollars') in m;
  const v = parseFloat(hasD ? m[k + '_dollars'] : m[k]);
  if (isNaN(v)) return null;
  return !hasD && v > 1 ? v / 100 : v;
}

function price(m) { // settled result, else bid/ask mid; no bids counts as ask/3
  const res = (m.result || '').toLowerCase();
  if (res === 'yes') return 1;
  if (res === 'no') return 0;
  const b = num(m, 'yes_bid'), a = num(m, 'yes_ask'), l = num(m, 'last_price');
  if (b && a) return (b + a) / 2;
  if (a) return a / 3;
  return l || 0;
}

function seasonOf(t) { const p = t.split('-'); return p.length > 1 ? p[1].slice(0, 2) : ''; }

function build() {
  const raw = {};
  for (const k in SERIES) raw[k] = markets(SERIES[k]);
  const seasons = Array.from(new Set(raw.make.concat(raw.sb).map(m => seasonOf(m.ticker)))).sort();
  const season = seasons[seasons.length - 1] || '';
  const teams = {};
  const team = m => {
    let c = m.ticker.split('-').pop().toUpperCase();
    c = ALIAS[c] || c;
    return teams[c] || (teams[c] = {make: null, sb: null, conf: null, seed: [null, null, null, null, null, null, null], name: m.yes_sub_title || c});
  };
  for (const key of ['make', 'sb', 'afc', 'nfc']) {
    for (const m of raw[key]) {
      if (seasonOf(m.ticker) !== season) continue;
      const t = team(m);
      if (key === 'afc' || key === 'nfc') { t.conf = price(m); t.cname = key.toUpperCase(); }
      else t[key] = price(m);
    }
  }
  for (const m of raw.rq) { // KXNFLROUNDQUAL-27DIV-SF / -27CONF-SF: reach divisional / conference title game
    const tag = (m.event_ticker || '').split('-')[1] || '';
    if (seasonOf(m.ticker) !== season || !tag) continue;
    const key = /DIV$/.test(tag) ? 'div' : /CONF$/.test(tag) ? 'cg' : null;
    if (key) team(m)[key] = price(m);
  }
  for (const m of raw.seed) {
    const ev = m.event_ticker || '';
    const tag = ev.indexOf('-') >= 0 ? ev.split('-').pop() : '';
    if (seasonOf(m.ticker) !== season || tag.length < 6) continue;
    const k = parseInt(tag.slice(5), 10) - 1;
    if (k >= 0 && k < 7) { const t = team(m); t.seed[k] = price(m); t.cname = tag.slice(2, 5); }
  }
  const code = t => { const c = t.split('-').pop().toUpperCase(); return ALIAS[c] || c; };
  const games = markets('KXNFLGAME', 'open').map(m => ({ticker: m.ticker, event: m.event_ticker || '', team: code(m.ticker), p: price(m),
    close: m.expected_expiration_time || m.close_time, title: m.title || ''}));
  const seedou = markets('KXNFLSEEDOU', 'open').map(m => ({ticker: m.ticker, event: m.event_ticker || '', p: price(m), title: m.title || '',
    sub: m.yes_sub_title || '', strike: m.floor_strike !== undefined ? m.floor_strike : m.cap_strike}));
  raw.games = games; raw.seedou = seedou;
  const counts = {};
  for (const k in raw) counts[k] = raw[k].length;
  return {updated: new Date().toISOString(), season: season, source: 'Kalshi public market data via Apps Script (bid/ask mid)', teams: teams, games: games, seedou: seedou, counts: counts};
}

/** Run this once from the editor to check it works (View > Logs). */
function test() {
  const d = build();
  Logger.log(d.updated + ' season ' + d.season + ' ' + JSON.stringify(d.counts) + ' ' + Object.keys(d.teams).length + ' teams');
}
