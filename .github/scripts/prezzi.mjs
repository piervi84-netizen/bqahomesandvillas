// Legge da PriceLabs i prezzi di Trastevere e scrive un file con i soli prezzi pubblici.
// La chiave sta nei Secrets del repository (PRICELABS_API_KEY): mai scriverla qui o nei log, che sono pubblici.
import { writeFileSync } from 'node:fs';
const API = process.env.PRICELABS_URL || 'https://api.pricelabs.co';
const KEY = process.env.PRICELABS_API_KEY;
const fine = m => { console.error(m); process.exit(1); };
if (!KEY) fine('Manca il secret PRICELABS_API_KEY.');
async function chiama(percorso, corpo) {
  const r = await fetch(API + percorso, {
    method: corpo ? 'POST' : 'GET', signal: AbortSignal.timeout(300000),
    headers: { 'X-API-Key': KEY, 'Content-Type': 'application/json' }, body: corpo && JSON.stringify(corpo) });
  if (!r.ok) fine('PriceLabs ha risposto ' + r.status + ' su ' + percorso);
  return r.json();
}
const giorno = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const { listings = [] } = await chiama('/v1/listings?skip_hidden=true&only_syncing_listings=true');
// Booking è l'annuncio principale su PriceLabs, Airbnb lo segue
const case_ = listings.filter(l => /crisogono|trastevere/i.test(l.name || ''))
  .sort((a, b) => /booking/i.test(b.pms) - /booking/i.test(a.pms));
if (!case_.length) fine('Nessun annuncio di Trastevere con sincronizzazione attiva. Annunci letti: ' + listings.length);
const l = case_[0];
const [r] = await chiama('/v1/listing_prices', { listings: [{ id: l.id, pms: l.pms, dateFrom: giorno(0), dateTo: giorno(365) }] });
if (!r || r.error || !r.data?.length) fine('Prezzi non disponibili: ' + (r?.error_status || 'risposta vuota'));
if (r.currency !== 'EUR') fine('Valuta inattesa: ' + r.currency);
const giorni = {};
for (const d of r.data) {
  const libero = d.user_price !== -1 && !/booked|blocked/i.test(d.booking_status || '') && d.price > 0;
  giorni[d.date] = [libero ? Math.round(d.price) : 0, d.min_stay || 1];
}
const s = r.data.find(d => d.extra_person_fee > 0);
writeFileSync(process.argv[2], JSON.stringify({
  aggiornato: new Date().toISOString(), pulizie: l.cleaning_fees || 0,
  supplemento: s ? [s.extra_person_fee, s.extra_person_fee_trigger] : null, giorni }));
console.log('Fatto: ' + r.data.length + ' giorni, annuncio ' + l.pms + ', supplemento ospiti ' + (s ? 'presente' : 'assente'));
