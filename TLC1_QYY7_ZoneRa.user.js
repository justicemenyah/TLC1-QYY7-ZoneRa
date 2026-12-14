// ==UserScript==
// @name         TLC1/QYY7 ZoneRa
// @namespace    https://zone-ra.amazon.dev/tlc1-quick-move
// @version      3.0.1
// @description  Zone RA only: move an AA to another path or area (Sort, Pick, Dock, Receive, Stow…) in one step, and see each AA's rate under their photo. By Justice Menyah (jmenyah).
// @author       Justice Menyah (jmenyah)
// @homepageURL  https://github.com/justicemenyah/TLC1-QYY7-ZoneRa
// @updateURL    https://raw.githubusercontent.com/justicemenyah/TLC1-QYY7-ZoneRa/main/TLC1_QYY7_ZoneRa.user.js
// @downloadURL  https://raw.githubusercontent.com/justicemenyah/TLC1-QYY7-ZoneRa/main/TLC1_QYY7_ZoneRa.user.js
// @supportURL   https://github.com/justicemenyah/TLC1-QYY7-ZoneRa/issues
// @match        https://zone-ra.amazon.dev/roster/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_info
// @grant        unsafeWindow
// @connect      fclm-portal.amazon.com
// @connect      raw.githubusercontent.com
// @run-at       document-idle
// ==/UserScript==

/* =====================================================================
 * TLC1/QYY7 ZoneRa  (runs only on zone-ra.amazon.dev/roster/*)
 * Move an AA in one step · rates under each AA · goal per AA by headcount · move AAs between paths and areas + rates
 * ===================================================================== */
(function () {
  const zoneRa = function () {
  'use strict';
  const VER = (() => { try { return GM_info.script.version || '3.0.1'; } catch (e) { return '3.0.1'; } })();
  if (location.hostname !== 'zone-ra.amazon.dev') return;
  const PM = location.pathname.match(/^\/roster\/([^/]+)\/([^/]+)\/([^/]+)\/?/);
  if (!PM) return;
  const B = PM[1], D = PM[2], A = PM[3], BOARD = 'live', WH = B.toUpperCase();
  const FCLM = 'https://fclm-portal.amazon.com';
  const W = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : window;

  /* ---------- storage + settings ---------- */
  const store = {
    get: (k, d) => { try { const v = GM_getValue(k); return v === undefined ? d : v; } catch (e) { return d; } },
    set: (k, v) => { try { GM_setValue(k, v); } catch (e) {} },
  };
  // FCLM processes per Zone RA page: the Sort page shows only Sort rates, the Dock page only Dock rates
  const DEF_PROCS = {
    'ibdock/dock': 'Receive Dock=1003010\nPallet-Receive=1003032\nCase-Receive=1003025\nLP-Receive=1003031\nReceive-Support=1003033\nIB Problem Solve=1002980\nInbound Lead/PA=1002982',
    'ibdock/rp': 'Each-Receive=1003027\nCase-Receive=1003025\nLP-Receive=1003031\nPallet-Receive=1003032\nPrep Recorder=1003002\nPrep Support=1003048\nCubiscan=1002971\nRSR Support=1003012\nReceive-Support=1003033\nIB Problem Solve=1002980\nInbound Lead/PA=1002982',
    'ibdock/stow': 'Stow to Prime=1003016\nTote Stow to Prime=1712588860917\nCase Stow To Reserve=1002968\nPallet Stow-Reserve=1002999\nStow to Prime Spt=1003017\nEach Transfer In=1002976\nCase Transfer In=1003035\nPallet Transfer In=1003041\nTote Transfer In=1712588834329\nTransfer In Support=1003020\nIB Problem Solve=1002980\nInbound Lead/PA=1002982',
    'icqa/cc': 'Cycle Count=1787832011644\nIC-QA-CS=1003030',
    'icqa/iss': 'IC-QA-CS=1003030',
    'icqa/ps': 'IC-QA-CS=1003030\nFC Amnesty=1615918172849',
    'icqa/sbc': 'Simple Bin Count=1787831999428\nIC-QA-CS=1003030',
    'ob/dock': 'Transfer Out Dock=01003022\nTO Palletize=01785143645486\nTO RWC=01785143680335\nTO Fluid Load=1785143661476\nTO Pallet Verify=1790095697782\nTransfer Out Support=01785144518570\nTO Lead/PA=01003023\nTO Problem Solve=01003018',
    'ob/pick': 'Transfer Out Pick=1003065\nPick=1003001\nPick Support=1003049\nTO Lead/PA=01003023\nTO Problem Solve=01003018',
    'ob/sort': 'Manual Sort -Total=01785143512767\nRC Sort Support=01785143618796\nRC Sort=1003009\nRC Presort=1003008\nTO Lead/PA=01003023\nTO Problem Solve=01003018',
    'support/learning': 'Training=1003046\nOn Boarding=1002986\nSortation Training=1767907913492\nAdmin/HR/IT=1002960',
  };

  const PK = D + '/' + A, PAGE = A.toUpperCase();
  const CFG = Object.assign({
    lang: 'en', procs: {}, procs2: {}, goals: {}, fgoals: {}, wpGoal: {}, wpMap: null, skipConflict: false, topN: 3, minHours: 0.25, showBadges: true, showSectionTop: true,
    shifts: { day: ['07:00', '19:00'], night: ['19:00', '05:30'] }, breaks: { day: [['10:30', '11:00'], ['15:00', '15:30']], night: [['23:30', '00:00'], ['03:00', '03:30']] }, hcOver: {}, volOver: {}, showFlowBar: true, recent: [], open: true, tab: 'move', openOnly: false, lastDest: null, pos: null, size: null, zoom: 1, popPos: null,
  }, store.get('zqm_cfg', {}));
  const save = () => store.set('zqm_cfg', CFG);

  /* ---------- words (EN / ES) ---------- */
  const TX = {
    en: {
      title: 'TLC1/QYY7 ZoneRa', move: 'Move', top: 'Top', log: 'Log', set: 'Settings',
      who: 'Scan badge or type login (you can add several)', to_area: 'Area', to_path: 'Path', open_only: 'Only open spots',
      skip_conf: 'Skip the "Override" question (it still asks for Do Not Move)', btn_move: 'Move', recent: 'Recent paths',
      pick_path: 'Pick a path first.', type_who: 'Type a login or scan a badge.', not_found: 'not found',
      now_in: 'Now in', available: 'Available (no path)', not_staffed: 'Not in any path', already_there: 'already in this path',
      remove_failed: 'could not remove from', add_failed: 'could not add to the new path', blocked: 'Blocked',
      conflict: 'Staffing conflict', override_q: 'Override and move anyway?', put_back: 'Put back in', put_back_failed: 'Could not put back. Check Zone RA.',
      moving: 'Moving…', done: 'Done', undo: 'Undo', copy: 'Copy', copied: 'Copied', no_moves: 'No moves yet today.',
      rates_at: 'Rates', updated: 'updated', refresh: 'Refresh rates', loading: 'Loading rates…', fclm_login: 'Sign in to FCLM, then refresh',
      show_all: 'Show all', rate_by: 'Rate by', rate_set: 'rate settings', rate_cfg: 'Rate per AA for each process (Process = UPH / JPH / CPH = goal)', rates_shift: 'Rates this shift', loading_area: 'loading rates…', no_area_hrs: 'no hours here this shift', no_procs_area: 'no FCLM processes set for this area', no_rates: 'No rates yet for this shift.', hrs: 'h', rank_of: 'of', move_this: 'Move this AA',
      lang: 'Language', topn: 'Top how many', minh: 'Min. hours to rank', badges: 'Show rate on AA cards', sectop: 'Show top performers on each path',
      shifts: 'Shift times', day: 'Day', night: 'Night', procs: 'FCLM processes for this area (Name=ID, one per line)', saved: 'Saved',
      save: 'Save', reset: 'Reset', errors: 'Could not read', where: 'Where now', process: 'Process', since: 'since',
      find_path: 'Type to find a path (e.g. linea1)', upd_avail: 'Update available', upd_click: 'click to install', upd_latest: 'You have the latest version', upd_err: 'Could not check for updates (GitHub)', upd_chk: 'Check for updates', upd_checking: 'Checking…', flow_goal: 'Shift goal', expected: 'Expected', done_v: 'Done', hc_now: 'AAs now', hc_plan: 'plan', per_aa: 'Goal per AA', needed: 'Needed now', of_h: 'of', per_aa_hint: 'Goal per AA = volume goal ÷ (shift hours × AAs staffed now). More AAs → lower goal per AA; fewer AAs → higher.', our_vol: 'Our volume', hc_over: 'AAs (empty = count from Zone RA)', counted: 'Paths counted', wp_up_hint: 'Upload the weekly plan (📅 Plan tab) to see the shift goal.', flow_bar: 'Show the shift-goal bar on the page', left: 'left', plan: 'Plan', wp_upload: 'Upload weekly plan (PDF, Excel or CSV)', wp_reading: 'Reading the plan…', wp_saved: 'Saved', wp_weeks: 'Saved weeks', wp_none: 'No weekly plan for this shift yet. Upload the weekly plan PDF (LP) — the goals of every day and night are saved.', wp_shift: 'This shift', wp_sec: 'Process', wp_rate: 'Plan rate', wp_ours: 'Our goal', wp_hc: 'HC needed', wp_vol: 'Volume', wp_used: 'used on this page', wp_del: 'Delete', wp_ours_hint: 'Type a higher goal (e.g. 240 instead of 200). Empty = plan rate. It stays until you clear it.', wp_map: 'Which plan process each FCLM process uses (FCLM name = plan process)', wp_from: 'from the weekly plan', ours: 'our goal', wp_err_header: 'Could not find the Day / Night shift header row in the file', wp_err_lib: 'File reader library did not load. Reinstall the script or use Excel / CSV.', wp_other: 'Other processes in the plan', wp_src: 'Goal source',  goal: 'Goal', set_goal: 'Set goal', goal_q: 'Goal rate for', goal_hint: 'Leave empty to use the FCLM plan.', plan_src: 'FCLM plan', manual: 'your goal', of_goal: 'of goal', now_rate: 'Now', no_procs: 'No FCLM processes set for this page. Add them in Settings.', goal_col: 'Goal (empty = FCLM plan)', cancel: 'Cancel', no_rate: 'no rate', no_hrs: 'FCLM has units but no paid hours yet', chk_hrs: 'Rate much higher than the others: check this AA\'s hours in FCLM', smaller: 'Smaller', bigger: 'Bigger', minimize: 'Minimize', restore: 'Open', reset_pos: 'Move back to the corner', drag_hint: 'Drag here to move · double-click to minimize',
    },
    es: {
      title: 'TLC1/QYY7 ZoneRa', move: 'Mover', top: 'Top', log: 'Historial', set: 'Ajustes',
      who: 'Escanea el gafete o escribe el login (puedes poner varios)', to_area: 'Área', to_path: 'Path', open_only: 'Solo lugares libres',
      skip_conf: 'No preguntar "Override" (sí pregunta en Do Not Move)', btn_move: 'Mover', recent: 'Paths recientes',
      pick_path: 'Primero elige un path.', type_who: 'Escribe un login o escanea un gafete.', not_found: 'no encontrado',
      now_in: 'Ahora en', available: 'Disponible (sin path)', not_staffed: 'No está en ningún path', already_there: 'ya está en este path',
      remove_failed: 'no se pudo quitar de', add_failed: 'no se pudo agregar al nuevo path', blocked: 'Bloqueado',
      conflict: 'Conflicto de staffing', override_q: '¿Hacer Override y mover de todos modos?', put_back: 'Regresado a', put_back_failed: 'No se pudo regresar. Revisa Zone RA.',
      moving: 'Moviendo…', done: 'Listo', undo: 'Deshacer', copy: 'Copiar', copied: 'Copiado', no_moves: 'Todavía no hay movimientos hoy.',
      rates_at: 'Rates', updated: 'actualizado', refresh: 'Actualizar rates', loading: 'Cargando rates…', fclm_login: 'Entra a FCLM y luego actualiza',
      show_all: 'Ver todos', rate_by: 'Rate por', rate_set: 'ajustes de rate', rate_cfg: 'Rate por AA de cada proceso (Proceso = UPH / JPH / CPH = meta)', rates_shift: 'Rates de este turno', loading_area: 'cargando rates…', no_area_hrs: 'sin horas aquí en este turno', no_procs_area: 'no hay procesos de FCLM para esta área', no_rates: 'Todavía no hay rates en este turno.', hrs: 'h', rank_of: 'de', move_this: 'Mover este AA',
      lang: 'Idioma', topn: 'Cuántos en el Top', minh: 'Horas mínimas para el ranking', badges: 'Mostrar rate en las tarjetas', sectop: 'Mostrar top en cada path',
      shifts: 'Horario de turnos', day: 'Día', night: 'Noche', procs: 'Procesos de FCLM para esta área (Nombre=ID, uno por línea)', saved: 'Guardado',
      save: 'Guardar', reset: 'Restablecer', errors: 'No se pudo leer', where: 'Dónde está', process: 'Proceso', since: 'desde',
      find_path: 'Escribe para buscar un path (ej. linea1)', upd_avail: 'Actualización disponible', upd_click: 'clic para instalar', upd_latest: 'Ya tienes la última versión', upd_err: 'No se pudo revisar si hay actualización (GitHub)', upd_chk: 'Buscar actualización', upd_checking: 'Revisando…', flow_goal: 'Meta del turno', expected: 'Esperado', done_v: 'Hecho', hc_now: 'AAs ahora', hc_plan: 'plan', per_aa: 'Meta por AA', needed: 'Se necesita ahora', of_h: 'de', per_aa_hint: 'Meta por AA = volumen meta ÷ (horas del turno × AAs asignados ahora). Más AAs → meta por AA más baja; menos AAs → más alta.', our_vol: 'Nuestro volumen', hc_over: 'AAs (vacío = contar en Zone RA)', counted: 'Paths que cuentan', wp_up_hint: 'Sube el plan semanal (pestaña 📅 Plan) para ver la meta del turno.', flow_bar: 'Mostrar la barra de meta del turno en la página', left: 'faltan', plan: 'Plan', wp_upload: 'Subir el plan semanal (PDF, Excel o CSV)', wp_reading: 'Leyendo el plan…', wp_saved: 'Guardado', wp_weeks: 'Semanas guardadas', wp_none: 'Todavía no hay plan semanal para este turno. Sube el PDF del plan semanal (LP) — se guardan las metas de cada día y noche.', wp_shift: 'Este turno', wp_sec: 'Proceso', wp_rate: 'Rate del plan', wp_ours: 'Nuestra meta', wp_hc: 'HC necesario', wp_vol: 'Volumen', wp_used: 'se usa en esta página', wp_del: 'Borrar', wp_ours_hint: 'Escribe una meta más alta (ej. 240 en vez de 200). Vacío = rate del plan. Se queda hasta que la borres.', wp_map: 'Qué proceso del plan usa cada proceso de FCLM (nombre FCLM = proceso del plan)', wp_from: 'del plan semanal', ours: 'nuestra meta', wp_err_header: 'No se encontró la fila de turnos Day / Night en el archivo', wp_err_lib: 'No cargó el lector de archivos. Reinstala el script o usa Excel / CSV.', wp_other: 'Otros procesos del plan', wp_src: 'De dónde viene la meta',  goal: 'Meta', set_goal: 'Poner meta', goal_q: 'Rate meta para', goal_hint: 'Déjalo vacío para usar el plan de FCLM.', plan_src: 'plan de FCLM', manual: 'tu meta', of_goal: 'de la meta', now_rate: 'Ahora', no_procs: 'No hay procesos de FCLM para esta página. Agrégalos en Ajustes.', goal_col: 'Meta (vacío = plan de FCLM)', cancel: 'Cancelar', no_rate: 'sin rate', no_hrs: 'FCLM tiene unidades pero todavía no tiene horas pagadas', chk_hrs: 'Rate mucho más alto que los demás: revisa las horas de este AA en FCLM', smaller: 'Más chico', bigger: 'Más grande', minimize: 'Minimizar', restore: 'Abrir', reset_pos: 'Regresar a la esquina', drag_hint: 'Arrastra aquí para mover · doble clic para minimizar',
    },
  };
  const t = k => (TX[CFG.lang] || TX.en)[k] || TX.en[k] || k;

  /* ---------- small helpers ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const sod = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const parseISO = s => { const p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ymd = d => `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`;
  const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const fmt = (n, d) => (n == null || isNaN(n)) ? '—' : Number(n).toFixed(d == null ? (Math.abs(n) >= 100 ? 0 : 1) : d);
  const medal = i => ['🥇', '🥈', '🥉'][i] || (i + 1) + '.';
  const fmtName = s => { s = String(s || '').trim(); const m = s.match(/^([^,]+),\s*(.+)$/); return m ? (m[2].split(/\s+/)[0] + ' ' + m[1].split(/\s+/)[0]) : s; };
  const dayKey = () => { const d = new Date(); if (d.getHours() < 6) d.setDate(d.getDate() - 1); return d.toISOString().slice(0, 10); };
  const csrf = () => { const c = document.cookie.split(';').map(x => x.trim()).find(x => x.startsWith('csrftoken=')); return c ? decodeURIComponent(c.split('=')[1]) : (W.csrfToken || ''); };
  const msgOf = r => { const d = r && r.data; const m = d && (d.message || d.error || d.detail); return m ? String(m).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : ''; };

  async function jget(u) { const r = await fetch(u, { credentials: 'include', cache: 'no-store' }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }
  async function staffPost(dept, area, body) {
    const r = await fetch(`/roster/api/${B}/${dept}/${area}/${BOARD}/new_staff_event_v2/`, {
      method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrf() }, body: JSON.stringify(body),
    });
    let data = null; try { data = await r.json(); } catch (e) {}
    return { status: r.status, ok: r.ok, data };
  }

  /* ---------- Zone RA data ---------- */
  const PEOPLE = {}, EMP2LOGIN = {};
  const remember = p => { if (!p || !p.user_id) return; const l = String(p.user_id).toLowerCase(); PEOPLE[l] = Object.assign(PEOPLE[l] || {}, { login: l, empId: String(p.employee_id || ''), name: p.employee_name, fname: p.employee_fname, badge: String(p.badge_id || '') }); if (p.employee_id) EMP2LOGIN[String(p.employee_id)] = l; };

  let AREAS = null;
  async function areas() {
    if (AREAS) return AREAS;
    const l = await jget(`/shared/api/${B}/get_available_areas_list/`);
    AREAS = (l || []).map(a => ({ dept: a.department_short_name, area: a.area_name, name: a.area_long_name || a.area_name, deptName: a.department_name || a.department_short_name }));
    return AREAS;
  }
  const LAY = {};
  async function layout(dept, area) {
    const k = dept + '/' + area; if (LAY[k]) return LAY[k];
    const s = await jget(`/layout/api/${B}/${dept}/${area}/sections_zones/`), out = [];
    (s || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0)).forEach(sec => (sec.zones || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0)).forEach(z =>
      out.push({ section: sec.section_name, zone: z.zone_name, key: sec.section_name + '_' + z.zone_name, max: z.maximum_capacity, planned: z.planned_capacity, avail: z.is_available !== false })));
    return (LAY[k] = out);
  }
  const STF = {};
  async function staffing(dept, area, fresh) {
    const k = dept + '/' + area, c = STF[k];
    if (!fresh && c && Date.now() - c.ts < 15000) return c.data;
    const data = await jget(`/roster/api/${B}/${dept}/${area}/${BOARD}/current_staffing/`);
    STF[k] = { ts: Date.now(), data }; return data;
  }
  const dropCache = () => { Object.keys(STF).forEach(k => delete STF[k]); };
  // where every AA is staffed right now (all areas of the building)
  async function scanAll(fresh) {
    const list = await areas(), byLogin = {};
    await Promise.all(list.map(async a => {
      try {
        const cs = await staffing(a.dept, a.area, fresh);
        Object.entries(cs || {}).forEach(([key, arr]) => (arr || []).forEach(p => { remember(p); byLogin[String(p.user_id).toLowerCase()] = { dept: a.dept, area: a.area, areaName: a.name, key }; }));
      } catch (e) {}
    }));
    return byLogin;
  }
  async function zoneOf(dept, area, key) {
    try { const z = (await layout(dept, area)).find(x => x.key === key); if (z) return z; } catch (e) {}
    const i = key.indexOf('_'); return { section: key.slice(0, i), zone: key.slice(i + 1), key };
  }
  async function search(q) {
    const r = await jget(`/roster/api/search_associate/${encodeURIComponent(q)}/`);
    (r.associate || []).forEach(remember);
    return r.associate || [];
  }

  /* ---------- MOVE: remove from the old path, then add to the new one ---------- */
  const addTo = (login, d, force) => staffPost(d.dept, d.area, { employee_id: login, dropZoneId: d.zone, section_name: d.section, data_type: 'newStaffEvent', is_active: true, pre_staff: false, force_overwrite: !!force, board_type: BOARD });
  const removeFrom = (login, d) => staffPost(d.dept, d.area, { employee_id: login, dropZoneId: null, data_type: 'newStaffEvent', is_active: false, pre_staff: false });
  let LOG = store.get('zqm_log_' + dayKey(), []);
  const saveLog = () => store.set('zqm_log_' + dayKey(), LOG.slice(0, 300));

  async function moveOne(a, dest, noLog) {
    const login = String(a.user_id).toLowerCase(), name = a.employee_fname || login;
    const where = (await scanAll(true))[login];
    if (where && where.dept === dest.dept && where.area === dest.area && where.key === dest.section + '_' + dest.zone) return { ok: true, msg: `${name}: ${t('already_there')}` };
    let from = null;
    if (where) {
      const z = await zoneOf(where.dept, where.area, where.key);
      from = { dept: where.dept, area: where.area, areaName: where.areaName, section: z.section, zone: z.zone };
      const r = await removeFrom(login, from);
      if (!r.ok) return { ok: false, msg: `${name}: ${t('remove_failed')} ${from.areaName} › ${from.zone} (HTTP ${r.status}) ${msgOf(r)}` };
    }
    let r = await addTo(login, dest, false);
    if (r.status === 409) {
      const txt = msgOf(r) || t('conflict'), dnm = /do not move/i.test(txt);
      const go = (!dnm && CFG.skipConflict) || W.confirm(`${name}: ${txt}\n\n${t('override_q')}`);
      if (go) r = await addTo(login, dest, true);
    }
    if (!r.ok) {
      let back = '';
      if (from) { const rb = await addTo(login, from, false); back = rb.ok ? ` · ${t('put_back')} ${from.zone}` : ` · ${t('put_back_failed')}`; }
      return { ok: false, msg: `${name}: ${r.status === 403 ? t('blocked') : t('add_failed')} (HTTP ${r.status}) ${msgOf(r)}${back}` };
    }
    if (!noLog) { LOG.unshift({ t: Date.now(), login, name, empId: String(a.employee_id || ''), from, to: dest }); saveLog(); }
    return { ok: true, msg: `✅ ${name}: ${from ? from.areaName + ' › ' + from.zone : t('available')} → ${dest.areaName} › ${dest.zone}` };
  }
  async function moveMany(text, dest) {
    const toks = [...new Set(String(text).split(/[\s,;]+/).map(x => x.trim()).filter(Boolean))];
    const out = [];
    for (const q of toks) {
      let list = [];
      try { list = await search(q); } catch (e) { out.push({ ok: false, msg: `${q}: ${e.message}` }); continue; }
      if (!list.length) { out.push({ ok: false, msg: `${q}: ${t('not_found')}` }); continue; }
      for (const a of list) { try { out.push(await moveOne(a, dest)); } catch (e) { out.push({ ok: false, msg: `${a.user_id}: ${e.message}` }); } }
    }
    dropCache(); refreshPage();
    return out;
  }
  async function undo(i) { try { return await undo0(i); } catch (e) { console.warn('[TLC1/QYY7 ZoneRa] undo', e); return { ok: false, msg: String(e.message || e) }; } }
  async function undo0(i) {
    const e = LOG[i]; if (!e || e.undone) return;
    let res;
    if (e.from) res = await moveOne({ user_id: e.login, employee_fname: e.name, employee_id: e.empId }, e.from, true);
    else { const r = await removeFrom(e.login, e.to); res = { ok: r.ok, msg: r.ok ? `↩️ ${e.name} → ${t('available')}` : `${e.name}: HTTP ${r.status} ${msgOf(r)}` }; }
    if (res.ok) { e.undone = true; saveLog(); }
    dropCache(); refreshPage();
    return res;
  }
  function refreshPage() {
    const rm = W.rosterManager;
    try { if (rm && rm.loadCurrentStaffing) rm.loadCurrentStaffing(); if (rm && rm.loadAvailableAssociates) rm.loadAvailableAssociates(); } catch (e) {}
    setTimeout(decorate, 1500);
  }


  /* ---------- update check: flashing green ⬆ with the new version when GitHub has a newer file ---------- */
  const UPD_HOME = 'https://raw.githubusercontent.com/justicemenyah/TLC1-QYY7-ZoneRa/main/TLC1_QYY7_ZoneRa.user.js';
  const updURL = () => { try { if (typeof GM_info !== 'undefined' && GM_info.script && (GM_info.script.downloadURL || GM_info.script.updateURL)) return GM_info.script.downloadURL || GM_info.script.updateURL; } catch (e) {} return UPD_HOME; };
  const verCmp = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0 ? 1 : -1; } return 0; };
  let UPD = null, UPDMSG = '';
  function checkUpd(manual) {
    try {
      const last = store.get('zqm_upd', { ts: 0 }), url = updURL();
      if (!manual && Date.now() - (last.ts || 0) < 30 * 60000) { UPD = last.v && verCmp(last.v, VER) > 0 ? { v: last.v, url } : null; paintUpd(); return; }
      if (manual) { UPDMSG = t('upd_checking'); paintUpd(); }
      GM_xmlhttpRequest({ method: 'GET', url: url + (url.indexOf('?') >= 0 ? '&' : '?') + '_t=' + Date.now(), timeout: 15000, headers: { 'Cache-Control': 'no-cache' },
        onload: r => { const m = /@version\s+([\d.]+)/.exec(r.responseText || ''); if (!m || r.status >= 400) { if (manual) { UPDMSG = '⚠ ' + t('upd_err'); paintUpd(); } return; }
          store.set('zqm_upd', { ts: Date.now(), v: m[1] }); UPD = verCmp(m[1], VER) > 0 ? { v: m[1], url } : null;
          UPDMSG = manual ? (UPD ? '⬆ ' + t('upd_avail') + ' v' + m[1] : '✔ ' + t('upd_latest') + ' (v' + VER + ')') : ''; paintUpd(); },
        onerror: () => { if (manual) { UPDMSG = '⚠ ' + t('upd_err'); paintUpd(); } },
        ontimeout: () => { if (manual) { UPDMSG = '⚠ ' + t('upd_err'); paintUpd(); } } });
    } catch (e) { console.warn('[TLC1/QYY7 ZoneRa] update', e); }
  }
  function updBtn() {
    return UPD ? `<button class="hb zupd new" data-a="upd" title="${esc(t('upd_avail') + ' v' + UPD.v + ' — ' + t('upd_click'))}">⬆ v${esc(UPD.v)}</button>`
      : `<button class="hb zupd" data-a="upd" title="${esc(t('upd_chk') + ' · v' + VER)}">v${VER}</button>`;
  }
  let updPainted = '';
  function paintUpd() {
    const key = (UPD ? UPD.v : '-') + '|' + CFG.open;
    root.classList.toggle('upd', !!UPD);
    if (key !== updPainted) { updPainted = key; shell(); placeRoot(); }
    if (UPDMSG) { const el = $('#zqm-st'); if (el) { el.textContent = UPDMSG; el.title = UPDMSG; } setTimeout(() => { UPDMSG = ''; paintStatus(); }, 6000); }
  }

  /* ---------- plan helpers (not used in 3.0: weekly plan removed) ---------- */
  function parseCSV(text) {
    const rows = []; let row = [], f = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { row.push(f); f = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(f); if (row.length > 1 || row[0] !== '') rows.push(row); row = []; f = '';
      } else f += ch;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  const MONTHS3 = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11, ene: 0, abr: 3, ago: 7, dic: 11 };
  function planDate(v) {
    const s = String(v == null ? '' : v).trim(), now = new Date();
    const mk = (d, mo, y) => { if (y == null) { y = now.getFullYear(); const df = mo - now.getMonth(); if (df > 6) y--; if (df < -6) y++; } return iso(new Date(y, mo, d)); };
    let m = /^(\d{1,2})[-\/ .]([A-Za-zé]{3})/i.exec(s);
    if (m) { const mo = MONTHS3[m[2].toLowerCase().replace('é', 'e')]; if (mo != null) return mk(+m[1], mo); }
    m = /^([A-Za-z]{3})[-\/ .](\d{1,2})/i.exec(s);
    if (m) { const mo = MONTHS3[m[1].toLowerCase()]; if (mo != null) return mk(+m[2], mo); }
    m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s); if (m) return s.slice(0, 10);
    m = /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/.exec(s); if (m) { let y = +m[3]; if (y < 100) y += 2000; return mk(+m[2], +m[1] - 1, y); }
    if (/^\d{5}(\.\d+)?$/.test(s)) { const d = new Date(Math.round((+s - 25569) * 864e5)); return iso(new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); }
    return null;
  }
  const isShiftWord = s => /^(day|night|d[ií]a|noche)$/i.test(String(s || '').trim());
  const shiftWordType = s => /^(day|d[ií]a)$/i.test(String(s || '').trim()) ? 'day' : 'night';
  function pval(v) {
    if (v == null) return null; if (typeof v === 'number') return v;
    const s = String(v).trim(); if (!s || /^(na|n\/a|-|—|#.*)$/i.test(s)) return null;
    const m = /^(-?[\d,]*\.?\d+)\s*(%|\/.*)?$/.exec(s.replace(/\s/g, '')); if (!m) return null;
    const n = parseFloat(m[1].replace(/,/g, '')); return isNaN(n) ? null : n;
  }
  const secKey = s => { s = clean(s); const p = /\(([^)]*)\)/.exec(s); if (p && /^[A-Z0-9 ]{2,6}$/.test(p[1].trim())) return p[1].trim(); return s.replace(/\s*\(.*$/, '').trim(); };
  const NODE_RX = /^(HEADCOUNT|[A-Z]{3}\d(\s*\[.*\])?|Summary|Total\s+[A-Z]{3}\d|ALPS DATA)$/i;
  const DIR_OF_SEC = { NVF: 'ib', 'Pre-Sort': 'ib', TSI: 'ib', 'RC Sort': 'ob', TSO: 'ob', Pick: 'ob' };
  const WP_RATE = ['Estimated TPH', 'Estimated CPLH', 'TPH', 'CPLH'], WP_HC = ['Needed HC'], WP_AVAIL = ['Available HC'], WP_HRS = ['Used hours', 'Estimated hours'];

  // Amazon week number (weeks start Sunday; week 1 holds Jan 1)
  function amzWeek(d) {
    const st = y => { const j = new Date(y, 0, 1); return addDays(j, -j.getDay()); };
    d = sod(d); let y = d.getFullYear(); if (d >= st(y + 1)) return 1; if (d < st(y)) y--;
    return Math.floor(Math.round((d - st(y)) / 864e5) / 7) + 1;
  }
  const normWeek = s => { const m = /WK\s*-?\s*(\d{1,2})/i.exec(String(s || '')); return m ? 'WK-' + pad(+m[1]) : ''; };
  // Common builder: rows [{y,label,vals[n],raw[n],daily[n/2]|null,count}] + section labels [{y,text}]
  function buildPlan(rows, secLabels, cols, week, file) {
    const firstDate = (cols.find(c => c.date) || {}).date;
    week = normWeek(week) || normWeek(file) || (firstDate ? 'WK-' + pad(amzWeek(parseISO(firstDate))) : 'WK');
    const plan = { week, file: file || '', ts: Date.now(),
      cols: cols.map(c => ({ date: c.date, type: c.type, key: (c.type === 'day' ? 'D' : 'N') + '_' + c.date })), sections: {} };
    let node = null, cur = []; const blocks = [];
    const flush = () => { if (cur.length && node) blocks.push({ node, rows: cur }); cur = []; };
    rows.forEach(r => {
      const lab = clean(r.label);
      if (!r.count && NODE_RX.test(lab)) {
        flush();
        if (/^(summary|alps data)$/i.test(lab)) { node = null; return; }
        const tm = /^Total\s+([A-Z]{3}\d)/i.exec(lab);
        node = /^HEADCOUNT$/i.test(lab) ? 'HEADCOUNT' : tm ? 'TOTAL_' + tm[1].toUpperCase() : lab.match(/^[A-Z]{3}\d/i)[0].toUpperCase();
        return;
      }
      if (!node || !lab) return;
      cur.push(r);
      if (/^Used HC$/i.test(lab) && node !== 'HEADCOUNT' && node.indexOf('TOTAL_') !== 0) flush();
    });
    flush();
    blocks.forEach((b, bi) => {
      let name = 'Total';
      if (b.node !== 'HEADCOUNT' && b.node.indexOf('TOTAL_') !== 0) {
        const y0 = b.rows[0].y, y1 = b.rows[b.rows.length - 1].y;
        const inside = secLabels.filter(s => s.y >= y0 - 3 && s.y <= y1 + 3);
        name = inside.length ? secKey(inside[0].text) : 'Section ' + (bi + 1);
      }
      const nd = b.node.replace(/^TOTAL_/, '');
      let key = b.node === 'HEADCOUNT' ? 'HEADCOUNT' : nd + '|' + name;
      while (plan.sections[key]) key += '+';
      const sec = plan.sections[key] = { node: nd, name, dir: DIR_OF_SEC[name] || null, rows: {}, raw: {}, daily: {} };
      b.rows.forEach(r => { const l = clean(r.label); if (r.daily) { if (!sec.daily[l]) sec.daily[l] = r.daily; } else if (!sec.rows[l]) { sec.rows[l] = r.vals; sec.raw[l] = r.raw; } });
    });
    return plan;
  }

  // ---- PDF (pdf.js getTextContent items) ----
  function pdfToRows(pages) {
    const up = [], rot = [];
    pages.forEach((p, pi) => (p.items || []).forEach(it => {
      const s = String(it.str || ''); if (!s.trim() || !it.transform) return;
      const a = it.transform[0], b = it.transform[1], e = it.transform[4], f = it.transform[5], off = pi * 100000, w = it.width || 0;
      if (Math.abs(b) > Math.abs(a)) { const top = p.height - f; rot.push({ y: (b > 0 ? top - w / 2 : top + w / 2) + off, t: clean(s) }); return; }
      const parts = s.trim().split(/\s+/), tot = s.trim().length || 1; let cx = e;
      parts.forEach(pt => { const pw = w * pt.length / tot; up.push({ x0: cx, x1: cx + pw, y: p.height - f + off, t: pt }); cx += pw + w / tot; });
    }));
    up.sort((a, b) => a.y - b.y || a.x0 - b.x0);
    const lines = [];
    up.forEach(it => { const L = lines[lines.length - 1]; if (L && Math.abs(L.y - it.y) < 2) L.its.push(it); else lines.push({ y: it.y, its: [it] }); });
    const hdr = lines.find(L => L.its.filter(i => isShiftWord(i.t)).length >= 10);
    if (!hdr) throw new Error(t('wp_err_header'));
    const cx = hdr.its.filter(i => isShiftWord(i.t)).map(i => ({ x: (i.x0 + i.x1) / 2, type: shiftWordType(i.t) })).sort((a, b) => a.x - b.x);
    const gaps = cx.slice(1).map((c, i) => c.x - cx[i].x).sort((a, b) => a - b), gap = gaps[Math.floor(gaps.length / 2)] || 20;
    const colx0 = cx[0].x - gap * 0.62;
    const near = x => { let j = 0, d = 1e9; cx.forEach((c, k) => { const dd = Math.abs(c.x - x); if (dd < d) { d = dd; j = k; } }); return { j, d }; };
    const dates = cx.map(() => null);
    lines.forEach(L => { if (L.y > hdr.y) return; L.its.forEach(i => { if (i.x0 < colx0) return; const d = planDate(i.t); if (d) { const n = near((i.x0 + i.x1) / 2); if (n.d < gap / 2 && !dates[n.j]) dates[n.j] = d; } }); });
    let week = ''; lines.forEach(L => L.its.forEach(i => { if (!week && /^WK-?\d+/i.test(i.t)) week = i.t.toUpperCase(); }));
    const rows = [];
    lines.forEach(L => {
      if (L.y <= hdr.y + 1) return;
      const lab = L.its.filter(i => (i.x0 + i.x1) / 2 < colx0).map(i => i.t).join(' ');
      const vs = L.its.filter(i => (i.x0 + i.x1) / 2 >= colx0);
      const vals = cx.map(() => null), raw = cx.map(() => ''); let daily = null;
      const placed = vs.map(i => Object.assign({ v: pval(i.t), t: i.t }, near((i.x0 + i.x1) / 2), { x: (i.x0 + i.x1) / 2 }));
      if (placed.length && placed.length <= cx.length / 2 && placed.every(p => p.d > gap * 0.3)) {
        daily = new Array(Math.ceil(cx.length / 2)).fill(null);
        placed.forEach(p => { const k = clamp(Math.round((p.x - cx[0].x - gap / 2) / (2 * gap)), 0, daily.length - 1); daily[k] = p.v; });
      } else placed.forEach(p => { if (p.d <= gap * 0.6 && !raw[p.j]) { vals[p.j] = p.v; raw[p.j] = p.t; } });
      rows.push({ y: L.y, label: lab, vals, raw, daily, count: placed.length });
    });
    return { rows, secLabels: rot.map(r => ({ y: r.y, text: r.t })), cols: cx.map((c, j) => ({ type: c.type, date: dates[j] })), week };
  }

  // ---- Excel / CSV (array of arrays) ----
  function aoaToRows(aoa, merges) {
    const cell = (r, c) => { const v = (aoa[r] || [])[c]; return v == null ? '' : String(v).trim(); };
    let hr = -1, ci = [];
    for (let r = 0; r < Math.min(aoa.length, 60); r++) { const idx = []; (aoa[r] || []).forEach((v, c) => { if (isShiftWord(v)) idx.push(c); }); if (idx.length >= 10) { hr = r; ci = idx; break; } }
    if (hr < 0) throw new Error(t('wp_err_header'));
    const cols = ci.map(c => ({ type: shiftWordType(cell(hr, c)), date: null }));
    for (let r = 0; r < hr; r++) { const ds = ci.map(c => planDate(cell(r, c))); if (ds.filter(Boolean).length >= 10) { ds.forEach((d, j) => { cols[j].date = d; }); break; } }
    let week = ''; for (let r = 0; r <= hr && !week; r++) (aoa[r] || []).forEach(v => { if (!week && /^WK-?\d+/i.test(String(v).trim())) week = String(v).trim().toUpperCase(); });
    const c0 = ci[0], mg = {}, mgRow = {};
    (merges || []).forEach(m => { mg[m.s.r + ':' + m.s.c] = m; for (let r = m.s.r; r <= m.e.r; r++) for (let c = m.s.c; c <= m.e.c; c++) if (r !== m.s.r || c !== m.s.c) mgRow[r + ':' + c] = m; });
    const lastText = r => { for (let c = c0 - 1; c >= 0; c--) if (cell(r, c)) return c; return -1; };
    const lc = {}; for (let r = hr + 1; r < aoa.length; r++) { if (ci.some(c => cell(r, c))) { const c = lastText(r); if (c >= 0) lc[c] = (lc[c] || 0) + 1; } }
    const labelCol = +Object.keys(lc).sort((a, b) => lc[b] - lc[a])[0];
    const rows = [], secLabels = [];
    for (let r = hr + 1; r < aoa.length; r++) {
      const vals = ci.map(() => null), raw = ci.map(() => ''); let count = 0, daily = null;
      ci.forEach((c, j) => { const s = cell(r, c); if (s) { vals[j] = pval(s); raw[j] = s; count++; } });
      const isDaily = ci.some((c, j) => j % 2 === 0 && mg[r + ':' + c] && mg[r + ':' + c].e.c >= ci[j + 1]);
      if (isDaily) { daily = []; for (let j = 0; j < ci.length; j += 2) daily.push(vals[j]); count = daily.filter(v => v != null).length; }
      let label = cell(r, labelCol);
      if (!label && !count) { for (let c = 0; c < c0; c++) if (cell(r, c)) { label = cell(r, c); break; } }
      for (let c = 0; c < labelCol; c++) {
        const s = cell(r, c); if (!s || NODE_RX.test(s) || s === label) continue;
        const m = mg[r + ':' + c]; secLabels.push({ y: m ? (m.s.r + m.e.r) / 2 : r, text: s });
      }
      rows.push({ y: r, label, vals, raw, daily, count });
    }
    return { rows, secLabels, cols, week };
  }

  // ---- read an uploaded file ----
  function libPDF() { return (typeof pdfjsLib !== 'undefined' && pdfjsLib) || globalThis.pdfjsLib || W.pdfjsLib || globalThis['pdfjs-dist/build/pdf'] || null; }
  function libXLSX() { return (typeof XLSX !== 'undefined' && XLSX) || globalThis.XLSX || W.XLSX || null; }
  async function readPlanFile(file) {
    const name = file.name || 'plan', ext = (name.split('.').pop() || '').toLowerCase(), buf = await file.arrayBuffer();
    let parsed;
    if (ext === 'json') {
      const p = JSON.parse(new TextDecoder().decode(buf)); if (!p || !p.cols || !p.sections) throw new Error('JSON is not a saved weekly plan'); p.file = name; p.ts = Date.now(); return p;
    } else if (ext === 'pdf') {
      const L = libPDF(); if (!L) throw new Error(t('wp_err_lib'));
      const hasMain = (typeof pdfjsWorker !== 'undefined') || globalThis.pdfjsWorker;
      if (!hasMain && L.GlobalWorkerOptions && !L.GlobalWorkerOptions.workerSrc) L.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const doc = await L.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise, pages = [];
      for (let i = 1; i <= doc.numPages; i++) { const pg = await doc.getPage(i); const tc = await pg.getTextContent(); pages.push({ height: pg.view[3], items: tc.items }); }
      parsed = pdfToRows(pages);
    } else if (ext === 'csv' || ext === 'txt') {
      parsed = aoaToRows(parseCSV(new TextDecoder().decode(buf)), []);
    } else {
      const X = libXLSX(); if (!X) throw new Error(t('wp_err_lib'));
      const wb = X.read(new Uint8Array(buf), { type: 'array' }); let err = null;
      for (const sn of wb.SheetNames) {
        const ws = wb.Sheets[sn];
        try { parsed = aoaToRows(X.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' }), ws['!merges'] || []); break; } catch (e) { err = e; }
      }
      if (!parsed) throw err || new Error(t('wp_err_header'));
    }
    return buildPlan(parsed.rows, parsed.secLabels, parsed.cols, parsed.week, name);
  }


  // ---- weekly plan storage (whole weeks are kept; the current shift is picked automatically) ----
  const ccGet = (k, d) => { try { const r = GM_getValue('cc_' + k); return r == null ? d : JSON.parse(r); } catch (e) { return d; } };
  const ccSet = (k, v) => { try { GM_setValue('cc_' + k, JSON.stringify(v)); } catch (e) {} };
  const ccDel = k => { try { GM_deleteValue('cc_' + k); } catch (e) { ccSet(k, null); } };
  const wpIndex = () => ccGet('wplan_index', []) || [];
  const WPMEM = {};
  function wpLoad(id) { if (!WPMEM[id]) WPMEM[id] = ccGet('wplan_' + id, null); return WPMEM[id]; }
  function wpSave(plan) {
    const cc = plan.cols.filter(x => x.date); plan.id = (plan.week || 'WK') + '_' + (cc.length ? cc[0].date.slice(0, 4) : new Date().getFullYear());
    ccSet('wplan_' + plan.id, plan); WPMEM[plan.id] = plan;
    const idx = wpIndex().filter(x => x.id !== plan.id);
    idx.unshift({ id: plan.id, week: plan.week, from: cc.length ? cc[0].key : '', to: cc.length ? cc[cc.length - 1].key : '', file: plan.file, ts: plan.ts });
    idx.sort((a, b) => String(b.from).slice(2).localeCompare(String(a.from).slice(2)));
    ccSet('wplan_index', idx.slice(0, 12)); return plan;
  }
  function wpDelete(id) { ccDel('wplan_' + id); delete WPMEM[id]; ccSet('wplan_index', wpIndex().filter(x => x.id !== id)); }
  const shiftKey = w => (w.type === 'day' ? 'D' : 'N') + '_' + iso(w.start);
  function wpFor(key) {
    for (const e of wpIndex()) { const p = wpLoad(e.id); if (!p) continue; const j = p.cols.findIndex(x => x.key === key); if (j >= 0) return { plan: p, j }; }
    return null;
  }
  function wpRow(sec, names) {
    if (!sec) return null; const keys = Object.keys(sec.rows), sq = s => String(s).toLowerCase().replace(/[^a-z0-9%]/g, '');
    for (const n of names) { const k = keys.find(x => sq(x) === sq(n)); if (k && sec.rows[k].some(v => v != null)) return sec.rows[k]; }
    return null;
  }
  const wpV = (wp, key, names) => { const r = wpRow(wp.plan.sections[key], names); return r ? r[wp.j] : null; };
  const WP_VOL = ['Vendor Receipts Override (Units)', 'Assumed Vendor Receipts Capacity (Units)', 'Processed Units', 'Assumed Capacity (Units)', 'Assigned Capacity', 'Assumed Assigned', 'Assumed Capacity (Cases)', 'Processed Cases'];
  // this node's processes in the plan for the current shift: { 'RC Sort': { key, rate, unit, hc, vol, ours, goal } }
  function wpNow() {
    const w = shiftWin(), wp = null, out = {}; if (!wp) return { wp: null, w, secs: out };
    Object.keys(wp.plan.sections).forEach(k => {
      const sec = wp.plan.sections[k]; if (sec.node !== WH || k === 'HEADCOUNT' || /^Total$|^Section/.test(sec.name)) return;
      const rr = wpRow(sec, WP_RATE); if (!rr) return; const rate = rr[wp.j];
      const unitRow = Object.keys(sec.rows).find(x => /^(Estimated )?(TPH|CPLH)$/i.test(x)) || '', unit = /cplh/i.test(unitRow) ? 'CPLH' : 'TPH';
      const ours = +((CFG.wpGoal || {})[WH + '|' + sec.name]) || null;
      const vol = wpV(wp, k, WP_VOL);
      if (!out[sec.name]) out[sec.name] = { key: k, name: sec.name, rate, unit, hc: wpV(wp, k, WP_HC), vol: vol > 10 ? vol : null, ours, goal: ours || rate };
    });
    return { wp, w, secs: out };
  }
  const DEF_MAP = 'Manual Sort -Total = RC Sort\nRC Sort = RC Sort\nTO Palletize = TSO\nTransfer Out Pick = Pick\nEach-Receive = NVF\nRC Presort = Pre-Sort';
  const wpMapList = () => String(CFG.wpMap != null ? CFG.wpMap : DEF_MAP).split('\n').map(l => { const m = l.split('='); return m.length === 2 && m[0].trim() && m[1].trim() ? { fclm: m[0].trim(), plan: m[1].trim() } : null; }).filter(Boolean);
  function wpGoalFor(proc, metric, WPN) {   // weekly-plan goal for an FCLM process (only when the units match: TPH = units/h, CPLH = cases/h)
    const mp = wpMapList().find(x => normP(x.fclm) === normP(proc)); if (!mp) return null;
    const s = WPN.secs[mp.plan]; if (!s || !(s.goal > 0)) return null;
    if (s.unit === 'TPH' && metric !== 'UPH') return null; if (s.unit === 'CPLH' && metric !== 'CPH') return null;
    return { goal: s.goal, src: s.ours ? 'ours' : 'week', sec: s.name };
  }


  /* ---------- shift goal by VOLUME: the volume goal stays, the goal per AA follows the AAs staffed now ---------- */
  const FLOWS = {
    TLC1: [
      { id: 'sort', plan: 'RC Sort', pages: ['ob/sort'], done: ['Manual Sort -Total'], procs: ['Manual Sort -Total'], metric: 'UPH', vol: ['Assigned Capacity', 'Assumed Assigned', 'Assumed Capacity (Units)'] },
      { id: 'dock', plan: 'TSO', pages: ['ob/dock'], done: ['Transfer Out - Total'], procs: ['TO Palletize'], metric: 'UPH', vol: ['Assumed Capacity (Units)', 'Required Capacity', 'Assumed Assigned'] },
      { id: 'recibo', plan: 'NVF', pages: ['ibdock/rp'], done: ['Receive - Total'], procs: ['Each-Receive', 'Case-Receive', 'LP-Receive', 'Pallet-Receive'], metric: 'UPH', vol: ['Vendor Receipts Override (Units)', 'Assumed Vendor Receipts Capacity (Units)', 'Assumed Capacity (Units)'] },
    ],
    QYY7: [
      { id: 'stow', plan: 'TSI', pages: ['ibdock/stow'], done: ['Case Stow to Reserve', 'Case Transfer In'], sum: true, procs: ['Case Stow To Reserve', 'Case Transfer In'], metric: 'CPH', vol: ['Assumed Capacity (Cases)', 'Capacity Override (Cases)'] },
      { id: 'pick', plan: 'Pick', pages: ['ob/pick'], done: [], procs: ['Transfer Out Pick'], metric: 'CPH', vol: ['Assumed Capacity (Cases)', 'Required Capacity'] },
      { id: 'dock', plan: 'TSO', pages: ['ob/dock'], done: [], procs: ['TO Palletize'], metric: 'CPH', vol: ['Assumed Capacity (Cases)', 'Required Capacity'] },
    ],
  };
  const pageFlows = () => (FLOWS[WH] || []).filter(f => f.pages.indexOf(PK) >= 0);
  // shift hours without breaks (night 10.5 h − 1 h = 9.5 h · day 12 h − 1 h = 11 h)
  function effH(w, a, b) {
    a = +a; b = +b; if (!(b > a)) return 0; let m = (b - a) / 60000;
    const at = s => { const d = new Date(w.start), p = String(s).split(':').map(Number); d.setHours(p[0], p[1] || 0, 0, 0); if (d < w.start) d.setDate(d.getDate() + 1); return d; };
    ((CFG.breaks || {})[w.type] || []).forEach(([x, y]) => { const bs = at(x); let be = at(y); if (be <= bs) be = new Date(+be + 864e5); const i = Math.max(+bs, a), f = Math.min(+be, b); if (f > i) m -= (f - i) / 60000; });
    return Math.max(0, m / 60);
  }
  const INDIRECT_SEC = /\bpa(s)?\b|problem|\bps\b|water|spider|lead|clerk|tdr|scheduler|icqa|train|entren|labor ?share/i;
  let FLOWSTATE = [];
  // secs: Map(section element -> {name, k}) from the page; returns one state per flow of this page
  function flowCalc(secs) {
    const out = [], N = wpNow(), w = shiftWin(); if (!N.wp) return out;
    pageFlows().forEach(f => {
      const s = N.secs[f.plan]; if (!s) return;
      const planVol = wpV(N.wp, s.key, f.vol), key = WH + '|' + f.plan;
      const ourRate = +((CFG.wpGoal || {})[key]) || null, ourVol = +((CFG.volOver || {})[key]) || null;
      const goalVol = ourVol || (planVol > 0 ? planVol * (ourRate && s.rate > 0 ? ourRate / s.rate : 1) : null); if (!(goalVol > 0)) return;
      const totH = effH(w, w.start, w.fullEnd), elH = effH(w, w.start, Math.min(Date.now(), +w.fullEnd)), leftH = Math.max(0, totH - elH);
      // done so far: Process Path Rollup volume (or the Function Rollup total when the PPR has no line)
      let done = null; const PL = (RAW && RAW.plans) || {};
      const vals = f.done.map(n => PL[normP(n)]).filter(Boolean).map(x => x.vol || 0);
      if (vals.length) done = f.sum ? vals.reduce((a, b) => a + b, 0) : vals[0];
      if (done == null && RAW) { let t = 0, any = false; Object.values(RAW.fns).forEach(fn => { if (f.procs.some(p => normP(p) === normP(fn.proc))) fn.list.forEach(e => { t += (f.metric === 'CPH' ? e.cases : e.units) || 0; any = true; }); }); if (any) done = t; }
      // AAs staffed now on the paths of this flow (Zone RA)
      const procOk = k => { const fn = RATES && RATES.fns[k]; return fn && f.procs.some(p => normP(p) === normP(fn.proc)); };
      let list = [...secs.entries()].filter(([el, v]) => v.k && procOk(v.k));
      if (!list.length) list = [...secs.entries()].filter(([el, v]) => !INDIRECT_SEC.test(v.name));
      const hcCount = list.reduce((n, [el]) => n + el.querySelectorAll('.zone-associates .new-associate-card').length, 0);
      const hcO = +((CFG.hcOver || {})[PK + '|' + f.id]) || null, hc = hcO || hcCount;
      const expected = totH > 0 ? goalVol / totH * elH : null;
      const st = { f, key, name: f.plan, unit: f.metric, planRate: s.rate, ourRate, planVol, ourVol, goalVol, hcPlan: s.hc, hc, hcCount, hcO, secNames: list.map(([el, v]) => v.name),
        totH, elH, leftH, done, expected, pctExp: expected > 0 && done != null ? done / expected * 100 : null, pctGoal: done != null ? done / goalVol * 100 : null,
        perAA: hc > 0 && totH > 0 ? goalVol / (totH * hc) : null, needed: hc > 0 && leftH > 0 && done != null ? Math.max(0, goalVol - done) / (leftH * hc) : null };
      out.push(st);
    });
    return out;
  }
  const flowFor = i => i && FLOWSTATE.find(s => s.unit === i.metric && s.perAA > 0 && s.f.procs.some(p => normP(p) === normP(i.proc)));

  /* ---------- FCLM rates per AA ---------- */
  const clean = s => String(s || '').replace(/[\u00A0\u200B\u200C\u200D\uFEFF\u202F]/g, ' ').replace(/\s+/g, ' ').trim();
  const num = t => {
      if (t == null) return null;
      const s = String(t).replace(/[,%$\s\u00a0]/g, '');
      if (s === '' || s === '-' || s === '---' || s === '—') return null;
      const n = parseFloat(s); return isNaN(n) ? null : n;
    };
  const parseHTML = h => new DOMParser().parseFromString(h, 'text/html');
  const frRates = e => { const h = e.hours = Math.round((e.hours || 0) * 100) / 100; return Object.assign(e, { jph: h > 0 ? (e.jobs || 0) / h : 0, uph: h > 0 ? (e.units || 0) / h : 0, cph: h > 0 ? (e.cases || 0) / h : 0, tph: h > 0 ? (e.totes || 0) / h : 0, pph: h > 0 ? (e.pallets || 0) / h : 0 }); };
  function frByHeader(doc) {
      const emps = {}, info = { tables: 0, cols: null, fns: {}, sample: [] };
      const hClean = s => clean(s).replace(/Sort by.*$/i, '').replace(/[^0-9A-Za-zÀ-ÿ\s\-–\/().%|]+/g, ' ').replace(/\s+/g, ' ').trim();
      doc.querySelectorAll('table').forEach(tb => {
        const trs = [...tb.rows], hdr = [];
        for (const tr of trs) { if (tr.querySelector('td')) break; if (tr.querySelector('th')) hdr.push(tr); }
        if (!hdr.length) return;
        // function title: "Pallet Movement [4300034926]" in the header, caption or just above the table
        let fn = '';
        const titleOf = s => { const m = /([A-Za-zÀ-ÿ][^\[\]]{1,60}?)\s*\[\s*\d{6,}\s*\]/.exec(clean(s || '')); return m ? m[1].replace(/\s+(Small|Medium|Large|HeavyBulky|Total)\b.*$/i, '').trim() : ''; };
        fn = titleOf(hdr.map(h => h.textContent).join(' ')) || titleOf(tb.caption && tb.caption.textContent);
        if (!fn) { let el = tb.previousElementSibling, k = 0; while (el && k < 3 && !fn) { fn = titleOf(el.textContent); el = el.previousElementSibling; k++; } }
        if (!fn && tb.parentElement) { let el = tb.parentElement.previousElementSibling, k = 0; while (el && k < 2 && !fn) { fn = titleOf(el.textContent); el = el.previousElementSibling; k++; } }
        const G = [];   // header grid with colspan / rowspan expanded
        hdr.forEach((tr, r) => { G[r] = G[r] || []; let c = 0; [...tr.cells].forEach(cell => { while (G[r][c] !== undefined) c++; const cs = Math.max(1, +cell.colSpan || 1), rs = Math.max(1, +cell.rowSpan || 1), tx = hClean(cell.textContent);
          for (let i = 0; i < rs; i++) { G[r + i] = G[r + i] || []; for (let j = 0; j < cs; j++) G[r + i][c + j] = tx; } c += cs; }); });
        const W = Math.max(0, ...G.slice(0, hdr.length).map(x => x.length)), path = [];
        for (let c = 0; c < W; c++) { const pp = []; for (let r = 0; r < hdr.length; r++) { const v = (G[r] || [])[c]; if (v && pp[pp.length - 1] !== v && !/\[\s*\d{6,}\s*\]/.test(v)) pp.push(v); } path.push(pp); }
        const last = pp => (pp[pp.length - 1] || ''), par = pp => (pp[pp.length - 2] || ''), find = fn2 => { for (let c = 0; c < W; c++) if (fn2(path[c])) return c; return -1; };
        if (find(pp => /^(function|size)$/i.test(last(pp))) >= 0) return;   // the Summary table (per function, no associates)
        let H = find(pp => pp.some(x => /paid hours/i.test(x)) && /^total$/i.test(last(pp)));
        if (H < 0) H = find(pp => /^(total )?paid hours$|^hours$|^hrs$/i.test(last(pp)));
        if (H < 0) return;   // not an associate table
        const N = find(pp => pp.some(x => /^name\b/i.test(x))), ID = find(pp => /^id$/i.test(last(pp))), J = find(pp => /^jobs?$/i.test(last(pp)));
        const unitCol = rx => { let c = find(pp => /^units?$/i.test(last(pp)) && rx.test(par(pp)) && /total/i.test(par(pp))); if (c < 0) c = find(pp => /^units?$/i.test(last(pp)) && rx.test(par(pp))); return c; };
        let U = unitCol(/^each/i); if (U < 0) U = find(pp => /^units?$/i.test(last(pp)) && !/tote|case|pallet/i.test(par(pp)));
        const C = unitCol(/^case/i), T = unitCol(/^tote/i), P = unitCol(/^pallet/i);
        // ZoneRa: numbers per activity (e.g. PalletLoaded, StagingToStaging) so each function can use its real rate
        const ACT = [];
        for (let c = 0; c < W; c++) { const pp = path[c], top = pp[0] || ''; if (pp.length < 2 || !top || /paid hours|^type$|^id$|^name|^manager/i.test(top)) continue;
          if (/^jobs?$/i.test(last(pp))) ACT.push([c, top, 'jobs']);
          else if (/^units?$/i.test(last(pp))) { const k = par(pp); if (/^each(-total)?$/i.test(k)) ACT.push([c, top, 'units']); else if (/^case/i.test(k)) ACT.push([c, top, 'cases']); else if (/^pallet/i.test(k)) ACT.push([c, top, 'pallets']); } }
        // v1.57 fallbacks: when the Total cell is empty, add the size columns (Small/Medium/Large/HeavyBulky)
        const PH = [], EU = [];
        for (let c = 0; c < W; c++) { const pp = path[c]; if (c !== H && pp.some(x => /paid hours/i.test(x)) && !/total/i.test(last(pp))) PH.push(c);
          if (c !== U && /^units?$/i.test(last(pp)) && /^each/i.test(par(pp)) && !/total/i.test(par(pp))) EU.push(c); }
        info.tables++;
        const cols = { hours: path[H].join(' › '), jobs: J >= 0 ? path[J].join(' › ') : '—', units: U >= 0 ? path[U].join(' › ') : '—', cases: C >= 0 ? path[C].join(' › ') : '—', totes: T >= 0 ? path[T].join(' › ') : '—', pallets: P >= 0 ? path[P].join(' › ') : '—' };
        if (!info.cols) info.cols = cols; info.fns[fn || '—'] = cols;
        trs.slice(hdr.length).forEach(tr => {
          if (tr.classList.contains('total')) return;
          const cells = []; [...tr.cells].forEach(cell => { const cs = Math.max(1, +cell.colSpan || 1); for (let j = 0; j < cs; j++) cells.push(j ? null : cell); });
          const ct = cells.map(x => x ? clean(x.textContent) : '');
          if (ct.some(x => /^(grand )?total$/i.test(x))) return;
          let id = null; const a = tr.querySelector('a[href*="mployeeId="]');
          if (a) { const m = /mployeeId=([^&#]+)/.exec(a.getAttribute('href') || ''); if (m) id = decodeURIComponent(m[1]); }
          if (!id && ID >= 0 && /^\d{5,12}$/.test(ct[ID] || '')) id = ct[ID];
          if (!id) { const k = ct.findIndex(x => /^\d{7,12}$/.test(x)); if (k >= 0) id = ct[k]; }
          if (!id || /^0+$/.test(id)) return;
          const g = i => i >= 0 && cells[i] ? (num(cells[i].textContent) || 0) : 0;
          const nm = (N >= 0 ? ct[N] : (ct.find(x => /[A-Za-zÀ-ÿ]{2,}\s*,\s*[A-Za-zÀ-ÿ]/.test(x)) || '')).split('|')[0].trim();
          const key = id + '|' + fn, e = emps[key] || (emps[key] = { id, name: nm, fn, hours: 0, jobs: 0, units: 0, cases: 0, totes: 0, pallets: 0 });
          if (!e.name && nm) e.name = nm;
          let h = g(H), un = g(U); const jb = g(J), cs = g(C), ts = g(T), pl = g(P);
          if (!h && PH.length) h = PH.reduce((s, c) => s + g(c), 0);
          if (!un && EU.length) un = EU.reduce((s, c) => s + g(c), 0);
          const fk = fn || '—'; info.raw = info.raw || {};
          if (!info.raw[fk]) info.raw[fk] = { hdr: path.map((pp, c) => c + ':' + (pp.join('›') || '·')).join('  '), row: ct.map((x, c) => c + ':' + (x || '·')).join('  '), H, U, C, P, J, cells: ct.length, W };
          e.hours += h; e.jobs += jb; e.units += un; e.cases += cs; e.totes += ts; e.pallets += pl;
          if (ACT.length) { e.acts = e.acts || {}; ACT.forEach(([c, a, k]) => { const v = g(c); if (v) { const o = e.acts[a] || (e.acts[a] = {}); o[k] = (o[k] || 0) + v; } }); }
          if (info.sample.filter(s => s.fn === fn).length < 3) info.sample.push({ fn, name: nm, hours: h, jobs: jb, units: un, cases: cs, totes: ts, pallets: pl });
        });
      });
      const list = Object.values(emps).map(e => frRates(e));
      return info.tables ? { emps: list, info } : null;
    }
  function parseFR(html) {
      const doc = parseHTML(html), rows = [...doc.querySelectorAll('tr')];
      let total = null;
      const totalFrom = tr => {
        const cells = [...tr.querySelectorAll('td,th')], ct = cells.map(c => clean(c.textContent));
        const nums = [], cols = [];
        cells.forEach((c, i) => { const x = ct[i]; if (x === 'Total' || x === '' || x === '---') return; if (/[a-zA-Z]{3,}/.test(x) && !/^\d/.test(x)) return; const n = parseFloat(x.replace(/,/g, '')); if (!isNaN(n)) { nums.push(n); cols.push(c.getAttribute('data-column')); } });
        return { nums, cols };
      };
      for (const tr of rows) {
        const ct = [...tr.querySelectorAll('td,th')].map(c => clean(c.textContent));
        if (!ct.some(x => x === 'Total')) continue;
        if (ct.join(' ').toLowerCase().includes('grand total')) continue;
        total = totalFrom(tr); break;
      }
      const tAll = doc.querySelector('tr.total.empl-all');
      // cases (ptParseFR)
      let cases = { vol: 0, uph: 0 };
      if (tAll) {
        const cc = tAll.querySelector('td[data-column="21"]'), cu = tAll.querySelector('td[data-column="22"]');
        const v = cc ? num(cc.textContent) : null, u = cu ? num(cu.textContent) : null;
        if (v > 0) cases = { vol: v, uph: u || 0 };
        else {
          const c = tAll.querySelectorAll('td');
          if (c.length >= 7) {
            const cv = num(c[5].textContent), cuph = num(c[6].textContent), ev = num(c[3].textContent), euph = num(c[4].textContent);
            if (cv > 0) cases = { vol: cv, uph: cuph || 0 }; else if (ev > 0) cases = { vol: ev, uph: euph || 0 };
          }
        }
      }
      const ref = tAll ? totalFrom(tAll) : total;
      // v1.40: find which numbers are Hours / Jobs / JPH / Units / UPH by checking the math on the Total row (JPH = Jobs ÷ Hours, UPH = Units ÷ Hours).
      // FCLM repeats these 5 columns for every function, and the LAST group is the associate's total — that is the one we use.
      let off = 0;
      try {
        const n = ref && ref.nums ? ref.nums : [], ok = (q, d, h) => h > 0 && q > 0 && Math.abs(d / h - q) <= Math.max(0.6, q * 0.04);
        for (let o = 0; o + 4 < n.length; o++) { const [h, j, jph, u, uph] = n.slice(o, o + 5); if (h > 0 && (ok(jph, j, h) || ok(uph, u, h))) off = o; }
      } catch (e) {}
      // v1.55: read the associate tables by their COLUMN NAMES (empty cells can no longer shift the numbers)
      const hb = frByHeader(doc);
      if (hb && hb.emps.length) return { total: total ? total.nums : null, cases, emps: hb.emps, rowsSeen: rows.length, off: 0, info: hb.info };
      // associates (old way, only if the table has no readable header)
      const emps = {};
      rows.forEach(tr => {
        if (tr.classList.contains('total')) return;
        const cells = [...tr.querySelectorAll('td')]; if (cells.length < 2) return;
        const ct = cells.map(c => clean(c.textContent));
        if (ct.some(x => /^(grand )?total$/i.test(x))) return;
        let id = null; const a = tr.querySelector('a[href*="mployeeId="]');
        if (a) { const m = /mployeeId=([^&#]+)/.exec(a.getAttribute('href') || ''); if (m) id = decodeURIComponent(m[1]); }
        if (!id) { const k = ct.findIndex(x => /^\d{6,12}$/.test(x)); if (k >= 0) id = ct[k]; }
        if (!id || /^0+$/.test(id)) return;   // 000000 = FCLM placeholder, not a person
        const name = ct.find(x => /[A-Za-zÀ-ÿ]{2,}\s*,\s*[A-Za-zÀ-ÿ]/.test(x)) || ((a && /[a-z]{2}/i.test(a.textContent)) ? clean(a.textContent) : '');
        let nums;
        if (false) {
        } else if (ref && ref.cols.length && ref.cols.every(Boolean) && cells.some(c => c.hasAttribute('data-column'))) {
          nums = ref.cols.map(col => { const c = tr.querySelector('td[data-column="' + col + '"]'); return c ? num(c.textContent) : null; }).slice(off);
        } else {
          const all = [];
          cells.forEach((c, i) => { const x = ct[i]; if (x === id || x === '') return; if (/[a-zA-Z]{3,}/.test(x) && !/^\d/.test(x)) return; const n = parseFloat(x.replace(/,/g, '')); if (!isNaN(n)) all.push(n); });
          nums = (ref ? all.slice(-ref.nums.length) : all).slice(off);
        }
        const e = emps[id] || (emps[id] = { id, name, hours: 0, jobs: 0, units: 0, rows: 0, jph: null, uph: null });
        if (!e.name && name) e.name = name;
        e.hours += nums[0] || 0; e.jobs += nums[1] || 0; e.units += nums[3] || 0; e.rows++;
        if (e.rows === 1) { e.jph = nums[2]; e.uph = nums[4]; } else { e.jph = null; e.uph = null; }
      });
      const list = Object.values(emps).map(e => {
        const h = e.hours;
        return { id: e.id, name: e.name, hours: Math.round(h * 100) / 100, jobs: e.jobs, units: e.units,
          jph: e.jph != null ? e.jph : (h > 0 ? e.jobs / h : 0), uph: e.uph != null ? e.uph : (h > 0 ? e.units / h : 0) };
      });
      return { total: total ? total.nums : null, cases, emps: list, rowsSeen: rows.length, off };
    }

  const rangeQS = (a, b) => '&maxIntradayDays=1&spanType=Intraday&startDateIntraday=' + encodeURIComponent(ymd(a)) + '&startHourIntraday=' + a.getHours() +
    '&startMinuteIntraday=' + a.getMinutes() + '&endDateIntraday=' + encodeURIComponent(ymd(b)) + '&endHourIntraday=' + b.getHours() + '&endMinuteIntraday=' + b.getMinutes();
  const pprURL = (a, b) => FCLM + '/reports/processPathRollup?reportFormat=HTML&warehouseId=' + WH + rangeQS(a, b) + '&_adjustPlanHours=on&_hideEmptyLineItems=on&employmentType=AllEmployees';
  const normP = s => clean(s).toLowerCase().replace(/[^a-z0-9]+/g, '');
  // plan (target) rate of every process in the Process Path Rollup: { name: { plan, unit } }
  function parsePlans(html) {
    const doc = parseHTML(html), out = {};
    doc.querySelectorAll('td.lineItemName').forEach(nc => {
      const tr = nc.closest('tr'), name = clean(String(nc.textContent).trim().split('\n')[0]); if (!tr || !name) return;
      const pc = tr.querySelector('td.planProductivity'), uc = tr.querySelector('td.unitType'), ac = tr.querySelector('td.actualProductivity');
      const vc = tr.querySelector('td.actualVolume'), hc = tr.querySelector('td.actualTimeSeconds');
      const plan = pc ? num(pc.textContent) : null, vol = vc ? num(vc.textContent) : null; if (!(plan > 0) && !(vol > 0)) return;
      const k = normP(name); if (!out[k]) out[k] = { name, plan: plan || 0, unit: uc ? clean(uc.textContent) : '', actual: ac ? num(ac.textContent) : null, vol: vol || 0, hours: hc ? num(hc.textContent) : null };
    });
    return out;
  }
  const frURL = (pid, a, b) => FCLM + '/reports/functionRollup?reportFormat=HTML&warehouseId=' + WH + '&processId=' + pid + rangeQS(a, b);
  function getText(url) {
    return new Promise((res, rej) => GM_xmlhttpRequest({
      method: 'GET', url: url + '&_t=' + Date.now(), timeout: 45000, anonymous: false,
      onload: r => { if (/midway-auth|\/SSO\/redirect|federate/i.test(r.finalUrl || '')) return rej(new Error('LOGIN')); if (r.status === 401 || r.status === 403) return rej(new Error('LOGIN')); if (r.status < 200 || r.status >= 300) return rej(new Error('HTTP ' + r.status)); res(r.responseText); },
      onerror: () => rej(new Error('network')), ontimeout: () => rej(new Error('timeout')),
    }));
  }
  function shiftWin(now) {
    now = now || new Date();
    const m2 = s => { const [h, mm] = String(s).split(':').map(Number); return h * 60 + (mm || 0); };
    const at = (s, add) => { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (add || 0)); const x = m2(s); d.setHours(Math.floor(x / 60), x % 60, 0, 0); return d; };
    const mins = now.getHours() * 60 + now.getMinutes(), [ds, de] = CFG.shifts.day, [ns, ne] = CFG.shifts.night;
    let start, end, type;
    if (mins >= m2(ns)) { type = 'night'; start = at(ns); end = at(ne, 1); }
    else if (mins < m2(ds)) { type = 'night'; start = at(ns, -1); end = at(ne); }
    else { type = 'day'; start = at(ds); end = at(de); }
    return { type, start, fullEnd: end, end: new Date(Math.min(+end, +now)), key: type[0] + '_' + start.getFullYear() + pad(start.getMonth() + 1) + pad(start.getDate()) };
  }
  const procTextFor = pk => (CFG.procs2 && CFG.procs2[pk] != null) ? CFG.procs2[pk] : (DEF_PROCS[pk] || '');
  const procText = () => procTextFor(PK);
  const procListFor = pk => String(procTextFor(pk)).split('\n').map(l => { const m = l.match(/^\s*(.+?)\s*=\s*(\d{5,})\s*$/); return m ? { name: m[1], id: m[2] } : null; }).filter(Boolean);
  // how each process is measured per AA and its goal per AA (editable in Settings): Process = UPH/JPH/CPH/PPH = goal
  const DEF_RATECFG = {
    TLC1: 'Manual Sort -Total = UPH = 220\nTO Palletize = JPH = 55\nTO RWC = JPH = 60',
    QYY7: 'Transfer Out Pick = JPH = 60\nTO Palletize = JPH = 60',
  };
  const rateCfgText = () => (CFG.rateCfg && CFG.rateCfg[WH] != null) ? CFG.rateCfg[WH] : (DEF_RATECFG[WH] || '');
  const rateCfgList = () => String(rateCfgText()).split('\n').map(l => { const m = l.split('=').map(x => x.trim()); if (m.length < 2 || !m[0]) return null; const mt = String(m[1] || '').toUpperCase(); return /^(UPH|JPH|CPH|PPH)$/.test(mt) ? { name: m[0], m: mt, plan: parseFloat(m[2]) || 0 } : null; }).filter(Boolean);
  function rateCfg(proc) {
    const n = normP(proc), n2 = normP(String(proc).replace(/\s*-\s*total$/i, ''));
    return rateCfgList().find(r => { const x = normP(r.name), x2 = normP(r.name.replace(/\s*-\s*total$/i, '')); return x === n || x2 === n2 || x === n + 'total' || x + 'total' === n; }) || null;
  }
  const cfgMetric = (proc, ms) => { const r = rateCfg(proc); return r && ms.indexOf(r.m) >= 0 ? r.m : ''; };
  const procList = () => String(procText()).split('\n').map(l => { const m = l.match(/^\s*(.+?)\s*=\s*(\d{5,})\s*$/); return m ? { name: m[1], id: m[2] } : null; }).filter(Boolean);
  const KS = { jobs: 'J', units: 'U', cases: 'C', pallets: 'P' };
  const mLabel = m => m.indexOf(':') > 0 ? (m.split(':')[0] + ' ' + KS[m.split(':')[1]] + '/h') : m;
  const mShort = m => m.indexOf(':') > 0 ? KS[m.split(':')[1]] + '/h' : m;
  const qtyOf = (e, m) => { if (m.indexOf(':') > 0) { const [a, k] = m.split(':'); return (e.acts && e.acts[a] && e.acts[a][k]) || 0; } return ({ UPH: e.units, CPH: e.cases, JPH: e.jobs, PPH: e.pallets }[m] || 0); };
  const rateOf = (e, m) => { const h = e.hours || 0; if (!(h > 0)) return 0;
    if (m.indexOf(':') > 0) { const [a, k] = m.split(':'); return ((e.acts && e.acts[a] && e.acts[a][k]) || 0) / h; }
    return ({ UPH: e.units, CPH: e.cases, JPH: e.jobs, PPH: e.pallets }[m] || 0) / h; };
  function metricsOf(list) {   // every rate this function can be measured by (only ones that have numbers)
    const S = { UPH: 0, CPH: 0, JPH: 0, PPH: 0 }, acts = {};
    list.forEach(e => { S.UPH += e.units || 0; S.CPH += e.cases || 0; S.JPH += e.jobs || 0; S.PPH += e.pallets || 0;
      Object.entries(e.acts || {}).forEach(([a, o]) => Object.entries(o).forEach(([k, v]) => { acts[a + ':' + k] = (acts[a + ':' + k] || 0) + v; })); });
    const base = Object.keys(S).filter(m => S[m] > 0), actKeys = Object.keys(acts).filter(m => acts[m] > 0);
    return new Set(actKeys.map(m => m.split(':')[0])).size > 1 ? base.concat(actKeys) : base;
  }
  function autoMetric(fnName, list) {
    const ms = metricsOf(list); if (!ms.length) return '';
    // a loading function: pallets loaded per hour (jobs, then pallets, then cases)
    const load = ms.filter(m => /load/i.test(m.split(':')[0]) && m.indexOf(':') > 0);
    if (load.length) for (const k of ['jobs', 'pallets', 'cases', 'units']) { const f = load.find(m => m.endsWith(':' + k)); if (f) return f; }
    for (const m of ['UPH', 'CPH', 'JPH', 'PPH']) if (ms.indexOf(m) >= 0) return m;
    return ms[0];
  }
  let RAW = null, RATES = null, RSTATE = { busy: false, err: '' };
  function build() {   // ranks every function by its chosen rate
    if (!RAW) { RATES = null; return; }
    const byId = {}, fns = {}; CFG.metric = CFG.metric || {}; const WPN = wpNow();
    Object.entries(RAW.fns).forEach(([k, f]) => {
      const ms = metricsOf(f.list), user = CFG.metric[k], metric = (user && ms.indexOf(user) >= 0) ? user : (cfgMetric(f.proc, ms) || autoMetric(f.fn || f.proc, f.list));
      const rows = f.list.map(e => ({ id: String(e.id), name: e.name, hours: e.hours, rate: metric && e.hours > 0 ? +rateOf(e, metric).toFixed(1) : 0, qty: metric ? qtyOf(e, metric) : 0 }));
      let ranked = rows.filter(e => e.hours >= CFG.minHours && e.rate > 0).sort((a, b) => b.rate - a.rate);
      // a rate far above the others (e.g. many units but few paid hours in FCLM) is flagged, not ranked
      if (ranked.length >= 4) { const md = ranked.map(e => e.rate)[Math.floor(ranked.length / 2)]; ranked.forEach(e => { if (md > 0 && e.rate > md * 2.5) e.flag = true; }); ranked = ranked.filter(e => !e.flag); }
      ranked.forEach((e, i) => { e.rank = i + 1; });
      rows.forEach(e => (byId[e.id] = byId[e.id] || []).push({ k, proc: f.proc, fn: f.fn, metric: metric || 'HRS', rate: e.rate, qty: e.qty, flag: !!e.flag, hours: e.hours, rank: e.rank || null, of: ranked.length }));
      // goal: your own goal for this function, else the FCLM plan rate of the process (only when it is the same unit)
      const own = ((CFG.fgoals || {})[PK] || {})[k], PL = RAW.plans || {}, pl = PL[normP(f.proc)] || PL[normP(f.proc) + 'total'] || PL[normP(f.proc.replace(/\s*-\s*total$/i, ''))] || null;
      const indirect = /lead|\bpa\b|problem|psolve|support|\bspt\b|spider|clerk|training|on boarding|admin|amnesty/i.test(f.proc + ' ' + (f.fn || ''));   // the plan of these is not a per-person rate
      const unitOk = pl && pl.plan > 0 && !indirect && ((metric === 'UPH' && /^(each|units?)?$/i.test(pl.unit)) || (metric === 'CPH' && /case/i.test(pl.unit)) || (metric === 'TPH' && /tote/i.test(pl.unit)) || (metric === 'PPH' && /pallet/i.test(pl.unit)));
      const wg = indirect ? null : wpGoalFor(f.proc, metric, WPN);
      // goal: 1) your goal for this job  2) the weekly plan (or our goal over it)  3) the FCLM plan
      const rc = indirect ? null : rateCfg(f.proc), rcGoal = rc && rc.m === metric && rc.plan > 0 ? rc.plan : null;
      // goal: 1) your goal for this job  2) the weekly plan (or our goal over it)  3) rate settings  4) the FCLM plan
      const goal = own > 0 ? +own : wg ? wg.goal : rcGoal ? rcGoal : (unitOk ? +pl.plan : null), goalSrc = own > 0 ? 'manual' : wg ? wg.src : rcGoal ? 'rate' : (goal ? 'plan' : '');
      rows.forEach(e => { const it = byId[e.id][byId[e.id].length - 1]; it.goal = goal; it.goalSrc = goalSrc; });
      fns[k] = { proc: f.proc, fn: f.fn, metric: metric || 'HRS', metrics: ms, auto: !user, count: rows.length, ranked, goal, goalSrc, planInfo: pl || null };
    });
    Object.values(byId).forEach(l => l.sort((a, b) => b.hours - a.hours));
    RATES = { ts: RAW.ts, win: RAW.win, errs: RAW.errs, byId, fns, wp: WPN.wp ? WPN.wp.plan.week : null };
  }
  async function loadRates(force) { try { return await loadRates0(force); } catch (e) { console.warn('[TLC1/QYY7 ZoneRa] rates', e); RSTATE.busy = false; RSTATE.err = String(e.message || e); try { paintStatus(); } catch (x) {} return RATES; } }
  async function loadRates0(force) {
    const w = shiftWin(), bucket = Math.floor(Date.now() / 6e5), ck = 'zqm_raw_' + PK;
    const c = store.get(ck, null);
    if (c && c.key === w.key) { if (RAW !== c) { RAW = c; build(); } if (!force && c.bucket === bucket) return RATES; }
    if (RSTATE.busy) return RATES;
    RSTATE.busy = true; RSTATE.err = ''; paintStatus();
    try {
      const procs = procList(), fns = {}, errs = [];
      if (!procs.length) throw new Error('NOPROCS');
      let login = false, plans = {};
      const pplan = getText(pprURL(w.start, w.end)).then(h => { plans = parsePlans(h); }).catch(err => { if (err.message === 'LOGIN') login = true; errs.push('PPR plan: ' + err.message); });
      await Promise.all(procs.map(async p => {
        try {
          const r = parseFR(await getText(frURL(p.id, w.start, w.end)));
          (r.emps || []).forEach(e => { if (!(e.hours > 0) && !((e.units || 0) + (e.cases || 0) + (e.jobs || 0) + (e.pallets || 0) > 0)) return; const fn = e.fn && e.fn !== '—' ? e.fn : ''; const k = p.name + (fn ? ' › ' + fn : '');
            (fns[k] = fns[k] || { proc: p.name, fn, list: [] }).list.push({ id: String(e.id), name: e.name, hours: e.hours, units: e.units || 0, cases: e.cases || 0, jobs: e.jobs || 0, pallets: e.pallets || 0, acts: e.acts || null }); });
        } catch (err) { if (err.message === 'LOGIN') login = true; errs.push(p.name + ': ' + err.message); }
      }));
      await pplan;
      if (!Object.keys(fns).length && errs.length) throw new Error(login ? 'LOGIN' : errs.join(' · '));
      RAW = { key: w.key, bucket, ts: Date.now(), win: { start: +w.start, end: +w.end, type: w.type }, errs, fns, plans };
      store.set(ck, RAW); build();
    } catch (e) { RSTATE.err = e.message; }
    RSTATE.busy = false; paintStatus(); decorate(); if (CFG.tab === 'top') paintTab();
    return RATES;
  }
  const rateFor = emp => (RATES && emp && (RATES.byId[String(emp)] || [])[0]) || null;

  /* ---------- show rates on the Zone RA page ---------- */
  const srcLbl = s => s === 'rate' ? '⚙ ' + t('rate_set') : s === 'hc' ? '👥 ' + t('per_aa') : s === 'manual' ? '✏️ ' + t('manual') : s === 'ours' ? '✏️ ' + t('ours') : s === 'week' ? '📅 ' + t('wp_from') : s === 'plan' ? 'FCLM' : '';
  const srcIco = s => s === 'rate' ? '⚙' : s === 'hc' ? '👥' : s === 'manual' || s === 'ours' ? '✏️' : s === 'week' ? '📅' : s === 'plan' ? '' : '';
  const pctCls = p => p >= 95 ? 'g1' : p >= 85 ? 'g2' : 'g3';
  function badge(i, goal) {
    goal = goal > 0 ? goal : null;
    const pct = goal && i.rate > 0 ? Math.round(i.rate / goal * 100) : null;
    const cls = pct != null ? pctCls(pct) : !i.rank ? 'g0' : i.rank <= Math.max(1, Math.ceil(i.of / 3)) ? 'g1' : i.rank > i.of - Math.ceil(i.of / 3) ? 'g3' : 'g2';
    const md = i.rank && i.rank <= 3 ? medal(i.rank - 1) + ' ' : '';
    const tip = `${i.fn || i.proc}${i.fn ? ' (' + i.proc + ')' : ''} · ${mLabel(i.metric)} · ${fmt(i.hours, 2)} ${t('hrs')}${i.rank ? ' · #' + i.rank + ' ' + t('rank_of') + ' ' + i.of : ''}${goal ? ` · 🎯 ${t('goal')} ${fmt(goal)}${pct != null ? ' (' + pct + '%)' : ''}` : ''}`;
    i._pct = pct;
    const qU = { UPH: 'U', CPH: 'C', JPH: 'J', PPH: 'P' }[i.metric] || (i.metric.indexOf(':') > 0 ? KS[i.metric.split(':')[1]] : ''), qs = i.qty > 0 ? ` · ${Math.round(i.qty).toLocaleString('en-US')} ${qU}` : '';
    if (!(i.hours > 0) && i.qty > 0) { i._pct = null; return { cls: 'g0', html: `⏱ —${qs}`, tip: tip + ' · ' + t('no_hrs') }; }
    if (!(i.rate > 0) || i.hours < CFG.minHours) { i._pct = null; return { cls: 'g0', html: `⏱ ${fmt(i.hours, 1)}${t('hrs')}${qs}`, tip }; }
    if (i.flag) { i._pct = null; return { cls: 'gw', html: `⚠ <b>${fmt(i.rate)}</b> ${esc(mShort(i.metric))}`, tip: tip + ' · ' + t('chk_hrs') }; }
    return { cls, html: `${md}<b>${fmt(i.rate)}</b> ${esc(mShort(i.metric))}`, tip };
  }
  function askGoal(sec, unit) {
    CFG.goals = CFG.goals || {}; const cur = (CFG.goals[PK] || {})[sec];
    const v = W.prompt(`${t('goal_q')} ${sec}${unit ? ' (' + unit + ')' : ''}\n${t('goal_hint')}`, cur > 0 ? String(cur) : '');
    if (v === null) return;
    const n = parseFloat(String(v).replace(',', '.')); CFG.goals[PK] = CFG.goals[PK] || {};
    if (n > 0) CFG.goals[PK][sec] = n; else delete CFG.goals[PK][sec];
    save(); document.querySelectorAll('.zqm-goal').forEach(x => { x.dataset.h = ''; }); decorate();
  }

  // ---- shift-goal bar at the top of the roster ----
  const fN = n => n == null || isNaN(n) ? '—' : Math.round(n).toLocaleString('en-US');
  function flowHTML(st, big) {
    const pc = st.pctExp, cls = pc == null ? 'g0' : pctCls(pc), u = mShort(st.unit);
    return `<div class="zqm-fl ${cls}${big ? ' big' : ''}" title="${esc(t('per_aa_hint'))}">
      <b>📅 ${esc(st.name)}</b>
      <span>🎯 ${t('flow_goal')} <b>${fN(st.goalVol)}</b>${st.ourVol || st.ourRate ? ' ✏️' : ''}</span>
      <span>⏱ ${t('expected')} <b>${fN(st.expected)}</b></span>
      <span>✅ ${t('done_v')} <b>${fN(st.done)}</b>${pc != null ? ` (<b>${Math.round(pc)}%</b>)` : ''}</span>
      <span>👥 ${t('hc_now')} <b>${st.hc || 0}</b> / ${t('hc_plan')} ${fN(st.hcPlan)}${st.hcO ? ' ✏️' : ''}</span>
      <span>🎯 ${t('per_aa')} <b>${fN(st.perAA)}</b> ${esc(u)} <small>(${t('hc_plan')} ${fN(st.ourRate || st.planRate)})</small></span>
      <span>⚡ ${t('needed')} <b>${fN(st.needed)}</b> ${esc(u)}/AA</span>
      <span class="sm">${(Math.round(st.elH * 10) / 10)}h ${t('of_h')} ${(Math.round(st.totH * 10) / 10)}h · ${(Math.round(st.leftH * 10) / 10)}h ${t('left')}</span></div>`;
  }
  function paintFlowBar() { const old = document.getElementById('zqm-flowbar'); if (old) old.remove(); return;
    const first = document.querySelector('.section-container'); let bar = document.getElementById('zqm-flowbar');
    if (!CFG.showFlowBar || !first || !pageFlows().length) { if (bar) bar.remove(); return; }
    const html = FLOWSTATE.length ? FLOWSTATE.map(st => flowHTML(st)).join('') : (wpNow().wp ? '' : `<div class="zqm-fl g0"><span>📅 ${esc(t('wp_up_hint'))}</span></div>`);
    if (!html) { if (bar) bar.remove(); return; }
    if (!bar) { bar = document.createElement('div'); bar.id = 'zqm-flowbar'; }
    if (bar.parentElement !== first.parentElement || bar.nextElementSibling == null) first.parentElement.insertBefore(bar, first.parentElement.firstElementChild);
    if (bar.dataset.h !== html) { bar.innerHTML = html; bar.dataset.h = html; }
  }
  let decoBusy = false;
  function decorate() {
    if (decoBusy) return; decoBusy = true;
    try { decorate0(); } catch (e) { console.warn('[TLC1/QYY7 ZoneRa] decorate', e); } finally { decoBusy = false; }
  }
  function decorate0() {
    {
      const SEC = new Map();   // each path section: which function most of its AAs do, its goal and its rate right now
      document.querySelectorAll('.section-container').forEach(sec => {
        const name = clean((sec.querySelector('.section-name') || {}).textContent || ''), by = {};
        sec.querySelectorAll('.zone-associates .new-associate-card').forEach(cd => { const i = rateFor(cd.dataset.employeeId); if (!i) return; const b = by[i.k] || (by[i.k] = { k: i.k, h: 0, rh: 0, rhh: 0, metric: i.metric, fgoal: i.goal, src: i.goalSrc }); b.h += i.hours || 0; if (i.rate > 0 && i.hours >= CFG.minHours && !i.flag) { b.rh += i.rate * i.hours; b.rhh += i.hours; } });
        const top = Object.values(by).sort((a, b) => b.h - a.h)[0] || null;
        const own = ((CFG.goals || {})[PK] || {})[name];
        const goal = own > 0 ? +own : (top && top.fgoal > 0 ? top.fgoal : null);
        SEC.set(sec, { name, k: top && top.k, metric: top ? top.metric : '', goal, own: own > 0, src: own > 0 ? 'manual' : (top ? top.src : ''), now: top && top.rhh > 0 ? top.rh / top.rhh : null });
      });
      // shift goal by volume → goal per AA with the AAs staffed now
      try { FLOWSTATE = flowCalc(SEC); } catch (e) { FLOWSTATE = []; console.warn('[TLC1/QYY7 ZoneRa] shift goal', e); }
      SEC.forEach(S => { if (S.own || !S.k || !RATES || !RATES.fns[S.k]) return; const fn = RATES.fns[S.k]; if (fn.goalSrc === 'manual') return;
        const fl = flowFor({ proc: fn.proc, metric: S.metric }); if (fl) { S.goal = fl.perAA; S.src = 'hc'; } });
      const goalFor = (card, i) => { const s = SEC.get(card.closest('.section-container')); if (s && s.goal && (s.src === 'manual' || s.k === i.k)) return s.goal;
        if (i.goalSrc !== 'manual') { const fl = flowFor(i); if (fl) return fl.perAA; } return i.goal; };
      paintFlowBar();
      document.querySelectorAll('.new-associate-card').forEach(card => {
        const login = String(card.dataset.userId || card.id || '').toLowerCase(), emp = card.dataset.employeeId || '';
        if (!login) return;
        if (emp) { EMP2LOGIN[emp] = login; PEOPLE[login] = Object.assign(PEOPLE[login] || {}, { login, empId: emp, fname: card.dataset.employeeFName || card.dataset.employeeFname }); }
        if (!card.querySelector(':scope > .zqm-mv')) {
          card.style.setProperty('position', 'relative', 'important');
          const b = document.createElement('div'); b.className = 'zqm-mv'; b.textContent = '⇄ ' + t('move'); b.title = t('move_this'); b.setAttribute('draggable', 'false');
          ['mousedown', 'pointerdown', 'dragstart'].forEach(ev => b.addEventListener(ev, e => e.stopPropagation()));
          b.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); openPop(login, card, e); });
          card.appendChild(b);
        }
        { const mvb = card.querySelector(':scope > .zqm-mv'); if (mvb && card.lastElementChild !== mvb) card.appendChild(mvb); }
        let el = card.querySelector(':scope > .zqm-rate');
        if (!CFG.showBadges) { if (el) el.remove(); return; }
        const i = rateFor(emp);
        let html, cls, tip;
        if (i) { const bd = badge(i, goalFor(card, i)), fnm = i.fn || i.proc; html = `<div class="r">${bd.html}</div><div class="f">${i._pct != null ? `<b>${i._pct}%</b> · ` : ''}${esc(fnm)}</div>`; cls = bd.cls; tip = bd.tip; }
        else { html = `<div class="r">${RATES ? '—' : '…'}</div><div class="f">${RATES ? esc(t('no_rate')) : ''}</div>`; cls = 'g0 none'; tip = RATES ? t('no_rate') : t('loading'); }
        if (!el) { el = document.createElement('div'); }
        const photo = card.querySelector(':scope > .new-associate-photo');
        if (photo && el.previousElementSibling !== photo) photo.after(el); else if (!photo && el.parentElement !== card) card.appendChild(el);
        if (el.dataset.h !== html + cls) { el.className = 'zqm-rate ' + cls; el.innerHTML = html; el.title = tip; el.dataset.h = html + cls; }
      });
      document.querySelectorAll('.section-container').forEach(sec => {
        // 🎯 goal + ⚡ rate right now, in the path header (next to 6/6)
        const S = SEC.get(sec), hdr = sec.querySelector(':scope > .section-header');
        if (hdr) {
          let g = hdr.querySelector('.zqm-goal');
          if (!RATES || !S) { if (g) g.remove(); }
          else {
            const unit = S.metric && S.metric !== 'HRS' ? mShort(S.metric) : '', pct = S.goal && S.now ? Math.round(S.now / S.goal * 100) : null;
            const gh = `${S.goal ? `🎯${srcIco(S.src)} <b>${fmt(S.goal)}</b>` : `🎯 <u>${esc(t('set_goal'))}</u>`}${S.now != null ? ` · ⚡ <b>${fmt(S.now)}</b>` : ''} <small>${esc(unit)}</small>${pct != null ? ` · <b>${pct}%</b>` : ''}`;
            const gc = 'zqm-goal ' + (pct != null ? pctCls(pct) : 'g0');
            if (!g) { g = document.createElement('span'); g.dataset.sec = S.name; const stats = hdr.querySelector('.section-stats'); if (stats) stats.before(g); else hdr.appendChild(g);
              ['mousedown', 'pointerdown'].forEach(ev => g.addEventListener(ev, e => e.stopPropagation()));
              g.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); askGoal(g.dataset.sec, g.dataset.unit); }); }
            g.dataset.unit = unit;
            g.title = `${S.name} · ${t('goal')}: ${S.goal ? fmt(S.goal) + ' ' + unit + ' (' + srcLbl(S.src) + ')' : '—'}${S.now != null ? ' · ' + t('now_rate') + ': ' + fmt(S.now) + ' ' + unit : ''}\n${t('set_goal')}: click`;
            if (g.dataset.h !== gh + gc) { g.className = gc; g.innerHTML = gh; g.dataset.h = gh + gc; }
          }
        }
        let el = sec.querySelector(':scope > .zqm-sectop');
        if (!CFG.showSectionTop || !RATES) { if (el) el.remove(); return; }
        const rows = [...sec.querySelectorAll('.zone-associates .new-associate-card')].map(c => {
          const i = rateFor(c.dataset.employeeId); return i && i.rate > 0 && i.hours >= CFG.minHours && !i.flag ? { n: c.dataset.employeeFName || c.dataset.userId, i } : null;
        }).filter(Boolean).sort((a, b) => b.i.rate - a.i.rate).slice(0, CFG.topN);
        const html = rows.length ? '🏆 ' + rows.map((r, k) => `${medal(k)} ${esc(r.n)} <b>${fmt(r.i.rate)}</b><small>${esc(mShort(r.i.metric))}</small>`).join(' · ') : '';
        if (!html) { if (el) el.remove(); return; }
        if (!el) { el = document.createElement('div'); el.className = 'zqm-sectop'; const h = sec.querySelector(':scope > .section-header'); if (h) h.after(el); else sec.prepend(el); }
        if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; }
      });
    }
  }

  /* ---------- panel ---------- */
  const CSS = `
#zqm{position:fixed;z-index:2147483000;right:16px;bottom:16px;width:400px;height:560px;min-width:290px;min-height:160px;max-width:96vw;max-height:96vh;resize:both;overflow:hidden;display:flex;flex-direction:column;background:#141821;color:#eef1f6;border:1px solid rgba(255,255,255,.12);border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.5);font:calc(13px*var(--zz,1))/1.35 "Segoe UI",Roboto,Arial,sans-serif;text-align:left}
#zqm *{box-sizing:border-box;font-family:inherit}
#zqm .hd{display:flex;align-items:center;gap:6px;padding:9px 10px;touch-action:none;background:#1c2230;border-radius:12px 12px 0 0;cursor:move;user-select:none}
#zqm .hd b{font-size:calc(14px*var(--zz,1))}#zqm .hd .st{flex:1;font-size:calc(11px*var(--zz,1));color:#99a2b3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#zqm .x{background:none;border:0;color:#eef1f6;font-size:calc(16px*var(--zz,1));cursor:pointer;padding:0 4px}
#zqm .tabs{display:flex;gap:4px;padding:6px 8px 0}#zqm .tabs button{flex:1;background:#1d222c;border:1px solid rgba(255,255,255,.1);color:#cfd5df;border-radius:8px 8px 0 0;padding:6px;cursor:pointer}
#zqm .tabs button.on{background:#2a3242;color:#fff;font-weight:600}
#zqm .bd{padding:10px;overflow:auto;flex:1;min-height:0}
#zqm label{display:block;font-size:calc(11px*var(--zz,1));color:#99a2b3;margin:8px 0 3px}
#zqm input[type=text],#zqm input[type=number],#zqm select,#zqm textarea{width:100%;background:#0e1016;color:#eef1f6;border:1px solid rgba(255,255,255,.15);border-radius:8px;padding:7px 8px;font-size:calc(13px*var(--zz,1))}
#zqm textarea{min-height:120px;font-family:Consolas,monospace;font-size:calc(12px*var(--zz,1))}
#zqm .zqm-row{display:flex;gap:8px}#zqm .zqm-row>*{flex:1}
#zqm .chk{display:flex;align-items:center;gap:6px;font-size:calc(12px*var(--zz,1));color:#cfd5df;margin-top:8px}#zqm .chk input{width:auto}
#zqm .go{width:100%;margin-top:10px;padding:10px;border:0;border-radius:8px;background:#2f80ed;color:#fff;font-size:calc(15px*var(--zz,1));font-weight:700;cursor:pointer}
#zqm .go:disabled{opacity:.5;cursor:default}
#zqm .sm{font-size:calc(12px*var(--zz,1));color:#99a2b3}
#zqm .chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}#zqm .chip{background:#1d2a3d;border:1px solid #2f4a6e;color:#bfe0ff;border-radius:12px;padding:3px 8px;font-size:calc(11px*var(--zz,1));cursor:pointer}
#zqm .info{margin-top:6px;padding:6px 8px;background:#1b2130;border-radius:8px;font-size:calc(12px*var(--zz,1));min-height:20px}
#zqm .out div{padding:4px 0;border-bottom:1px solid rgba(255,255,255,.06);font-size:calc(12px*var(--zz,1))}#zqm .out .bad{color:#ff8a80}
#zqm .zqm-card{background:#1b2130;border-radius:10px;padding:8px;margin-bottom:8px}#zqm .zqm-card h4{margin:0 0 6px;font-size:calc(13px*var(--zz,1));display:flex;justify-content:space-between;gap:6px}
#zqm .zqm-card h4 span{font-weight:400;color:#99a2b3;font-size:calc(11px*var(--zz,1))}
#zqm table{width:100%;border-collapse:collapse;font-size:calc(12px*var(--zz,1))}#zqm td{padding:3px 4px;border-top:1px solid rgba(255,255,255,.06)}#zqm td.n{text-align:right;white-space:nowrap}
#zqm .mini{background:#24304a;border:0;color:#bfe0ff;border-radius:6px;padding:2px 7px;cursor:pointer;font-size:calc(12px*var(--zz,1))}
#zqm .ob{color:#7CC4FF}#zqm .ib{color:#FFB870}#zqm a{color:#7CC4FF}
#zqm.min{width:54px!important;height:54px!important;min-width:0;min-height:0;resize:none;border-radius:50%;background:#2f80ed;border:2px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,.45)}
#zqm.min .hd.ic{width:100%;height:100%;padding:0;border-radius:50%;background:transparent;justify-content:center;font-size:24px;font-weight:700;color:#fff;cursor:grab;position:relative}
#zqm.min .hd.ic i{position:absolute;right:-4px;top:-6px;font-style:normal;font-size:14px}
#zqm.min .hd.ic:hover{background:rgba(255,255,255,.15)}
#zqm .hb.zupd{font:700 calc(11px*var(--zz,1)) Consolas,monospace;padding:0 6px;color:#aab4c5}
#zqm .hb.zupd.new{background:#16a34a;color:#fff;animation:zqmblink 1s ease-in-out infinite}
#zqm.min.upd{background:#16a34a;animation:zqmblink 1s ease-in-out infinite}
#zqm.min .zupdb{position:absolute;left:50%;bottom:3px;transform:translateX(-50%);background:#fff;color:#15803d;border:0;border-radius:8px;padding:0 4px;font:800 10px/14px Consolas,monospace;cursor:pointer;white-space:nowrap}
@keyframes zqmblink{0%,100%{box-shadow:0 0 0 0 rgba(22,163,74,.9);filter:brightness(1)}50%{box-shadow:0 0 0 7px rgba(22,163,74,0);filter:brightness(1.25)}}#zqm.min .tabs,#zqm.min .bd{display:none}#zqm.min .hd{border-radius:12px}
.zqm-mv{position:static!important;display:block;width:calc(100% - 8px);box-sizing:border-box;margin:4px auto 2px;padding:3px 0;text-align:center;border-radius:6px;background:#2f80ed;color:#fff;font:700 12px/1.2 "Segoe UI",Arial,sans-serif;cursor:pointer;user-select:none;box-shadow:0 1px 2px rgba(0,0,0,.3)}
.zqm-mv:hover{background:#1b5fc1}
.zqm-rate{margin:2px auto 1px;font:11px/1.15 "Segoe UI",Arial,sans-serif;padding:2px 3px;border-radius:6px;color:#111;text-align:center;width:100%;max-width:100%;box-sizing:border-box;overflow:hidden}
.zqm-rate .r{white-space:nowrap;font-size:12px}.zqm-rate .f{font-size:9px;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.zqm-rate.none{opacity:.75}
.zqm-rate.gw{background:#ffd7a8;outline:1px dashed #c2410c}
.zqm-goal{margin-left:auto;margin-right:6px;font:12px/1.2 "Segoe UI",Arial,sans-serif;color:#111;background:#e3e6ea;border-radius:8px;padding:3px 8px;cursor:pointer;white-space:nowrap;box-shadow:0 1px 2px rgba(0,0,0,.2)}
.zqm-goal.g1{background:#b7f5c4}.zqm-goal.g2{background:#ffe9a6}.zqm-goal.g3{background:#ffc2bd}.zqm-goal small{color:#444;margin-left:1px}.zqm-goal u{text-decoration:underline dotted}
.zqm-goal:hover{outline:2px solid #2f80ed}
#zqm-flowbar{grid-column:1/-1;width:100%;flex:0 0 100%;margin:4px 0 8px;display:flex;flex-direction:column;gap:4px}
.zqm-fl{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;font:13px/1.3 "Segoe UI",Arial,sans-serif;color:#111;background:#e3e6ea;border-radius:10px;padding:6px 12px;box-shadow:0 1px 3px rgba(0,0,0,.2);border-left:6px solid #8e8e93}
.zqm-fl.g1{background:#d9f7e0;border-left-color:#30d158}.zqm-fl.g2{background:#fff3cc;border-left-color:#ff9f0a}.zqm-fl.g3{background:#ffdcd8;border-left-color:#ff453a}
.zqm-fl b{font-weight:700}.zqm-fl small,.zqm-fl .sm{color:#555;font-size:11px}
#zqm .zqm-fl{color:#111}
.section-header{display:flex;align-items:center;flex-wrap:wrap;row-gap:3px}
.section-header .section-name,.section-header .section-stats,.section-header .zqm-goal{flex:0 0 auto}
.zqm-rate.g1{background:#b7f5c4}.zqm-rate.g2{background:#ffe9a6}.zqm-rate.g3{background:#ffc2bd}.zqm-rate.g0{background:#e3e6ea}
.zqm-sectop{font:12px/1.3 "Segoe UI",Arial,sans-serif;background:rgba(255,255,255,.85);color:#111;border-radius:6px;padding:3px 6px;margin:2px 4px 4px}
.zqm-sectop small{margin-left:2px;color:#555}

#zqm .hb{background:#2a3242;border:0;color:#eef1f6;border-radius:6px;min-width:26px;height:24px;cursor:pointer;font-size:13px;padding:0 6px}
#zqm .hb:hover{background:#3a4560}
#zqm .grip{position:absolute;right:2px;bottom:1px;font-size:12px;color:#6b7486;pointer-events:none}
#zqm.min .grip{display:none}
#zqm-pop{position:fixed;z-index:2147483600;width:320px;background:#141821;color:#eef1f6;border:2px solid #2f80ed;border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.6);font:13px/1.35 "Segoe UI",Roboto,Arial,sans-serif;text-align:left}
#zqm-pop *{box-sizing:border-box;font-family:inherit}
#zqm-pop .ph{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#1c2a44;border-radius:10px 10px 0 0;cursor:move;user-select:none;touch-action:none}
#zqm-pop .ph b{flex:1;font-size:15px}#zqm-pop .x{background:none;border:0;color:#fff;font-size:18px;cursor:pointer}
#zqm-pop .pb{padding:8px 10px 10px}
#zqm-pop .now{font-size:12px;background:#1b2130;border-radius:8px;padding:6px 8px;margin-bottom:6px}
#zqm-pop select,#zqm-pop input{width:100%;background:#0e1016;color:#eef1f6;border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:6px 8px;font-size:13px;margin-top:5px}
#zqm-pop select[size]{padding:2px;height:190px}
#zqm-pop select[size] option{padding:4px 6px;border-radius:4px}
#zqm-pop .chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}#zqm-pop .chip{background:#1d2a3d;border:1px solid #2f4a6e;color:#bfe0ff;border-radius:12px;padding:3px 8px;font-size:11px;cursor:pointer}
#zqm-pop .btns{display:flex;gap:6px;margin-top:8px}#zqm-pop .btns button{flex:1;padding:9px;border:0;border-radius:8px;font-size:14px;font-weight:700;cursor:pointer}
#zqm-pop .go{background:#2f80ed;color:#fff}#zqm-pop .go:disabled{opacity:.5}#zqm-pop .cn{background:#2a3242;color:#ddd}
#zqm-pop .res{margin-top:6px;font-size:12px}
#zqm-pop{width:340px}#zqm-pop .chip.ar.on{background:#2f80ed;border-color:#2f80ed;color:#fff}
#zqm-pop .dest{margin:6px 0 0;min-height:18px}#zqm-pop .all{margin-top:6px;border-top:1px solid rgba(255,255,255,.1);padding-top:6px;max-height:120px;overflow:auto}
#zqm-pop .ar{display:flex;justify-content:space-between;gap:6px;font-size:11.5px;padding:2px 0}#zqm-pop .ar small{color:#99a2b3}#zqm-pop .bad{color:#ff8a80}#zqm-pop .sm{color:#99a2b3;font-size:11px}
.zqm-picked{outline:3px solid #2f80ed!important;outline-offset:1px}
`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const root = document.createElement('div'); root.id = 'zqm'; document.body.appendChild(root);
  const $ = s => root.querySelector(s);
  function applySize() {
    root.style.setProperty('--zz', CFG.zoom || 1);
    if (CFG.open && CFG.size) { root.style.width = CFG.size.w + 'px'; root.style.height = CFG.size.h + 'px'; }
    else if (CFG.open) { root.style.width = Math.round(400 * (CFG.zoom || 1)) + 'px'; root.style.height = Math.min(innerHeight - 40, Math.round(560 * (CFG.zoom || 1))) + 'px'; }
    else { root.style.width = ''; root.style.height = ''; }
  }
  function placeRoot() {   // keep the panel on the screen
    if (!CFG.pos) { Object.assign(root.style, { left: '', top: '', right: '16px', bottom: '16px' }); return; }
    const w = root.offsetWidth || 300, h = root.offsetHeight || 40;
    const x = Math.max(0, Math.min(innerWidth - Math.min(w, 120), CFG.pos.x)), y = Math.max(0, Math.min(innerHeight - Math.min(h, 60), CFG.pos.y));
    Object.assign(root.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' });
  }
  addEventListener('resize', placeRoot);
  // remember the size after you drag the corner
  let szT = null;
  new ResizeObserver(() => { if (!CFG.open || !root.isConnected) return; clearTimeout(szT); szT = setTimeout(() => { const w = root.offsetWidth, h = root.offsetHeight; if (w > 200 && h > 120 && (!CFG.size || CFG.size.w !== w || CFG.size.h !== h)) { CFG.size = { w, h }; save(); } }, 400); }).observe(root);

  function shell() {
    root.className = (CFG.open ? '' : 'min') + (UPD ? ' upd' : '');
    applySize();
    if (!CFG.open) {   // minimized = a small round icon you can drag anywhere; click it to open
      root.innerHTML = `<div class="hd ic" title="${esc(t('title') + ' · ' + t('restore') + ' · ' + t('drag_hint'))}">⇄${RATES && RATES.wp ? '<i>📅</i>' : ''}${UPD ? `<button class="zupdb" data-a="upd" title="${esc(t('upd_avail') + ' v' + UPD.v + ' — ' + t('upd_click'))}">⬆${esc(UPD.v)}</button>` : ''}</div>`;
      return;
    }
    root.innerHTML = `<div class="hd" title="${esc(t('drag_hint'))}"><b>✥ ⇄ ${t('title')}</b><span class="st" id="zqm-st"></span>${updBtn()}${CFG.open ? `<button class="hb" data-a="zout" title="${esc(t('smaller'))}">A−</button><button class="hb" data-a="zin" title="${esc(t('bigger'))}">A+</button><button class="hb" data-a="home" title="${esc(t('reset_pos'))}">⌂</button>` : ''}<button class="hb" data-a="min" title="${esc(CFG.open ? t('minimize') : t('restore'))}">${CFG.open ? '—' : '▢'}</button></div>
      <div class="tabs">${['move', 'top', 'log', 'set'].map(k => `<button data-tab="${k}" class="${CFG.tab === k ? 'on' : ''}">${{ move: '⇄ ', top: '🏆 ', plan: '📅 ', log: '📜 ', set: '⚙ ' }[k]}${t(k)}</button>`).join('')}</div>
      <div class="bd" id="zqm-bd"></div><span class="grip">◢</span>`;
    paintStatus(); paintTab();
  }
  function paintStatus() {
    const el = $('#zqm-st'); if (!el) return;
    if (RSTATE.busy) { el.textContent = t('loading'); return; }
    if (RSTATE.err === 'LOGIN') { el.innerHTML = `<a href="${FCLM}/?warehouseId=${WH}" target="_blank">${t('fclm_login')}</a>`; return; }
    if (RSTATE.err === 'NOPROCS') { el.textContent = '⚠ ' + t('no_procs'); return; }
    if (RATES) { el.textContent = `${PAGE}${RATES.wp ? ' · 📅 ' + RATES.wp : ''} · ${t('rates_at')} ${t('since')} ${hm(new Date(RATES.win.start))} · ${t('updated')} ${hm(new Date(RATES.ts))}${RSTATE.err ? ' ⚠' : ''}`; el.title = RSTATE.err || (RATES.errs || []).join('\n'); return; }
    el.textContent = RSTATE.err ? '⚠ ' + RSTATE.err : '';
  }
  function paintTab() { try { const r = paintTab0(); if (r && r.catch) r.catch(e => console.warn('[TLC1/QYY7 ZoneRa] tab', e)); } catch (e) { console.warn('[TLC1/QYY7 ZoneRa] tab', e); } }
  function paintTab0() {
    const bd = $('#zqm-bd'); if (!bd) return;
    if (CFG.tab === 'move') return paintMove(bd);
    if (CFG.tab === 'top') return paintTop(bd);
    if (CFG.tab === 'log') return paintLog(bd);
    return paintSet(bd);
  }

  // ---- Plan tab: upload the weekly plan, see this shift's goals, put our own goal over the plan ----
  let wpMsg = '';
  function paintPlan(bd) {
    const N = wpNow(), w = N.w, used = new Set();
    if (RAW) Object.values(RAW.fns).forEach(f => { const m = wpMapList().find(x => normP(x.fclm) === normP(f.proc)); if (m) used.add(m.plan); });
    const lbl = `${t(w.type)} · ${w.start.toLocaleDateString(CFG.lang === 'es' ? 'es-MX' : 'en-US', { weekday: 'short', day: '2-digit', month: 'short' })}`;
    const rows = Object.values(N.secs), mine = rows.filter(r => used.has(r.name)), other = rows.filter(r => !used.has(r.name));
    const tr = r => `<tr${used.has(r.name) ? ' style="background:rgba(47,128,237,.12)"' : ''}><td><b>${esc(r.name)}</b>${used.has(r.name) ? `<br><span class="sm">${t('wp_used')}</span>` : ''}</td><td class="n"><b>${fmt(r.rate)}</b> <span class="sm">${esc(r.unit)}</span></td>
      <td class="n"><input type="number" class="zqm-wpg" data-s="${esc(r.name)}" step="1" min="0" value="${r.ours || ''}" placeholder="${esc(fmt(r.rate))}" style="width:70px;padding:3px 4px"></td><td class="n">${fmt(r.hc, 0)}</td><td class="n sm">${r.vol != null ? fmt(r.vol, 0) : '—'}</td></tr>`;
    const head = `<tr><td class="sm">${t('wp_sec')}</td><td class="n sm">${t('wp_rate')}</td><td class="n sm">${t('wp_ours')}</td><td class="n sm">${t('wp_hc')}</td><td class="n sm">${t('wp_vol')}</td></tr>`;
    bd.innerHTML = `<label class="go" style="display:block;text-align:center;cursor:pointer">⬆ ${t('wp_upload')}<input type="file" id="zqm-wpf" accept=".pdf,.xlsx,.xls,.csv,.json" style="display:none"></label>
      <div class="sm" id="zqm-wpmsg" style="margin:6px 0">${esc(wpMsg)}</div>
      ${FLOWSTATE.length ? `<div class="zqm-card"><h4>📊 ${t('flow_goal')} · ${esc(PAGE)}</h4>${FLOWSTATE.map(st => flowHTML(st, true) + `<div class="zqm-row" style="margin:6px 0 10px"><div><label>${t('our_vol')} (${t('hc_plan')} ${fN(st.planVol)})</label><input type="number" class="zqm-vov" data-s="${esc(st.name)}" min="0" step="1" value="${st.ourVol || ''}" placeholder="${esc(fN(st.planVol))}"></div><div><label>${t('hc_over')}</label><input type="number" class="zqm-hco" data-f="${esc(st.f.id)}" min="0" step="1" value="${st.hcO || ''}" placeholder="${st.hcCount}"></div></div><div class="sm">${t('counted')}: ${esc(st.secNames.join(', ') || '—')}</div>`).join('')}<div class="sm" style="margin-top:6px">ℹ️ ${t('per_aa_hint')}</div></div>` : ''}
      <div class="zqm-card"><h4>📅 ${t('wp_shift')}: ${esc(lbl)}<span>${N.wp ? esc(N.wp.plan.week + ' · ' + WH) : ''}</span></h4>
      ${N.wp ? `<table>${head}${mine.concat(other).map(tr).join('')}</table><div class="sm" style="margin-top:6px">✏️ ${t('wp_ours_hint')}</div>` : `<div class="sm">${t('wp_none')}</div>`}</div>
      ${wpIndex().length ? `<div class="zqm-card"><h4>${t('wp_weeks')}</h4><table>${wpIndex().map(e => `<tr><td><b>${esc(e.week)}</b> <span class="sm">${esc(e.file || '')}</span><br><span class="sm">${esc(String(e.from).replace(/^[DN]_/, ''))} → ${esc(String(e.to).replace(/^[DN]_/, ''))}</span></td><td class="n"><button class="mini" data-wpdel="${esc(e.id)}">🗑 ${t('wp_del')}</button></td></tr>`).join('')}</table></div>` : ''}
      <label>${t('wp_map')}</label><textarea id="zqm-wpmap" style="min-height:90px">${esc(CFG.wpMap != null ? CFG.wpMap : DEF_MAP)}</textarea>
      <div style="text-align:right;margin-top:6px"><button class="mini" data-a="wpmapsave">${t('save')}</button> <button class="mini" data-a="wpmapreset">${t('reset')}</button></div>`;
  }
  async function wpUpload(file) {
    if (!file) return; wpMsg = t('wp_reading'); paintPlan($('#zqm-bd'));
    try {
      const plan = wpSave(await readPlanFile(file));
      const cc = plan.cols.filter(x => x.date);
      wpMsg = `✅ ${t('wp_saved')}: ${plan.week} · ${plan.cols.length} ${CFG.lang === 'es' ? 'turnos' : 'shifts'}${cc.length ? ' (' + cc[0].date + ' → ' + cc[cc.length - 1].date + ')' : ''} · ${Object.keys(plan.sections).filter(k => k !== 'HEADCOUNT').length} ${CFG.lang === 'es' ? 'procesos' : 'processes'}`;
    } catch (e) { console.error('[ZQM] plan upload', e); wpMsg = '⚠ ' + ((e && e.message) || e); }
    build(); decorate(); if (CFG.tab === 'plan') paintPlan($('#zqm-bd')); paintStatus();
  }

  // ---- Move tab ----
  async function paintMove(bd) {
    bd.innerHTML = `<label>${t('who')}</label><input type="text" id="zqm-who" autocomplete="off" placeholder="login / badge">
      <div class="info" id="zqm-info"></div>
      <div class="zqm-row"><div><label>${t('to_area')}</label><select id="zqm-area"></select></div></div>
      <label>${t('to_path')}</label><select id="zqm-zone"></select>
      <div class="chk"><input type="checkbox" id="zqm-open" ${CFG.openOnly ? 'checked' : ''}><span>${t('open_only')}</span></div>
      ${CFG.recent.length ? `<label>${t('recent')}</label><div class="chips">${CFG.recent.map((r, i) => `<span class="chip" data-rec="${i}">${esc(r.areaName)} › ${esc(r.zone)}</span>`).join('')}</div>` : ''}
      <div class="chk"><input type="checkbox" id="zqm-skip" ${CFG.skipConflict ? 'checked' : ''}><span>${t('skip_conf')}</span></div>
      <button class="go" id="zqm-go">⇄ ${t('btn_move')}</button>
      <div class="out" id="zqm-out"></div>`;
    try {
      const list = await areas(), sel = $('#zqm-area'); if (!sel) return;
      const groups = {}; list.forEach(a => (groups[a.deptName] = groups[a.deptName] || []).push(a));
      const def = CFG.lastDest ? CFG.lastDest.dept + '/' + CFG.lastDest.area : (list.find(a => a.dept === D && a.area !== A) || list[0] || {}).dept + '/' + (list.find(a => a.dept === D && a.area !== A) || list[0] || {}).area;
      sel.innerHTML = Object.entries(groups).map(([g, l]) => `<optgroup label="${esc(g)}">${l.map(a => `<option value="${esc(a.dept + '/' + a.area)}" ${a.dept + '/' + a.area === def ? 'selected' : ''}>${esc(a.name)}${a.dept === D && a.area === A ? ' (this page)' : ''}</option>`).join('')}</optgroup>`).join('');
      await fillZones();
    } catch (e) { $('#zqm-out').innerHTML = `<div class="bad">${esc(e.message)}</div>`; }
  }
  async function fillZones(want) { try { await fillZones0(want); } catch (e) { console.warn('[TLC1/QYY7 ZoneRa] paths', e); const s = $('#zqm-zone'); if (s) s.innerHTML = `<option disabled>⚠ ${esc(e.message || e)}</option>`; } }
  async function fillZones0(want) {
    const sel = $('#zqm-area'), zs = $('#zqm-zone'); if (!sel || !zs) return;
    const [dept, area] = sel.value.split('/');
    zs.innerHTML = '<option>…</option>';
    const L = await layout(dept, area); let cs = {}; try { cs = await staffing(dept, area, true); } catch (e) {}
    const open = CFG.openOnly, groups = {};
    L.forEach(z => { const n = (cs[z.key] || []).length, cap = z.max || z.planned || 0; if (open && cap && n >= cap) return; (groups[z.section] = groups[z.section] || []).push({ z, n, cap }); });
    want = want || (CFG.lastDest && CFG.lastDest.dept === dept && CFG.lastDest.area === area ? CFG.lastDest.section + '|' + CFG.lastDest.zone : '');
    zs.innerHTML = `<option value="">—</option>` + Object.entries(groups).map(([s, l]) => `<optgroup label="${esc(s)}">${l.map(({ z, n, cap }) => `<option value="${esc(z.section + '|' + z.zone)}" ${!z.avail ? 'disabled' : ''} ${want === z.section + '|' + z.zone ? 'selected' : ''}>${esc(z.zone)} · ${n}/${cap || '–'}${cap && n >= cap ? ' ●' : ''}</option>`).join('')}</optgroup>`).join('');
  }
  function destFromUI() {
    const a = $('#zqm-area').value, z = $('#zqm-zone').value; if (!a || !z) return null;
    const [dept, area] = a.split('/'), [section, zone] = z.split('|'), ar = (AREAS || []).find(x => x.dept === dept && x.area === area);
    return { dept, area, areaName: ar ? ar.name : area, section, zone };
  }
  let whoT = null;
  async function lookupWho() {
    const v = ($('#zqm-who') || {}).value || '', info = $('#zqm-info'); if (!info) return;
    const toks = v.split(/[\s,;]+/).filter(Boolean);
    if (!toks.length) { info.innerHTML = ''; return; }
    info.textContent = '…';
    try {
      const where = await scanAll(false), lines = [];
      for (const q of toks.slice(0, 8)) {
        const l = await search(q);
        if (!l.length) { lines.push(`<span class="bad">${esc(q)}: ${t('not_found')}</span>`); continue; }
        for (const a of l) {
          const w = where[String(a.user_id).toLowerCase()]; let wz = '';
          if (w) { const z = await zoneOf(w.dept, w.area, w.key); wz = `${esc(w.areaName)} › ${esc(z.zone)}`; } else wz = t('not_staffed');
          const r = rateFor(a.employee_id);
          lines.push(`<b>${esc(a.employee_fname || a.user_id)}</b> <span class="sm">(${esc(a.user_id)})</span> · ${t('now_in')}: ${wz}${r ? ` · ${r.rate > 0 ? `<b>${fmt(r.rate)}</b> ${esc(mLabel(r.metric))}${r.goal > 0 ? ` (${Math.round(r.rate / r.goal * 100)}% ${t('of_goal')})` : ''}` : `⏱ ${fmt(r.hours, 1)}${t('hrs')}`} <span class="sm">${esc(r.fn || r.proc)}</span>` : ''}`);
        }
      }
      if (toks.length > 8) lines.push(`+${toks.length - 8}`);
      info.innerHTML = lines.join('<br>');
    } catch (e) { info.textContent = e.message; }
  }
  async function doMove() { try { await doMove0(); } catch (e) { console.warn('[TLC1/QYY7 ZoneRa] move', e); const o = $('#zqm-out'); if (o) o.innerHTML = `<div class="bad">${esc(e.message || e)}</div>`; const g = $('#zqm-go'); if (g) { g.disabled = false; g.textContent = '⇄ ' + t('btn_move'); } } }
  async function doMove0() {
    const who = ($('#zqm-who') || {}).value || '', out = $('#zqm-out'), go = $('#zqm-go');
    if (!who.trim()) { out.innerHTML = `<div class="bad">${t('type_who')}</div>`; return; }
    const d = destFromUI(); if (!d) { out.innerHTML = `<div class="bad">${t('pick_path')}</div>`; return; }
    go.disabled = true; go.textContent = t('moving');
    const res = await moveMany(who, d);
    CFG.lastDest = d; CFG.recent = [d].concat(CFG.recent.filter(r => !(r.dept === d.dept && r.area === d.area && r.zone === d.zone))).slice(0, 6); save();
    await paintMove($('#zqm-bd'));
    const o = $('#zqm-out'); if (o) o.innerHTML = res.map(r => `<div class="${r.ok ? '' : 'bad'}">${esc(r.msg)}</div>`).join('');
    const w = $('#zqm-who'); if (w) w.focus();
  }
  function prefill(login) {
    CFG.open = true; CFG.tab = 'move'; save(); shell();
    setTimeout(() => { const w = $('#zqm-who'); if (w) { w.value = login; lookupWho(); const z = $('#zqm-zone'); if (z) z.focus(); } }, 300);
  }

  // ---- Top tab ----
  let topAll = false, topWhere = {};
  async function paintTop(bd) {
    if (!RATES) { bd.innerHTML = `<div class="sm">${RSTATE.busy ? t('loading') : t('no_rates')}</div><button class="go" data-a="refresh">↻ ${t('refresh')}</button>`; return; }
    Object.values(RATES.fns).forEach(f => { if (f.goalSrc === 'manual') return; const fl = flowFor({ proc: f.proc, metric: f.metric }); if (fl) { f.goal = fl.perAA; f.goalSrc = 'hc'; } });
    const keys = Object.keys(RATES.fns).filter(k => RATES.fns[k].ranked.length).sort((a, b) => RATES.fns[b].count - RATES.fns[a].count);
    const row = (e, i, f) => { const login = EMP2LOGIN[e.id] || '', w = topWhere[login];
      return `<tr><td>${medal(i)}</td><td>${esc(fmtName(e.name))}${login ? ` <span class="sm">${esc(login)}</span>` : ''}${w ? `<br><span class="sm">${esc(w)}</span>` : ''}</td><td class="n"><b>${fmt(e.rate)}</b> <span class="sm">${esc(mShort(f.metric))}</span>${f.goal ? `<br><span class="sm" style="color:${e.rate / f.goal >= .95 ? '#32d74b' : e.rate / f.goal >= .85 ? '#ffd60a' : '#ff6b6b'}">${Math.round(e.rate / f.goal * 100)}%</span>` : ''}</td><td class="n sm">${fmt(e.hours, 1)}${t('hrs')}</td><td class="n">${login ? `<button class="mini" data-mv="${esc(login)}" title="${t('move_this')}">⇄</button>` : ''}</td></tr>`; };
    bd.innerHTML = `<div class="chk"><input type="checkbox" id="zqm-all" ${topAll ? 'checked' : ''}><span>${t('show_all')}</span><span style="flex:1"></span><button class="mini" data-a="refresh">↻ ${t('refresh')}</button></div><div style="margin-top:8px"></div>` +
      (keys.length ? keys.map(k => { const f = RATES.fns[k], l = topAll ? f.ranked : f.ranked.slice(0, CFG.topN);
        return `<div class="zqm-card"><h4>${esc(f.fn || f.proc)}<span>${esc(f.fn ? f.proc : '')} · ${f.ranked.length} AA</span></h4>
          <div class="sm" style="margin:-2px 0 4px">🎯 ${t('goal')}: <input type="number" class="zqm-fgoal" data-k="${esc(k)}" step="0.1" min="0" value="${esc(((CFG.fgoals || {})[PK] || {})[k] || '')}" placeholder="${f.goal && f.goalSrc !== 'manual' ? esc(fmt(f.goal)) : '—'}" style="width:90px;padding:2px 4px;font-size:11px;display:inline-block"> ${f.goal ? `<b>${fmt(f.goal)}</b> ${esc(mShort(f.metric))} · ${srcLbl(f.goalSrc)}` : ''}</div>
          <div class="sm" style="margin:-2px 0 4px">${t('rate_by')}: <select class="zqm-met" data-k="${esc(k)}" style="width:auto;padding:2px 4px;font-size:11px">${f.metrics.map(m => `<option value="${esc(m)}" ${m === f.metric ? 'selected' : ''}>${esc(mLabel(m))}${m === f.metric && f.auto ? ' (auto)' : ''}</option>`).join('')}</select></div>
          <table>${l.map((e, i) => row(e, i, f)).join('')}</table></div>`; }).join('') : `<div class="sm">${t('no_rates')}</div>`) +
      ((RATES.errs || []).length ? `<div class="sm" style="margin-top:6px">⚠ ${t('errors')}: ${esc(RATES.errs.join(' · '))}</div>` : '');
    // fill "where now" once
    if (!Object.keys(topWhere).length) {
      try { const wm = await scanAll(false), tmp = {}; for (const [l, w] of Object.entries(wm)) { const i = w.key.indexOf('_'); tmp[l] = w.areaName + ' › ' + w.key.slice(i + 1); } topWhere = tmp; if (CFG.tab === 'top') paintTop($('#zqm-bd')); } catch (e) {}
    }
  }

  // ---- Log tab ----
  function paintLog(bd) {
    LOG = store.get('zqm_log_' + dayKey(), LOG);
    if (!LOG.length) { bd.innerHTML = `<div class="sm">${t('no_moves')}</div>`; return; }
    bd.innerHTML = `<div style="text-align:right;margin-bottom:6px"><button class="mini" data-a="copylog">📋 ${t('copy')}</button></div><table>` + LOG.map((e, i) =>
      `<tr><td class="sm">${hm(new Date(e.t))}</td><td><b>${esc(e.name)}</b> <span class="sm">${esc(e.login)}</span><br><span class="sm">${e.from ? esc(e.from.areaName + ' › ' + e.from.zone) : t('available')} → ${esc(e.to.areaName + ' › ' + e.to.zone)}</span></td><td class="n">${e.undone ? '↩️' : `<button class="mini" data-undo="${i}">${t('undo')}</button>`}</td></tr>`).join('') + '</table><div class="out" id="zqm-out"></div>';
  }
  const logText = () => LOG.slice().reverse().map(e => `${hm(new Date(e.t))} ${e.name} (${e.login}): ${e.from ? e.from.areaName + ' > ' + e.from.zone : t('available')} -> ${e.to.areaName} > ${e.to.zone}${e.undone ? ' (undo)' : ''}`).join('\n');

  // ---- Settings tab ----
  function paintSet(bd) {
    bd.innerHTML = `<div class="zqm-row"><div><label>${t('lang')}</label><select id="zqs-lang"><option value="en" ${CFG.lang === 'en' ? 'selected' : ''}>English</option><option value="es" ${CFG.lang === 'es' ? 'selected' : ''}>Español</option></select></div>
      <div><label>${t('topn')}</label><input type="number" id="zqs-topn" min="1" max="10" value="${CFG.topN}"></div><div><label>${t('minh')}</label><input type="number" id="zqs-minh" step="0.25" min="0" value="${CFG.minHours}"></div></div>
      <div class="chk"><input type="checkbox" id="zqs-badges" ${CFG.showBadges ? 'checked' : ''}><span>${t('badges')}</span></div>
      <div class="chk"><input type="checkbox" id="zqs-sectop" ${CFG.showSectionTop ? 'checked' : ''}><span>${t('sectop')}</span></div>
      <label>${t('shifts')}</label><div class="zqm-row"><div><span class="sm">${t('day')}</span><input type="text" id="zqs-day" value="${esc(CFG.shifts.day.join('-'))}"></div><div><span class="sm">${t('night')}</span><input type="text" id="zqs-night" value="${esc(CFG.shifts.night.join('-'))}"></div></div>
      <label>${t('procs')} — ${esc(PK.toUpperCase())}</label><textarea id="zqs-procs">${esc(procText())}</textarea>
      <label>${t('rate_cfg')} — ${esc(WH)}</label><textarea id="zqs-ratecfg" style="min-height:70px">${esc(rateCfgText())}</textarea>
      <div class="zqm-row" style="margin-top:8px"><button class="mini" data-a="reset">${t('reset')}</button><button class="go" style="margin:0" data-a="saveset">${t('save')}</button></div>
      <div class="sm" style="margin-top:8px">v${VER} · Justice Menyah (jmenyah)</div><div class="out" id="zqm-out"></div>`;
  }
  function saveSet() {
    const g = id => $('#' + id);
    CFG.lang = g('zqs-lang').value; CFG.topN = Math.max(1, Math.min(10, +g('zqs-topn').value || 3)); CFG.minHours = Math.max(0, +g('zqs-minh').value || 0);
    CFG.showBadges = g('zqs-badges').checked; CFG.showSectionTop = g('zqs-sectop').checked; 
    const sp = v => { const m = String(v).match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/); return m ? [m[1], m[2]] : null; };
    CFG.shifts.day = sp(g('zqs-day').value) || CFG.shifts.day; CFG.shifts.night = sp(g('zqs-night').value) || CFG.shifts.night;
    const pv = g('zqs-procs').value.trim(); CFG.procs2 = CFG.procs2 || {}; CFG.procs2[PK] = pv;
    const rv = g('zqs-ratecfg').value.trim(); CFG.rateCfg = CFG.rateCfg || {}; CFG.rateCfg[WH] = rv;
    save(); build(); shell(); decorate(); loadRates(true);
  }

  /* ---------- events ---------- */
  root.addEventListener('click', e => { onPanelClick(e).catch(er => console.warn('[TLC1/QYY7 ZoneRa] click', er)); });
  async function onPanelClick(e) {
    const tb = e.target.closest('[data-tab]'); if (tb) { CFG.tab = tb.dataset.tab; CFG.open = true; save(); shell(); return; }
    const a = e.target.closest('[data-a]'); const act = a && a.dataset.a;
    if (act === 'upd') { e.preventDefault(); e.stopPropagation(); if (UPD) window.open(UPD.url, '_blank'); else checkUpd(true); return; }
    if (act === 'min') { CFG.open = !CFG.open; save(); shell(); placeRoot(); return; }
    if (act === 'zin' || act === 'zout') { const z = Math.round(((CFG.zoom || 1) + (act === 'zin' ? 0.1 : -0.1)) * 10) / 10; CFG.zoom = Math.max(0.7, Math.min(1.8, z));
      if (CFG.size) CFG.size = { w: Math.round(CFG.size.w * (act === 'zin' ? 1.1 : 0.9)), h: Math.round(CFG.size.h * (act === 'zin' ? 1.1 : 0.9)) }; save(); shell(); placeRoot(); return; }
    if (act === 'home') { CFG.pos = null; CFG.size = null; CFG.zoom = 1; save(); shell(); placeRoot(); return; }
    if (act === 'refresh') { loadRates(true); return; }
    if (act === 'saveset') { saveSet(); return; }
    if (act === 'wpmapsave') { CFG.wpMap = $('#zqm-wpmap').value; save(); build(); decorate(); paintPlan($('#zqm-bd')); return; }
    if (act === 'wpmapreset') { CFG.wpMap = null; save(); build(); decorate(); paintPlan($('#zqm-bd')); return; }
    const wd = e.target.closest('[data-wpdel]'); if (wd) { if (W.confirm(t('wp_del') + ' ' + wd.dataset.wpdel + '?')) { wpDelete(wd.dataset.wpdel); build(); decorate(); paintPlan($('#zqm-bd')); } return; }
    if (act === 'reset') { if (CFG.procs2) delete CFG.procs2[PK]; if (CFG.rateCfg) delete CFG.rateCfg[WH]; save(); paintSet($('#zqm-bd')); return; }
    if (act === 'copylog') { try { await navigator.clipboard.writeText(logText()); a.textContent = '✓ ' + t('copied'); } catch (er) { W.prompt('', logText()); } return; }
    if (e.target.id === 'zqm-go') { doMove(); return; }
    const rec = e.target.closest('[data-rec]'); if (rec) { const r = CFG.recent[+rec.dataset.rec]; if (r) { $('#zqm-area').value = r.dept + '/' + r.area; await fillZones(r.section + '|' + r.zone); } return; }
    const mv = e.target.closest('[data-mv]'); if (mv) { openPop(mv.dataset.mv, document.getElementById(mv.dataset.mv), e); return; }
    const un = e.target.closest('[data-undo]'); if (un) { un.disabled = true; const r = await undo(+un.dataset.undo); paintLog($('#zqm-bd')); const o = $('#zqm-out'); if (o && r) o.innerHTML = `<div class="${r.ok ? '' : 'bad'}">${esc(r.msg)}</div>`; return; }
  }
  root.addEventListener('change', e => {
    if (e.target.id === 'zqm-area') fillZones();
    if (e.target.id === 'zqm-open') { CFG.openOnly = e.target.checked; save(); fillZones(); }
    if (e.target.id === 'zqm-skip') { CFG.skipConflict = e.target.checked; save(); }
    if (e.target.id === 'zqm-all') { topAll = e.target.checked; paintTop($('#zqm-bd')); }
    if (e.target.classList.contains('zqm-vov')) { CFG.volOver = CFG.volOver || {}; const n = parseFloat(e.target.value), k = WH + '|' + e.target.dataset.s; if (n > 0) CFG.volOver[k] = n; else delete CFG.volOver[k]; save(); decorate(); paintPlan($('#zqm-bd')); return; }
    if (e.target.classList.contains('zqm-hco')) { CFG.hcOver = CFG.hcOver || {}; const n = parseInt(e.target.value, 10), k = PK + '|' + e.target.dataset.f; if (n > 0) CFG.hcOver[k] = n; else delete CFG.hcOver[k]; save(); decorate(); paintPlan($('#zqm-bd')); return; }
    if (e.target.id === 'zqm-wpf') { wpUpload(e.target.files && e.target.files[0]); return; }
    if (e.target.classList.contains('zqm-wpg')) { CFG.wpGoal = CFG.wpGoal || {}; const n = parseFloat(e.target.value), k = WH + '|' + e.target.dataset.s; if (n > 0) CFG.wpGoal[k] = n; else delete CFG.wpGoal[k]; save(); build(); decorate(); paintPlan($('#zqm-bd')); return; }
    if (e.target.classList.contains('zqm-fgoal')) { CFG.fgoals = CFG.fgoals || {}; CFG.fgoals[PK] = CFG.fgoals[PK] || {}; const n = parseFloat(e.target.value); if (n > 0) CFG.fgoals[PK][e.target.dataset.k] = n; else delete CFG.fgoals[PK][e.target.dataset.k]; save(); build(); decorate(); paintTop($('#zqm-bd')); }
    if (e.target.classList.contains('zqm-met')) { CFG.metric = CFG.metric || {}; CFG.metric[e.target.dataset.k] = e.target.value; save(); build(); decorate(); paintTop($('#zqm-bd')); }
  });
  root.addEventListener('input', e => { if (e.target.id === 'zqm-who') { clearTimeout(whoT); whoT = setTimeout(lookupWho, 600); } });
  root.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target.id === 'zqm-who' || e.target.id === 'zqm-zone')) { e.preventDefault(); doMove(); } });
  // drag the panel (or the quick pop-up) by its header — mouse or touch
  function dragBy(el, handleSel, onDone) {
    el.addEventListener('pointerdown', e => {
      const hd = e.target.closest(handleSel); if (!hd || !el.contains(hd) || e.target.closest('button,a,select,input')) return;
      const r = el.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      const sx = e.clientX, sy = e.clientY; el._moved = false; el._pos = null;
      const mvf = ev => { if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 4) el._moved = true; if (!el._moved) return;
        const x = Math.max(0, Math.min(innerWidth - 54, ev.clientX - dx)), y = Math.max(0, Math.min(innerHeight - 54, ev.clientY - dy)); Object.assign(el.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' }); el._pos = { x, y }; };
      const up = () => { document.removeEventListener('pointermove', mvf); document.removeEventListener('pointerup', up); if (el._pos) onDone(el._pos); };
      document.addEventListener('pointermove', mvf); document.addEventListener('pointerup', up); e.preventDefault();
    });
  }
  dragBy(root, '.hd', p => { CFG.pos = p; save(); });
  root.addEventListener('click', e => { if (!CFG.open && e.target.closest('.hd.ic') && !e.target.closest('[data-a="upd"]') && !root._moved) { CFG.open = true; save(); shell(); placeRoot(); } });
  root.addEventListener('dblclick', e => { if (e.target.closest('.hd') && !e.target.closest('button')) { CFG.open = !CFG.open; save(); shell(); placeRoot(); } });

  /* ---------- quick pop-up next to the mouse (opens from the blue ⇄ on a card) ---------- */
  let POP = null;
  function closePop() { if (POP) { POP.remove(); POP = null; } document.querySelectorAll('.zqm-picked').forEach(x => x.classList.remove('zqm-picked')); }
  async function openPop(login, card, ev) { try { await openPop0(login, card, ev); } catch (e) { console.warn('[TLC1/QYY7 ZoneRa] pop-up', e); const r = POP && POP.querySelector('#zp-res'); if (r) r.innerHTML = `<span class="bad">${esc(e.message || e)}</span>`; } }
  async function openPop0(login, card, ev) {
    closePop();
    if (card) card.classList.add('zqm-picked');
    const p = PEOPLE[login] || {}, name = p.fname || login;
    POP = document.createElement('div'); POP.id = 'zqm-pop';
    POP.innerHTML = `<div class="ph"><b>⇄ ${esc(name)} <span class="sm">${esc(login)}</span></b><button class="x" data-p="close" title="${esc(t('cancel'))}">×</button></div>
      <div class="pb"><div class="now" id="zp-now">…</div>
      <div class="chips" id="zp-areas"></div>
      <select id="zp-area"></select>
      <div class="now dest" id="zp-dest"></div>
      <input type="text" id="zp-find" placeholder="${esc(t('find_path'))}" autocomplete="off">
      <select id="zp-zone" size="7"></select>
      ${CFG.recent.length ? `<div class="chips">${CFG.recent.map((r, i) => `<span class="chip" data-prec="${i}">${esc(r.areaName)} › ${esc(r.zone)}</span>`).join('')}</div>` : ''}
      <div class="btns"><button class="cn" data-p="close">${t('cancel')}</button><button class="go" id="zp-go">⇄ ${t('btn_move')}</button></div>
      <div class="res" id="zp-res"></div><div class="all" id="zp-all"></div></div>`;
    document.body.appendChild(POP);
    // open right next to the mouse, kept inside the screen
    const W0 = 340, H0 = POP.offsetHeight || 500, mx = ev ? ev.clientX : innerWidth / 2, my = ev ? ev.clientY : innerHeight / 2;
    let x = mx + 14, y = my - 60; if (x + W0 > innerWidth - 8) x = mx - W0 - 14; x = Math.max(8, Math.min(innerWidth - W0 - 8, x)); y = Math.max(8, Math.min(innerHeight - H0 - 8, y));
    Object.assign(POP.style, { left: x + 'px', top: y + 'px' });
    dragBy(POP, '.ph', () => {});
    const q = s => POP && POP.querySelector(s);
    // where the AA is now + rate
    (async () => {
      try {
        const w = (await scanAll(false))[login]; let wz = t('not_staffed');
        if (w) { const z = await zoneOf(w.dept, w.area, w.key); wz = `${esc(w.areaName)} › <b>${esc(z.zone)}</b>`; }
        const r = rateFor(p.empId);
        const cardEl = card; let goal = r ? r.goal : null; const fl = r && r.goalSrc !== 'manual' ? flowFor(r) : null; if (fl) goal = fl.perAA;
        if (r && cardEl) { const sec = cardEl.closest('.section-container'), sn = sec ? clean((sec.querySelector('.section-name') || {}).textContent || '') : '', own = ((CFG.goals || {})[PK] || {})[sn]; if (own > 0) goal = +own; }
        const pc = r && goal > 0 && r.rate > 0 && r.hours >= CFG.minHours ? Math.round(r.rate / goal * 100) : null;
        const rt = r ? (r.rate > 0 && r.hours >= CFG.minHours ? `<b>${fmt(r.rate)}</b> ${esc(mLabel(r.metric))}${goal > 0 ? ` · 🎯 ${fmt(goal)} · <b style="color:${pc >= 95 ? '#32d74b' : pc >= 85 ? '#ffd60a' : '#ff6b6b'}">${pc}%</b>` : ''}${r.rank ? ` · #${r.rank} ${t('rank_of')} ${r.of}` : ''}` : `⏱ ${fmt(r.hours, 1)}${t('hrs')}`) + ` <span class="sm">${esc(r.fn || r.proc)} · ${esc(PAGE)}</span>` : `<span class="sm">${t('no_rate')} (${esc(PAGE)})</span>`;
        if (q('#zp-now')) q('#zp-now').innerHTML = `${t('now_in')}: ${wz}<br>${rt}`;
      } catch (e) { if (q('#zp-now')) q('#zp-now').textContent = e.message; }
    })();
    // areas + paths
    const list = await areas(); if (!POP) return;
    const groups = {}; list.forEach(a => (groups[a.deptName] = groups[a.deptName] || []).push(a));
    const df = CFG.lastDest || list.find(a => a.dept === D && a.area !== A) || list[0] || {};
    q('#zp-area').innerHTML = Object.entries(groups).map(([g, l]) => `<optgroup label="${esc(g)}">${l.map(a => `<option value="${esc(a.dept + '/' + a.area)}" ${a.dept === df.dept && a.area === df.area ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</optgroup>`).join('');
    const qa = list.filter(a => !(a.dept === D && a.area === A));
    q('#zp-areas').innerHTML = qa.map(a => `<span class="chip ar${a.dept === df.dept && a.area === df.area ? ' on' : ''}" data-parea="${esc(a.dept + '/' + a.area)}">${esc(a.name)}</span>`).join('');
    popAllRates(); popAreaRate();
    await popZones(CFG.lastDest ? CFG.lastDest.section + '|' + CFG.lastDest.zone : '');
    const f = q('#zp-find'); if (f) f.focus();
  }

  // ---- rates of other areas (e.g. Pick while you are on Sort): loaded only when you pick that area in the pop-up, kept 10 min ----
  const areaRaw = pk => { if (pk === PK && RAW) return RAW; const c = store.get('zqm_raw_' + pk, null); return c && c.key === shiftWin().key ? c : null; };
  const AREA_BUSY = {};
  async function ensureArea(pk) {
    if (pk === PK) return RAW;
    const w = shiftWin(), bucket = Math.floor(Date.now() / 6e5), c = store.get('zqm_raw_' + pk, null);
    if (c && c.key === w.key && (c.bucket === bucket || c.abucket === bucket)) return c;
    if (AREA_BUSY[pk]) return AREA_BUSY[pk];
    const procs = procListFor(pk); if (!procs.length) return c && c.key === w.key ? c : null;
    AREA_BUSY[pk] = (async () => {
      const fns = {}, errs = [];
      await Promise.all(procs.map(async pr => {
        try {
          const r = parseFR(await getText(frURL(pr.id, w.start, w.end)));
          (r.emps || []).forEach(e => { if (!(e.hours > 0) && !((e.units || 0) + (e.cases || 0) + (e.jobs || 0) + (e.pallets || 0) > 0)) return; const fn = e.fn && e.fn !== '—' ? e.fn : ''; const k = pr.name + (fn ? ' › ' + fn : '');
            (fns[k] = fns[k] || { proc: pr.name, fn, list: [] }).list.push({ id: String(e.id), name: e.name, hours: e.hours, units: e.units || 0, cases: e.cases || 0, jobs: e.jobs || 0, pallets: e.pallets || 0, acts: e.acts || null }); });
        } catch (err) { errs.push(pr.name + ': ' + err.message); }
      }));
      const out = { key: w.key, bucket: -1, abucket: bucket, ts: Date.now(), win: { start: +w.start, end: +w.end, type: w.type }, errs, fns, plans: (c && c.key === w.key && c.plans) || {} };
      if (Object.keys(fns).length || !c) store.set('zqm_raw_' + pk, out);
      return Object.keys(fns).length ? out : (c && c.key === w.key ? c : out);
    })();
    try { return await AREA_BUSY[pk]; } finally { delete AREA_BUSY[pk]; }
  }
  // one AA's rates in one area (same rate settings as the page)
  function aaRows(emp, raw) {
    const out = []; if (!raw || !emp) return out;
    Object.entries(raw.fns || {}).forEach(([k, f]) => {
      const e = f.list.find(x => String(x.id) === String(emp)); if (!e) return;
      const ms = metricsOf(f.list), user = (CFG.metric || {})[k];
      const metric = (user && ms.indexOf(user) >= 0) ? user : (cfgMetric(f.proc, ms) || autoMetric(f.fn || f.proc, f.list));
      const rc = rateCfg(f.proc), ownG = ((CFG.fgoals || {})[PK] || {})[k];
      const goal = ownG > 0 ? +ownG : rc && rc.m === metric && rc.plan > 0 ? rc.plan : null;
      out.push({ k, proc: f.proc, fn: f.fn, metric: metric || 'HRS', rate: metric && e.hours > 0 ? rateOf(e, metric) : 0, hours: e.hours || 0, qty: metric ? qtyOf(e, metric) : 0, goal });
    });
    return out.sort((a, b) => b.hours - a.hours);
  }
  function aaLine(r, areaName) {
    const pc = r.goal > 0 && r.rate > 0 && r.hours >= CFG.minHours ? Math.round(r.rate / r.goal * 100) : null;
    const col = pc == null ? '#aab4c5' : pc >= 95 ? '#32d74b' : pc >= 85 ? '#ffd60a' : '#ff6b6b';
    const rt = r.rate > 0 && r.hours >= CFG.minHours ? `<b>${fmt(r.rate)}</b> ${esc(mShort(r.metric))}` : (r.qty > 0 ? `⏱ ${fmt(r.hours, 1)}${t('hrs')} · ${Math.round(r.qty).toLocaleString('en-US')}` : `⏱ ${fmt(r.hours, 1)}${t('hrs')}`);
    return `<div class="ar"><span>${areaName ? `<b>${esc(areaName)}</b> · ` : ''}${esc(r.fn || r.proc)}</span><span>${rt}${pc != null ? ` · <b style="color:${col}">${pc}%</b>` : ''}${r.goal > 0 ? ` <small>🎯${fmt(r.goal)}</small>` : ''} <small>${fmt(r.hours, 1)}${t('hrs')}</small></span></div>`;
  }
  function popAllRates() {
    if (!POP) return; const el = POP.querySelector('#zp-all'), login = POP.querySelector('.ph .sm').textContent, emp = (PEOPLE[login] || {}).empId; if (!el) return;
    const lines = []; (AREAS || []).forEach(a => { const pk = a.dept + '/' + a.area; aaRows(emp, areaRaw(pk)).forEach(r => lines.push(aaLine(r, a.name))); });
    el.innerHTML = lines.length ? `<div class="sm">${t('rates_shift')}</div>${lines.join('')}` : `<div class="sm">${t('rates_shift')}: —</div>`;
  }
  async function popAreaRate() {
    if (!POP) return; const el = POP.querySelector('#zp-dest'); if (!el) return;
    const pk = POP.querySelector('#zp-area').value, a = (AREAS || []).find(x => x.dept + '/' + x.area === pk), login = POP.querySelector('.ph .sm').textContent, emp = (PEOPLE[login] || {}).empId;
    if (!emp) { el.innerHTML = ''; return; }
    if (!procListFor(pk).length) { el.innerHTML = `<span class="sm">${esc(a ? a.name : pk)}: ${t('no_procs_area')}</span>`; return; }
    el.innerHTML = `<span class="sm">${esc(a ? a.name : pk)}: ${t('loading_area')}</span>`;
    try {
      const raw = await ensureArea(pk); if (!POP || POP.querySelector('#zp-area').value !== pk) return;
      const rows = aaRows(emp, raw);
      el.innerHTML = rows.length ? rows.map(r => aaLine(r, a ? a.name : pk)).join('') : `<span class="sm">${esc(a ? a.name : pk)}: ${t('no_area_hrs')}</span>`;
    } catch (e) { el.innerHTML = `<span class="bad">${esc(e.message || e)}</span>`; }
    popAllRates();
  }
  async function popZones(want) { try { await popZones0(want); } catch (e) { console.warn('[TLC1/QYY7 ZoneRa] paths', e); const s = POP && POP.querySelector('#zp-zone'); if (s) s.innerHTML = `<option disabled>⚠ ${esc(e.message || e)}</option>`; } }
  async function popZones0(want) {
    if (!POP) return; const q = s => POP.querySelector(s), sel = q('#zp-zone'), [dept, area] = q('#zp-area').value.split('/');
    sel.innerHTML = '<option disabled>…</option>';
    const L = await layout(dept, area); let cs = {}; try { cs = await staffing(dept, area, true); } catch (e) {}
    if (!POP) return;
    const find = (q('#zp-find').value || '').toLowerCase().replace(/\s+/g, ''), groups = {};
    L.forEach(z => { if (find && !(z.zone + z.section).toLowerCase().replace(/\s+/g, '').includes(find)) return; if (CFG.openOnly) { const n = (cs[z.key] || []).length, cap = z.max || z.planned || 0; if (cap && n >= cap) return; }
      (groups[z.section] = groups[z.section] || []).push(z); });
    sel.innerHTML = Object.entries(groups).map(([s, l]) => `<optgroup label="${esc(s)}">${l.map(z => { const n = (cs[z.key] || []).length, cap = z.max || z.planned || 0;
      return `<option value="${esc(z.section + '|' + z.zone)}" ${!z.avail ? 'disabled' : ''} ${want === z.section + '|' + z.zone ? 'selected' : ''}>${esc(z.zone)} · ${n}/${cap || '–'}${cap && n >= cap ? ' ●' : ''}</option>`; }).join('')}</optgroup>`).join('') || `<option disabled>—</option>`;
    if (!sel.value) { const first = [...sel.options].find(o => !o.disabled); if (first && find) first.selected = true; }
  }
  async function popMove() { try { await popMove0(); } catch (e) { console.warn('[TLC1/QYY7 ZoneRa] move', e); const r = POP && POP.querySelector('#zp-res'); if (r) r.innerHTML = `<span class="bad">${esc(e.message || e)}</span>`; const g = POP && POP.querySelector('#zp-go'); if (g) { g.disabled = false; g.textContent = '⇄ ' + t('btn_move'); } } }
  async function popMove0() {
    if (!POP) return; const q = s => POP.querySelector(s), go = q('#zp-go'), res = q('#zp-res');
    const a = q('#zp-area').value, z = q('#zp-zone').value; if (!z) { res.innerHTML = `<span class="bad">${t('pick_path')}</span>`; return; }
    const [dept, area] = a.split('/'), [section, zone] = z.split('|'), ar = (AREAS || []).find(x => x.dept === dept && x.area === area);
    const d = { dept, area, areaName: ar ? ar.name : area, section, zone }, login = POP.querySelector('.ph .sm').textContent;
    go.disabled = true; go.textContent = t('moving');
    const out = await moveMany(login, d);
    CFG.lastDest = d; CFG.recent = [d].concat(CFG.recent.filter(r => !(r.dept === d.dept && r.area === d.area && r.zone === d.zone))).slice(0, 6); save();
    if (!POP) return;
    res.innerHTML = out.map(r => `<div class="${r.ok ? '' : 'bad'}">${esc(r.msg)}</div>`).join('');
    go.disabled = false; go.textContent = '⇄ ' + t('btn_move');
    if (out.every(r => r.ok)) setTimeout(closePop, 1600);
    if (CFG.tab === 'log') paintTab();
  }
  document.addEventListener('click', e => {
    if (!POP) return;
    if (!POP.contains(e.target)) { if (!e.target.closest('.zqm-mv')) closePop(); return; }
    if (e.target.closest('[data-p="close"]')) { closePop(); return; }
    if (e.target.id === 'zp-go') { popMove(); return; }
    const pa = e.target.closest('[data-parea]'); if (pa) { const sel = POP.querySelector('#zp-area'); sel.value = pa.dataset.parea; POP.querySelectorAll('[data-parea]').forEach(x => x.classList.toggle('on', x === pa)); POP.querySelector('#zp-find').value = ''; popZones(); popAreaRate(); const f = POP.querySelector('#zp-find'); if (f) f.focus(); return; }
    const ch = e.target.closest('[data-prec]'); if (ch) { const r = CFG.recent[+ch.dataset.prec]; if (r) { POP.querySelector('#zp-area').value = r.dept + '/' + r.area; POP.querySelector('#zp-find').value = ''; popZones(r.section + '|' + r.zone).then(() => { const g = POP && POP.querySelector('#zp-go'); if (g) g.focus(); }); popAreaRate(); } }
  }, true);
  document.addEventListener('change', e => { if (POP && e.target.id === 'zp-area') { POP.querySelector('#zp-find').value = ''; POP.querySelectorAll('[data-parea]').forEach(x => x.classList.toggle('on', x.dataset.parea === e.target.value)); popZones(); popAreaRate(); } });
  let fT = null;
  document.addEventListener('input', e => { if (POP && e.target.id === 'zp-find') { clearTimeout(fT); fT = setTimeout(() => popZones(), 200); } });
  document.addEventListener('dblclick', e => { if (POP && e.target.closest('#zp-zone option')) popMove(); });
  document.addEventListener('keydown', e => {
    if (!POP) return;
    if (e.key === 'Escape') { closePop(); return; }
    if (e.key === 'Enter' && POP.contains(e.target)) { e.preventDefault(); popMove(); return; }
    if (e.key === 'ArrowDown' && e.target.id === 'zp-find') { e.preventDefault(); const s = POP.querySelector('#zp-zone'); s.focus(); if (!s.value) { const o = [...s.options].find(o => !o.disabled); if (o) o.selected = true; } }
  }, true);

  if (CFG.tab === 'plan') CFG.tab = 'move';
  /* ---------- start ---------- */
  try { shell(); placeRoot(); } catch (e) { console.warn('[TLC1/QYY7 ZoneRa] start', e); }
  setTimeout(() => checkUpd(false), 4000); setInterval(() => checkUpd(false), 30 * 60000);
  let moT = null;
  new MutationObserver(muts => { if (muts.every(m => root.contains(m.target) || (POP && POP.contains(m.target)) || (m.target.closest && m.target.closest('.zqm-rate,.zqm-goal,.zqm-sectop,#zqm-flowbar')))) return; clearTimeout(moT); moT = setTimeout(decorate, 400); }).observe(document.body, { childList: true, subtree: true });
  decorate();
  loadRates(false);
  setInterval(() => { loadRates(false); decorate(); }, 60000);   // checks every minute, reads FCLM every 10 minutes
};
  if (location.hostname !== 'zone-ra.amazon.dev') return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', zoneRa); else zoneRa();
})();
