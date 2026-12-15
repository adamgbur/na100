/* Na100 – Google Kalendár (OAuth cez Google Identity Services, bez servera) */
window.GCal = (function () {
  const SCOPE = 'https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.readonly';
  const SK = 'na100.gtoken';
  let token = null, exp = 0, client = null;

  try {
    const t = JSON.parse(sessionStorage.getItem(SK) || 'null');
    if (t && t.exp > Date.now()) { token = t.token; exp = t.exp; }
  } catch (e) {}

  function loadGIS() {
    return new Promise((res, rej) => {
      if (window.google && google.accounts && google.accounts.oauth2) return res();
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.onload = () => res();
      s.onerror = () => rej(new Error('Nepodarilo sa načítať Google skript. Si online?'));
      document.head.appendChild(s);
    });
  }

  const isConnected = () => !!token && Date.now() < exp - 30000;

  async function connect(clientId) {
    await loadGIS();
    return new Promise((res, rej) => {
      client = google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: SCOPE,
        callback: r => {
          if (r.error) return rej(new Error(r.error_description || r.error));
          token = r.access_token;
          exp = Date.now() + (r.expires_in || 3600) * 1000;
          sessionStorage.setItem(SK, JSON.stringify({ token, exp }));
          res(true);
        },
        error_callback: e => rej(new Error(e && e.type === 'popup_closed' ? 'Okno prihlásenia bolo zatvorené.' : (e && e.message) || 'Prihlásenie zlyhalo.'))
      });
      client.requestAccessToken({ prompt: '' });
    });
  }

  function disconnect() {
    if (token && window.google && google.accounts) { try { google.accounts.oauth2.revoke(token, () => {}); } catch (e) {} }
    token = null; exp = 0; sessionStorage.removeItem(SK);
  }

  async function api(path, opt) {
    opt = opt || {};
    if (!isConnected()) throw new Error('auth');
    const r = await fetch('https://www.googleapis.com/calendar/v3' + path, {
      method: opt.method || 'GET',
      headers: Object.assign({ Authorization: 'Bearer ' + token }, opt.body ? { 'Content-Type': 'application/json' } : {}),
      body: opt.body ? JSON.stringify(opt.body) : undefined
    });
    if (r.status === 401) { token = null; throw new Error('auth'); }
    if (r.status === 204) return null;
    if (!r.ok) {
      if (opt.ignore && opt.ignore.includes(r.status)) return null;
      const t = await r.text();
      throw new Error('Google ' + r.status + ': ' + t.slice(0, 140));
    }
    return r.json();
  }

  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());

  /** Obsadený čas z kalendárov (všetky vybrané kalendáre, bez našich vlastných udalostí) */
  async function fetchBusy(fromYmd, toYmd) {
    const cals = await api('/users/me/calendarList?minAccessRole=reader');
    const list = (cals.items || []).filter(c => c.selected !== false);
    const timeMin = new Date(fromYmd + 'T00:00:00').toISOString();
    const timeMax = new Date(toYmd + 'T23:59:59').toISOString();
    const out = [];
    for (const c of list) {
      let pageToken = '';
      do {
        const q = '?singleEvents=true&orderBy=startTime&maxResults=250&timeMin=' + encodeURIComponent(timeMin) +
          '&timeMax=' + encodeURIComponent(timeMax) + (pageToken ? '&pageToken=' + pageToken : '');
        const res = await api('/calendars/' + encodeURIComponent(c.id) + '/events' + q);
        (res.items || []).forEach(ev => {
          if (ev.status === 'cancelled' || ev.transparency === 'transparent') return;
          if (ev.extendedProperties && ev.extendedProperties.private && ev.extendedProperties.private.na100) return;
          if (!ev.start || !ev.start.dateTime) return;           // celodenné udalosti neblokujú
          if ((ev.attendees || []).some(a => a.self && a.responseStatus === 'declined')) return;
          const s = new Date(ev.start.dateTime), e = new Date(ev.end.dateTime);
          let d = new Date(s.getFullYear(), s.getMonth(), s.getDate());
          while (d <= e) {
            const day0 = d.getTime(), day1 = day0 + 864e5;
            const a = Math.max(s.getTime(), day0), b = Math.min(e.getTime(), day1);
            if (b > a) {
              out.push({
                id: ev.id + ':' + ymd(d), date: ymd(d),
                start: Math.floor((a - day0) / 60000 / 5) * 5,
                end: Math.min(1440, Math.ceil((b - day0) / 60000 / 5) * 5),
                title: ev.summary || 'Obsadené', cal: c.summary
              });
            }
            d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
          }
        });
        pageToken = res.nextPageToken || '';
      } while (pageToken);
    }
    return out;
  }

  const insert = body => api('/calendars/primary/events', { method: 'POST', body });
  const patch = (id, body) => api('/calendars/primary/events/' + encodeURIComponent(id), { method: 'PATCH', body, ignore: [404, 410] });
  const remove = id => api('/calendars/primary/events/' + encodeURIComponent(id), { method: 'DELETE', ignore: [404, 410] });

  return { preload: () => loadGIS().catch(() => {}), connect, disconnect, isConnected, fetchBusy, insert, patch, remove };
})();
