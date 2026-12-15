/* Na100 – plánovací algoritmus (čistá funkcia: stav -> plán) */
window.Sched = (function () {
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const add = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
  const diff = (a, b) => {
    const x = parse(a), y = parse(b);
    return Math.round((Date.UTC(y.getFullYear(), y.getMonth(), y.getDate()) - Date.UTC(x.getFullYear(), x.getMonth(), x.getDate())) / 864e5);
  };
  const dow = s => (parse(s).getDay() + 6) % 7;      // 0 = pondelok
  const r5 = n => Math.round(n / 5) * 5;
  let _id = 0;
  const uid = () => 'i' + Date.now().toString(36) + (_id++).toString(36) + Math.random().toString(36).slice(2, 5);

  const INTERVALS = [1, 3, 7, 14];   // rozložené opakovanie (dni)
  const MAXREV = INTERVALS.length;

  function topicNeed(t) {
    const f = 0.7 + 0.12 * (t.difficulty || 3);
    const n = (t.minutes || 60) * (1 - (t.known || 0) / 100 * 0.7) * f;
    return Math.max(15, r5(n)) + (t.extra || 0);
  }
  const reviewLen = S => Math.max(15, r5(S.sessionLen * 0.5));

  /**
   * Vytvorí plán od "teraz" až po poslednú skúšku.
   * Zachová: hotové bloky + ručne pripnuté bloky. Zvyšok prepočíta.
   */
  function buildPlan(st, o) {
    o = o || {};
    const S = Object.assign({}, st.settings, o.settings || {});
    const now = o.now || new Date();
    const today = ymd(now);
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const subj = {};
    st.subjects.forEach(s => subj[s.id] = s);
    const RL = reviewLen(S);

    // 1) čo zostáva a čo sa zahodí
    const kept = [], dropped = [];
    let missed = 0;
    for (const s of st.sessions) {
      const past = s.date < today || (s.date === today && s.start + s.dur <= nowMin);
      if (s.done || s.pinned) kept.push(s);
      else { dropped.push(s); if (past) missed++; }
    }

    // 2) obsadený čas
    const cache = {};
    const gIdx = {};
    (st.gBusy || []).forEach(b => (gIdx[b.date] = gIdx[b.date] || []).push(b));
    function busyFor(day) {
      if (cache[day]) return cache[day];
      const arr = [];
      kept.forEach(s => { if (s.date === day) arr.push([s.start, s.start + s.dur]); });
      (st.busy || []).forEach(b => { if (b.date === day) arr.push([b.start, b.end]); });
      const d = dow(day);
      (st.weeklyBusy || []).forEach(b => { if (b.dow === d) arr.push([b.start, b.end]); });
      (gIdx[day] || []).forEach(b => arr.push([b.start, b.end]));
      arr.sort((a, b) => a[0] - b[0]);
      const m = [];
      for (const x of arr) {
        if (m.length && x[0] <= m[m.length - 1][1]) m[m.length - 1][1] = Math.max(m[m.length - 1][1], x[1]);
        else m.push([x[0], x[1]]);
      }
      return (cache[day] = m);
    }
    function freeFor(day) {
      let ws = S.dayStart, we = S.dayEnd;
      if (day === today) ws = Math.max(ws, Math.ceil((nowMin + 5) / 5) * 5);
      const out = [];
      let cur = ws;
      for (const b of busyFor(day)) {
        if (b[1] <= cur) continue;
        if (b[0] >= we) break;
        if (b[0] > cur) out.push([cur, b[0]]);
        cur = Math.max(cur, b[1]);
        if (cur >= we) break;
      }
      if (cur < we) out.push([cur, we]);
      return out.filter(x => x[1] - x[0] >= 15);
    }
    function keptStudy(day) {
      let m = 0;
      kept.forEach(s => { if (s.date === day && (s.kind !== 'custom' || s.subjectId)) m += s.dur; });
      return m;
    }

    // 3) úlohy
    const tasks = [];
    const topicsBySubj = {};
    const pinnedLearn = {};
    kept.forEach(s => {
      if (!s.done && s.pinned && s.kind === 'learn' && s.topicId && s.date >= today)
        pinnedLearn[s.topicId] = (pinnedLearn[s.topicId] || 0) + s.dur;
    });
    const mast = {}, m0 = {};
    let lastExam = today;
    const included = st.topics.filter(t => { const sb = subj[t.subjectId]; return sb && sb.exam && diff(today, sb.exam) > 0; });
    const wk = S.weekMin;
    const avgDay = Math.max(60, wk.reduce((a, b) => a + b, 0) / 7);

    for (const t of included) {
      const sb = subj[t.subjectId], exam = sb.exam;
      if (exam > lastExam) lastExam = exam;
      (topicsBySubj[sb.id] = topicsBySubj[sb.id] || []).push(t);
      m0[t.id] = Math.round((t.known || 0) * 0.6);
      mast[t.id] = t.mastery != null ? t.mastery : m0[t.id];
      const hard = add(exam, -1);
      const softC = add(exam, -S.buffer);
      const soft = (softC >= today && softC <= hard) ? softC : hard;
      const need = topicNeed(t);
      const rem = Math.max(0, need - (t.learnDone || 0) - (pinnedLearn[t.id] || 0));
      tasks.push({ id: 'L' + t.id, kind: 'learn', t, subjectId: sb.id, exam, hard, soft, release: today, rem, total: rem, need });
      if (rem === 0 && S.spaced && (t.reviewsDone || 0) < MAXREV) {
        const idx = t.reviewsDone || 0;
        let rel = add(t.lastStudy || today, INTERVALS[idx]);
        if (rel < today) rel = today;
        if (rel <= hard) {
          const sf = add(rel, 2);
          tasks.push({ id: 'R' + t.id + idx, kind: 'review', idx, t, subjectId: sb.id, exam, hard, soft: sf < hard ? sf : hard, release: rel, rem: RL, total: RL, need: RL });
        }
      }
      if (S.buffer >= 1) {
        const rel = add(exam, -S.buffer);
        tasks.push({ id: 'F' + t.id, kind: 'final', t, subjectId: sb.id, exam, hard, soft: hard, release: rel < today ? today : rel, lazy: true, init: false, rem: 0, total: 0, need: RL });
      }
    }
    for (const sid in topicsBySubj) {
      const sb = subj[sid], tt = topicsBySubj[sid];
      const totalNeed = tt.reduce((a, t) => a + topicNeed(t), 0);
      if (S.buffer >= 2 && totalNeed >= 120) {
        const hard = add(sb.exam, -1), rel = add(sb.exam, -2);
        const rem = Math.min(120, Math.max(45, r5(totalNeed * 0.1)));
        tasks.push({ id: 'T' + sid, kind: 'test', t: null, subjectId: sid, exam: sb.exam, hard, soft: hard, release: rel < today ? today : rel, rem, total: rem, need: rem });
      }
    }

    // 4) simulácia po dňoch
    const planned = [];
    const horizon = Math.min(Math.max(0, diff(today, lastExam)), 240);
    function initFinal(k) {
      if (k.init) return;
      k.init = true;
      const m = mast[k.t.id];
      k.rem = Math.max(RL, r5(RL * (1 + (100 - m) / 40)));
      k.total = k.rem;
    }
    function spawnReview(k, day, idx) {
      if (idx >= MAXREV) return;
      const rel = add(day, INTERVALS[idx]);
      if (rel > k.hard) return;
      const sf = add(rel, 2);
      tasks.push({ id: 'R' + k.t.id + idx, kind: 'review', idx, t: k.t, subjectId: k.subjectId, exam: k.exam, hard: k.hard, soft: sf < k.hard ? sf : k.hard, release: rel, rem: RL, total: RL, need: RL, spawned: true });
    }

    for (let i = 0; i < horizon; i++) {
      const day = add(today, i);
      tasks.forEach(k => { if (k.lazy && !k.init && k.release <= day) initFinal(k); });
      let budget = ((S.dayMin && S.dayMin[day] != null) ? S.dayMin[day] : wk[dow(day)]) - keptStudy(day);
      if (S.pace === 'even') {
        let sumRem = 0;
        tasks.forEach(k => { sumRem += k.lazy && !k.init ? RL * 1.8 : Math.max(0, k.rem); });
        const daysLeft = Math.max(1, diff(day, lastExam));
        const cap = Math.max(60, r5(sumRem / daysLeft * 1.35));
        budget = Math.min(budget, cap - keptStudy(day));
      }
      if (budget < 15) continue;
      const free = freeFor(day);
      if (!free.length) continue;
      const pt = {};
      let lastSubj = null;
      outer:
      for (const iv of free) {
        let cur = iv[0];
        while (budget >= 10 && iv[1] - cur >= 15) {
          let c = tasks.filter(k => k.rem > 0 && k.release <= day && day <= k.hard && (pt[k.id] || 0) < (k.kind === 'learn' ? 3 : 2));
          if (!c.length) c = tasks.filter(k => k.rem > 0 && k.release <= day && day <= k.hard);
          if (!c.length) break outer;
          let best = null, bs = -1;
          for (const k of c) {
            const dl = day <= k.soft ? k.soft : k.hard;
            const dleft = Math.max(1, diff(day, dl) + 1);
            let sc = k.rem / (dleft * avgDay);
            sc += 0.25 / Math.max(1, diff(day, k.exam));
            if (k.kind === 'review') sc *= 2; else if (k.kind === 'final' || k.kind === 'test') sc *= 1.1;
            if (lastSubj === k.subjectId) sc *= 0.88;
            sc *= 1 - (pt[k.id] || 0) * 0.12;
            if (sc > bs) { bs = sc; best = k; }
          }
          const k = best;
          const maxDur = k.kind === 'test' ? 120 : S.sessionLen;
          let dur = Math.min(k.rem, maxDur, iv[1] - cur, budget);
          dur = Math.floor(dur / 5) * 5;
          if (dur <= 0 || (dur < 15 && dur < k.rem)) break;
          planned.push({ id: uid(), topicId: k.t ? k.t.id : null, subjectId: k.subjectId, date: day, start: cur, dur, kind: k.kind, done: false, pinned: false, auto: true });
          k.rem -= dur;
          pt[k.id] = (pt[k.id] || 0) + 1;
          lastSubj = k.subjectId;
          budget -= dur;
          cur += dur + (dur >= 20 ? S.breakLen : 5);
          // simulované zlepšenie zvládnutia
          if (k.kind === 'learn') {
            const id = k.t.id;
            mast[id] = Math.min(100, mast[id] + dur / k.need * Math.max(0, 60 - m0[id]));
          } else if (k.kind === 'review') {
            mast[k.t.id] = Math.min(100, mast[k.t.id] + dur / RL * 10);
          } else if (k.kind === 'final') {
            mast[k.t.id] = Math.min(100, mast[k.t.id] + dur / RL * 6);
          } else if (k.kind === 'test') {
            (topicsBySubj[k.subjectId] || []).forEach(t => { mast[t.id] = Math.min(100, mast[t.id] + 4 * dur / k.total); });
          }
          if (k.rem <= 0) {
            if (k.kind === 'learn' && S.spaced) spawnReview(k, day, k.t.reviewsDone || 0);
            else if (k.kind === 'review') spawnReview(k, day, k.idx + 1);
          }
        }
      }
    }
    tasks.forEach(k => { if (k.lazy && !k.init) initFinal(k); });

    // 5) štatistiky
    let need = 0, left = 0;
    const bySubj = {}, byTopic = {};
    for (const sid in topicsBySubj) bySubj[sid] = { need: 0, left: 0, proj: 0, learnEnd: null, cov: 1 };
    tasks.forEach(k => {
      if (k.kind === 'review') return;
      const l = Math.max(0, k.rem);
      need += k.total; left += l;
      const b = bySubj[k.subjectId];
      b.need += k.total; b.left += l;
      if (k.t) { const bt = byTopic[k.t.id] = byTopic[k.t.id] || { left: 0, proj: 0 }; bt.left += l; }
    });
    let wSum = 0, wProj = 0;
    for (const sid in topicsBySubj) {
      let ws = 0, wp = 0;
      topicsBySubj[sid].forEach(t => {
        const w = t.minutes || 60;
        ws += w; wp += w * mast[t.id];
        byTopic[t.id] = byTopic[t.id] || { left: 0, proj: 0 };
        byTopic[t.id].proj = Math.round(mast[t.id]);
      });
      const b = bySubj[sid];
      b.proj = ws ? Math.round(wp / ws) : 0;
      b.cov = b.need ? 1 - b.left / b.need : 1;
      wSum += ws; wProj += wp;
    }
    planned.forEach(s => {
      if (s.kind === 'learn') { const b = bySubj[s.subjectId]; if (b && (!b.learnEnd || s.date > b.learnEnd)) b.learnEnd = s.date; }
    });
    const stats = {
      need, left, missing: left,
      coverage: need > 0 ? Math.max(0, 1 - left / need) : 1,
      proj: wSum ? Math.round(wProj / wSum) : 0,
      bySubj, byTopic, lastExam,
      plannedMin: planned.reduce((a, s) => a + s.dur, 0),
      hasTopics: included.length > 0
    };
    return { planned, kept, dropped, missed, stats };
  }

  /** Návrhy, ako stihnúť všetko a dosiahnuť čo najlepšiu pripravenosť */
  function suggest(st, now) {
    const S = st.settings;
    const base = buildPlan(st, { now });
    const out = [];
    const ok = r => r.stats.missing <= 0 && r.stats.proj >= 90;
    const mk = (id, title, desc, patch) => {
      const r = buildPlan(st, { now, settings: patch });
      return { id, title, desc, patch, cov: r.stats.coverage, proj: r.stats.proj, missing: r.stats.missing, ok: ok(r) };
    };
    let found = null, bestExtra = null;
    for (const x of [15, 30, 45, 60, 90, 120, 150, 180, 240]) {
      const patch = { weekMin: S.weekMin.map(v => v > 0 ? Math.min(720, v + x) : v) };
      const c = mk('extra' + x, '+' + (x >= 60 ? (x / 60) + ' h' : x + ' min') + ' denne', 'Pridá čas každý deň, ktorý už študuješ.', patch);
      if (!bestExtra || c.proj > bestExtra.proj) bestExtra = c;
      if (c.ok) { found = c; break; }
    }
    if (S.weekMin.some(v => v === 0)) {
      out.push(mk('weekend', 'Zapnúť aj voľné dni', 'Dni s nulovým časom dostanú po 2 hodiny.', { weekMin: S.weekMin.map(v => v === 0 ? 120 : v) }));
    }
    if (S.buffer > 2) {
      out.push(mk('buffer', 'Skrátiť záverečnú rezervu', 'Rezerva pred skúškou na 2 dni (viac času na nové učivo).', { buffer: 2 }));
    }
    if (S.sessionLen < 60) {
      out.push(mk('longer', 'Dlhšie bloky (60 min)', 'Menej prestávok, viac čistého učenia.', { sessionLen: 60 }));
    }
    const main = found || bestExtra;
    if (main) out.unshift(main);
    return { base: base.stats, options: out.filter(o => o.cov > base.stats.coverage + 0.001 || o.proj > base.stats.proj) , reachable: !!found };
  }

  return { ymd, parse, add, diff, dow, r5, uid, pad, buildPlan, suggest, topicNeed, reviewLen, INTERVALS, MAXREV };
})();
