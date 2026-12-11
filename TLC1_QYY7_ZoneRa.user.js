// ==UserScript==
// @name         TLC1/QYY7 ZoneRa
// @namespace    https://zone-ra.amazon.dev/tlc1-quick-move
// @version      2.1.0
// @description  TLC1/QYY7 ZoneRa by Justice Menyah (jmenyah). One dashboard for TLC1 + QYY7: live Flow charts, IB/OB rates, metrics, OB stages, QYY7 CPT monitor, SSP dock loads (TLC1 + QYY7), attendance, top performers by time block, daily plan and end-of-shift. EN/ES. Weekly plan upload (PDF/Excel/CSV). Auto-fit to screen. FCLM page tools (node switch, intraday, highlighter, 12h). Page-aware: full dashboard on Process Path Rollup, page tools elsewhere. Zone RA: move an AA in one step, rates under each AA, goal per AA by headcount (TLC1/QYY7 ZoneRa).
// @author       Justice Menyah (jmenyah)
// @homepageURL  https://github.com/justicemenyah/TLC1-QYY7-ZoneRa
// @updateURL    https://raw.githubusercontent.com/justicemenyah/TLC1-QYY7-ZoneRa/main/TLC1_QYY7_ZoneRa.user.js
// @downloadURL  https://raw.githubusercontent.com/justicemenyah/TLC1-QYY7-ZoneRa/main/TLC1_QYY7_ZoneRa.user.js
// @supportURL   https://github.com/justicemenyah/TLC1-QYY7-ZoneRa/issues
// @match        https://fclm-portal.amazon.com/*
// @match        https://rodeo-iad.amazon.com/QYY7/*
// @match        https://rodeo*.amazon.com/QYY7/*
// @match        https://rodeo*.amazon.com/*
// @match        https://tlc1-inbound-hub.harmony.a2z.com/*
// @match        https://tlc1-inbound-hub.beta.harmony.a2z.com/*
// @match        https://tlc1-inbound-hub.gamma.harmony.a2z.com/*
// @match        http://localhost:3000/*
// @match        http://localhost:5173/*
// @match        https://tot.aft.amazon.dev/*
// @match        https://trans-logistics.amazon.com/ssp/dock/hrz/ob*
// @match        https://zone-ra.amazon.dev/roster/*
// @require      https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js
// @require      https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js
// @require      https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_listValues
// @grant        GM_info
// @grant        GM_openInTab
// @grant        GM_notification
// @grant        unsafeWindow
// @connect      fclm-portal.amazon.com
// @connect      rodeo-iad.amazon.com
// @connect      picking-console.na.picking.aft.a2z.com
// @connect      trans-logistics.amazon.com
// @connect      badgephotos.corp.amazon.com
// @connect      atoz.amazon.work
// @connect      fcmenu-iad-regionalized.corp.amazon.com
// @connect      zone-ra.amazon.dev
// @connect      qi-fcresearch-na.corp.amazon.com
// @connect      rno-tools.corp.amazon.com
// @connect      stem-na.corp.amazon.com
// @connect      prod-na.us-east-1.idx-website.aft.amazon.dev
// @connect      ib-dock-tracker.beta.harmony.a2z.com
// @connect      rxd-mx.beta.harmony.a2z.com
// @connect      tlc1-flow.beta.harmony.a2z.com
// @connect      tlc1-inbound-hub.harmony.a2z.com
// @connect      eligibility.us-east-1-prod.picking.aft.amazon.dev
// @connect      consolidation-portal-iad.iad.proxy.amazon.com
// @connect      routing-dashboard-tlc1.beta.harmony.a2z.com
// @connect      routing-tool-iad.aka.amazon.com
// @connect      qifcr.na.aftx.amazonoperations.app
// @connect      fc-inbound-transshipment-portal-prod-na.iad.proxy.amazon.com
// @connect      afttransshipmenthub-na.aka.amazon.com
// @connect      transshipmenthub.na.aftx.amazonoperations.app
// @connect      menu.na.aft.amazonoperations.app
// @connect      oidc.prod.na.maask.amazonoperations.com
// @connect      prod.us-east-1.federated-auth.aft.a2z.com
// @connect      api.inbound-flow.na.prod.fmc.aft.amazon.dev
// @connect      aft-moveapp-iad-iad.iad.proxy.amazon.com
// @connect      fans-iad.amazon.com
// @connect      cdnjs.cloudflare.com
// @connect      hooks.slack.com
// @connect      internal-cdn.amazon.com
// @connect      phonetool.amazon.com
// @connect      ekarulf.corp.amazon.com
// @connect      sspot.iad.corp.amazon.com
// @connect      raw.githubusercontent.com
// @connect      gist.githubusercontent.com
// @connect      github.com
// @connect      tamarin.aces.amazon.dev
// @run-at       document-start
// @inject-into  page
// ==/UserScript==

(function () {
  'use strict';

  /* =====================================================================
   * 0. ENVIRONMENT
   * ===================================================================== */
  const VERSION = '2.1.0';
  const AUTHOR = 'Justice Menyah';
  const W = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : window;
  const HOST = location.hostname;
  if (HOST === 'zone-ra.amazon.dev') return;   // v1.74: Zone RA pages run the TLC1/QYY7 ZoneRa part (bottom of this file)

  /* =====================================================================
   * 1. INBOUND HUB DATA BRIDGE
   *    On the Inbound Hub pages the script ONLY exposes the bridge and stops.
   * ===================================================================== */
  if (/^tlc1-inbound-hub\./.test(HOST) || HOST === 'localhost') {
    W.__tlc1Helper = {
      version: '1.10.0',
      fetch: function (url, opts) {
        opts = opts || {};
        return new Promise(function (resolve, reject) {
          GM_xmlhttpRequest({
            method: opts.method || 'GET', url: url, headers: opts.headers || {}, data: opts.body || null,
            timeout: opts.timeout || 30000, withCredentials: opts.withCredentials !== false,
            onload: function (res) { resolve({ status: res.status, headers: res.responseHeaders, body: res.responseText, finalUrl: res.finalUrl }); },
            onerror: function (err) { reject(err); },
            ontimeout: function () { reject(new Error('Request timed out')); },
          });
        });
      },
    };
    W.dispatchEvent(new Event('tlc1-helper-ready'));
    return;
  }
  if (window.top !== window.self) return;

  const FCLM = 'https://fclm-portal.amazon.com';
  const FULL_HASH = '#tlc1-command-center', TV_HASH = '#tlc1-command-center-tv';
  const IS_TV = location.hash === TV_HASH, IS_FULL = location.hash === FULL_HASH || location.hash.indexOf(FULL_HASH + '/') === 0 || IS_TV;
  const FULL_TAB = (/^#tlc1-command-center\/([a-z]+)/.exec(location.hash) || [])[1] || '';   // v1.73: #tlc1-command-center/flow = open that tab

  /* =====================================================================
   * 2. UTILITIES
   * ===================================================================== */
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`;
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const hms = d => `${hm(d)}:${pad(d.getSeconds())}`;
  const sod = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const parseISO = s => { const p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const hm2m = s => { const m = /^\s*(\d{1,2}):(\d{2})/.exec(String(s || '')); return m ? (+m[1]) * 60 + (+m[2]) : 0; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clean = s => String(s || '').replace(/[\u00A0\u200B\u200C\u200D\uFEFF\u202F]/g, ' ').replace(/\s+/g, ' ').trim();
  const num = t => {
    if (t == null) return null;
    const s = String(t).replace(/[,%$\s\u00a0]/g, '');
    if (s === '' || s === '-' || s === '---' || s === '—') return null;
    const n = parseFloat(s); return isNaN(n) ? null : n;
  };
  const fmt = (v, d = 0) => (v == null || isNaN(v)) ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d, useGrouping: false });
  const fmtPct = v => (v == null || isNaN(v)) ? '—' : Number(v).toFixed(1) + '%';
  const fmtD = v => (v == null || isNaN(v)) ? '—' : (v >= 0 ? '+' : '') + String(Math.round(v));
  const parseHTML = h => new DOMParser().parseFromString(h, 'text/html');
  const initials = s => (s || '?').split(/[,\s]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const fmtName = s => (s || '').replace(/\s*,\s*/, ', ');
  const norm = v => String(v == null ? '' : v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const PHOTO = id => { try { const r = rosterIdx().get(String(id)); if (r && r.photo) return r.photo; } catch (e) {} return `https://badgephotos.corp.amazon.com/?employeeid=${encodeURIComponent(id)}`; };
  const isObj = o => o && typeof o === 'object' && !Array.isArray(o);
  function deepMerge(a, b) {
    if (!isObj(b)) return a;
    Object.keys(b).forEach(k => { if (isObj(a[k]) && isObj(b[k])) a[k] = deepMerge(a[k], b[k]); else a[k] = b[k]; });
    return a;
  }
  function csvq(v) { v = v == null ? '' : String(v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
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
  // "11/26/26, 3:00 PM" (with U+202F) -> Date
  function parsePunch(s) {
    s = String(s).replace(/[\u202f\u00a0]/g, ' ').trim();
    const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4}),?\s+(\d{1,2}):(\d{2})(?::\d{2})?\s*([AaPp])?/);
    if (!m) return null;
    let y = +m[3]; if (y < 100) y += 2000;
    let h = +m[4];
    if (m[6]) { const p = m[6].toUpperCase(); if (p === 'P' && h < 12) h += 12; if (p === 'A' && h === 12) h = 0; }
    return new Date(y, +m[1] - 1, +m[2], h, +m[5]);
  }
  const parseYMD = s => { const m = /(\d{4})\D(\d{1,2})\D(\d{1,2})/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  async function pool(items, n, fn) {
    const out = new Array(items.length); let i = 0;
    await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) { const k = i++; try { out[k] = await fn(items[k], k); } catch (e) { out[k] = null; } }
    }));
    return out;
  }
  function copyText(txt, msg) {
    const fallback = () => {
      const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove(); toast(ok ? msg : 'Copy failed');
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(() => toast(msg), fallback); else fallback();
  }
  function download(name, text, type) {
    const blob = new Blob(['\ufeff' + text], { type: type || 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  /* =====================================================================
   * 3. STORAGE  (GM storage = shared by every tab, so tabs reuse each other's data)
   * ===================================================================== */
  const store = {
    get(k, d) { try { const raw = GM_getValue('cc_' + k); return raw == null ? d : JSON.parse(raw); } catch (e) { return d; } },
    set(k, v) { try { GM_setValue('cc_' + k, JSON.stringify(v)); } catch (e) { console.warn('[TLC1 CC] save failed', k, e); } },
    del(k) { try { GM_deleteValue('cc_' + k); } catch (e) {} },
    keys() { try { return GM_listValues().filter(k => k.indexOf('cc_') === 0).map(k => k.slice(3)); } catch (e) { return []; } },
  };

  /* =====================================================================
   * 4. CONFIGURATION  (everything here can be changed in the Settings tab)
   * ===================================================================== */
  const KNOWN_PIDS = {  // known FCLM process IDs (used if the PPR link can't be read)
    'Manual Sort -Total': '01785143512767', 'RC Sort Support': '01785143618796', 'TO Palletize': '01785143645486',
    'TO RWC': '01785143680335', 'Transfer Out Dock': '01003022', 'Transfer Out Support': '01785144518570',
    'TO Lead/PA': '01003023', 'TO Problem Solve': '01003018', 'Pallet Receive': '01003032', 'Transfer Out Pick - Total': '01003065',
  };
  // v1.53: process IDs per node (from the team's working Function Rollup links). A process listed only for QYY7 does not exist in TLC1.
  const NODE_PIDS = {
    TLC1: { 'Transfer Out Dock': '01003022', 'Transfer Out Support': '01785144518570', 'TO Problem Solve': '01003018', 'TO Lead/PA': '01003023', 'TO RWC': '01785143680335', 'TO Palletize': '01785143645486', 'RC Sort Support': '01785143618796', 'Manual Sort -Total': '01785143512767', 'Pallet Receive': '01003032' },
    QYY7: { 'TO Problem Solve': '01003018', 'TO Lead/PA': '01003023', 'Transfer Out Dock': '01003022', 'Transfer Out Support': '01785144518570', 'TO Palletize': '01785143645486', 'Transfer Out Pick - Total': '01003065' },
  };
  const DISPLAY_NAMES = { 'DA Bldg to Bldg Transfer TOTAL': 'DA Bldg to Bldg', 'Manual Sort -Total': 'RC Sort - Total' };
  const NO_PLAN_PROCESSES = ['RC Sort Support'];
  const dn = n => DISPLAY_NAMES[n] || n;

  const DEFAULTS = {
    ssp: { on: true, utcLocal: true, freshMin: 20, aheadH: 12, autoOpen: true, pollSec: 60, notify: { dash: true, desk: true, slack: false } },
    lang: 'en', site: 'TLC1', nodes: ['TLC1', 'QYY7'], refreshMin: 5, green: 95, yellow: 85, zoom: 1, autoFit: true, theme: 'vantage', glass: false, glow: false, miniStyle: 'square', time12: false, dock: { on: true, colors: true, autoGo: true, pos: 'inline', posBy: { ppr: 'top' }, hl: 'goal', scale: 1.1 }, barH: 62, pids: {}, update: { url: '', every: 5 / 60 }, td: { hideOn: true, hideMin: 30, who: true, review: true, info: true, totBatch: true }, panelPages: ['ppr'], colors: { preset: 'solid', ib: '#F26B00', ob: '#1F6FFF' }, tvSec: 20, tvSlides: ['kpi', 'rates', 'flow', 'top', 'att', 'cpt'], links: { atoz: '', atozMgr: 'https://atoz.amazon.work/profile', timecard: '', adapt: '' }, slack: { channel: '', name: '', webhook: '', useApp: false }, panelAll: true,
    shifts: {
      day:   { start: '07:00', end: '19:00', breaks: [['10:30', '11:00'], ['15:00', '15:30']], blocks: [['07:00', '11:30'], ['11:30', '15:30'], ['15:30', '19:00']] },
      night: { start: '19:00', end: '05:30', breaks: [['23:30', '00:00'], ['03:00', '03:30']], blocks: [['19:00', '23:30'], ['23:30', '03:30'], ['03:30', '05:30']] },
    },
    // Rates tab: key processes per node
    rates: {
      TLC1: { ib: ['Each Receive - Total', 'Receive - Total', 'Pallet Receive', 'Receive Support', 'IB Problem Solve', 'IB Total'],
              ob: ['Manual Sort -Total', 'RC Sort Support', 'TO Palletize', 'TO RWC', 'Transfer Out - Total', 'TO Lead/PA', 'TO Problem Solve', 'Transfer Out Support', 'Transfer Out Dock', 'DA Bldg to Bldg Transfer TOTAL'] },
      QYY7: { ib: ['Case Transfer In', 'Transfer In - Total', 'RSR - Total', 'IB Total'],
              ob: ['Transfer Out Pick - Total', 'TO Palletize', 'Transfer Out Support', 'Transfer Out Dock', 'TO Lead/PA', 'TO Problem Solve', 'DA Bldg to Bldg Transfer TOTAL'] },
    },
    // Top performers: direct processes ranked per time block
    top: {
      TLC1: { ib: ['Each Receive - Total', 'Pallet Receive', 'Case Receive', 'Receive Decant', 'Receive Support', 'IB Problem Solve'],
              ob: ['Manual Sort -Total', 'TO Palletize', 'TO RWC', 'Transfer Out Dock', 'RC Sort Support', 'TO Problem Solve', 'TO Lead/PA', 'Transfer Out Support'] },
      QYY7: { ib: ['Case Transfer In', 'Pallet Transfer In', 'Tote Transfer In', 'Each Transfer In - Total', 'Transfer In Support', 'RSR - Total'],
              ob: ['Transfer Out Pick - Total', 'TO Palletize', 'Transfer Out Dock', 'TO Problem Solve', 'TO Lead/PA', 'Transfer Out Support'] },
    },
    topN: 5, topMinHours: 0.25,
    metric: { 'TO Palletize': 'JPH', 'TO RWC': 'JPH', 'Transfer Out Pick - Total': 'JPH', 'Transfer Out Dock': 'JPH' },
    // JPH/UPH cards — plan is editable
    jph: [
      { wh: 'TLC1', name: 'Manual Sort -Total', pid: '01785143512767', idx: 4, label: 'UPH', plan: 220 },
      { wh: 'TLC1', name: 'TO Palletize', pid: '01785143645486', idx: 2, label: 'JPH', plan: 55 },
      { wh: 'TLC1', name: 'TO RWC', pid: '01785143680335', idx: 2, label: 'JPH', plan: 60 },
      { wh: 'QYY7', name: 'Transfer Out Pick - Total', pid: '01003065', idx: 2, label: 'JPH', plan: 60 },
      { wh: 'QYY7', name: 'TO Palletize', pid: '01785143645486', idx: 2, label: 'JPH', plan: 60 },
    ],
    // Density cards: value = Function Rollup Total column idx, base = PPR volume
    density: [
      { wh: 'TLC1', name: 'Manual Sort -Total', pid: '01785143512767', idx: 5, unit: 'units_per_case', mode: 'ppr/fr' },
      { wh: 'TLC1', name: 'Pallet Receive', pid: '01003032', idx: 3, unit: 'units_per_pallet', mode: 'fr/ppr' },
      { wh: 'TLC1', name: 'TO RWC', pid: '01785143680335', idx: 3, unit: 'units_per_tote', mode: 'fr/ppr' },
      { wh: 'QYY7', name: 'Transfer Out Pick - Total', pid: '01003065', idx: 1, unit: 'units_per_case', mode: 'ppr/fr' },
      { wh: 'QYY7', name: 'TO Palletize', pid: '01785143645486', idx: 1, unit: 'units_per_case', mode: 'ppr/fr' },
    ],
    // Daily plan flows
    flows: [
      { id: 'recibo', label: 'Receive', wh: 'TLC1', dir: 'ib', find: [['Receive - Total', 'single']] },
      { id: 'sort', label: 'Sort', wh: 'TLC1', dir: 'ob', find: [['Manual Sort -Total', 'single']] },
      { id: 'dock_tlc1', label: 'Dock TLC1', wh: 'TLC1', dir: 'ob', find: [['Transfer Out - Total', 'single']] },
      { id: 'stow', label: 'Stow', wh: 'QYY7', dir: 'ib', unit: 'cases', find: [['Case Stow to Reserve', 'sum'], ['Case Transfer In', 'sum']] },
      { id: 'pick', label: 'Pick', wh: 'QYY7', dir: 'ob', unit: 'cases', pid: '01003065' },
      { id: 'dock_qyy7', label: 'Dock QYY7', wh: 'QYY7', dir: 'ob', unit: 'cases', pid: '01785143645486' },
    ],
    // Weekly plan -> daily plan flows. sec = "<node>|<section short name in the plan>", vol = row names to try in order
    planMap: {
      recibo:    { sec: 'TLC1|NVF', vol: ['Vendor Receipts Override (Units)', 'Assumed Vendor Receipts Capacity (Units)', 'Assumed Capacity (Units)'] },
      sort:      { sec: 'TLC1|RC Sort', vol: ['Assigned Capacity', 'Assumed Assigned', 'Assumed Capacity (Units)'] },
      dock_tlc1: { sec: 'TLC1|TSO', vol: ['Assumed Capacity (Units)', 'Required Capacity', 'Assumed Assigned'] },
      stow:      { sec: 'QYY7|TSI', vol: ['Assumed Capacity (Cases)', 'Capacity Override (Cases)'] },
      pick:      { sec: 'QYY7|Pick', vol: ['Assumed Capacity (Cases)', 'Required Capacity'] },
      dock_qyy7: { sec: 'QYY7|TSO', vol: ['Assumed Capacity (Cases)', 'Required Capacity'] },
    },
    roster: { letters: ['A', 'B', 'J', 'R', 'X', '5'], lateTol: 5, newDays: 30, depts: { '1299010': 'ib', '1299040': 'ob' } },
    cpt: { on: true, node: 'QYY7', readyMin: 60, ssd: ['VXK6', 'VXK7'], audit: true, csx: true, green: 60, yellow: 45, orange: 30, windowH: 12, csxPerPit: 60, unitsPerPallet: 360, bufferH: 0.5 },
    stg: { on: true, TLC1: ['BJX1', 'GDL1', 'HMO3', 'MEX2', 'MEX6', 'MID1', 'MTY1', 'MTY3', 'MEX3', 'TIJ1'],
           QYY7: ['BJX1', 'GDL1', 'HMO3', 'MEX2', 'MEX6', 'MID1', 'MTY1', 'MTY3', 'MEX3', 'TIJ1', 'VXK6', 'VXK7'] },
  };
  const HAD_CFG = (() => { try { return Object.keys(store.get('cfg', {}) || {}).length > 0; } catch (e) { return true; } })();
  let CFG = deepMerge(JSON.parse(JSON.stringify(DEFAULTS)), store.get('cfg', {}));
  if (!CFG.setupV) { CFG.setupV = 1; CFG.setupDone = HAD_CFG; if (!CFG.cpt.node) CFG.cpt.node = 'QYY7'; try { store.set('cfg', CFG); } catch (e) {} }   // v1.62: people who already used it keep their TLC1 / QYY7 setup
  // v1.62 site profile: main site, sister site (optional), CPT / Rodeo site (optional)
  const SIS = () => (CFG.nodes || []).find(n => n !== CFG.site) || null;
  const PKN = () => (CFG.cpt && CFG.cpt.node) || SIS() || CFG.site;
  const HOME = () => CFG.site === 'TLC1' && SIS() === 'QYY7';   // the original TLC1 / QYY7 profile
  const NRX = () => (CFG.nodes || []).concat([PKN()]).filter((v, i, a) => v && a.indexOf(v) === i).map(n => n.replace(/[^A-Z0-9]/gi, '')).join('|') || 'TLC1';
  // labels written for TLC1 / QYY7 → the user's own sites
  const siteTxt = s => { if (HOME() || typeof s !== 'string') return s; return s.replace(/TLC1/g, '\u0001').replace(/QYY7/g, '\u0002').replace(/\u0001/g, CFG.site).replace(/\u0002/g, CFG.cpt && CFG.cpt.on ? PKN() : (SIS() || CFG.site)); };
  if ((CFG.topV || 0) < 53) { try { const D = DEFAULTS.top; Object.keys(D).forEach(wh => { CFG.top[wh] = CFG.top[wh] || { ib: [], ob: [] }; ['ib', 'ob'].forEach(d => { (D[wh][d] || []).forEach(n => { if (!(CFG.top[wh][d] || []).includes(n)) (CFG.top[wh][d] = CFG.top[wh][d] || []).push(n); }); }); }); CFG.topV = 53; store.set('cfg', CFG); } catch (e) {} }
  if (CFG.updV !== 31) { CFG.update = Object.assign({ url: '' }, CFG.update, { every: 5 / 60 }); CFG.updV = 31; try { store.set('cfg', CFG); } catch (e) {} }   // v1.27: check for updates every 30 min
  try { store.del('rxd'); } catch (e) {}
  if (CFG.colV !== 18) { if (!CFG.colors || !CFG.colors.preset || CFG.colors.preset === 'deep') CFG.colors = { preset: 'solid', ib: '#F26B00', ob: '#1F6FFF' }; CFG.glow = false; CFG.colV = 18; try { store.set('cfg', CFG); } catch (e) {} }   // v1.18: solid IB/OB colors, no glow
  if (CFG.pageV !== 17) { CFG.panelPages = ['ppr']; CFG.dock.pos = 'inline'; CFG.pageV = 17; try { store.set('cfg', CFG); } catch (e) {} }   // v1.17: dashboard only on Process Path Rollup
  if (CFG.bigV !== 70) { CFG.bigV = 70; try { store.set('cfg', CFG); } catch (e) {} try { const u = store.get('ui', {}) || {}; u.ratesScroll = true; u.ratesView = 'detail'; store.set('ui', u); } catch (e) {} }   // v1.70: big readable tables, no shrinking
  if (CFG.easyV !== 66) { CFG.easy = true; CFG.easyV = 66; try { store.set('cfg', CFG); } catch (e) {} }   // v1.66: simple team mode by default (4 tabs, small bar)
  if (CFG.oneV !== 61) { CFG.oneIcon = false; CFG.oneV = 61; try { store.set('cfg', CFG); } catch (e) {} }   // v1.61: the tool bar is back on every FCLM page (one-icon mode = optional in Settings)   // v1.59: one square icon only (no top bar)
  if (!CFG.styleV) { CFG.theme = 'vantage'; CFG.glass = false; CFG.styleV = 1; try { store.set('cfg', CFG); } catch (e) {} }   // v1.14: Vantage style becomes the default once
  if (!CFG.slack || !String(CFG.slack.channel || '').trim()) CFG.slack = Object.assign({}, DEFAULTS.slack, CFG.slack || {}, { channel: DEFAULTS.slack.channel, name: DEFAULTS.slack.name });
  if (JSON.stringify(CFG.shifts.day.blocks) === JSON.stringify([['07:00', '10:30'], ['10:30', '15:00'], ['15:00', '19:00']])) CFG.shifts.day.blocks = JSON.parse(JSON.stringify(DEFAULTS.shifts.day.blocks));
  const saveCfg = () => store.set('cfg', CFG);

  /* =====================================================================
   * 5. LANGUAGE  (EN default, ES on one click)
   * ===================================================================== */
  const T = {
    en: {
      title: 'Command Center', tab_overview: 'Overview', tab_rates: 'Rates', tab_metrics: 'Metrics', tab_cpt: 'CPT QYY7',
      tab_att: 'People', tab_top: 'Top Performers', tab_plan: 'Daily Plan', tab_eos: 'End of Shift', tab_links: 'Links',
      tab_sources: 'Data Sources', tab_settings: 'Settings',
      day: 'Day', night: 'Night', auto: 'Auto (current)', shift: 'Shift', updated: 'Updated', next_in: 'next', refresh: 'Refresh',
      refreshing: 'Refreshing…', open_tab: 'Open as full page', open_window: 'Open in its own window', minimize: 'Minimize',
      maximize: 'Maximize', restore: 'Restore', ib: 'Inbound', ob: 'Outbound', process: 'Process', volume: 'Volume', rate: 'Rate',
      plan: 'Plan', pct_plan: '% to Plan', delta_hrs: 'Δ Hrs', hours: 'Hours', no_data: 'No data yet', loading: 'Loading…', all: 'All',
      all_processes: 'Show all processes', productivity: 'Productivity', throughput: 'Throughput', on_target: 'on target',
      near: 'close', below: 'below', clocked_in: 'Clocked in', on_floor: 'On floor', on_break: 'Out / break', left: 'Left',
      no_checkin: 'No check-in', late: 'Late', new_aa: 'New AA', roster: 'Roster (shift)', ib_rate: 'IB % to plan',
      ob_rate: 'OB % to plan', plan_progress: 'Daily plan progress', next_cpt: 'Next CPT', current_block: 'Current block',
      block_leaders: 'Current block leaders (#1 per process)', jph_uph: 'JPH / UPH vs plan', density: 'Density',
      units_per_case: 'units / case', units_per_pallet: 'units / pallet', units_per_tote: 'units / tote', pallets: 'Pallets',
      units: 'Units', cases: 'Cases', ob_stages: 'OB Stages (STG containers)', destination: 'Destination', copy: 'Copy',
      process_links: 'FCLM Function Rollup (this shift)', pending: 'Pending', picked: 'Picked',
      palletized: 'Palletized', loaded: 'Loaded', csx: 'CSX', pickers: 'Pickers', progress: 'Progress', expired: 'Expired CPTs',
      viable: 'On track with {n} pit(s)', need_pits: 'Need {n} pits', at_risk: 'AT RISK', urgent: 'URGENT', eff_hours: 'effective h',
      no_cpt: 'No upcoming CPTs in the window', reactive: 'REACTIVE', cpt_off: 'CPT monitor is turned off in Settings.',
      search: 'Search name, login, ID or badge', status: 'Status', manager: 'Manager', first_in: 'First in', last_punch: 'Last punch',
      current_process: 'Current process', where_now: 'Where associates are now (current block)', copy_logins: 'Copy logins',
      csv: 'CSV', dept: 'Dept', other: 'Other', unassigned: 'No labor in a tracked process yet', days: 'days',
      shift_total: 'Full shift', min_hours: 'Min. hours', no_associates: 'No associates with enough hours yet', node: 'Node',
      diag: 'Data check', target: 'Target', actual: 'Actual', expected: 'Expected now', vs_expected: 'vs expected',
      req_rate: 'Needed / h', hc_needed: 'HC needed', add_row: 'Add target', remove: 'Remove', notes: 'Notes', hc_plan: 'Planned HC',
      saved: 'Saved', flow: 'Flow', plan_hint: 'Type the shift targets. Progress and pace update on every refresh.',
      met: 'Met', not_met: 'Not met', summary: 'End of shift summary', copy_slack_en: 'Copy for Slack (EN)',
      copy_slack_es: 'Copy for Slack (ES)', download_csv: 'Download CSV', snapshot_note: 'Saved automatically on every refresh, so it is still here after the shift ends.',
      attendance: 'Attendance', top3: 'Top 3 by time block', rates: 'Rates', check_links: 'Check all links', reachable: 'Working',
      needs_login: 'Needs login', failed: 'Failed', checking: 'Checking…', source: 'Source', last_ok: 'Last update', time_ms: 'Time',
      error: 'Error', ok: 'OK', retest: 'Re-test all now', language: 'Language', refresh_every: 'Refresh every (minutes)',
      thresholds: 'Color thresholds (%)', green: 'Green from', yellow: 'Yellow from', zoom: 'Text size', site: 'Site',
      panel_all: 'Show the floating panel on every FCLM / Rodeo page', shifts: 'Shifts, breaks and time blocks', start: 'Start',
      end: 'End', breaks: 'Breaks', blocks: 'Time blocks', roster_letters: 'Shift letters in roster (A,B,J,R,X,5)',
      late_tol: 'Late tolerance (min)', top_lists: 'Top performer processes (one per line)', jph_plans: 'JPH / UPH plans',
      cpt_cfg: 'CPT monitor (QYY7)', cpt_on: 'Enable CPT monitor', csx_on: 'Count CSX per CPT (more requests)', reset: 'Reset to defaults',
      export_cfg: 'Export settings', import_cfg: 'Import settings', save_settings: 'Save settings', settings_saved: 'Settings saved',
      format_hint: 'Format HH:MM-HH:MM, separated by commas', err_login: 'Login expired. Open FCLM / Midway in a tab and sign in again.',
      no_plan: 'no plan', none: 'None', sec_general: 'General', sec_ranges: 'Rates and Top performers', sec_other: 'CPT, stages and roster',
      lines_per: 'one process name per line, exactly as in FCLM PPR', shift_select: 'Shift', prev_shift: 'Previous shift',
      on_shift: 'on shift', of: 'of', rows: 'rows', open: 'Open', test: 'Test', link_note: 'Status is checked from your browser with your login.',
      cpt_window: 'CPT window (h)', csx_per_pit: 'CSX per pit / h', units_pallet: 'Units per pallet', buffer_h: 'Pick buffer (h)',
      cd_thresholds: 'Countdown colors (min): green >, yellow >, red ≤', stg_on: 'Enable OB stages', refresh_stg: 'Refresh stages',
      met_count: '{a} of {b} targets met', hc: 'HC', avg_rate: 'Rate', rank: '#', associate: 'Associate', login: 'Login',
      note_top: 'Ranked by rate in each block; only associates with at least the minimum hours in that process.',
      rate_basis: 'Rate basis', est: 'est.', top_n: 'Top',
      tab_week: 'Weekly Plan & Links', wp_title: 'Weekly plan', wp_upload: 'Upload weekly plan', wp_drop: 'Drop the plan file here (PDF, Excel .xlsx, CSV) or click Upload',
      wp_reading: 'Reading plan…', wp_saved: 'Plan {w} loaded: {n} shifts', wp_err_header: 'Could not find the Day / Night shift header row in the file',
      wp_err_lib: 'File reader library did not load. Reinstall the script or use Excel / CSV.', wp_none: 'No weekly plan loaded yet. Upload this week\'s plan to fill the targets automatically.',
      wp_check: 'Plan check', wp_shifts: 'Shifts found', wp_hc: 'Headcount rows', wp_sections: 'Process sections', wp_flow_found: '{f}: target found for {n} of {m} shifts',
      wp_cur: 'Current shift is in this plan', wp_this_shift: 'This shift from the weekly plan', wp_week_view: 'Week at a glance', wp_delete: 'Delete plan',
      wp_export: 'Download as JSON', wp_from: 'from plan', wp_manual: 'manual', wp_plan_rate: 'Plan rate', wp_act_rate: 'Actual rate', wp_needed_hc: 'Needed HC',
      wp_avail_hc: 'Available HC', wp_hours: 'Planned hours', wp_section: 'Section', wp_loaded: 'Loaded', wp_file: 'File', wp_hc_vs: 'Planned HC vs clocked in',
      wp_planned: 'Planned', wp_select: 'Plan', wp_map: 'Weekly plan mapping (JSON)', wp_type_hint: 'Leave a target empty to use the weekly plan value.',
      auto_fit: 'Auto-fit to screen (no browser zoom needed)', wp_all_rows: 'All plan rows', wp_total: 'Total', wp_daily: 'day total',
      tab_flow: 'Flow', now: 'now', goal: 'Goal', pace_line: 'Target pace', actual_line: 'Actual', projection: 'Projection to end of shift', cum_title: 'Cumulative vs target',
      hourly_pct: 'Hourly % to plan (IB vs OB)', hourly_rate: 'Hourly rate vs plan', pct_by_process: '% to plan by process', att_mix: 'Clocked in by department',
      status_mix: 'Associate status', hc_vs: 'Headcount: planned vs clocked in', week_trend: 'Week: target vs actual per shift', verify_fclm: 'Verify in FCLM',
      verify_hint: 'Click FCLM ↗ next to a process to check the numbers in FCLM; click a name for the associate time details.',
      view_grid: 'Grid', view_proc: 'By process (where now)', view_table: 'Table', show_all: 'Show all', last60: 'Where now = most hours in the last 60 min',
      by_block: 'By block', compare_blocks: 'Compare blocks', all_paths: 'All process paths', created_by: 'Created by', saved_weeks: 'Saved weeks',
      active_now: 'active now',



      eos_numbers: 'numbers', eos_include: 'Include', eos_lang_hint: 'Write in English or Spanish — the report is sent in Mexican Spanish. Use ✔ Check to fix spelling and format, or ✨ AWS Quick to translate and polish.',
      eos_hint2: 'Numbers fill in by themselves and go at the top of the report; IB and OB notes with their Bridge go at the bottom. Everything you type is saved for this shift.',
      bridge_hint: '(issue that happened / what needs to bridge to next shift)', eos_w_dest: 'Trucks without destination on line(s): {l}', eos_w_en: 'English text in: {f} — use ✨ AWS Quick to translate',
      trk_auto: 'Fill loaded trucks automatically', trk_hint: 'Open IDX or YMS, select the table (Ctrl+A, Ctrl+C) and paste it here. The script finds every VRID with its destination and pallets. Or try reading IDX directly.',
      trk_ph: 'Paste the IDX / YMS / SSP table here', trk_add: 'Add trucks', trk_idx: 'Try read IDX', trk_none: 'No VRIDs found in the pasted text', trk_added: '{n} trucks added ({d} already in the list)',
      trk_idx_none: 'IDX did not return trucks (the page loads them in the browser) — copy the table and paste it', img_title: 'Images for the EOS', img_add: 'Add images', img_drop: 'Drag images here, click to choose, or paste with Ctrl+V (max 8)',
      img_rates: 'Rates image', img_max: 'Maximum 8 images', img_added: '{n} image(s) added', img_dl_all: 'Download all images', slack_send: 'Send to Slack', slack_title: 'Send to Slack',
      slack_s1: 'The Slack channel opens in a new tab.', slack_s2: 'The report text is already copied — click the message box and press Ctrl+V.', slack_s3: 'Add the {n} image(s): drag the downloaded files into the same message, or use the Copy buttons below and paste them one by one.',
      slack_s4: 'Press Send. Text and images go out together in one message.', slack_edit: 'You post it yourself, so you can edit the message in Slack later (⋯ → Edit message).', slack_open: 'Open channel',
      slack_nochan: 'No Slack channel set — add it in Settings', slack_set: 'Set Slack channel', slack_chan_set: 'Slack channel set', slack_cfg_hint: 'Paste the channel link (in Slack: right-click the channel → Copy link). Webhook is optional: it posts the text in one click, but without images and the message cannot be edited.',
      slack_chan: 'Channel link', slack_wh: 'Webhook (optional)', slack_wh_note: 'Posts only the text, as an app. It cannot carry images and cannot be edited later.', slack_wh_send: 'Post text now via webhook', slack_wh_confirm: 'Post the EOS text to Slack now via webhook?', slack_wh_ok: 'Posted to Slack',
      pl_check: 'Check', pl_quick: 'Polish with AWS Quick', pl_quick_copied: 'Copied — paste it in AWS Quick, then paste the answer back here', pl_sug: 'Suggestion', pl_use: 'Use suggestion', pl_keep: 'Keep mine', pl_changes: 'changes',
      pl_nochange: 'No changes needed', pl_english: 'line(s) {l} look English — use AWS Quick to translate', pl_line: 'Line', pl_emoji: 'emoji removed', pl_punct: 'spacing / punctuation', pl_cap: 'capital letter', pl_period: 'period at the end',
      pl_empty: 'Nothing to check', pl_all_ok: 'Notes look good', pl_review_all: 'Polish all notes', pl_review_title: 'Check notes before sending', pl_review_hint: 'Your text is on the left and the suggestion on the right. Apply the suggestions or send as you wrote it.',
      pl_yours: 'Yours', pl_apply_send: 'Apply suggestions and send', pl_send_asis: 'Send as I wrote it', cancel: 'Cancel',
      eos_report: 'EOS report (1 click)', eos_copy: 'Copy EOS for Slack', eos_txt: 'Download .txt', eos_reset: 'Clear this shift report', eos_copied: 'EOS copied — paste it in Slack',
      eos_hint: 'Numbers fill in by themselves (attendance, rates, plan, received, sort, stages, pick). Type only the trucks, WIP and notes — they are saved for this shift. The report comes out in Spanish, ready for Slack.',
      eos_auto: 'auto', eos_received: 'Received units', eos_stowed: 'Stowed (QYY7)', eos_trucks_in: 'Trucks unloaded', eos_trucks_out: 'Trucks loaded (Route | VRID | Pallets)', eos_one_per_line: 'One truck per line',
      eos_out_hint: 'One truck per line: TLC1->GDL1 | VRID | pallets. You can also paste lines like "DD128 QYY7-TLC1/MEX6 VRID:113HGF4Q1 14".',
      eos_late: 'Late units', eos_dest: 'Destination changes', eos_notes_ib: 'IB notes', eos_notes_ob: 'OB notes', eos_notes_hint: 'One note per line — kept exactly as written',
      eos_wip: 'WIP for next shift', eos_wip_other: 'Other WIP (one per line)', eos_q_empty: 'Empty cages', eos_q_full: 'Cages with product', eos_q_pend: 'Pending',
      eos_preview: 'Preview', eos_warn: 'Check before sending', eos_ok: 'Everything is filled in', eos_w_aa: 'Attendance is blank', eos_w_data: 'Rates not loaded yet — press Refresh',
      eos_w_ib: 'IB notes are empty', eos_w_ob: 'OB notes are empty', eos_w_wip: 'WIP is empty', eos_w_out: 'No loaded trucks entered', eos_w_pal: 'Trucks without pallets on line(s): {l}',


      tr_test: 'Test translator', tr_testing: 'Testing translator…', tr_browser: 'Browser', tr_lib: 'Phrase library result', tr_err_noapi: 'This browser has no built-in translator (needs Chrome 138 or newer)',
      tr_err_unavail: 'English → Spanish is not available on this PC', tr_ok_hint: 'Chrome translator works — ✨ Polish will use it.', tr_fail_hint: 'Chrome translator is not available here, so ✨ Polish uses the EOS phrase library and word dictionary. Update Chrome (chrome://settings/help) to 138+ for full translation; send me this screen if it still fails.',
      slack_web: 'Open in browser', slack_app: 'Open in Slack app', slack_name: 'Channel name', slack_use_app: 'Open in the Slack desktop app instead of the browser',






      theme_vantage: 'Vantage (default)', col_solid: 'Solid (default)', g_now: 'Now', g_gap: 'Gap to goal', g_goal_s: '100% of plan', g_above: 'above goal', g_below: 'below goal', g_mean_g: 'On target', g_mean_y: 'Close — push to reach goal', g_mean_r: 'Below 85% — act now', g_mean_na: 'No data', glow_on: 'Glow (IB orange / OB blue)', views_reset: 'Reset views to default', pick_left: 'Time left to pick', pick_by: 'Pick by', ready_load: 'palletized & ready to load', pick_late: 'Pick time over', ready_min: 'Minutes before CPT that everything must be palletized & ready to load',
      ssd_rules_title: 'SSD rules (OM guidance)', ssd_r1: 'Do not palletize anything going to SSD using UPPs (blue sleeves).', ssd_r2: 'CPT is when it must LEAVE, not when it must be picked. At CPT time all volume must already be palletized and ready to load — so pick must finish {m} min before.',
      ssd_r3: 'Mark SSD cages with magnets and do not mix SSD docking with other destinations.', ssd_r4: 'Audit Rodeo: after docking each SSD batch / CPT there must be 0 units in PickingPicked and all volume in Palletized. If not, inventory was left in the cage or bins (physically or virtually) — analyze and correct right away.',
      aud_title: 'SSD Rodeo audit', aud_hint: 'After each SSD CPT: PickingPicked must be 0 and all volume Palletized. While units stay in PickingPicked they do not leave the building but keep a delivery promise to the customer.',
      aud_fail: 'Units left in PickingPicked', aud_late: 'Still to pick after pick-by', aud_ok: 'Clean — all palletized', aud_open: 'In progress', aud_bad: 'to fix', emp_status: 'Status', agency: 'Temp agency', atoz_mgr: 'Manager A to Z profile link',
      dk_barh: 'Dashboard height (% of screen)', td_who_h: 'Show / hide who last edited each time segment', td_review_h: 'Open the time summary — click anywhere else to close', td_tot_h: 'Show / hide the TOT Quick Code panel (code many time-off-task bars at once)', td_wait: 'Time table not loaded yet — try again in a moment', td_close_h: 'click outside to close', we_none: 'No edited time segments on this page', tot_need: 'the edit time form (process list) was not found on this page', tot_none: 'panel could not be created', hl_mode: 'Process Path Rollup highlight', hl_goal: 'Green = goal met (≥100%) · Red = not met', hl_tiers: 'Green ≥95% · Yellow ≥85% · Red <85%', hl_off: 'Off',
      col_open: 'Change IB / OB colors', col_where: 'Colors are changed from the dashboard: click 🎨 in the header or the IB / OB legend.', col_hint2: 'Pick any color — words, bars and labels are adjusted automatically so they stay easy to read in day and night mode.', col_presets: 'Ready-made pairs', col_pick: 'Pick a color', col_close: 'IB and OB colors are too similar — pick colors that are easier to tell apart.', col_swap: 'Swap IB / OB', col_reset: 'Reset to default', col_preview: 'Preview', col_sample: 'Sample text', cfg_optional: 'No target-rate column on this pprConfig page — the PPR plan rate is used instead (OK).',
      src_explain: 'Data Sources = the FCLM, Rodeo and other pages the dashboard reads in the background to get its numbers. Green = loaded OK. Red = that page could not be read (usually not logged in / Midway expired, or the page changed) — the numbers that come from it stay empty until it works again. Press Re-test after logging in.', src_all_ok: 'all data loaded', src_some_bad: 'some pages could not be read — see Data Sources', fit_screen: 'Fit to screen', fit_hint: 'Shrink all 4 boxes so they fit on one screen (for screenshots). Click again to scroll instead.',
      pid_missing_t: '{n} {wh} processes have no Function Rollup ID yet', pid_open: 'click to add them (optional)', pid_missing_h: 'FCLM does not put a link on these rows, so their top performers cannot load. Open Function Rollup, pick the process, copy the processId from the address bar (the long number) and paste it here. It is saved and used from now on.', pid_title: 'Process IDs typed by hand (warehouse → process → processId)', upd_title: 'Updates', upd_url: 'Update link (hosted .user.js file)', upd_check: 'Check for update now', upd_hint: 'Leave empty to use the link the script was installed from. Everyone who installed from that link sees “⬆ Update available” (and a small pop-up) within about 5–10 minutes of a new upload.', upd_nourl: 'No update link yet — install the script from your hosted link, or paste the link in Settings → Updates', upd_bad: 'The update link did not return a userscript', upd_err: 'Could not reach the update link', upd_avail: 'Update available', upd_latest: 'You have the latest version', upd_latest_s: 'up to date:', upd_click: 'Opens the new version — click “Update” in the Tampermonkey screen, then reload the page',
      upd_pop_t: 'New version available', upd_pop_have: 'you have', upd_now: 'Update now', upd_later: 'Later', upd_pop_h: 'Update now opens the new version: click “Update” in Tampermonkey, then reload this page. Later hides this for 4 hours (the green button stays on the bar).', upd_snoozed: 'OK — reminder again in 4 hours',
      td_showing: 'Day shown on this page', td_yday: 'yesterday', tot_old: 'another TOT coding script is still on — turn it off in Tampermonkey (this one is built in)', close: 'Close',
      toth_h: 'Show / hide the list of associates on this page (does not open the dashboard)', toth_hint: '🕘 = open the associate’s Time Details (there you use ⚡ TOT Quick Code) · 📋 = copy login · ↪ = copy login + open Labor Transfer', toth_td: 'Open this associate’s Time Details (new tab)', copied: 'Copied',
      cpt_prog_t: 'Pick progress by CPT (QYY7)', to_pick: 'To pick', left_s: 'left', ob_t: 'Outbound by destination', ob_chart: 'Picked → Palletized → Loaded by destination', ob_waiting: 'Waiting to palletize', ob_staged: 'Palletized (staged)', ob_next: 'Next CPT', ob_hint: 'From Rodeo (QYY7). PickingPicked = picked but not palletized yet — must be 0 after each CPT. Pallets are an estimate (units ÷ units per pallet).', ob_upp: 'Set “units per pallet” in Settings → CPT to see pallet estimates.',
      dk_pos: 'Toolbar position', dk_pos_inline: 'Under the date form (moves with the page)', dk_pos_float: 'Floating — drag anywhere', dk_pos_top: 'Fixed top bar', dk_pos_bottom: 'Fixed bottom bar', dk_scale: 'Toolbar size', dk_bigger: 'Bigger', dk_smaller: 'Smaller', dk_open_dash: 'Dashboard', panel_pages: 'Show the full dashboard on these FCLM pages (other pages only show their own tools):', td_tools: 'Time Details page tools', td_prev: 'Day', td_next: 'Day', td_today: 'Today', td_hide: 'Hide rows under', td_hide_h: 'Hide direct-time rows shorter than N minutes (editable rows stay)', td_who: 'Who edited', td_review: 'Path review', td_info: 'Job level / tenure', qc_now: 'now', qc_left: 'TOT left', qc_coded: 'Coded now', qc_selected: 'Selected', qc_bars: 'bars', qc_clean: 'Clean time', qc_sel_tot: 'Select TOT', qc_sel_all: 'Select all', qc_clear: 'Clear', qc_only_tot: 'Only TOT', qc_reload: 'Refresh page', qc_reload_h: 'Reload FCLM to see the saved codes on the time table', qc_empty: 'No bars to show', qc_proc: 'Process', qc_func: 'Function', qc_pick_proc: 'Choose process…', qc_pick_func: 'Choose function…', qc_loading: 'Loading functions…', qc_prev: 'Last used', qc_prev_h: 'Use the process and function of the last bar coded on this page', qc_noprev: 'No coded bar found on this page', qc_submit: 'Code', qc_sending: 'Saving', qc_hint: 'Pick bars, choose process + function, then Code (Ctrl+Enter).', qc_none_sel: 'Select at least one bar', qc_pick: 'Choose process and function first', qc_nojq: 'FCLM page not ready — refresh', qc_ok_n: 'saved', qc_bad_n: 'failed (hover ✖ for reason)', qc_done: 'saved', qc_unknown: 'Unknown error', qc_nomatch: 'FCLM did not confirm — refresh and check', sh_prev: 'Previous shift', sh_next: 'Next shift', sh_date: 'Go to a date (keeps Day/Night)', sh_now: 'Now', sh_now_h: 'Back to the current shift', sh_future: 'not started', sh_prev_days: 'Earlier shifts', sh_next_days: 'Later shifts', sh_on_page: 'This shift is on the FCLM page', sh_click_h: 'click = dashboard changes at once · Shift+click = also reload the FCLM page', sh_load_page: 'Load in page', sh_load_page_h: 'Also show this shift in the FCLM table below (reloads the page)', zm_open: 'Open big', zm_prev: 'Previous', zm_next: 'Next', zm_keys: 'to move', sup_btn: 'Support roles', sup_hidden: 'hidden', sup_hours: 'by hours', sup_h: 'TO Lead/PA, TO Problem Solve, Transfer Out Support and other support roles get the whole path volume in FCLM, so their UPH is not their own work. Hidden, or shown by hours worked.', sup_note: 'Support role — ranked by hours worked, not by rate', bad_rows: 'associate(s) left out: more hours than this block has (FCLM row read wrong)', bad_h: 'Open FCLM ↗ for this process to check. Send a screenshot of the table header so the columns can be fixed.', odd_rows: 'Rates above 400% of plan — the plan for this process may be wrong (check pprConfig) or the volume is shared', odd_h: 'Check the plan in FCLM pprConfig or Settings → JPH plans', wrong_cols: 'Numbers for this process look wrong (hours do not fit the block) — click FCLM ↗ and send a screenshot of the table', eos_all1: 'Copy all', eos_all2: 'Now copy images (step 2)', eos_all_h: 'Step 1 copies the full report text. Paste it in Slack. Step 2 copies ALL images as one picture. Paste it too.', eos_all_t1: 'Report copied — paste in Slack, then click the orange button again for the images', eos_all_t2: 'All images copied as one picture — paste in Slack', eos_dl_all: 'Download all', eos_dl_h: 'Downloads the report (.txt) + one picture with all images', eos_dl_done: 'Report + images downloaded', eos_img_all: 'Copy images', eos_img_h: 'Copies all images (rates, TOT, your pictures) as one picture', tot_log_h: 'TOT checks saved from TOT Quick Code (Time Details). Goes into the EOS as one image.', tot_log_clear: 'Clear the TOT checks of this shift', qc_eos: 'Add to EOS', qc_eos_h: 'Saves this associate (coded minutes and TOT left) to the TOT image of the End of Shift', qc_eos_ok: 'Added to EOS — {n} associate(s) in the TOT image', qc_eos_pending: 'This associate still has {m} min of TOT. Add to EOS anyway?', eos_img_plan: 'PLAN DEL TURNO', eos_img_ib: 'Recibo y transferencias de entrada', eos_img_ob: 'Sort, transferencias de salida y dock', eos_img_flow: 'Flujo', eos_img_name: 'Plan + Rates image', eos_img_view: 'Click to see the image', eos_in_text: 'in text', eos_only_text: 'Text only', eos_only_img: 'Images only', eos_hint3: 'Fill the boxes 1 → 9 (numbers with “auto” come from FCLM / Rodeo — type to change them). Then press Copy all and paste in Slack (2 pastes: text, then images). Download all saves the text + one picture.', eos_mgr_auto: 'Attendance by manager is added automatically', eos_ti_hint: 'lines with QYY7 = TI, the rest = NVF', eos_units_pend: 'units pending', eos_stg_auto: 'Stages come automatically from tantei —', eos_dest_n: 'destinations', eos_stg_off: 'Stages are turned off (⚙ Include)', tab_dock: 'Dock', ssp_sched: 'Scheduled', ssp_loading: 'Loading', ssp_ready: 'Ready to depart', ssp_done: 'Departed', ssp_cancel: 'Cancelled', ssp_other: 'Other', ssp_w_shift: 'This shift', ssp_w_next: 'Next 6 h', ssp_w_all: 'All', ssp_copy: 'Copy loads', ssp_to_eos: 'To EOS', ssp_to_eos_h: 'Puts the loads that left this shift into the EOS Dock box (door, route, VRID, pallets)', ssp_from: 'From SSP', ssp_src_page: 'from SSP page', ssp_src_api: 'live', ssp_help: 'Could not read SSP. Open the SSP Outbound page once (stay logged in) — this script reads it and sends the loads here:', ssp_login: 'open SSP and log in', ssp_loads: 'Loads', ssp_late: 'Late', ssp_late_h: 'Scheduled departure passed and the truck has not left', ssp_late_al: 'late load(s)', ssp_pal_h: 'Pallets on loads that left', ssp_route: 'Route', ssp_door: 'Door', ssp_carrier: 'Carrier', ssp_raw: 'SSP fields (first load) — send a screenshot if a column is empty', ssp_raw_none: 'No live data (page data or error)', ssp_reading: 'reading loads…', ssp_shared: 'loads sent to the dashboard ·', ssp_none_page: 'no loads found on this page', ssp_none_done: 'No departed loads this shift yet', ssp_added_eos: 'loads added to the EOS', eos_mgrs_h: 'Names separated by commas. Saved for the next shifts.', eos_w_mgrs: 'Add the managers on site (box 8)', eos_lang: 'Report language', eos_lang_h: 'Choose the language of the EOS text and image. Copy all and Download all use this language. (Notes stay as typed.)', ssp_conn_t: 'Connect SSP (one time per session)', ssp_conn_h: 'SSP only gives its data to its own page. Click the button: SSP opens in a new tab and sends TLC1 + QYY7 loads here every minute. Keep that tab open (you can minimize it).', ssp_conn_b: 'Connect SSP', ssp_connecting: 'Opening SSP in a background tab — loads arrive in about 20 seconds', ssp_src_tab: 'via SSP tab', ssp_out_win: '{n} loads found, but none in this window — choose “All”', ssp_cols: 'Columns on the SSP page', eos_mgrs_auto_h: 'from the roster (managers who clocked in or have their team on the floor). Type here to change it.', eos_mgrs_none: 'Type the names separated by commas (the roster did not show managers on site).', eos_mgrs_back: 'Back to automatic', ssp_send: 'Send to dashboard', ssp_tab_on: 'SSP connected', ssp_tab_off: 'SSP tab closed', ssp_tab_h: 'An open SSP Outbound tab sends TLC1 + QYY7 loads every minute and answers date changes in a few seconds', ssp_date_h: 'Pick any shift or date — the loads of that window are pulled from SSP.', ssp_door_mem: 'Door remembered from when the truck was loading', ssp_door_gone: 'SSP removes the door when the truck leaves (and it was not seen at the door before)', ssp_door_none: 'No door assigned yet in SSP', ms_title: 'Managers on site', ms_in: 'clocked in', ms_team: 'of their team on the floor', ms_added: 'added', ms_none: 'No managers found in the roster for this shift — add them below', ms_add_ph: 'Add a name (e.g. First Last)', ms_add: 'Add', ms_reset: 'Back to automatic', ssp_door_n: '{a} of {b} loads have a door', ssp_door_by_st: 'by status', trk_h: 'Track this truck in Relay (where it is now)', trk_all: 'Track departed', trk_all_h: 'List of departed trucks this shift with a Track button for each', trk_title: 'Departed trucks — tracking', trk_btn: 'Track', trk_pop_h: 'Click Track to see where the truck is (Relay opens in a new tab). Click a VRID in the Dock table for the same.', trk_open_all: 'Open all in tabs', trk_copy: 'Copy links', trk_many: 'Open {n} tabs?', ssp_sq_h: 'Click = send loads to the dashboard now. Green = working, red = problem.', ssp_busy: 'already sending…', ssp_sending: 'sending…', ssp_sent: 'sent', dep_title: 'Departed trucks', dep_every: 'checked every {s} s', dep_where: 'Notify me in', dep_dash: 'Dashboard', dep_desk: 'Desktop', dep_desk_h: 'Windows pop-up, even when the dashboard is behind other windows', dep_slack_h: 'Sends “Departed TLC1->MEX6 | VRID … | door | pallets | time + tracking link” to the Slack webhook in Settings', dep_slack_nowh: 'Add a Slack webhook in Settings → Slack first', dep_none: 'No departures yet this shift (they show here within 1–2 minutes of leaving)', dep_test: 'Desktop notifications are on ✔', dk_click_f: 'click to show only these', dk_filter: 'Showing', pl_title: 'Add processes from FCLM links', pl_sub: 'e.g. Stow, Case to Cage', pl_h: 'Open the process in FCLM Function Rollup, copy the link from the address bar and paste it here (one or many). The node and process are read from the link and it is added to Top Performers.', pl_add: 'Add', pl_saved: 'Saved IDs', pl_none: 'Paste at least one FCLM link', pl_reading: 'Reading {n} link(s)…', pl_ok: 'process(es) added', pl_name_q: 'Process name for {wh} processId {pid}?', dk_to_icon: 'Hide everything — only a small square icon stays on the screen', dk_from_icon: 'Click = bar back · drag = move', tm_h: 'Measure used to rank this process (auto = the one FCLM uses for this path: units, cases or jobs). Click to change: auto → UPH → CPH → JPH → PPH (pallets).', tm_tbl: 'How the FCLM table was read', tm_nohdr: 'Table header not found — old reading was used', tab_ovw: 'Overview', ti_ovw: 'The whole shift on one screen: every process with % to plan, volume, rate / plan and Δ hrs, plus productivity and the shift goal. Click a card for details; the other tabs open in their own browser tab.', ov_done: 'Worked', ov_left: 'Left', hrs: 'hrs', tabs_newtab: 'On the FCLM page, tabs open in a new browser tab', rvg_aa: 'AAs now', rvg_aa_h: 'Average associates working this path right now (FCLM hours ÷ hours of shift so far). 📅 = headcount in the weekly plan', rvg_need: 'Needed / AA', rvg_need_h: 'Rate each associate must do from now on to still hit the volume goal = volume left ÷ (AAs now × hours left). Green = the current rate is enough. Fewer people than planned → this goes UP; more people → it goes down.', src_stg: 'Source: Tantei (Sort Center troubleshoot) — counts the containers in each STG-<destination> stage location right now, for TLC1 and QYY7. Destinations come from ⚙ Settings → STG.', src_dock: 'Source: SSP Outbound Dock (the SSP tab connected to the dashboard) — every trailer with status Departed in this shift. The same trailer (VRID) loaded at both sites counts as ONE load.', new_tab: 'New tab', ti_rates: 'How fast each process path works vs its plan, per hour. % to plan = rate ÷ plan. Green ≥ 95% · Yellow ≥ 85% · Red < 85%.', ti_goal: 'Rate = speed per hour. Goal = total volume for the shift. Needed / AA = what each associate must do from now on with the people we really have.', ti_metrics: 'Jobs per hour, density (units per case / pallet / tote) and outbound stages by destination.', ti_flow: 'How the shift moves hour by hour: volume vs goal and rate per hour. Dashed line = plan, gray bands = breaks.', ti_top: 'Best associates per process and time block, ranked by their own rate (UPH, CPH or JPH) from FCLM.', ti_eos: 'Builds the end-of-shift report (text + image) for Slack. Numbers fill in by themselves — just type the notes.', ti_now: 'The most important alerts and numbers of the shift right now.', ti_board: 'Big screen for the start-up meeting: goals, rates and top associates.', ti_att: 'Who is clocked in, late or missing, by manager and process.', ti_cpt: 'Units still to pick before each truck cut-off (CPT).', ti_dock: 'Outbound trucks: scheduled, loading, departed and late.', ti_plans: 'Daily targets, weekly plan, links and data sources.',
 h_pct: 'Rate ÷ plan. 100% = exactly on plan', h_rate: 'Units (or cases / jobs) per labor hour right now', h_plan: 'Target rate per hour', h_vol: 'Total units done in this shift', h_dh: 'Hours saved (+) or lost (−) vs the plan rate',
 pd_each_rcv: 'Receiving loose units from vendor trucks', pd_case_rcv: 'Receiving full cases', pd_pal_rcv: 'Receiving full pallets', pd_decant: 'Opening cases and moving units into totes', pd_rcv_sup: 'Support roles for receive (water spider, PA…)', pd_rcv_tot: 'All receiving together', pd_ib_ps: 'Fixing inbound problems (damages, no label…)', pd_ib_tot: 'All inbound together', pd_sort_sup: 'Support for sort — hours only, no own rate', pd_sort: 'Sorting units to their destination route', pd_pltz: 'Building outbound pallets for each destination', pd_rwc: 'Rework / consolidating containers', pd_dock: 'Moving and loading pallets onto the trucks', pd_to_sup: 'Support for outbound (MHE, water spider…)', pd_lead: 'Leads and process assistants', pd_ps: 'Fixing problems so product keeps moving', pd_pick: 'Picking cases from the racks (forklift) for transfers', pd_to_tot: 'All transfer-out work together', pd_da: 'Building-to-building transfer — overall outbound rate', pd_cti: 'Receiving transfer cases from the sister site', pd_ti: 'All transfer-in work', pd_rsr: 'Stowing into reserve locations', pd_stow: 'Putting product into storage locations', pd_tp: 'Units moved per labor hour — whole site', pd_ws: 'Keeps stations supplied with materials', modern: 'Modern design', tab_info: 'Short explanations (tab titles and process descriptions)', tab_charts: 'Charts', line_charts: 'Line charts (hourly rate)', easy_lbl: 'Simple mode for the team (Rates, Metrics, Top Performers, End of Shift + small bar)', easy_h: 'Off = every tab and tool comes back (Now, Start-up, People, CPT, Dock, Flow, Plans…)', bd_v_goals: 'Today\'s goals', bd_v_rates: 'Rates + associates', bd_v_top: 'Top 3', bd_gray: 'Gray', bd_goals_day: 'Goals for today', bd_goals_night: 'Goals for tonight', bd_goals_shift: 'Shift goals', bd_goals_sub: 'Every process has its rate — let\'s hit the goal!', bd_goals_none: 'No goals yet for this shift — upload the weekly plan or type the targets in Plans → Daily.', bd_u_cases: 'cases per hour', bd_u_units: 'throughput per hour', bd_pace: 'Pace', bd_vs_avg: 'vs avg', tab_board: 'Start-up', bd_goal: 'Shift goal (volume)', bd_rates: 'Rates by process path', bd_avg: 'avg', bd_path: 'Path', bd_prev_sh: 'Last shift', bd_auto: 'Auto', bd_full: 'Full screen', bd_exit: 'Exit full screen', bd_prev: 'Previous', bd_next: 'Next', sim_t: 'Sites like mine', sim_h: 'Compares the FCLM process list of each site with your site(s). Same % = how many of your processes the other site also has. One small FCLM request per site (saved 7 days), so start with a filter or a small number.', sim_pf: 'Only codes starting with', sim_max: 'Max sites', sim_btn: 'Find similar sites', sim_stop: 'Stop', sim_same: 'Same', sim_jac: 'Overlap', sim_procs: 'Shared / theirs', sim_use: 'Use this site', sim_noref: 'Could not read your own process list — open FCLM once and try again', sim_loading_sites: 'Loading the site list from FCLM…', sim_sites_n: '{n} sites in the list — start typing to pick', su_title: 'Site setup', su_intro: 'Pick your site and your shifts. Everything (rates, top performers, people, dock, EOS) fills in for your site from FCLM. You can open this again any time from ⚙ Settings.', su_sites: 'Your sites', su_site: 'Main site', su_sis: 'Sister site', su_cpt: 'CPT site (Rodeo)', su_opt: 'optional', su_sites_h: 'Example TLC1 + QYY7. Sister site = a second building you also run. CPT site = the site whose Rodeo ExSD you want to watch (leave empty to turn CPT off).', su_shifts: 'Shifts', su_breaks: 'breaks', su_blocks: 'Time blocks', su_more: 'More', su_more_h: 'Roster, SSD list, STG destinations and the weekly plan can be set later in ⚙ Settings.', su_check: 'Check', su_check_h: 'Reads FCLM for your sites to see that the data is there.', su_check_btn: 'Check my sites', su_save: 'Save and load my site', su_home: 'TLC1 / QYY7 profile', su_later: 'Later', su_note: 'Saved only on this computer. You only see what your own FCLM / SSP access allows.', su_bad: 'Type a site code, for example TLC1', su_saved: 'Site saved:', su_procs: 'processes with ID', su_rodeo: 'read when the dashboard loads (open Rodeo once if it asks you to sign in)', one_lbl: 'One square icon only (no bar) — click = big dashboard, — = back to square', one_h: 'Off = old top bar on FCLM pages', te_btn: 'Empty cards', te_on: 'hidden', te_off: 'shown', te_h: 'Processes / functions with no data for this time block are hidden so only cards with data are shown. Click to show or hide them.', te_show: 'Show {n} empty', te_hide: 'Hide {n} empty', te_none: 'No process has data for this time block yet.', te_raw: 'Raw table (send screenshot to fix)', tm_fn_h: 'FCLM function inside this process — ranked on its own measure', td_tot: 'TOT Quick Code', td_reload: 'Reload the page to remove it', rv_total: 'Total time', rv_on: 'On clock / paid', rv_off: 'Off clock / unpaid', rv_tot: 'Time off task', rv_active: 'Active (direct)', rv_idle: 'Indirect', rv_paths: 'Time by process path', rv_none: 'No paths found', we_by: 'Edited by', we_prev: 'Previous', we_time: 'Edit time', ei_level: 'Job Level', ei_mgr: 'Manager', ei_tenure: 'Tenure', ei_clock: 'Clock Status', ei_in: 'Clocked in', ei_out: 'Clocked out', ei_home: 'Home Work Group', ei_cross: 'Cross-trained', ei_midway: 'Open Midway to load', ei_y: 'years', ei_m: 'months', ei_d: 'days',
      dk_title: 'Page tools', dk_drag: 'Drag to move', dk_switch: 'Switch to', dk_day_y: 'Day yesterday', dk_night_y: 'Night yesterday', dk_day_t: 'Day today', dk_night_t: 'Night today', dk_now: 'now',
      dk_only: 'Show only starred rows', dk_filter: 'Filter rows', dk_clear: 'Remove all stars on this page', dk_star: 'Star this row (saved)', dk_cfg_load: 'Load these targets into the dashboard', dk_tot: 'TOT Helper',
      dk_t12: 'Show times in 12-hour format (AM/PM) on FCLM and TOT pages', dk_t12_off: '12-hour time off — reloading the page', dk_open: 'Open dashboard', dk_no_panel: 'Dashboard panel is off in Settings', dk_filled: 'Intraday filled — press Submit', dk_loading: 'Loading…',
      dk_set_on: 'Page tools bar on FCLM pages (node switch, intraday shifts, stars, filters)', dk_set_colors: 'Color the % to plan cells on FCLM pages (green / yellow / red)', dk_set_autogo: 'Intraday buttons load the report right away',
      mini_style: 'Minimized icon', mini_square: 'Square (compact)', mini_bar: 'Long bar',
      rvg_title: 'Rate vs Goal', rvg_hint: 'Rate = performance against the target rate (pprConfig). Goal = volume against the weekly plan target. You can be on rate and still miss the goal (not enough hours / HC), or the other way around.',
      rvg_target: 'Target rate', rvg_perf: 'Performance', rvg_goal: 'Volume goal', rvg_goal_pct: '% of goal', rvg_pace: 'Pace vs expected', rvg_targets: 'targets', rvg_no_cfg: 'not loaded — open pprConfig and press "Load these targets"', rvg_cfg_list: 'Target rates read from pprConfig',
      rvg_both_ok: 'On rate and on goal', rvg_rate_ok_goal_bad: 'Good rate, behind goal (needs hours / HC)', rvg_goal_ok_rate_bad: 'Goal on track, low rate', rvg_both_bad: 'Low rate and behind goal', rvg_rate_ok: 'On rate', rvg_rate_low: 'Low rate',
      cfg_none: 'No target rates found on the pprConfig page', tot_hint: 'Rows read from the page you are on. 👤 = profile, ↪ = change function.',
      chg_btn: 'Change', chg_title: 'Change function / process path', chg_pick: 'Choose the new process path', chg_do: 'Open where the change is saved', chg_transfer: 'FCLM Labor Transfer', chg_kiosk: 'Labor Tracking Kiosk',
      chg_note: 'The login and the chosen process are copied for you; the change itself is saved in FCLM / Kiosk. To make it truly one-click, send me a screenshot of the Labor Transfer form.', chg_copied: 'Login + process copied',
      col_title: 'Inbound / Outbound colors', col_hint: 'IB = Inbound, OB = Outbound. Pick a preset or your own two colors — it changes right away and is saved for you only. Green / yellow / red always mean ≥95% / ≥85% / <85%.',
      col_light: 'Light (original)', col_deep: 'Deeper (default)', col_vivid: 'Vivid', col_purple_red: 'Purple / Red', col_teal_pink: 'Teal / Pink', col_gold_navy: 'Gold / Navy', col_custom: 'Custom',
      dz_short: 'do not change', dz_title: 'DANGER', dz_text: 'This mapping tells the script which rows of the weekly plan file are the targets. If you change it by mistake, the Daily Plan, End of Shift and alerts will show WRONG targets. Only change it if the weekly plan file format changed.',
      dz_ok: 'I understand — unlock to edit', dz_reset: 'Restore the original mapping', dz_bad: 'Mapping NOT saved — the format is wrong. Each entry needs "sec" and a "vol" list.',
      theme: 'Theme', theme_dark: 'Dark', theme_light: 'Light (day)', theme_auto: 'Auto (Windows setting)', theme_shift: 'By shift (day = light, night = dark)', glass_on: 'Glass style (turn off on slow PCs)', theme_toggle: 'Light / dark',
      rtp: 'Ready to pick', nyp: 'Not yet picked', cpt_later: 'CPTs after the next {h} h', cpt_pools_hint: 'Number of Rodeo tables found per work pool. If ReadyToPick or PickingNotYetPicked shows 0, send me a screenshot of Rodeo.',
      mgr_profile: 'Manager profile', mgr_years: 'Years at Amazon', mgr_site: 'Site / area', mgr_team_n: 'Associates', mgr_need_list: 'Team members who need attention', mgr_not_found: 'not found in the roster',
      mgr_not_found_hint: 'This manager was not found in the FCLM roster, so photo, login and years are missing. If the roster shows a manager login column, it will be used automatically.',
      years: 'years', months: 'months', email: 'Email', emp_profile: 'profile', tc_link: 'Time Card', tc_copy_open: 'copies ID + opens', tc_copied: 'Employee ID copied — paste it in the A to Z time card search',
      adapt_set: 'set link in ⚙ Settings', adapt_na2: 'ADAPT / engagement history from ADAPT is not pulled yet — use the ADAPT link, and log check-ins, huddles, coaching and STU above.',
      eng_title: 'Engagements (check-in · huddle · coaching · STU)', eng_ci: 'Check-in', eng_huddle: 'Huddle', eng_coach: 'Coaching', eng_stu: 'STU', eng_recog: 'Recognition',
      eng_note_ph: 'Note (optional)', eng_none: 'No engagements logged yet.', eng_local: 'Saved in this browser only (not in ADAPT).', eng_sug_stu: 'Suggest STU / coaching — {p} {v}', eng_sug_ci: 'Suggest check-in — new associate', eng_sug_late: 'Suggest huddle — arrived late',
      links_tpl: 'Associate & manager links', links_tpl_hint: 'Paste one real link for an associate and replace their login with {login} or their employee ID with {id} (also {badge}, {site}, {date}). Empty = the button copies the ID/login and opens the main page.',
      emp_open: 'Open profile', emp_copy_login: 'Copy login', emp_copy_name: 'Copy name', emp_copy_id: 'Copy ID', emp_copy_all: 'Copy all', emp_zoom: 'Click the photo to enlarge', emp_zoom_out: 'Click the photo to make it small again',
      emp_rates_shift: 'Performance this shift', emp_no_rates: 'No rate yet in the tracked processes this shift.', emp_links: 'Profiles and links', emp_fclm: 'Time Details', emp_photo: 'Badge photo',
      emp_mgr_of: 'Manager of {n} associates', job: 'Job title', tenure: 'Tenure', badge: 'Badge', fl_none: 'No check-in', fl_late: 'Late', fl_low: 'Low rate', fl_new1: 'New — week 1 (needs support)', fl_new2: 'New — week 2',
      fl_ok: 'Nothing to flag this shift', adapt_na: 'Engagement / ADAPT and process permissions are not connected yet — send me where that data lives and I will add it here.',
      atoz_tpl: 'A to Z profile link', atoz_hint: 'Optional. Paste the A to Z profile link format with {login} or {id} (for example open one associate in A to Z and replace their login with {login}). Empty = the A to Z button copies the login and opens A to Z.',
      atoz_copy_open: 'copies login + opens', atoz_copied: 'Login copied — paste it in the A to Z search', mgr_team_of: 'Team of', mgr_need: '{n} need attention', mgr_click: 'Click to show the team below',
      view_mgr: 'Managers', mgr_team: 'See team', mgr_att: 'Attendance', mgr_clear: 'All managers', mgr_sort: 'Sort', mgr_size: 'Team size', name_az: 'Name A–Z', mgr_copy: 'Copy for Slack', mgr_n: 'managers', mgr_title: 'Attendance by manager', mgr_noroster: 'not in roster',
      tab_now: 'Now', tab_plans: 'Plans', sub_metrics: 'JPH · Density · Stages', al_behind: 'behind', al_src: 'data source(s) failing', al_ok: 'All on track — nothing needs attention',
      simple_mode: 'Simple mode (fewer buttons)', full_mode: 'Full mode (all buttons)', pl_polish: 'Polish', pl_working: 'Polishing…', pl_english2: 'line(s) {l} still in English — edit before sending',
      eos_lang_hint2: 'Write in English or Spanish. ✨ Polish translates to Mexican Spanish, fixes spelling and codes, and shows a suggestion you can use or ignore — all on this page.',
      eos_w_en2: 'English text in: {f} — press ✨ Polish', tr_dl: 'Downloading Spanish translator', tr_done: 'translated', tr_phr: '{n} EOS phrases translated', tr_ready: 'Translator ready',
      tr_dlable: 'Translator downloads on first use', tr_none: 'Phrase library only', tr_note: 'Chrome built-in translator runs on this computer; notes do not leave the PC. Without it, the EOS phrase library is used.',
      by_short: 'by', tv_screens: 'Screens', tv_on: 'On', tv_add: 'Add', tv_min1: 'Keep at least one screen', done: 'Done', tv_order_hint: 'Choose which screens show on the TV and in what order. Saved right away.',
      snap_view: 'Screenshot view (fits screen)', detail_view: 'Detailed view', dl_png: 'Download rates image', copy_img: 'Copy image',
      snap_hint: 'Fits the panel with no scrolling. Maximize (▢) for bigger numbers, then Win+Shift+S — or download / copy the image.',
      img_copied: 'Image copied — paste it in Slack', copy_img_fail: 'Copy not allowed here — use Download', tv_view: 'TV View', tv_window: 'TV in its own window',
      tv_sec: 'TV: seconds per slide', tv_kpi: 'Rates at a glance', tv_flow: 'Flow vs target', tv_top: 'Top performers', tv_att: 'Attendance', tv_cpt: 'Next CPTs (QYY7)',
      click_details: 'Click any chart for details', hour: 'Hour', cumulative: 'Cumulative', no_pickers: 'No active pickers on this destination', pickers_by_dest: 'Pickers by destination (QYY7)',
      expected_site: 'Expected on site', ten_w1: 'New · week 1', ten_w1_s: '0–7 days, clocked in', ten_w2: 'New · week 2', ten_w2_s: '8–13 days, clocked in', ten_w3: '2+ weeks', ten_w3_s: '14+ days, clocked in',
      by_start: 'By shift start time (expected vs clocked in)', wp_filled: 'targets filled from the weekly plan', reset_plan: 'Reset to weekly plan', wp_hc_note: 'Planned HC comes from the weekly plan (Needed HC) unless you type it in Daily Plan.', click_shift: 'Click a day / night column to open that shift.',
    },
    es: {
      title: 'Centro de Mando', tab_overview: 'Resumen', tab_rates: 'Rates', tab_metrics: 'Métricas', tab_cpt: 'CPT QYY7',
      tab_att: 'Personal', tab_top: 'Mejores AA', tab_plan: 'Plan del Día', tab_eos: 'Fin de Turno', tab_links: 'Ligas',
      tab_sources: 'Fuentes de datos', tab_settings: 'Configuración',
      day: 'Día', night: 'Noche', auto: 'Auto (actual)', shift: 'Turno', updated: 'Actualizado', next_in: 'sig.', refresh: 'Actualizar',
      refreshing: 'Actualizando…', open_tab: 'Abrir en pantalla completa', open_window: 'Abrir en su propia ventana', minimize: 'Minimizar',
      maximize: 'Maximizar', restore: 'Restaurar', ib: 'Inbound', ob: 'Outbound', process: 'Proceso', volume: 'Volumen', rate: 'Rate',
      plan: 'Plan', pct_plan: '% al Plan', delta_hrs: 'Δ Hrs', hours: 'Horas', no_data: 'Sin datos todavía', loading: 'Cargando…', all: 'Todos',
      all_processes: 'Ver todos los procesos', productivity: 'Productividad', throughput: 'Throughput', on_target: 'en meta',
      near: 'cerca', below: 'bajo', clocked_in: 'Checaron', on_floor: 'En piso', on_break: 'Fuera / break', left: 'Salieron',
      no_checkin: 'Sin checada', late: 'Tarde', new_aa: 'AA nuevos', roster: 'Roster (turno)', ib_rate: 'IB % al plan',
      ob_rate: 'OB % al plan', plan_progress: 'Avance del plan del día', next_cpt: 'Próximo CPT', current_block: 'Bloque actual',
      block_leaders: 'Líderes del bloque actual (#1 por proceso)', jph_uph: 'JPH / UPH vs plan', density: 'Densidad',
      units_per_case: 'unidades / caja', units_per_pallet: 'unidades / pallet', units_per_tote: 'unidades / tote', pallets: 'Pallets',
      units: 'Unidades', cases: 'Cajas', ob_stages: 'Stages OB (contenedores STG)', destination: 'Destino', copy: 'Copiar',
      process_links: 'Function Rollup FCLM (este turno)', pending: 'Pendiente', picked: 'Pickeado',
      palletized: 'Paletizado', loaded: 'Cargado', csx: 'CSX', pickers: 'Pickers', progress: 'Avance', expired: 'CPTs vencidos',
      viable: 'Llegas con {n} pit(s)', need_pits: 'Necesitas {n} pits', at_risk: 'EN RIESGO', urgent: 'URGENTE', eff_hours: 'h efectivas',
      no_cpt: 'No hay CPTs próximos en la ventana', reactive: 'REACTIVE', cpt_off: 'El monitor de CPT está apagado en Configuración.',
      search: 'Buscar nombre, login, ID o gafete', status: 'Estado', manager: 'Manager', first_in: 'Primera entrada', last_punch: 'Última checada',
      current_process: 'Proceso actual', where_now: 'Dónde están los AA ahora (bloque actual)', copy_logins: 'Copiar logins',
      csv: 'CSV', dept: 'Depto', other: 'Otro', unassigned: 'Aún sin labor en un proceso medido', days: 'días',
      shift_total: 'Turno completo', min_hours: 'Horas mín.', no_associates: 'Aún no hay AA con horas suficientes', node: 'Nodo',
      diag: 'Revisión de datos', target: 'Meta', actual: 'Real', expected: 'Esperado ahora', vs_expected: 'vs esperado',
      req_rate: 'Necesario / h', hc_needed: 'HC necesario', add_row: 'Agregar meta', remove: 'Quitar', notes: 'Notas', hc_plan: 'HC planeado',
      saved: 'Guardado', flow: 'Flujo', plan_hint: 'Escribe las metas del turno. El avance y el ritmo se actualizan en cada refresh.',
      met: 'Cumplido', not_met: 'No cumplido', summary: 'Resumen de fin de turno', copy_slack_en: 'Copiar para Slack (EN)',
      copy_slack_es: 'Copiar para Slack (ES)', download_csv: 'Descargar CSV', snapshot_note: 'Se guarda solo en cada refresh, así sigue aquí cuando termina el turno.',
      attendance: 'Asistencia', top3: 'Top 3 por bloque', rates: 'Rates', check_links: 'Revisar todas las ligas', reachable: 'Funciona',
      needs_login: 'Pide login', failed: 'Falló', checking: 'Revisando…', source: 'Fuente', last_ok: 'Última actualización', time_ms: 'Tiempo',
      error: 'Error', ok: 'OK', retest: 'Volver a probar todo', language: 'Idioma', refresh_every: 'Actualizar cada (minutos)',
      thresholds: 'Colores (%)', green: 'Verde desde', yellow: 'Amarillo desde', zoom: 'Tamaño de letra', site: 'Sitio',
      panel_all: 'Mostrar el panel flotante en todas las páginas de FCLM / Rodeo', shifts: 'Turnos, breaks y bloques', start: 'Inicio',
      end: 'Fin', breaks: 'Breaks', blocks: 'Bloques', roster_letters: 'Letras de turno en roster (A,B,J,R,X,5)',
      late_tol: 'Tolerancia de retardo (min)', top_lists: 'Procesos para mejores AA (uno por línea)', jph_plans: 'Planes de JPH / UPH',
      cpt_cfg: 'Monitor de CPT (QYY7)', cpt_on: 'Activar monitor de CPT', csx_on: 'Contar CSX por CPT (más consultas)', reset: 'Regresar a valores iniciales',
      export_cfg: 'Exportar configuración', import_cfg: 'Importar configuración', save_settings: 'Guardar configuración', settings_saved: 'Configuración guardada',
      format_hint: 'Formato HH:MM-HH:MM, separados por comas', err_login: 'La sesión venció. Abre FCLM / Midway en una pestaña y vuelve a entrar.',
      no_plan: 'sin plan', none: 'Ninguno', sec_general: 'General', sec_ranges: 'Rates y mejores AA', sec_other: 'CPT, stages y roster',
      lines_per: 'un proceso por línea, igual que en el PPR de FCLM', shift_select: 'Turno', prev_shift: 'Turno anterior',
      on_shift: 'en turno', of: 'de', rows: 'filas', open: 'Abrir', test: 'Probar', link_note: 'El estado se revisa desde tu navegador con tu login.',
      cpt_window: 'Ventana de CPT (h)', csx_per_pit: 'CSX por pit / h', units_pallet: 'Unidades por pallet', buffer_h: 'Margen de pick (h)',
      cd_thresholds: 'Colores del conteo (min): verde >, amarillo >, rojo ≤', stg_on: 'Activar stages OB', refresh_stg: 'Actualizar stages',
      met_count: '{a} de {b} metas cumplidas', hc: 'HC', avg_rate: 'Rate', rank: '#', associate: 'Asociado', login: 'Login',
      note_top: 'Ordenado por rate en cada bloque; solo AA con las horas mínimas en ese proceso.',
      rate_basis: 'Base del rate', est: 'aprox.', top_n: 'Top',
      tab_week: 'Plan Semanal y Ligas', wp_title: 'Plan semanal', wp_upload: 'Subir plan semanal', wp_drop: 'Suelta aquí el archivo del plan (PDF, Excel .xlsx, CSV) o da clic en Subir',
      wp_reading: 'Leyendo plan…', wp_saved: 'Plan {w} cargado: {n} turnos', wp_err_header: 'No se encontró la fila de turnos Day / Night en el archivo',
      wp_err_lib: 'No cargó el lector de archivos. Reinstala el script o usa Excel / CSV.', wp_none: 'Aún no hay plan semanal. Sube el plan de esta semana para llenar las metas solas.',
      wp_check: 'Revisión del plan', wp_shifts: 'Turnos encontrados', wp_hc: 'Filas de headcount', wp_sections: 'Secciones de proceso', wp_flow_found: '{f}: meta encontrada en {n} de {m} turnos',
      wp_cur: 'El turno actual está en este plan', wp_this_shift: 'Este turno según el plan semanal', wp_week_view: 'La semana completa', wp_delete: 'Borrar plan',
      wp_export: 'Descargar como JSON', wp_from: 'del plan', wp_manual: 'manual', wp_plan_rate: 'Rate del plan', wp_act_rate: 'Rate real', wp_needed_hc: 'HC necesario',
      wp_avail_hc: 'HC disponible', wp_hours: 'Horas planeadas', wp_section: 'Sección', wp_loaded: 'Cargado', wp_file: 'Archivo', wp_hc_vs: 'HC planeado vs checaron',
      wp_planned: 'Planeado', wp_select: 'Plan', wp_map: 'Relación con el plan semanal (JSON)', wp_type_hint: 'Deja la meta vacía para usar el valor del plan semanal.',
      auto_fit: 'Ajustar a la pantalla (sin usar zoom del navegador)', wp_all_rows: 'Todas las filas del plan', wp_total: 'Total', wp_daily: 'total del día',
      tab_flow: 'Flujo', now: 'ahora', goal: 'Meta', pace_line: 'Ritmo de la meta', actual_line: 'Real', projection: 'Proyección al fin del turno', cum_title: 'Acumulado vs meta',
      hourly_pct: '% al plan por hora (IB vs OB)', hourly_rate: 'Rate por hora vs plan', pct_by_process: '% al plan por proceso', att_mix: 'Checaron por departamento',
      status_mix: 'Estado de los AA', hc_vs: 'Headcount: planeado vs checaron', week_trend: 'Semana: meta vs real por turno', verify_fclm: 'Verificar en FCLM',
      verify_hint: 'Da clic en FCLM ↗ junto al proceso para revisar los números en FCLM; da clic en un nombre para ver el detalle del AA.',
      view_grid: 'Cuadrícula', view_proc: 'Por proceso (dónde están)', view_table: 'Tabla', show_all: 'Ver todos', last60: 'Dónde están = más horas en los últimos 60 min',
      by_block: 'Por bloque', compare_blocks: 'Comparar bloques', all_paths: 'Todos los procesos', created_by: 'Creado por', saved_weeks: 'Semanas guardadas',
      active_now: 'activa ahora',



      eos_numbers: 'números', eos_include: 'Incluir', eos_lang_hint: 'Escribe en inglés o español — el reporte sale en español mexicano. Usa ✔ Revisar para corregir ortografía y formato, o ✨ AWS Quick para traducir y pulir.',
      eos_hint2: 'Los números se llenan solos y van arriba del reporte; las notas IB y OB con su Bridge van abajo. Todo lo que escribes se guarda para este turno.',
      bridge_hint: '(problema que pasó / lo que pasa al siguiente turno)', eos_w_dest: 'Camiones sin destino en la(s) línea(s): {l}', eos_w_en: 'Texto en inglés en: {f} — usa ✨ AWS Quick para traducir',
      trk_auto: 'Llenar camiones cargados automáticamente', trk_hint: 'Abre IDX o YMS, selecciona la tabla (Ctrl+A, Ctrl+C) y pégala aquí. El script encuentra cada VRID con su destino y pallets. O intenta leer IDX directo.',
      trk_ph: 'Pega aquí la tabla de IDX / YMS / SSP', trk_add: 'Agregar camiones', trk_idx: 'Intentar leer IDX', trk_none: 'No se encontraron VRID en el texto', trk_added: '{n} camiones agregados ({d} ya estaban)',
      trk_idx_none: 'IDX no regresó camiones (la página los carga en el navegador) — copia la tabla y pégala', img_title: 'Imágenes del EOS', img_add: 'Agregar imágenes', img_drop: 'Arrastra imágenes aquí, da clic para elegir, o pega con Ctrl+V (máx. 8)',
      img_rates: 'Imagen de rates', img_max: 'Máximo 8 imágenes', img_added: '{n} imagen(es) agregada(s)', img_dl_all: 'Descargar todas las imágenes', slack_send: 'Enviar a Slack', slack_title: 'Enviar a Slack',
      slack_s1: 'El canal de Slack se abre en otra pestaña.', slack_s2: 'El texto ya está copiado — da clic en el cuadro de mensaje y presiona Ctrl+V.', slack_s3: 'Agrega la(s) {n} imagen(es): arrastra los archivos descargados al mismo mensaje, o usa los botones Copiar de abajo y pégalas una por una.',
      slack_s4: 'Da Enviar. Texto e imágenes salen juntos en un solo mensaje.', slack_edit: 'Lo publicas tú, así que puedes editar el mensaje en Slack después (⋯ → Editar mensaje).', slack_open: 'Abrir canal',
      slack_nochan: 'No hay canal de Slack — agrégalo en Configuración', slack_set: 'Poner canal de Slack', slack_chan_set: 'Canal de Slack listo', slack_cfg_hint: 'Pega la liga del canal (en Slack: clic derecho en el canal → Copiar enlace). El webhook es opcional: publica el texto en un clic, pero sin imágenes y el mensaje no se puede editar.',
      slack_chan: 'Liga del canal', slack_wh: 'Webhook (opcional)', slack_wh_note: 'Publica solo el texto, como app. No lleva imágenes y no se puede editar después.', slack_wh_send: 'Publicar texto ahora por webhook', slack_wh_confirm: '¿Publicar el EOS en Slack ahora por webhook?', slack_wh_ok: 'Publicado en Slack',
      pl_check: 'Revisar', pl_quick: 'Pulir con AWS Quick', pl_quick_copied: 'Copiado — pégalo en AWS Quick y luego pega aquí la respuesta', pl_sug: 'Sugerencia', pl_use: 'Usar sugerencia', pl_keep: 'Dejar el mío', pl_changes: 'cambios',
      pl_nochange: 'No hace falta cambiar nada', pl_english: 'la(s) línea(s) {l} parecen en inglés — usa AWS Quick para traducir', pl_line: 'Línea', pl_emoji: 'se quitó emoji', pl_punct: 'espacios / puntuación', pl_cap: 'mayúscula', pl_period: 'punto final',
      pl_empty: 'No hay nada que revisar', pl_all_ok: 'Las notas se ven bien', pl_review_all: 'Pulir todas las notas', pl_review_title: 'Revisa las notas antes de enviar', pl_review_hint: 'Tu texto está a la izquierda y la sugerencia a la derecha. Aplica las sugerencias o envía como lo escribiste.',
      pl_yours: 'El tuyo', pl_apply_send: 'Aplicar sugerencias y enviar', pl_send_asis: 'Enviar como lo escribí', cancel: 'Cancelar',
      eos_report: 'Reporte EOS (1 clic)', eos_copy: 'Copiar EOS para Slack', eos_txt: 'Descargar .txt', eos_reset: 'Borrar reporte de este turno', eos_copied: 'EOS copiado — pégalo en Slack',
      eos_hint: 'Los números se llenan solos (asistencia, rates, plan, recibo, sort, stages, pick). Solo escribe camiones, WIP y notas — se guardan para este turno. El reporte sale en español, listo para Slack.',
      eos_auto: 'auto', eos_received: 'Unidades recibidas', eos_stowed: 'Estibado (QYY7)', eos_trucks_in: 'Camiones descargados', eos_trucks_out: 'Camiones cargados (Ruta | VRID | Pallets)', eos_one_per_line: 'Un camión por línea',
      eos_out_hint: 'Un camión por línea: TLC1->GDL1 | VRID | pallets. También puedes pegar líneas como "DD128 QYY7-TLC1/MEX6 VRID:113HGF4Q1 14".',
      eos_late: 'Unidades late', eos_dest: 'Cambios de destino', eos_notes_ib: 'Notas IB', eos_notes_ob: 'Notas OB', eos_notes_hint: 'Una nota por línea — se queda tal cual la escribes',
      eos_wip: 'WIP para siguiente turno', eos_wip_other: 'Otro WIP (uno por línea)', eos_q_empty: 'Jaulas vacías', eos_q_full: 'Jaulas con mercancía', eos_q_pend: 'Pendientes',
      eos_preview: 'Vista previa', eos_warn: 'Revisa antes de enviar', eos_ok: 'Todo está lleno', eos_w_aa: 'La asistencia está vacía', eos_w_data: 'Aún no cargan los rates — da clic en Actualizar',
      eos_w_ib: 'Las notas IB están vacías', eos_w_ob: 'Las notas OB están vacías', eos_w_wip: 'El WIP está vacío', eos_w_out: 'No hay camiones cargados', eos_w_pal: 'Camiones sin pallets en la(s) línea(s): {l}',


      tr_test: 'Probar traductor', tr_testing: 'Probando traductor…', tr_browser: 'Navegador', tr_lib: 'Resultado con biblioteca de frases', tr_err_noapi: 'Este navegador no tiene traductor integrado (requiere Chrome 138 o más nuevo)',
      tr_err_unavail: 'Inglés → español no está disponible en esta PC', tr_ok_hint: 'El traductor de Chrome funciona — ✨ Pulir lo va a usar.', tr_fail_hint: 'El traductor de Chrome no está disponible aquí, así que ✨ Pulir usa la biblioteca de frases EOS y el diccionario. Actualiza Chrome (chrome://settings/help) a 138+ para traducción completa; mándame esta pantalla si sigue fallando.',
      slack_web: 'Abrir en navegador', slack_app: 'Abrir en la app de Slack', slack_name: 'Nombre del canal', slack_use_app: 'Abrir en la app de escritorio de Slack en vez del navegador',






      theme_vantage: 'Vantage (default)', col_solid: 'Sólido (default)', g_now: 'Ahora', g_gap: 'Diferencia vs meta', g_goal_s: '100% del plan', g_above: 'arriba de la meta', g_below: 'abajo de la meta', g_mean_g: 'En meta', g_mean_y: 'Cerca — empujar para llegar', g_mean_r: 'Abajo de 85% — actuar ya', g_mean_na: 'Sin datos', glow_on: 'Brillo (IB naranja / OB azul)', views_reset: 'Restablecer vistas', pick_left: 'Tiempo para pickear', pick_by: 'Pickear antes de', ready_load: 'paletizado y listo para cargar', pick_late: 'Se pasó la hora de pick', ready_min: 'Minutos antes del CPT en que todo debe estar paletizado y listo para cargar',
      ssd_rules_title: 'Reglas SSD (indicaciones del OM)', ssd_r1: 'No podemos paletizar nada de lo que va a SSD usando UPPs (mangas azules).', ssd_r2: 'El CPT es cuando tiene que SALIR, no cuando se tiene que pickear. A la hora del CPT todo el volumen ya tiene que estar paletizado y listo para cargar — el pick debe terminar {m} min antes.',
      ssd_r3: 'Identificar jaulas con imanes y no mezclar el dockeo de SSD con el de otros destinos.', ssd_r4: 'Auditar Rodeo: al terminar de dockear cada batch / CPT de SSD debe haber 0 units en PickingPicked y todo el volumen en Palletized. Si no, quedó inventario en la jaula o en los bines (física o virtualmente) — analizar y corregir de inmediato.',
      aud_title: 'Auditoría Rodeo SSD', aud_hint: 'Después de cada CPT de SSD: PickingPicked debe estar en 0 y todo el volumen en Palletized. Mientras haya units en PickingPicked no salen del edificio pero siguen ofreciendo una promesa de entrega al cliente.',
      aud_fail: 'Quedan units en PickingPicked', aud_late: 'Falta pickear después de la hora límite', aud_ok: 'Limpio — todo paletizado', aud_open: 'En proceso', aud_bad: 'por corregir', emp_status: 'Estatus', agency: 'Agencia', atoz_mgr: 'Liga de perfil A to Z del manager',
      dk_barh: 'Altura del dashboard (% de pantalla)', td_who_h: 'Mostrar / ocultar quién editó cada segmento', td_review_h: 'Abrir el resumen de tiempo — clic afuera para cerrar', td_tot_h: 'Mostrar / ocultar el panel de TOT en lote', td_wait: 'La tabla de tiempo aún no carga — intenta en un momento', td_close_h: 'clic afuera para cerrar', we_none: 'No hay segmentos editados en esta página', tot_need: 'no se encontró el formulario de edición (lista de procesos) en esta página', tot_none: 'no se pudo crear el panel', hl_mode: 'Resaltado en Process Path Rollup', hl_goal: 'Verde = meta cumplida (≥100%) · Rojo = no cumplida', hl_tiers: 'Verde ≥95% · Amarillo ≥85% · Rojo <85%', hl_off: 'Apagado',
      col_open: 'Cambiar colores IB / OB', col_where: 'Los colores se cambian desde el dashboard: clic en 🎨 en el encabezado o en la leyenda IB / OB.', col_hint2: 'Elige cualquier color — las letras, barras y etiquetas se ajustan solas para que se lean bien en modo día y noche.', col_presets: 'Combinaciones listas', col_pick: 'Elige un color', col_close: 'Los colores de IB y OB se parecen mucho — elige colores más fáciles de distinguir.', col_swap: 'Intercambiar IB / OB', col_reset: 'Restablecer', col_preview: 'Vista previa', col_sample: 'Texto de ejemplo', cfg_optional: 'Esta página de pprConfig no tiene columna de rate meta — se usa el plan rate del PPR (OK).',
      src_explain: 'Fuentes de datos = las páginas de FCLM, Rodeo y otras que el dashboard lee en segundo plano para sacar sus números. Verde = cargó bien. Rojo = no se pudo leer esa página (casi siempre sesión vencida / Midway, o la página cambió) — los números que vienen de ahí se quedan vacíos hasta que funcione. Presiona Volver a probar después de iniciar sesión.', src_all_ok: 'todos los datos cargados', src_some_bad: 'algunas páginas no se pudieron leer — ver Fuentes de datos', fit_screen: 'Ajustar a pantalla', fit_hint: 'Reduce los 4 cuadros para que quepan en una pantalla (para capturas). Clic otra vez para usar scroll.',
      pid_missing_t: '{n} procesos de {wh} todavía no tienen ID de Function Rollup', pid_open: 'clic para agregarlos (opcional)', pid_missing_h: 'FCLM no pone liga en estas filas, por eso no cargan sus top performers. Abre Function Rollup, elige el proceso, copia el processId de la barra de dirección (el número largo) y pégalo aquí. Se guarda y se usa desde ahora.', pid_title: 'Process IDs escritos a mano (almacén → proceso → processId)', upd_title: 'Actualizaciones', upd_url: 'Liga de actualización (archivo .user.js publicado)', upd_check: 'Buscar actualización ahora', upd_hint: 'Déjalo vacío para usar la liga desde donde se instaló el script. Todos los que instalaron desde esa liga ven “⬆ Actualización disponible” cuando subes una versión nueva.', upd_nourl: 'Todavía no hay liga de actualización — instala el script desde tu liga publicada, o pégala en Configuración → Actualizaciones', upd_bad: 'La liga no regresó un userscript', upd_err: 'No se pudo abrir la liga de actualización', upd_avail: 'Actualización disponible', upd_latest: 'Ya tienes la última versión', upd_latest_s: 'al día:', upd_click: 'Abre la versión nueva — da clic en “Actualizar” en la pantalla de Tampermonkey y recarga la página',
      upd_pop_t: 'Hay una versión nueva', upd_pop_have: 'tienes', upd_now: 'Actualizar ahora', upd_later: 'Después', upd_pop_h: 'Actualizar ahora abre la versión nueva: da clic en “Actualizar” en Tampermonkey y recarga la página. Después oculta este aviso 4 horas (el botón verde sigue en la barra).', upd_snoozed: 'OK — te lo recuerdo en 4 horas',
      td_showing: 'Día que muestra esta página', td_yday: 'ayer', tot_old: 'otro script de TOT sigue activo — apágalo en Tampermonkey (este ya viene incluido)', close: 'Cerrar',
      toth_h: 'Mostrar / ocultar la lista de asociados de esta página (no abre el dashboard)', toth_hint: '🕘 = abrir Time Details del asociado (ahí usas ⚡ TOT Código Rápido) · 📋 = copiar login · ↪ = copiar login + abrir Labor Transfer', toth_td: 'Abrir Time Details de este asociado (pestaña nueva)', copied: 'Copiado',
      cpt_prog_t: 'Avance de pick por CPT (QYY7)', to_pick: 'Por pickear', left_s: 'faltan', ob_t: 'Outbound por destino', ob_chart: 'Pickeado → Paletizado → Cargado por destino', ob_waiting: 'Por paletizar', ob_staged: 'Paletizado (staging)', ob_next: 'Siguiente CPT', ob_hint: 'Datos de Rodeo (QYY7). PickingPicked = pickeado pero aún no paletizado — debe quedar en 0 después de cada CPT. Los pallets son estimado (unidades ÷ unidades por pallet).', ob_upp: 'Pon “unidades por pallet” en Configuración → CPT para ver el estimado de pallets.',
      dk_pos: 'Posición de la barra', dk_pos_inline: 'Debajo del formulario de fecha (se mueve con la página)', dk_pos_float: 'Flotante — arrastrar a cualquier lugar', dk_pos_top: 'Barra fija arriba', dk_pos_bottom: 'Barra fija abajo', dk_scale: 'Tamaño de la barra', dk_bigger: 'Más grande', dk_smaller: 'Más chica', dk_open_dash: 'Dashboard', panel_pages: 'Mostrar el dashboard completo en estas páginas de FCLM (las demás solo muestran sus herramientas):', td_tools: 'Herramientas de Time Details', td_prev: 'Día', td_next: 'Día', td_today: 'Hoy', td_hide: 'Ocultar filas menores a', td_hide_h: 'Oculta filas de tiempo directo menores a N minutos (las editables se quedan)', td_who: 'Quién editó', td_review: 'Resumen de paths', td_info: 'Nivel / antigüedad', qc_now: 'ahora', qc_left: 'TOT pendiente', qc_coded: 'Codificado', qc_selected: 'Seleccionado', qc_bars: 'barras', qc_clean: 'Tiempo limpio', qc_sel_tot: 'Seleccionar TOT', qc_sel_all: 'Seleccionar todo', qc_clear: 'Limpiar', qc_only_tot: 'Solo TOT', qc_reload: 'Recargar página', qc_reload_h: 'Recarga FCLM para ver los códigos guardados en la tabla', qc_empty: 'No hay barras', qc_proc: 'Proceso', qc_func: 'Función', qc_pick_proc: 'Elige proceso…', qc_pick_func: 'Elige función…', qc_loading: 'Cargando funciones…', qc_prev: 'Último usado', qc_prev_h: 'Usa el proceso y función de la última barra codificada en esta página', qc_noprev: 'No hay barra codificada en esta página', qc_submit: 'Codificar', qc_sending: 'Guardando', qc_hint: 'Elige barras, proceso + función y luego Codificar (Ctrl+Enter).', qc_none_sel: 'Selecciona al menos una barra', qc_pick: 'Elige proceso y función primero', qc_nojq: 'La página de FCLM no está lista — recarga', qc_ok_n: 'guardadas', qc_bad_n: 'fallaron (pasa el mouse sobre ✖)', qc_done: 'guardado', qc_unknown: 'Error desconocido', qc_nomatch: 'FCLM no confirmó — recarga y revisa', sh_prev: 'Turno anterior', sh_next: 'Turno siguiente', sh_date: 'Ir a una fecha (mantiene Día/Noche)', sh_now: 'Ahora', sh_now_h: 'Volver al turno actual', sh_future: 'sin iniciar', sh_prev_days: 'Turnos anteriores', sh_next_days: 'Turnos siguientes', sh_on_page: 'Este turno está en la página de FCLM', sh_click_h: 'clic = el dashboard cambia al instante · Shift+clic = también recarga FCLM', sh_load_page: 'Cargar en página', sh_load_page_h: 'Mostrar también este turno en la tabla de FCLM (recarga la página)', zm_open: 'Abrir en grande', zm_prev: 'Anterior', zm_next: 'Siguiente', zm_keys: 'para cambiar', sup_btn: 'Roles de apoyo', sup_hidden: 'ocultos', sup_hours: 'por horas', sup_h: 'TO Lead/PA, TO Problem Solve, Transfer Out Support y otros roles de apoyo reciben todo el volumen del path en FCLM, así que su UPH no es su propio trabajo. Ocultos o por horas trabajadas.', sup_note: 'Rol de apoyo — ordenado por horas trabajadas, no por rate', bad_rows: 'asociado(s) fuera: más horas de las que tiene el bloque (fila de FCLM mal leída)', bad_h: 'Abre FCLM ↗ de este proceso para revisar. Manda captura del encabezado de la tabla para corregir las columnas.', odd_rows: 'Rates arriba de 400% del plan — el plan de este proceso puede estar mal (revisa pprConfig) o el volumen es compartido', odd_h: 'Revisa el plan en FCLM pprConfig o Ajustes → planes JPH', wrong_cols: 'Los números de este proceso se ven mal (las horas no caben en el bloque) — da clic en FCLM ↗ y manda captura de la tabla', eos_all1: 'Copiar todo', eos_all2: 'Ahora copia las imágenes (paso 2)', eos_all_h: 'Paso 1 copia todo el texto del reporte. Pégalo en Slack. Paso 2 copia TODAS las imágenes en una sola. Pégala también.', eos_all_t1: 'Reporte copiado — pégalo en Slack y da clic otra vez en el botón naranja para las imágenes', eos_all_t2: 'Todas las imágenes copiadas en una sola — pégala en Slack', eos_dl_all: 'Descargar todo', eos_dl_h: 'Descarga el reporte (.txt) + una imagen con todas las imágenes', eos_dl_done: 'Reporte + imágenes descargados', eos_img_all: 'Copiar imágenes', eos_img_h: 'Copia todas las imágenes (rates, TOT, tus fotos) en una sola', tot_log_h: 'Revisiones de TOT guardadas desde TOT Código Rápido (Time Details). Va al EOS como una imagen.', tot_log_clear: 'Borrar las revisiones de TOT de este turno', qc_eos: 'Agregar al EOS', qc_eos_h: 'Guarda este asociado (minutos codificados y TOT pendiente) en la imagen de TOT del Fin de Turno', qc_eos_ok: 'Agregado al EOS — {n} asociado(s) en la imagen de TOT', qc_eos_pending: 'Este asociado todavía tiene {m} min de TOT. ¿Agregar al EOS de todos modos?', eos_img_plan: 'PLAN DEL TURNO', eos_img_ib: 'Recibo y transferencias de entrada', eos_img_ob: 'Sort, transferencias de salida y dock', eos_img_flow: 'Flujo', eos_img_name: 'Imagen Plan + Rates', eos_img_view: 'Clic para ver la imagen', eos_in_text: 'en texto', eos_only_text: 'Solo texto', eos_only_img: 'Solo imágenes', eos_hint3: 'Llena los cuadros 1 → 9 (los números con “auto” vienen de FCLM / Rodeo — escribe para cambiarlos). Luego da clic en Copiar todo y pega en Slack (2 pegadas: texto y luego imágenes). Descargar todo guarda el texto + una imagen.', eos_mgr_auto: 'La asistencia por manager se agrega sola', eos_ti_hint: 'líneas con QYY7 = TI, el resto = NVF', eos_units_pend: 'unidades pendientes', eos_stg_auto: 'Los stages vienen solos de tantei —', eos_dest_n: 'destinos', eos_stg_off: 'Stages apagados (⚙ Incluir)', tab_dock: 'Carga', ssp_sched: 'Programado', ssp_loading: 'Cargando', ssp_ready: 'Listo para salir', ssp_done: 'Salió', ssp_cancel: 'Cancelado', ssp_other: 'Otro', ssp_w_shift: 'Este turno', ssp_w_next: 'Próximas 6 h', ssp_w_all: 'Todo', ssp_copy: 'Copiar cargas', ssp_to_eos: 'Al EOS', ssp_to_eos_h: 'Pone las cargas que salieron este turno en el cuadro Dock del EOS (puerta, ruta, VRID, pallets)', ssp_from: 'Traer de SSP', ssp_src_page: 'de la página SSP', ssp_src_api: 'en vivo', ssp_help: 'No se pudo leer SSP. Abre la página SSP Outbound una vez (con sesión iniciada) — el script la lee y manda las cargas aquí:', ssp_login: 'abre SSP e inicia sesión', ssp_loads: 'Cargas', ssp_late: 'Tarde', ssp_late_h: 'Ya pasó la salida programada y el camión no ha salido', ssp_late_al: 'carga(s) tarde', ssp_pal_h: 'Pallets en cargas que salieron', ssp_route: 'Ruta', ssp_door: 'Puerta', ssp_carrier: 'Transportista', ssp_raw: 'Campos de SSP (primera carga) — manda captura si una columna sale vacía', ssp_raw_none: 'Sin datos en vivo (datos de la página o error)', ssp_reading: 'leyendo cargas…', ssp_shared: 'cargas enviadas al dashboard ·', ssp_none_page: 'no se encontraron cargas en esta página', ssp_none_done: 'Todavía no salen cargas este turno', ssp_added_eos: 'cargas agregadas al EOS', eos_mgrs_h: 'Nombres separados por comas. Se guardan para los siguientes turnos.', eos_w_mgrs: 'Agrega los managers en sitio (cuadro 8)', eos_lang: 'Idioma del reporte', eos_lang_h: 'Elige el idioma del texto e imagen del EOS. Copiar todo y Descargar todo usan este idioma. (Las notas quedan como se escribieron.)', ssp_conn_t: 'Conectar SSP (una vez por sesión)', ssp_conn_h: 'SSP solo da sus datos a su propia página. Da clic en el botón: SSP se abre en otra pestaña y manda las cargas de TLC1 + QYY7 aquí cada minuto. Deja esa pestaña abierta (puedes minimizarla).', ssp_conn_b: 'Conectar SSP', ssp_connecting: 'Abriendo SSP en otra pestaña — las cargas llegan en unos 20 segundos', ssp_src_tab: 'vía pestaña SSP', ssp_out_win: 'Hay {n} cargas, pero ninguna en esta ventana — elige “Todo”', ssp_cols: 'Columnas en la página SSP', eos_mgrs_auto_h: 'del roster (managers que checaron o tienen a su equipo en piso). Escribe aquí para cambiarlo.', eos_mgrs_none: 'Escribe los nombres separados por comas (el roster no mostró managers en sitio).', eos_mgrs_back: 'Volver a automático', ssp_send: 'Enviar al dashboard', ssp_tab_on: 'SSP conectado', ssp_tab_off: 'Pestaña SSP cerrada', ssp_tab_h: 'Una pestaña SSP Outbound abierta manda las cargas de TLC1 + QYY7 cada minuto y contesta los cambios de fecha en segundos', ssp_date_h: 'Elige cualquier turno o fecha — se traen de SSP las cargas de esa ventana.', ssp_door_mem: 'Puerta guardada de cuando el camión estaba cargando', ssp_door_gone: 'SSP quita la puerta cuando el camión sale (y no se vio antes en la puerta)', ssp_door_none: 'Todavía sin puerta en SSP', ms_title: 'Managers en sitio', ms_in: 'checó', ms_team: 'de su equipo en piso', ms_added: 'agregado', ms_none: 'No se encontraron managers en el roster para este turno — agrégalos abajo', ms_add_ph: 'Agrega un nombre (ej. Nombre Apellido)', ms_add: 'Agregar', ms_reset: 'Volver a automático', ssp_door_n: '{a} de {b} cargas tienen puerta', ssp_door_by_st: 'por estado', trk_h: 'Rastrear este camión en Relay (dónde va ahora)', trk_all: 'Rastrear salidas', trk_all_h: 'Lista de camiones que salieron este turno con botón para rastrear cada uno', trk_title: 'Camiones que salieron — rastreo', trk_btn: 'Rastrear', trk_pop_h: 'Da clic en Rastrear para ver dónde va el camión (Relay se abre en otra pestaña). También puedes dar clic en el VRID en la tabla de Carga.', trk_open_all: 'Abrir todos en pestañas', trk_copy: 'Copiar links', trk_many: '¿Abrir {n} pestañas?', ssp_sq_h: 'Clic = mandar las cargas al dashboard ahora. Verde = funcionando, rojo = problema.', ssp_busy: 'ya se está enviando…', ssp_sending: 'enviando…', ssp_sent: 'enviado', dep_title: 'Camiones que salieron', dep_every: 'se revisa cada {s} s', dep_where: 'Avisarme en', dep_dash: 'Dashboard', dep_desk: 'Escritorio', dep_desk_h: 'Aviso de Windows, aunque el dashboard esté detrás de otras ventanas', dep_slack_h: 'Manda “Salió TLC1->MEX6 | VRID … | puerta | pallets | hora + link de rastreo” al webhook de Slack en Ajustes', dep_slack_nowh: 'Primero agrega un webhook de Slack en Ajustes → Slack', dep_none: 'Todavía no salen camiones este turno (aparecen aquí 1–2 minutos después de salir)', dep_test: 'Avisos de escritorio activados ✔', dk_click_f: 'clic para ver solo estos', dk_filter: 'Mostrando', pl_title: 'Agregar procesos con links de FCLM', pl_sub: 'ej. Stow, Case to Cage', pl_h: 'Abre el proceso en FCLM Function Rollup, copia el link de la barra de direcciones y pégalo aquí (uno o varios). Del link se toma el nodo y el proceso y se agrega a Top Performers.', pl_add: 'Agregar', pl_saved: 'IDs guardados', pl_none: 'Pega al menos un link de FCLM', pl_reading: 'Leyendo {n} link(s)…', pl_ok: 'proceso(s) agregados', pl_name_q: '¿Nombre del proceso para {wh} processId {pid}?', dk_to_icon: 'Ocultar todo — solo queda un ícono cuadrado en la pantalla', dk_from_icon: 'Clic = regresa la barra · arrastrar = mover', tm_h: 'Medida para ordenar este proceso (auto = la que usa FCLM para este path: unidades, cajas o jobs). Clic para cambiar: auto → UPH → CPH → JPH → PPH (pallets).', tm_tbl: 'Cómo se leyó la tabla de FCLM', tm_nohdr: 'No se encontró el encabezado de la tabla — se usó la lectura anterior', tab_ovw: 'Resumen', ti_ovw: 'Todo el turno en una pantalla: cada proceso con % al plan, volumen, rate / plan y Δ hrs, más productividad y la meta del turno. Clic en una tarjeta para ver detalle; las otras pestañas abren en su propia pestaña del navegador.', ov_done: 'Trabajado', ov_left: 'Restante', hrs: 'hrs', tabs_newtab: 'En la página de FCLM, las pestañas abren en una nueva pestaña del navegador', rvg_aa: 'AAs ahora', rvg_aa_h: 'Promedio de asociados trabajando en este path ahora (horas FCLM ÷ horas del turno hasta ahora). 📅 = HC del plan semanal', rvg_need: 'Necesario / AA', rvg_need_h: 'Rate que cada asociado debe hacer desde ahora para llegar a la meta de volumen = volumen que falta ÷ (AAs ahora × horas que faltan). Verde = el rate actual alcanza. Menos gente que el plan → sube; más gente → baja.', src_stg: 'Fuente: Tantei (troubleshoot de Sort Center) — cuenta los contenedores en cada stage STG-<destino> en este momento, para TLC1 y QYY7. Los destinos vienen de ⚙ Ajustes → STG.', src_dock: 'Fuente: SSP Outbound Dock (la pestaña de SSP conectada al dashboard) — cada tráiler con estado Salió en este turno. El mismo tráiler (VRID) cargado en los dos sitios cuenta como UNA carga.', new_tab: 'Nueva pestaña', ti_rates: 'Qué tan rápido trabaja cada process path vs su plan, por hora. % al plan = rate ÷ plan. Verde ≥ 95% · Amarillo ≥ 85% · Rojo < 85%.', ti_goal: 'Rate = velocidad por hora. Meta = volumen total del turno. Necesario / AA = lo que cada asociado debe hacer desde ahora con la gente que sí tenemos.', ti_metrics: 'Jobs por hora, densidad (unidades por caja / pallet / tote) y stages de outbound por destino.', ti_flow: 'Cómo avanza el turno hora por hora: volumen vs meta y rate por hora. Línea punteada = plan, franjas grises = breaks.', ti_top: 'Los mejores asociados por proceso y bloque de tiempo, según su propio rate (UPH, CPH o JPH) de FCLM.', ti_eos: 'Arma el reporte de fin de turno (texto + imagen) para Slack. Los números se llenan solos — solo escribe las notas.', ti_now: 'Las alertas y números más importantes del turno ahora.', ti_board: 'Pantalla grande para el start-up: metas, rates y mejores asociados.', ti_att: 'Quién checó, quién llegó tarde o falta, por manager y proceso.', ti_cpt: 'Unidades por pickear antes del corte de cada camión (CPT).', ti_dock: 'Camiones de salida: programados, cargando, salieron y tarde.', ti_plans: 'Metas del día, plan semanal, links y fuentes de datos.',
 h_pct: 'Rate ÷ plan. 100% = justo en plan', h_rate: 'Unidades (o cajas / jobs) por hora de labor ahora', h_plan: 'Rate meta por hora', h_vol: 'Total de unidades hechas en este turno', h_dh: 'Horas ganadas (+) o perdidas (−) vs el rate del plan',
 pd_each_rcv: 'Recibo de unidades sueltas de proveedor', pd_case_rcv: 'Recibo de cajas completas', pd_pal_rcv: 'Recibo de pallets completos', pd_decant: 'Abrir cajas y pasar unidades a totes', pd_rcv_sup: 'Apoyo de recibo (water spider, PA…)', pd_rcv_tot: 'Todo el recibo junto', pd_ib_ps: 'Solución de problemas de inbound (dañados, sin etiqueta…)', pd_ib_tot: 'Todo inbound junto', pd_sort_sup: 'Apoyo de sort — solo horas, sin rate propio', pd_sort: 'Sorteo de unidades a su ruta destino', pd_pltz: 'Armar pallets de salida por destino', pd_rwc: 'Retrabajo / consolidación de contenedores', pd_dock: 'Mover y cargar pallets a los camiones', pd_to_sup: 'Apoyo de outbound (MHE, water spider…)', pd_lead: 'Leads y process assistants', pd_ps: 'Resolver problemas para que el producto siga fluyendo', pd_pick: 'Pick de cajas en rack (montacargas) para transferencias', pd_to_tot: 'Todo transfer out junto', pd_da: 'Transferencia entre edificios — rate total de outbound', pd_cti: 'Recibo de cajas de transferencia del sitio hermano', pd_ti: 'Todo transfer in', pd_rsr: 'Estiba en ubicaciones de reserva', pd_stow: 'Acomodar producto en ubicaciones', pd_tp: 'Unidades movidas por hora de labor — todo el sitio', pd_ws: 'Mantiene las estaciones surtidas de material', modern: 'Diseño moderno', tab_info: 'Explicaciones cortas (títulos de pestañas y descripción de procesos)', tab_charts: 'Gráficas', line_charts: 'Gráficas de línea (rate por hora)', easy_lbl: 'Modo simple para el equipo (Rates, Métricas, Mejores AA, Fin de turno + barra pequeña)', easy_h: 'Apagado = regresan todas las pestañas y herramientas (Ahora, Start-up, Personal, CPT, Dock, Flujo, Planes…)', bd_v_goals: 'Metas de hoy', bd_v_rates: 'Rates + asociados', bd_v_top: 'Top 3', bd_gray: 'Gris', bd_goals_day: 'Metas de hoy', bd_goals_night: 'Metas de esta noche', bd_goals_shift: 'Metas del turno', bd_goals_sub: 'Cada proceso tiene su rate — ¡vamos por la meta!', bd_goals_none: 'Todavía no hay metas para este turno — sube el plan semanal o escribe las metas en Planes → Diario.', bd_u_cases: 'cajas por hora', bd_u_units: 'throughput por hora', bd_pace: 'Ritmo', bd_vs_avg: 'vs prom.', tab_board: 'Start-up', bd_goal: 'Meta del turno (volumen)', bd_rates: 'Rates por process path', bd_avg: 'prom.', bd_path: 'Path', bd_prev_sh: 'Turno anterior', bd_auto: 'Auto', bd_full: 'Pantalla completa', bd_exit: 'Salir de pantalla completa', bd_prev: 'Anterior', bd_next: 'Siguiente', sim_t: 'Sitios como el mío', sim_h: 'Compara la lista de procesos de FCLM de cada sitio con tu(s) sitio(s). Igual % = cuántos de tus procesos tiene también el otro sitio. Una consulta pequeña a FCLM por sitio (se guarda 7 días), así que empieza con un filtro o pocos sitios.', sim_pf: 'Solo códigos que empiezan con', sim_max: 'Máx. sitios', sim_btn: 'Buscar sitios parecidos', sim_stop: 'Detener', sim_same: 'Igual', sim_jac: 'Coincidencia', sim_procs: 'En común / suyos', sim_use: 'Usar este sitio', sim_noref: 'No se pudo leer tu lista de procesos — abre FCLM una vez e intenta de nuevo', sim_loading_sites: 'Cargando la lista de sitios de FCLM…', sim_sites_n: '{n} sitios en la lista — empieza a escribir para elegir', su_title: 'Configurar sitio', su_intro: 'Elige tu sitio y tus turnos. Todo (rates, mejores AA, personal, dock, EOS) se llena para tu sitio desde FCLM. Puedes abrir esto otra vez cuando quieras en ⚙ Ajustes.', su_sites: 'Tus sitios', su_site: 'Sitio principal', su_sis: 'Sitio hermano', su_cpt: 'Sitio de CPT (Rodeo)', su_opt: 'opcional', su_sites_h: 'Ejemplo TLC1 + QYY7. Sitio hermano = un segundo edificio que también manejas. Sitio de CPT = el sitio cuyo Rodeo ExSD quieres ver (vacío = CPT apagado).', su_shifts: 'Turnos', su_breaks: 'breaks', su_blocks: 'Bloques de tiempo', su_more: 'Más', su_more_h: 'Roster, lista SSD, destinos STG y el plan semanal se ajustan después en ⚙ Ajustes.', su_check: 'Revisar', su_check_h: 'Lee FCLM de tus sitios para ver que sí hay datos.', su_check_btn: 'Revisar mis sitios', su_save: 'Guardar y cargar mi sitio', su_home: 'Perfil TLC1 / QYY7', su_later: 'Después', su_note: 'Se guarda solo en esta computadora. Solo ves lo que tu acceso de FCLM / SSP permite.', su_bad: 'Escribe un código de sitio, por ejemplo TLC1', su_saved: 'Sitio guardado:', su_procs: 'procesos con ID', su_rodeo: 'se lee cuando carga el dashboard (abre Rodeo una vez si te pide iniciar sesión)', one_lbl: 'Solo un ícono cuadrado (sin barra) — clic = dashboard grande, — = regresa al cuadro', one_h: 'Apagado = barra arriba como antes en páginas de FCLM', te_btn: 'Tarjetas vacías', te_on: 'ocultas', te_off: 'visibles', te_h: 'Los procesos / funciones sin datos en este bloque se ocultan para ver solo tarjetas con datos. Clic para mostrar u ocultar.', te_show: 'Mostrar {n} vacías', te_hide: 'Ocultar {n} vacías', te_none: 'Ningún proceso tiene datos en este bloque todavía.', te_raw: 'Tabla cruda (manda captura para corregir)', tm_fn_h: 'Función de FCLM dentro de este proceso — se ordena con su propia medida', td_tot: 'TOT Código Rápido', td_reload: 'Recarga la página para quitarlo', rv_total: 'Tiempo total', rv_on: 'En reloj / pagado', rv_off: 'Fuera de reloj / no pagado', rv_tot: 'Time off task', rv_active: 'Activo (directo)', rv_idle: 'Indirecto', rv_paths: 'Tiempo por process path', rv_none: 'Sin paths', we_by: 'Editado por', we_prev: 'Anterior', we_time: 'Hora de edición', ei_level: 'Nivel', ei_mgr: 'Manager', ei_tenure: 'Antigüedad', ei_clock: 'Estatus de reloj', ei_in: 'Checó entrada', ei_out: 'Checó salida', ei_home: 'Grupo base', ei_cross: 'Entrenado en', ei_midway: 'Abrir Midway para cargar', ei_y: 'años', ei_m: 'meses', ei_d: 'días',
      dk_title: 'Herramientas de página', dk_drag: 'Arrastra para mover', dk_switch: 'Cambiar a', dk_day_y: 'Día ayer', dk_night_y: 'Noche ayer', dk_day_t: 'Día hoy', dk_night_t: 'Noche hoy', dk_now: 'ahora',
      dk_only: 'Ver solo filas con estrella', dk_filter: 'Filtrar filas', dk_clear: 'Quitar todas las estrellas de esta página', dk_star: 'Marcar esta fila (se guarda)', dk_cfg_load: 'Cargar estas metas al dashboard', dk_tot: 'Ayuda TOT',
      dk_t12: 'Ver horas en formato 12 h (AM/PM) en FCLM y TOT', dk_t12_off: 'Formato 12 h apagado — recargando la página', dk_open: 'Abrir dashboard', dk_no_panel: 'El panel está apagado en Configuración', dk_filled: 'Intraday llenado — da clic en Submit', dk_loading: 'Cargando…',
      dk_set_on: 'Barra de herramientas en páginas de FCLM (cambio de nodo, turnos intraday, estrellas, filtros)', dk_set_colors: 'Colorear las celdas de % al plan en FCLM (verde / amarillo / rojo)', dk_set_autogo: 'Los botones de intraday cargan el reporte al momento',
      mini_style: 'Icono minimizado', mini_square: 'Cuadrado (compacto)', mini_bar: 'Barra larga',
      rvg_title: 'Rate vs Meta', rvg_hint: 'Rate = desempeño contra el rate meta (pprConfig). Meta = volumen contra la meta del plan semanal. Puedes estar en rate y no llegar a la meta (faltan horas / HC), o al revés.',
      rvg_target: 'Rate meta', rvg_perf: 'Desempeño', rvg_goal: 'Meta de volumen', rvg_goal_pct: '% de la meta', rvg_pace: 'Ritmo vs esperado', rvg_targets: 'metas', rvg_no_cfg: 'no cargado — abre pprConfig y da clic en "Cargar estas metas"', rvg_cfg_list: 'Rates meta leídos de pprConfig',
      rvg_both_ok: 'En rate y en meta', rvg_rate_ok_goal_bad: 'Buen rate, atrasado en meta (faltan horas / HC)', rvg_goal_ok_rate_bad: 'Meta en camino, rate bajo', rvg_both_bad: 'Rate bajo y atrasado en meta', rvg_rate_ok: 'En rate', rvg_rate_low: 'Rate bajo',
      cfg_none: 'No se encontraron rates meta en la página de pprConfig', tot_hint: 'Filas leídas de la página donde estás. 👤 = perfil, ↪ = cambiar función.',
      chg_btn: 'Cambiar', chg_title: 'Cambiar función / process path', chg_pick: 'Elige el nuevo process path', chg_do: 'Abrir donde se guarda el cambio', chg_transfer: 'Labor Transfer de FCLM', chg_kiosk: 'Labor Tracking Kiosk',
      chg_note: 'El login y el proceso elegido se copian; el cambio se guarda en FCLM / Kiosk. Para que sea de un solo clic, mándame una captura del formulario de Labor Transfer.', chg_copied: 'Login + proceso copiados',
      col_title: 'Colores Inbound / Outbound', col_hint: 'IB = Inbound, OB = Outbound. Elige un preset o tus dos colores — cambia al momento y se guarda solo para ti. Verde / amarillo / rojo siempre significan ≥95% / ≥85% / <85%.',
      col_light: 'Claros (original)', col_deep: 'Más intensos (default)', col_vivid: 'Vivos', col_purple_red: 'Morado / Rojo', col_teal_pink: 'Turquesa / Rosa', col_gold_navy: 'Dorado / Azul marino', col_custom: 'Personalizado',
      dz_short: 'no modificar', dz_title: 'PELIGRO', dz_text: 'Esta relación le dice al script qué filas del plan semanal son las metas. Si la cambias por error, el Plan del Día, el Fin de Turno y las alertas van a mostrar metas INCORRECTAS. Cámbiala solo si cambió el formato del archivo del plan.',
      dz_ok: 'Entiendo — desbloquear para editar', dz_reset: 'Regresar a la relación original', dz_bad: 'NO se guardó la relación — el formato está mal. Cada entrada necesita "sec" y una lista "vol".',
      theme: 'Tema', theme_dark: 'Oscuro', theme_light: 'Claro (día)', theme_auto: 'Auto (según Windows)', theme_shift: 'Por turno (día = claro, noche = oscuro)', glass_on: 'Estilo vidrio (apágalo en PCs lentas)', theme_toggle: 'Claro / oscuro',
      rtp: 'Listo para pick', nyp: 'Sin pickear', cpt_later: 'CPTs después de las próximas {h} h', cpt_pools_hint: 'Tablas de Rodeo encontradas por work pool. Si ReadyToPick o PickingNotYetPicked salen en 0, mándame captura de Rodeo.',
      mgr_profile: 'Perfil del manager', mgr_years: 'Años en Amazon', mgr_site: 'Sitio / área', mgr_team_n: 'Asociados', mgr_need_list: 'Asociados del equipo que requieren atención', mgr_not_found: 'no está en el roster',
      mgr_not_found_hint: 'Este manager no está en el roster de FCLM, por eso falta la foto, el login y los años. Si el roster trae una columna con el login del manager, se usa sola.',
      years: 'años', months: 'meses', email: 'Correo', emp_profile: 'perfil', tc_link: 'Time Card', tc_copy_open: 'copia ID + abre', tc_copied: 'ID copiado — pégalo en la búsqueda de time card de A to Z',
      adapt_set: 'pon la liga en ⚙ Configuración', adapt_na2: 'El historial de ADAPT / engagements aún no se lee de ADAPT — usa la liga de ADAPT y registra check-ins, huddles, coaching y STU arriba.',
      eng_title: 'Engagements (check-in · huddle · coaching · STU)', eng_ci: 'Check-in', eng_huddle: 'Huddle', eng_coach: 'Coaching', eng_stu: 'STU', eng_recog: 'Reconocimiento',
      eng_note_ph: 'Nota (opcional)', eng_none: 'Aún no hay engagements registrados.', eng_local: 'Se guarda solo en este navegador (no en ADAPT).', eng_sug_stu: 'Sugerencia: STU / coaching — {p} {v}', eng_sug_ci: 'Sugerencia: check-in — asociado nuevo', eng_sug_late: 'Sugerencia: huddle — llegó tarde',
      links_tpl: 'Ligas de asociado y manager', links_tpl_hint: 'Pega una liga real de un asociado y cambia su login por {login} o su ID por {id} (también {badge}, {site}, {date}). Vacío = el botón copia el ID/login y abre la página principal.',
      emp_open: 'Abrir perfil', emp_copy_login: 'Copiar login', emp_copy_name: 'Copiar nombre', emp_copy_id: 'Copiar ID', emp_copy_all: 'Copiar todo', emp_zoom: 'Da clic en la foto para agrandarla', emp_zoom_out: 'Da clic en la foto para hacerla chica otra vez',
      emp_rates_shift: 'Desempeño en este turno', emp_no_rates: 'Aún no tiene rate en los procesos medidos este turno.', emp_links: 'Perfiles y ligas', emp_fclm: 'Detalle de tiempo', emp_photo: 'Foto de gafete',
      emp_mgr_of: 'Manager de {n} asociados', job: 'Puesto', tenure: 'Antigüedad', badge: 'Gafete', fl_none: 'Sin checada', fl_late: 'Tarde', fl_low: 'Rate bajo', fl_new1: 'Nuevo — semana 1 (necesita apoyo)', fl_new2: 'Nuevo — semana 2',
      fl_ok: 'Nada que marcar este turno', adapt_na: 'Engagement / ADAPT y permisos de proceso aún no están conectados — mándame dónde está esa información y la agrego aquí.',
      atoz_tpl: 'Liga de perfil A to Z', atoz_hint: 'Opcional. Pega el formato de la liga de perfil de A to Z con {login} o {id} (abre a un asociado en A to Z y cambia su login por {login}). Vacío = el botón A to Z copia el login y abre A to Z.',
      atoz_copy_open: 'copia login + abre', atoz_copied: 'Login copiado — pégalo en la búsqueda de A to Z', mgr_team_of: 'Equipo de', mgr_need: '{n} requieren atención', mgr_click: 'Da clic para ver el equipo abajo',
      view_mgr: 'Managers', mgr_team: 'Ver equipo', mgr_att: 'Asistencia', mgr_clear: 'Todos los managers', mgr_sort: 'Ordenar', mgr_size: 'Tamaño de equipo', name_az: 'Nombre A–Z', mgr_copy: 'Copiar para Slack', mgr_n: 'managers', mgr_title: 'Asistencia por manager', mgr_noroster: 'fuera de roster',
      tab_now: 'Ahora', tab_plans: 'Planes', sub_metrics: 'JPH · Densidad · Stages', al_behind: 'atrasado', al_src: 'fuente(s) de datos con falla', al_ok: 'Todo en meta — nada requiere atención',
      simple_mode: 'Modo simple (menos botones)', full_mode: 'Modo completo (todos los botones)', pl_polish: 'Pulir', pl_working: 'Puliendo…', pl_english2: 'la(s) línea(s) {l} siguen en inglés — edítalas antes de enviar',
      eos_lang_hint2: 'Escribe en inglés o español. ✨ Pulir traduce a español mexicano, corrige ortografía y códigos, y te muestra una sugerencia que puedes usar o ignorar — todo en esta página.',
      eos_w_en2: 'Texto en inglés en: {f} — da clic en ✨ Pulir', tr_dl: 'Descargando traductor a español', tr_done: 'traducido', tr_phr: '{n} frases EOS traducidas', tr_ready: 'Traductor listo',
      tr_dlable: 'El traductor se descarga al primer uso', tr_none: 'Solo biblioteca de frases', tr_note: 'El traductor integrado de Chrome corre en esta computadora; las notas no salen de la PC. Si no está, se usa la biblioteca de frases EOS.',
      by_short: 'por', tv_screens: 'Pantallas', tv_on: 'Activa', tv_add: 'Agregar', tv_min1: 'Deja al menos una pantalla', done: 'Listo', tv_order_hint: 'Elige qué pantallas salen en la TV y en qué orden. Se guarda al momento.',
      snap_view: 'Vista para captura (cabe en pantalla)', detail_view: 'Vista detallada', dl_png: 'Descargar imagen de rates', copy_img: 'Copiar imagen',
      snap_hint: 'Cabe en el panel sin scroll. Maximiza (▢) para números más grandes y usa Win+Shift+S — o descarga / copia la imagen.',
      img_copied: 'Imagen copiada — pégala en Slack', copy_img_fail: 'No se permite copiar aquí — usa Descargar', tv_view: 'Vista TV', tv_window: 'TV en su propia ventana',
      tv_sec: 'TV: segundos por pantalla', tv_kpi: 'Rates de un vistazo', tv_flow: 'Flujo vs meta', tv_top: 'Mejores AA', tv_att: 'Asistencia', tv_cpt: 'Próximos CPT (QYY7)',
      click_details: 'Da clic en cualquier gráfica para ver detalle', hour: 'Hora', cumulative: 'Acumulado', no_pickers: 'No hay pickers activos en este destino', pickers_by_dest: 'Pickers por destino (QYY7)',
      expected_site: 'Esperados en sitio', ten_w1: 'Nuevos · semana 1', ten_w1_s: '0–7 días, checaron', ten_w2: 'Nuevos · semana 2', ten_w2_s: '8–13 días, checaron', ten_w3: '2+ semanas', ten_w3_s: '14+ días, checaron',
      by_start: 'Por hora de entrada (esperados vs checaron)', wp_filled: 'metas llenadas con el plan semanal', reset_plan: 'Regresar al plan semanal', wp_hc_note: 'El HC planeado viene del plan semanal (Needed HC) si no lo escribes en Plan del Día.', click_shift: 'Da clic en una columna de día / noche para abrir ese turno.',
    },
  };
  const t = (k, vars) => {
    let s = (T[CFG.lang] && T[CFG.lang][k]) || T.en[k] || k;
    if (vars) Object.keys(vars).forEach(v => { s = s.replace('{' + v + '}', vars[v]); });
    return siteTxt(s);
  };
  const pctCls = p => (p == null || isNaN(p)) ? 'na' : p >= CFG.green ? 'g' : p >= CFG.yellow ? 'y' : 'r';

  /* =====================================================================
   * 6. SHIFTS, BREAKS AND TIME BLOCKS
   * ===================================================================== */
  function shiftAt(type, date) {
    const s = CFG.shifts[type]; const sm = hm2m(s.start); const base = sod(date);
    const at = hhmm => { const m = hm2m(hhmm); const d = new Date(base); if (m < sm) d.setDate(d.getDate() + 1); d.setHours(Math.floor(m / 60), m % 60, 0, 0); return d; };
    const span = ([a, b]) => { const x = at(a); let y = at(b); if (y <= x) y = new Date(y.getTime() + 864e5); return [x, y]; };
    const start = at(s.start), end = at(s.end);
    return {
      type, date: base, start, end, breaks: (s.breaks || []).map(span),
      blocks: (s.blocks || []).map((b, i) => { const [x, y] = span(b); return { i, label: b[0] + '–' + b[1], start: x, end: y }; }),
      key: (type === 'day' ? 'D' : 'N') + '_' + iso(base),
    };
  }
  function autoShift(now) {
    now = now || new Date();
    const m = now.getHours() * 60 + now.getMinutes();
    const ns = hm2m(CFG.shifts.night.start), ne = hm2m(CFG.shifts.night.end);
    if (m >= ns) return shiftAt('night', sod(now));
    if (m < ne) return shiftAt('night', addDays(sod(now), -1));
    return shiftAt('day', sod(now));
  }
  function prevShiftOf(sh) { return sh.type === 'day' ? shiftAt('night', addDays(sh.date, -1)) : shiftAt('day', sh.date); }
  function nextShiftOf(sh) { return sh.type === 'day' ? shiftAt('night', sh.date) : shiftAt('day', addDays(sh.date, 1)); }
  // v1.37: list of shifts for the picker — next week down to two weeks back (newest first)
  function shiftList(back, ahead) {
    const now = autoShift(); let f = now; for (let k = 0; k < (ahead == null ? 4 : ahead); k++) f = nextShiftOf(f);
    const out = []; let s = f; for (let k = 0; k < (ahead == null ? 4 : ahead) + 1 + (back == null ? 27 : back); k++) { out.push(s); s = prevShiftOf(s); }
    return out;
  }
  const shiftLabel = sh => (sh.type === 'day' ? t('day') : t('night')) + ' · ' + iso(sh.date) + ' · ' + hm(sh.start) + '–' + hm(sh.end);
  function workHours(sh, a, b) {
    const s = Math.max(+a, +sh.start), e = Math.min(+b, +sh.end); if (e <= s) return 0;
    let br = 0; sh.breaks.forEach(([x, y]) => { const i = Math.max(s, +x), f = Math.min(e, +y); if (f > i) br += f - i; });
    return (e - s - br) / 36e5;
  }
  function currentBlock(sh) { const n = Date.now(); return sh.blocks.find(b => n >= +b.start && n < +b.end) || null; }
  // Pace vs plan
  function pace(plan, actual, sh, uph) {
    if (!plan || plan <= 0) return null;
    actual = actual || 0;
    const tot = workHours(sh, sh.start, sh.end), tr = workHours(sh, sh.start, new Date(Math.min(Date.now(), +sh.end))), rest = Math.max(0, tot - tr);
    const expected = tot > 0 ? plan * tr / tot : 0, remaining = Math.max(0, plan - actual);
    return { expected, delta: actual - expected, pct: actual / plan * 100, pctExp: expected > 0 ? actual / expected * 100 : null,
      req: rest > 0 ? remaining / rest : null, planRate: tot > 0 ? plan / tot : null,
      hc: (uph > 0 && rest > 0) ? Math.max(0, Math.ceil(remaining / (uph * rest))) : null, rest, tr, tot };
  }

  /* =====================================================================
   * 7. NETWORK + DATA SOURCE HEALTH
   * ===================================================================== */
  function http(url, o) {
    o = o || {};
    const same = (() => { try { return new URL(url, location.href).origin === location.origin; } catch (e) { return false; } })();
    if (same && !o.forceGM) {
      return fetch(url, { method: o.method || 'GET', headers: o.headers || {}, body: o.body || null, credentials: 'include', cache: 'no-store' })
        .then(async r => ({ status: r.status, text: await r.text(), url: r.url }));
    }
    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: o.method || 'GET', url, headers: o.headers || {}, data: o.body || null, timeout: o.timeout || 30000,
        anonymous: false, withCredentials: true,
        onload: r => resolve({ status: r.status, text: r.responseText || '', url: r.finalUrl || url }),
        onerror: () => reject(new Error('Network error')), ontimeout: () => reject(new Error('Timeout')),
      });
    });
  }
  async function getText(url, tries) {
    tries = tries || 3;
    for (let i = 1; ; i++) {
      try {
        const r = await http(url + (url.indexOf('?') >= 0 ? '&' : '?') + '_t=' + Date.now());
        if (/midway-auth|\/SSO\/redirect|federate/i.test(r.url || '')) throw new Error(t('err_login'));
        if (r.status === 401 || r.status === 403) throw new Error('HTTP ' + r.status + ' — ' + t('err_login'));
        if (r.status < 200 || r.status >= 300) throw new Error('HTTP ' + r.status);
        return r.text;
      } catch (e) {
        if (i >= tries || /login|sesi/i.test(e.message)) throw e;
        await sleep(1200 * i);
      }
    }
  }
  const SRC = store.get('src', {});
  // v1.21: pprConfig without a target-rate column is optional — drop old saved errors, never count it as a failure
  Object.keys(SRC).forEach(k => { if (/^pprcfg_/.test(k) && SRC[k] && !SRC[k].ok) delete SRC[k]; });
  const OPTIONAL_SRC = k => /^(pprcfg_|proclist_|ssp_)/.test(k);
  function srcList() { return Object.entries(SRC).filter(([k, x]) => !(OPTIONAL_SRC(k) && !x.ok)).map(([, x]) => x); }
  async function track(key, label, url, fn) {
    const t0 = Date.now();
    try { const v = await fn(); SRC[key] = { label, url, ok: true, ts: Date.now(), ms: Date.now() - t0, err: '' }; return v; }
    catch (e) { SRC[key] = { label, url, ok: false, ts: Date.now(), ms: Date.now() - t0, err: String((e && e.message) || e) }; throw e; }
    finally { store.set('src', SRC); }
  }
  // Shared cache: if another tab already loaded this in the last few minutes, reuse it
  const MEM = {};
  async function cached(key, maxAgeMs, fn, force) {
    const c = MEM[key] || store.get('c_' + key, null);
    if (c && (c.final || (!force && Date.now() - c.ts < maxAgeMs))) { MEM[key] = c; return c.data; }
    const data = await fn();
    const o = { ts: Date.now(), data };
    MEM[key] = o; store.set('c_' + key, o);
    return data;
  }
  function markFinal(key) { const c = MEM[key]; if (c) { c.final = true; store.set('c_' + key, c); } }
  function cleanupCache() {  // drop cached data older than 3 days
    const lim = Date.now() - 3 * 864e5;
    store.keys().forEach(k => { if (k.indexOf('eosimg_') === 0) { const v = store.get(k, null); if (!v || v.ts < Date.now() - 7 * 864e5) store.del(k); return; } if (k.indexOf('c_') === 0) { const v = store.get(k, null); if (!v || v.ts < (v.final ? Date.now() - 10 * 864e5 : lim)) store.del(k); } });
  }
  const maxAge = () => Math.max(1, CFG.refreshMin) * 60000 * 0.9;

  /* =====================================================================
   * 8. FCLM — URLS AND PARSERS
   * ===================================================================== */
  const rangeQS = (a, b) => '&maxIntradayDays=1&spanType=Intraday&startDateIntraday=' + encodeURIComponent(ymd(a)) + '&startHourIntraday=' + a.getHours() +
    '&startMinuteIntraday=' + a.getMinutes() + '&endDateIntraday=' + encodeURIComponent(ymd(b)) + '&endHourIntraday=' + b.getHours() + '&endMinuteIntraday=' + b.getMinutes();
  const pprURL = (wh, a, b) => FCLM + '/reports/processPathRollup?reportFormat=HTML&warehouseId=' + wh + rangeQS(a, b) +
    '&_adjustPlanHours=on&_hideEmptyLineItems=on&employmentType=AllEmployees';
  const isoL = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00.000`;
  const frLink = (wh, pid, a, b) => FCLM + '/reports/functionRollup?warehouseId=' + wh + '&spanType=Intraday&startDate=' + isoL(a) + '&endDate=' + isoL(b) + '&reportFormat=HTML&processId=' + pid;
  const frURL = (wh, pid, a, b) => FCLM + '/reports/functionRollup?reportFormat=HTML&warehouseId=' + wh + '&processId=' + pid + rangeQS(a, b);

  function dirOf(name, section) {
    const s = (section || '').toLowerCase(), n = (name || '').toLowerCase();
    if (/\bib\b|inbound/.test(n)) return 'ib';
    if (/inbound/.test(s)) return 'ib';
    if (/outbound|transfer out/.test(s)) return 'ob';
    if (/receive|stow|transfer in|rsr|prep|decant|unload/.test(n)) return 'ib';
    if (/sort|transfer out|^to |pick|pack|dock|ship|palletiz|rwc|\bda\b|outbound|load/.test(n)) return 'ob';
    return 'other';
  }
  function rowNums(ct, name) {  // OB report extractRowData rule
    const ignore = ['EACH', 'Case', 'Pallet', 'each', 'case', 'pallet', 'Package', 'RC Summary'];
    let pct = null; const nums = [];
    ct.forEach(x => { if (x.includes('%') && !x.includes('---')) { const v = parseFloat(x.replace('%', '').replace(/,/g, '')); if (!isNaN(v) && pct === null) pct = v; } });
    ct.forEach(x => { if (x.includes('%') || ['---', '-', ''].includes(x)) return; if (x.toLowerCase() === name.toLowerCase()) return; if (ignore.includes(x)) return; const n = parseFloat(x.replace(/,/g, '')); if (!isNaN(n)) nums.push(n); });
    return { nums, pct };
  }
  function rcRow(ct, name) {  // OB report extractRCSummaryRow: 1 vol · 2 hrs · 3 rate · 4 plan · 6 Δhrs
    const unitIdx = ct.findIndex(x => ['EACH', 'Case', 'Pallet', 'Package'].includes(x));
    const nums = [];
    ct.forEach((x, i) => { if (unitIdx >= 0 && i <= unitIdx) return; if (x.toLowerCase() === name.toLowerCase()) return; if (x.includes('%') || ['---', '-', ''].includes(x)) return; const n = parseFloat(x.replace(/,/g, '')); if (!isNaN(n)) nums.push(n); });
    if (nums.length >= 6) return { vol: nums[0], hours: nums[1], rate: nums[2], plan: nums[3], delta: nums[5], pct: nums[3] > 0 ? nums[2] / nums[3] * 100 : null };
    const r = rowNums(ct, name);
    if (r.nums.length >= 4) return { vol: r.nums[0], rate: r.nums[2], plan: r.nums[3], delta: r.nums.length >= 6 ? r.nums[5] : (r.nums[4] != null ? r.nums[4] : null), pct: r.pct != null ? r.pct : (r.nums[3] > 0 ? r.nums[2] / r.nums[3] * 100 : null) };
    return null;
  }
  // normalized process name: "Each Receive - Total" → "eachreceive", "Manual Sort -Total" → "manualsort"
  const normProc = n => String(n || '').toLowerCase().replace(/[-–—]\s*total\b|\btotal\b/g, '').replace(/[^a-z0-9]/g, '');
  function parsePPR(html) {
    const doc = parseHTML(html), items = {}; let section = '';
    doc.querySelectorAll('tr').forEach(tr => {
      tr.querySelectorAll('td,th').forEach(c => {
        const cs = parseInt(c.getAttribute('colspan') || '0', 10), tx = clean(c.textContent);
        if (cs > 2 && tx && tx.length < 40 && /inbound|outbound|summary|icqa|other|support|transfer|admin|hr/i.test(tx)) section = tx;
      });
      const nc = tr.querySelector('td.lineItemName'); if (!nc) return;
      const a = nc.querySelector('a');
      const name = a ? clean(a.textContent) : clean(String(nc.textContent).split('\n')[0]);
      if (!name || items[name]) return;
      let pid = null; if (a) { const m = /processId=(\d+)/.exec(a.getAttribute('href') || ''); if (m) pid = m[1]; }
      const vals = []; tr.querySelectorAll('td.numeric, td.actualVolume').forEach(td => { const v = num(td.textContent); vals.push(v); });
      const vv = vals.filter(v => v !== null);
      const vc = tr.querySelector('td.actualVolume'), pc = tr.querySelector('td.actualProductivity');
      const it = { name, pid: pid || KNOWN_PIDS[name] || null, section, dir: dirOf(name, section), vol: vc ? num(vc.textContent) : (vv[0] != null ? vv[0] : null),
        uph: pc ? num(pc.textContent) : null, rate: null, plan: null, delta: null, pct: null, hours: null };
      if (vv.length >= 7) { it.hours = vv[1]; it.rate = vv[2]; it.plan = vv[3]; it.delta = vv[5]; it.pct = vv[6]; }
      else if (vv.length >= 4) { it.rate = vv[0]; it.plan = vv[1]; it.delta = vv[2]; it.pct = vv[3]; }
      if (it.rate == null && it.uph != null) it.rate = it.uph;
      if (NO_PLAN_PROCESSES.includes(name)) { it.plan = null; it.pct = null; it.delta = null; }
      if ((it.pct == null || isNaN(it.pct)) && it.plan > 0 && it.rate != null) it.pct = it.rate / it.plan * 100;
      items[name] = it;
    });
    // v1.23: rows without a link (most Inbound totals) take the processId of a linked row with the same name start
    //        e.g. "Each Receive - Total" ← "Each Receive - Small". The Function Rollup process list fills the rest (pidFor).
    const pfx = n => normProc(n), byPfx = {};
    Object.values(items).forEach(it => { if (it.pid) { const k = pfx(it.name); if (k && !byPfx[k]) byPfx[k] = it.pid; } });
    Object.values(items).forEach(it => { if (!it.pid) { const k = pfx(it.name); if (byPfx[k]) { it.pid = byPfx[k]; it.pidSrc = 'same name'; } } });
    // fallback (exact cell match) for configured processes not found by class
    const want = new Set(); Object.values(CFG.rates).forEach(n => { (n.ib || []).concat(n.ob || []).forEach(x => want.add(x)); });
    doc.querySelectorAll('table tr').forEach(tr => {
      const ct = [...tr.querySelectorAll('td,th')].map(c => clean(c.textContent));
      want.forEach(p => {
        if (items[p] || !ct.some(x => x.toLowerCase() === p.toLowerCase())) return;
        const r = rowNums(ct, p); if (r.nums.length < 4) return;
        const it = { name: p, pid: KNOWN_PIDS[p] || null, section: '', dir: dirOf(p, ''), vol: r.nums[0], rate: r.nums[2], plan: r.nums[3], delta: r.nums.length >= 6 ? r.nums[5] : null, pct: r.pct, hours: r.nums[1] };
        if (it.pct == null && it.plan > 0) it.pct = it.rate / it.plan * 100;
        if (NO_PLAN_PROCESSES.includes(p)) { it.plan = null; it.pct = null; it.delta = null; }
        items[p] = it;
      });
    });
    // RC Summary — DA (Outbound) and THROUGHPUT
    const prod = {}; let inRC = false;
    for (const row of doc.querySelectorAll('table tr')) {
      const cells = row.querySelectorAll('td,th');
      for (const cell of cells) {
        const tx = clean(cell.textContent), cs = cell.getAttribute('colspan');
        if (/^RC\s*Summary$/i.test(tx)) inRC = true;
        if (inRC && cs && parseInt(cs, 10) > 2 && (/^FC\s*Summary$/i.test(tx) || /^Outbound$/i.test(tx) || /^ICQA$/i.test(tx) || /^Other$/i.test(tx))) inRC = false;
      }
      if (inRC && cells.length > 3) {
        const ct = [...cells].map(c => clean(c.textContent));
        ['DA', 'THROUGHPUT'].forEach(p => { if (!prod[p] && ct.some(x => x.toLowerCase() === p.toLowerCase())) { const d = rcRow(ct, p); if (d) prod[p] = d; } });
      }
    }
    return { items, prod, n: Object.keys(items).length };
  }
  function findItem(items, name) {
    if (!items) return null;
    if (items[name]) return items[name];
    const sq = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
    const q = sq(name);
    const k = Object.keys(items).find(x => sq(x) === q);
    return k ? items[k] : null;
  }

  // Function Rollup: Total row (OB report rule) + cases (Plan del turno rule) + every associate row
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

  // v1.56: read every associate table by column NAME; one FCLM process can have several functions (e.g. Transfer Out Dock =
  // Pallet Movement, Dock Pallet Loader, Ship Clerk, DockCrew) — each function is kept apart so it is ranked on its own measure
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
        if (info.sample.filter(s => s.fn === fn).length < 3) info.sample.push({ fn, name: nm, hours: h, jobs: jb, units: un, cases: cs, totes: ts, pallets: pl });
      });
    });
    const list = Object.values(emps).map(e => frRates(e));
    return info.tables ? { emps: list, info } : null;
  }
  const frRates = e => { const h = e.hours = Math.round((e.hours || 0) * 100) / 100; return Object.assign(e, { jph: h > 0 ? (e.jobs || 0) / h : 0, uph: h > 0 ? (e.units || 0) / h : 0, cph: h > 0 ? (e.cases || 0) / h : 0, tph: h > 0 ? (e.totes || 0) / h : 0, pph: h > 0 ? (e.pallets || 0) / h : 0 }); };

  /* =====================================================================
   * 9. LOADERS
   * ===================================================================== */
  const DATA = { cfgT: {}, rosterQ: null, ppr: {}, fr: {}, roster: null, att: null, top: {}, now: {}, hr: {}, stg: null, cpt: null, sh: null };

  // a shift that ended more than 45 min ago does not change any more: keep its data for good (instant when you come back to it)
  const finalIfPast = (key, sh) => { if (Date.now() > +sh.end + 45 * 60000) markFinal(key); };
  function loadPPR(wh, sh, force) {
    const url = pprURL(wh, sh.start, sh.end), key = 'ppr_' + wh + '_' + sh.key;
    return cached(key, maxAge(), () => track('ppr_' + wh, 'FCLM Process Path Rollup ' + wh, url, async () => {
      const r = parsePPR(await getText(url)); if (!r.n) throw new Error('PPR empty (no process rows found)'); return r;
    }), force).then(d => { finalIfPast(key, sh); return d; });
  }
  function loadFR(wh, pid, sh, force) {
    const url = frURL(wh, pid, sh.start, sh.end), key = 'fr_' + wh + '_' + pid + '_' + sh.key;
    return cached(key, maxAge(), () => track('fr_' + wh + '_' + pid, 'FCLM Function Rollup ' + wh + ' ' + pid, url, async () => {
      const r = parseFR(await getText(url)); return { total: r.total, cases: r.cases };
    }), force).then(d => { finalIfPast(key, sh); return d; });
  }
  async function loadFRAll(sh, force, ok) {
    const set = {};
    CFG.jph.concat(CFG.density).forEach(j => { set[j.wh + '|' + j.pid] = 1; });
    CFG.flows.filter(f => f.pid).forEach(f => { set[f.wh + '|' + f.pid] = 1; });
    await pool(Object.keys(set), 6, async k => { const [wh, pid] = k.split('|'); const d = await loadFR(wh, pid, sh, force); if (!ok || ok()) DATA.fr[k] = d; });
  }

  // ---- Roster + attendance ----
  function loadRoster(wh, force) {
    const q = new URLSearchParams({ reportFormat: 'HTML', warehouseId: wh, employeeStatusActive: 'true', _employeeStatusActive: 'on', _employeeStatusLeaveOfAbsence: 'on', _employeeStatusExempt: 'on',
      employeeTypeAmzn: 'true', _employeeTypeAmzn: 'on', employeeTypeTemp: 'true', _employeeTypeTemp: 'on', employeeType3Pty: 'true', _employeeType3Pty: 'on' });
    ['Photo', 'Employee ID', 'User ID', 'Employee Name', 'Badge Barcode ID', 'Department ID', 'Employment Start Date', 'Employment Type', 'Employee Status', 'Manager Name', 'Temp Agency Code', 'Shift Pattern', 'Job Title'].forEach(c => q.append(c, c));
    q.append('hideColumns', 'Management Area ID,Badge RFID,Exempt'); q.append('submit', 'true');
    const url = FCLM + '/employee/employeeRoster?' + q.toString();
    return cached('rost2_' + wh, 12 * 36e5, () => track('roster_' + wh, 'FCLM Employee Roster ' + wh, url, async () => {
      const doc = parseHTML(await getText(url));
      const tb = doc.querySelector('table.employeeList');
      if (!tb || !tb.tHead) throw new Error('Employee Roster table not found — ' + t('err_login'));
      const heads = [...tb.tHead.rows[0].cells].map(c => clean(c.textContent)); const ix = n => heads.indexOf(n);
      const I = { id: ix('Employee ID'), login: ix('User ID'), name: ix('Employee Name'), badge: ix('Badge Barcode ID'), start: ix('Employment Start Date'),
        type: ix('Employment Type'), mgr: ix('Manager Name'), job: ix('Job Title'), shift: ix('Shift Pattern'), dept: ix('Department ID'),
        mlg: ['Manager Login', 'Manager User ID', 'Manager Alias', 'Manager Login ID'].map(ix).find(k => k >= 0), mid: ['Manager Employee ID', 'Manager ID', 'Manager Emp ID'].map(ix).find(k => k >= 0),
        photo: ix('Photo'), status: ix('Employee Status'), agency: ix('Temp Agency Code') };
      if (I.mlg == null) I.mlg = -1; if (I.mid == null) I.mid = -1;
      const list = [];
      for (const tr of tb.tBodies[0].rows) {
        const c = k => (I[k] >= 0 && tr.cells[I[k]]) ? clean(tr.cells[I[k]].textContent) : '';
        const id = c('id'); if (!id) continue;
        let photo = ''; if (I.photo >= 0 && tr.cells[I.photo]) { const im = tr.cells[I.photo].querySelector('img'); const s = im && (im.getAttribute('src') || im.getAttribute('data-src')); if (s) { try { photo = new URL(s, FCLM + '/employee/').href; } catch (e) {} } }
        list.push({ photo, status: c('status'), agency: c('agency'), id, login: c('login'), name: c('name'), badge: c('badge'), start: c('start'), type: c('type'), mgr: c('mgr'), job: c('job'), shift: c('shift'), dept: c('dept'), mgrLogin: c('mlg'), mgrId: c('mid') });
      }
      if (!list.length) throw new Error('Roster returned empty');
      return list;
    }), force);
  }
  function loadAttendance(wh, sh, force) {
    const a = new Date(+sh.start - 90 * 60000), b = new Date(+sh.end + 90 * 60000);
    const q = new URLSearchParams({ reportFormat: 'CSV', warehouseId: wh, spanType: 'Intraday', startDateDay: ymd(a), maxIntradayDays: '30',
      startDateIntraday: ymd(a), startHourIntraday: String(a.getHours()), startMinuteIntraday: String(a.getMinutes()),
      endDateIntraday: ymd(b), endHourIntraday: String(b.getHours()), endMinuteIntraday: String(b.getMinutes()) });
    const url = FCLM + '/reports/employeeAttendance?' + q.toString();
    const akey = 'att_' + wh + '_' + sh.key;
    return cached(akey, Math.min(maxAge(), 3 * 60000), () => track('att_' + wh, 'FCLM Employee Attendance ' + wh, url, async () => {
      const txt = await getText(url);
      if (/^\s*</.test(txt)) throw new Error('Attendance did not return CSV — ' + t('err_login'));
      const rows = parseCSV(txt); const h = (rows.shift() || []).map(x => x.trim().toLowerCase());
      const I = { id: h.indexOf('employee id'), name: h.indexOf('employee name'), mgr: h.indexOf('manager'), shift: h.indexOf('shift'), type: h.indexOf('punch type'), time: h.indexOf('punch time') };
      if (I.id < 0 || I.time < 0 || I.type < 0) throw new Error('Unexpected CSV format: ' + h.join(' | '));
      const out = [];
      rows.forEach(r => { const tm = parsePunch(r[I.time] || ''); if (!tm) return; out.push([r[I.id], r[I.name] || '', r[I.mgr] || '', r[I.shift] || '', /^\s*in/i.test(r[I.type]) ? 'In' : 'Out', tm.getTime()]); });
      return out;
    }), force).then(d => { finalIfPast(akey, sh); return d; });
  }

  // ---- Top performers per time block ----
  function topProcs(wh) {
    let all = [];
    if ((UI.topAll || !HOME()) && DATA.ppr[wh]) all = Object.values(DATA.ppr[wh].items).filter(i => (i.dir === 'ib' || i.dir === 'ob') && !/^(ib|ob) total$/i.test(i.name) && !!pidFor(wh, i.name)).map(i => ({ n: i.name, dir: i.dir }));
    const c = CFG.top[wh] || {}, add = x => { if (pidFor(wh, x.n) && !all.some(a => a.n === x.n)) all.push(x); };
    [].concat((c.ib || []).map(n => ({ n, dir: 'ib' })), (c.ob || []).map(n => ({ n, dir: 'ob' }))).forEach(add);
    // v1.58: every process we know an ID for in THIS node (built-in list + links you pasted) is always included
    if (UI.topAll) { const ids = new Set(all.map(p => pidFor(wh, p.n)));
      Object.keys(Object.assign({}, NODE_PIDS[wh] || {}, (CFG.pids || {})[wh] || {})).forEach(n => { const id = pidFor(wh, n); if (!id || ids.has(id)) return; ids.add(id); const d = dirOf(n, ''); add({ n, dir: d === 'ib' || d === 'ob' ? d : 'ob' }); }); }
    return all;
  }
  function pidFor(wh, name) {
    const man = ((CFG.pids || {})[wh] || {})[name]; if (man) return String(man).trim();          // typed in Settings → wins
    const it = findItem((DATA.ppr[wh] || {}).items, name); if (it && it.pid) return it.pid;
    const np = NODE_PIDS[wh]; if (np && np[name]) return np[name];
    const pl = (DATA.procList || {})[wh]; if (pl) { const k = normProc(name); if (pl[k]) return pl[k]; }
    if (!np && KNOWN_PIDS[name]) return KNOWN_PIDS[name];   // only for nodes without their own list
    return null;
  }
  // list of every process in the Function Rollup dropdown: { normalizedName: processId }
  function loadProcList(wh, force) {
    const url = FCLM + '/reports/functionRollup?reportFormat=HTML&warehouseId=' + wh;
    return cached('proclist_' + wh, 7 * 864e5, () => track('proclist_' + wh, 'FCLM Function Rollup process list ' + wh, url, async () => {
      const doc = parseHTML(await getText(url, 2)), out = {}, raw = [];
      doc.querySelectorAll('select').forEach(sel => {
        if (!/process/i.test((sel.name || '') + ' ' + (sel.id || ''))) return;
        [...sel.options].forEach(o => { const v = clean(o.value); if (!/^\d{6,}$/.test(v)) return; const nm = clean(o.text).replace(/^\d{5,}\s*[-–:]?\s*/, ''); const k = normProc(nm); if (k && !out[k]) { out[k] = v; raw.push(nm + ' = ' + v); } });
      });
      doc.querySelectorAll('a[href*="processId="]').forEach(a => { const m = /processId=(\d+)/.exec(a.getAttribute('href') || ''); const k = normProc(a.textContent); if (m && k && !out[k]) { out[k] = m[1]; raw.push(clean(a.textContent) + ' = ' + m[1]); } });
      if (!Object.keys(out).length) throw new Error('process list not found on Function Rollup page');
      out.__raw = raw; return out;
    }), force);
  }
  function missingPids(wh) { const c = CFG.top[wh] || {}; return [].concat(c.ib || [], c.ob || []).filter(n => !pidFor(wh, n)); }   // only the processes you track
  async function loadTopBlock(wh, sh, blk, force) {
    if (+blk.start > Date.now()) return null;
    const procs = topProcs(wh), sig = hashStr(procs.map(p => p.n + '=' + pidFor(wh, p.n)).sort().join('|'));
    const key = 'top9_' + wh + '_' + sh.key + '_' + blk.i + (UI.topAll ? '_all' : '') + '_' + sig;
    const data = await cached(key, maxAge(), async () => {
      const out = {};
      await pool(procs, 6, async p => {
        const pid = pidFor(wh, p.n); if (!pid) return;   // no ID = skip (listed in the small ⚠ box instead)
        const url = frURL(wh, pid, blk.start, blk.end);
        try {
          const r = await track('top_' + wh + '_' + pid, 'FCLM Function Rollup (associates) ' + wh + ' ' + dn(p.n), url, async () => parseFR(await getText(url, 2)));
          out[p.n] = { dir: p.dir, pid, emps: r.emps, rows: r.rowsSeen, total: r.total, info: r.info || null, none: !r.info && !(r.emps || []).length };   // none = this process has no table in this node
        } catch (e) { out[p.n] = { dir: p.dir, pid, err: e.message, emps: [] }; }
      });
      return out;
    }, force);
    if (Date.now() > +blk.end + 10 * 60000) markFinal(key);
    return data;
  }
  const hashStr = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); };
  // true when the loaded Top data is missing a process we now know (new ID, other node's PPR loaded later…)
  function topStale(wh) { const d = DATA.top[wh]; if (!d) return true; const have = new Set(); Object.values(d).forEach(b => b && Object.keys(b).forEach(k => have.add(k))); return topProcs(wh).some(p => !have.has(p.n)); }
  async function loadTopAll(wh, sh, force, ok) {
    if (missingPids(wh).length || !NODE_PIDS[wh]) { try { DATA.procList = DATA.procList || {}; DATA.procList[wh] = await loadProcList(wh, false); } catch (e) { console.warn('[TLC1 CC] process list', e.message); } }
    const res = await Promise.all(sh.blocks.map(b => loadTopBlock(wh, sh, b, force).catch(() => null)));
    if (ok && !ok()) return;
    DATA.top[wh] = DATA.top[wh] || {}; sh.blocks.forEach((b, k) => { DATA.top[wh][b.i] = res[k]; });
  }


  // ---- Where each associate is NOW: Function Rollup of the last 60 minutes, process with most hours wins ----
  function nowRange(sh) {
    const end = new Date(Math.min(Date.now(), +sh.end)), start = new Date(Math.max(+sh.start, +end - 60 * 60000));
    return [start, end];
  }
  async function loadNow(wh, sh, force) {
    const [start, end] = nowRange(sh); if (end <= start) return { map: {}, from: +start, to: +end };
    const procs = topProcs(wh);
    return cached('now2_' + wh + '_' + sh.key + '_' + (UI.topAll ? 'all' : 'cfg'), maxAge(), async () => {
      const map = {}; let ok = 0, err = '';
      await pool(procs, 4, async p => {
        const pid = pidFor(wh, p.n); if (!pid) return;
        try {
          const r = parseFR(await getText(frURL(wh, pid, start, end), 2)); ok++;
          r.emps.forEach(e => { if (e.hours > 0 && (!map[e.id] || e.hours > map[e.id].hours)) map[e.id] = { proc: dn(p.n), name: p.n, dir: p.dir, hours: e.hours, pid }; });
        } catch (e) { err = e.message; }
      });
      SRC['now_' + wh] = { label: 'FCLM Function Rollup — last 60 min (where associates are) ' + wh, url: FCLM + '/reports/functionRollup?warehouseId=' + wh, ok: ok > 0 || !procs.length, ts: Date.now(), ms: 0, err: ok ? '' : err };
      store.set('src', SRC);
      return { map, from: +start, to: +end };
    }, force);
  }

  // ---- Hourly PPR for the Flow charts. Finished hours are saved for good, so only the current hour is re-read ----
  function hourSlots(sh) {
    const out = [], now = Date.now(), last = Math.min(now, +sh.end);
    for (let s = +sh.start, i = 0; s < last; s += 36e5, i++) {
      const fullEnd = Math.min(s + 36e5, +sh.end);
      out.push({ i, start: new Date(s), fullEnd: new Date(fullEnd), endQ: new Date(Math.min(fullEnd, now)) });
    }
    return out;
  }
  function rList(wh, d) { const l = ((CFG.rates[wh] || {})[d] || []); if (l.length || HOME()) return l; const pp = DATA.ppr && DATA.ppr[wh]; return pp ? Object.values(pp.items).filter(i => i.dir === d).map(i => i.name) : []; }
  function trackedNames(wh) {
    const s = new Set(); const r = CFG.rates[wh] || {};
    (r.ib || []).concat(r.ob || []).forEach(n => s.add(n));
    CFG.flows.filter(f => f.wh === wh && f.find).forEach(f => f.find.forEach(x => s.add(x[0])));
    return [...s];
  }
  async function loadHourly(wh, sh, force) {
    const names = trackedNames(wh), out = [];
    await pool(hourSlots(sh), 3, async sl => {
      const key = 'hr_' + wh + '_' + sh.key + '_' + sl.i, url = pprURL(wh, sl.start, sl.endQ);
      try {
        const d = await cached(key, maxAge(), async () => {
          const r = parsePPR(await getText(url, 2)), items = {};
          names.forEach(n => { const it = findItem(r.items, n); if (it) items[n] = { vol: it.vol, rate: it.rate, plan: it.plan, pct: it.pct }; });
          const prod = {}; Object.keys(r.prod || {}).forEach(k => { prod[k] = { pct: r.prod[k].pct, rate: r.prod[k].rate, plan: r.prod[k].plan }; });
          SRC['hr_' + wh] = { label: 'FCLM PPR hourly (Flow charts) ' + wh, url, ok: true, ts: Date.now(), ms: 0, err: '' };
          return { items, prod, end: +sl.endQ };
        }, force);
        const c = MEM[key]; if (c && c.ts > +sl.fullEnd + 10 * 60000) markFinal(key);
        out[sl.i] = Object.assign({ start: +sl.start, fullEnd: +sl.fullEnd }, d);
      } catch (e) { SRC['hr_' + wh] = { label: 'FCLM PPR hourly (Flow charts) ' + wh, url, ok: false, ts: Date.now(), ms: 0, err: e.message }; }
    });
    store.set('src', SRC);
    return out;
  }

  // ---- OB stages via tantei ----
  const STG_TANTEI = 'https://trans-logistics.amazon.com/sortcenter/tantei';
  const STG_GRAPHQL = 'https://trans-logistics.amazon.com/sortcenter/tantei/graphql';
  const STG_QUERY = 'query ($queryInput: [SearchTermInput!]!) { searchEntities(searchTerms: $queryInput) { searchTerm { nodeId searchId } summary { ... on ContainerSummary { containerLabel childrenCountDetails { childrenCount hasMoreChildren } } } } }';
  let stgToken = null;
  async function stgFetchToken() {
    const r = await http(STG_TANTEI + '?nodeId=' + CFG.site, { forceGM: true });
    const m = r.text.match(/name=['"]__token_['"]\s+value=['"]([^'"]+)['"]/) || r.text.match(/value=['"]([^'"]+)['"]\s+name=['"]__token_['"]/);
    if (!m) throw new Error('tantei token not found — ' + t('err_login'));
    stgToken = m[1]; return stgToken;
  }
  async function stgQueryNode(node) {
    const input = (CFG.stg[node] || []).map(d => ({ nodeId: node, searchId: 'STG-' + d, searchIdType: 'UNKNOWN' }));
    for (let i = 0; i < 2; i++) {
      if (!stgToken) await stgFetchToken();
      const r = await http(STG_GRAPHQL, { method: 'POST', forceGM: true, headers: { 'Content-Type': 'application/json', 'anti-csrftoken-a2z': stgToken }, body: JSON.stringify({ query: STG_QUERY, variables: { queryInput: input } }) });
      if (r.status === 401 || r.status === 403) { stgToken = null; continue; }
      if (r.status < 200 || r.status >= 300) throw new Error('HTTP ' + r.status + ' ' + node);
      const j = JSON.parse(r.text), out = {};
      if (!j.data || !j.data.searchEntities) throw new Error('Empty response ' + node);
      j.data.searchEntities.forEach(e => { if (e.searchTerm && e.summary && e.summary.childrenCountDetails) out[e.searchTerm.searchId.replace('STG-', '')] = e.summary.childrenCountDetails.childrenCount || 0; });
      return out;
    }
    throw new Error('Token rejected ' + node);
  }
  function loadSTG(force) {
    return cached('stg', maxAge(), () => track('stg', 'Tantei OB stages (STG)', STG_TANTEI + '?nodeId=' + CFG.site, async () => {
      const res = {};
      for (const n of CFG.nodes) { if (!(CFG.stg[n] || []).length) continue; const o = await stgQueryNode(n); (CFG.stg[n] || []).forEach(d => { res[d] = res[d] || {}; res[d][n] = o[d] != null ? o[d] : 0; }); }
      return res;
    }), force);
  }

  // ---- QYY7 CPT monitor (Rodeo) ----
  const RODEO_BASE = 'https://rodeo-iad.amazon.com';
  const RODEO_EXSD = RODEO_BASE + '/' + PKN() + '/ExSD?yAxis=PROCESS_PATH&zAxis=WORK_POOL&shipmentTypes=TRANSSHIPMENTS&exSDRange.quickRange=ALL&exSDRange.dailyStart=00%3A00&exSDRange.dailyEnd=00%3A00&giftOption=ALL&fulfillmentServiceClass=ALL&fracs=ALL&isEulerExSDMiss=ALL&isEulerPromiseMiss=ALL&isEulerUpgraded=ALL&isReactiveTransfer=ALL&_workPool=on&workPool=ReadyToPick&workPool=ReadyToPickHardCapped&workPool=ReadyToPickUnconstrained&workPool=PickingNotYetPicked&workPool=PickingNotYetPickedPrioritized&workPool=PickingNotYetPickedNotPrioritized&workPool=PickingNotYetPickedHardCapped&workPool=CrossdockNotYetPicked&_workPool=on&workPool=PickingPicked&workPool=PickingPickedInProgress&workPool=PickingPickedInTransit&workPool=PickingPickedRouting&workPool=PickingPickedAtDestination&workPool=Inducted&workPool=RebinBuffered&workPool=Sorted&workPool=GiftWrap&workPool=Packing&workPool=Scanned&workPool=ProblemSolving&workPool=ProcessPartial&workPool=SoftwareException&workPool=Crossdock&workPool=PreSort&workPool=TransshipSorted&workPool=Palletized&_workPool=on&workPool=ManifestPending&workPool=ManifestPendingVerification&workPool=Manifested&workPool=Loaded&workPool=TransshipManifested&_workPool=on&processPath=&minPickPriority=MIN_PRIORITY&shipMethod=&shipOption=&sortCode=&fnSku=';
  const PICK_API = 'https://picking-console.na.picking.aft.a2z.com/api/fcs/' + PKN() + '/workforce';
  function extractFC(pp) { const r = /Reactive/i.test(pp); const m = pp.match(/PPTrans([A-Z]{2,4}\d)/i); const fc = m ? m[1] : pp.replace(/PPTrans/i, '').replace(/Reactive/i, '').trim(); return r ? fc + ' (R)' : fc; }
  const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  function parseHeaderDate(str) {
    const m = str.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})\s+(\d{1,2}):(\d{2})/i); if (!m) return null;
    return new Date(new Date().getFullYear(), MONTHS[m[1].toLowerCase()], parseInt(m[2], 10), parseInt(m[3], 10), parseInt(m[4], 10), 0);
  }
  function rodeoSections(doc) {
    const result = {}, wp = ['ReadyToPick', 'CrossdockNotYetPicked', 'PickingNotYetPicked', 'PickingPicked', 'Palletized', 'Crossdock', 'Loaded', 'Scanned', 'Inducted', 'Sorted', 'Packing', 'TransshipSorted', 'PreSort', 'ProblemSolving'];
    const labels = [];
    doc.querySelectorAll('*').forEach(el => {
      if (['TABLE', 'TR', 'TD', 'TBODY'].includes(el.tagName) || el.children.length > 10) return;
      const tx = clean(el.textContent);
      for (const w of wp) { if (tx === w || tx === w + ' +' || tx.indexOf(w) === 0) { labels.push({ name: w, node: el }); break; } }
    });
    const seen = {}, uniq = []; labels.forEach(l => { if (!seen[l.name]) { seen[l.name] = 1; uniq.push(l); } });
    [...doc.querySelectorAll('table')].filter(tb => tb.querySelectorAll('td').length > 0).forEach(tb => {
      let best = null;
      uniq.forEach(l => { if (l.node.compareDocumentPosition(tb) & Node.DOCUMENT_POSITION_FOLLOWING) { if (!best || (best.node.compareDocumentPosition(l.node) & Node.DOCUMENT_POSITION_FOLLOWING)) best = l; } });
      if (best) (result[best.name] = result[best.name] || []).push(tb);
    });
    return result;
  }
  function rodeoTable(tb) {
    const entries = [], totals = {}, rows = [...tb.querySelectorAll('tr')]; if (rows.length < 2) return { entries, totals };
    const cols = []; let n = 0;
    [...rows[0].querySelectorAll('th')].forEach((c, i) => { const tx = clean(c.textContent); if (i <= 1 || tx === 'Total' || !tx) { cols[i] = null; return; } const d = parseHeaderDate(tx); cols[i] = d ? { date: d, label: tx } : null; if (d) n++; });
    if (!n) return { entries, totals };
    for (let r = 1; r < rows.length; r++) {
      const th = rows[r].querySelector('th'), tds = [...rows[r].querySelectorAll('td')]; if (!th || !tds.length) continue;
      const pp = clean(th.textContent); if (pp.indexOf('PPTrans') !== 0) continue;
      const dest = extractFC(pp); totals[dest] = (totals[dest] || 0) + (parseInt(clean(tds[0].textContent).replace(/,/g, ''), 10) || 0);
      for (let i = 1; i < tds.length; i++) {
        const col = cols[i + 1]; if (!col) continue;
        const u = parseInt(clean(tds[i].textContent).replace(/,/g, ''), 10) || 0;
        if (u > 0) entries.push({ dest, pp, cpt: col.date.getTime(), label: col.label, units: u, reactive: /Reactive/i.test(pp) });
      }
    }
    return { entries, totals };
  }
  function dedup(list) { const d = {}; list.forEach(e => { const k = e.dest + '_' + e.cpt; if (d[k]) { if (e.units > d[k].units) d[k].units = e.units; } else d[k] = Object.assign({}, e); }); return d; }
  async function fetchCSX(pp, cpt, wpool) {
    const site = 360, browser = new Date(cpt).getTimezoneOffset(); const ms = cpt - (browser - site) * 60000;
    const url = RODEO_BASE + '/' + PKN() + '/ItemList?WorkPool=' + (wpool || 'PickingNotYetPicked') + '&ProcessPath=' + pp + '&ExSDRange.RangeStartMillis=' + (ms - 1) + '&ExSDRange.RangeEndMillis=' + (ms + 60000) + '&shipmentType=TRANSSHIPMENTS';
    try {
      const doc = parseHTML((await http(url)).text); const body = doc.body ? doc.body.textContent : '';
      const m = body.match(/of\s+([\d,]+)\s+result/i) || body.match(/Showing\s+\d+\s*[-\u2013]\s*\d+\s+of\s+([\d,]+)/i) || body.match(/([\d,]+)\s+result/i);
      if (m) return parseInt(m[m.length - 1].replace(/,/g, ''), 10) || 0;
      for (const tb of doc.querySelectorAll('table')) { const rr = tb.querySelectorAll('tr'); if (rr.length > 2) return rr.length - 1; }
      return 0;
    } catch (e) { return 0; }
  }
  function loadCPT(force, withCsx) {
    return cached('cpt5' + (withCsx ? 'x' : ''), Math.min(maxAge(), 2 * 60000), () => track('cpt', 'Rodeo ExSD ' + PKN() + ' (CPT)', RODEO_EXSD, async () => {
      const doc = parseHTML(await getText(RODEO_EXSD, 2));
      const sec = rodeoSections(doc); const raw = { r: [], p: [], k: [], pl: [], l: [] };
      (sec.ReadyToPick || []).forEach(tb => { raw.r = raw.r.concat(rodeoTable(tb).entries); });
      (sec.PickingNotYetPicked || []).forEach(tb => { raw.p = raw.p.concat(rodeoTable(tb).entries); });
      (sec.PickingPicked || []).forEach(tb => { raw.k = raw.k.concat(rodeoTable(tb).entries); });
      (sec.Palletized || []).forEach(tb => { raw.pl = raw.pl.concat(rodeoTable(tb).entries); });
      (sec.Loaded || []).forEach(tb => { raw.l = raw.l.concat(rodeoTable(tb).entries); });
      // pending = ReadyToPick + PickingNotYetPicked (each pool de-duplicated on its own, then added)
      const RT = dedup(raw.r), NY = dedup(raw.p), K = dedup(raw.k), PL = dedup(raw.pl), L = dedup(raw.l), P = {};
      new Set(Object.keys(RT).concat(Object.keys(NY))).forEach(k => { const a = RT[k], b = NY[k], base = Object.assign({}, b || a);
        base.rtp = a ? a.units : 0; base.nyp = b ? b.units : 0; base.units = base.rtp + base.nyp; base.ppR = a ? a.pp : ''; base.ppN = b ? b.pp : ''; P[k] = base; });
      const pools = { ReadyToPick: (sec.ReadyToPick || []).length, PickingNotYetPicked: (sec.PickingNotYetPicked || []).length, PickingPicked: (sec.PickingPicked || []).length, Palletized: (sec.Palletized || []).length, Loaded: (sec.Loaded || []).length };
      const units = o => { const r = {}; Object.keys(o).forEach(k => { r[k] = o[k].units; }); return r; };
      const meta = {}; [RT, NY, K, PL, L].forEach(o => Object.keys(o).forEach(k => { if (!meta[k]) meta[k] = { dest: o[k].dest, cpt: o[k].cpt, label: o[k].label, reactive: o[k].reactive }; }));
      const entries = Object.values(P).sort((a, b) => a.cpt === b.cpt ? (b.reactive - a.reactive) : a.cpt - b.cpt);
      if (!entries.length && !/PPTrans/.test(doc.body ? doc.body.textContent : '')) throw new Error('Rodeo returned no PPTrans rows — ' + t('err_login'));
      const csx = {};
      if (withCsx) {
        const lim = Date.now() + CFG.cpt.windowH * 36e5;
        const todo = entries.filter(e => e.cpt > Date.now() && e.cpt <= lim);
        await pool(todo, 3, async e => { let s = 0; if (e.nyp) s += await fetchCSX(e.ppN || e.pp, e.cpt, 'PickingNotYetPicked'); if (e.rtp) s += await fetchCSX(e.ppR || e.pp, e.cpt, 'ReadyToPick'); csx[e.dest + '_' + e.cpt] = s; });
      }
      let pickers = {}, pickTotal = 0, pickList = {}, pickKeys = '';
      try {
        const r = await http(PICK_API, { headers: { Accept: 'application/json' }, forceGM: true });
        const raw = JSON.parse(r.text).pickerStatusList || [];
        if (raw[0]) pickKeys = Object.keys(raw[0]).join(', ');
        raw.forEach(p => {
          if (!(p.active === true && p.processPath && p.processPath.indexOf('PPTrans') === 0)) return;
          const d = extractFC(p.processPath).replace(' (R)', ''); pickers[d] = (pickers[d] || 0) + 1; pickTotal++;
          const g = (...ks) => { for (const k of ks) { const v = p[k]; if (v != null && v !== '' && typeof v !== 'object') return String(v); } return ''; };
          (pickList[d] = pickList[d] || []).push({
            login: g('login', 'userLogin', 'employeeLogin', 'pickerLogin', 'associateLogin', 'alias', 'userId', 'user', 'pickerId', 'workerId'),
            id: g('employeeId', 'personId', 'empId', 'badgeId', 'badge', 'employeeNumber'),
            name: g('name', 'employeeName', 'pickerName', 'fullName', 'associateName', 'displayName'),
            zone: g('zone', 'area', 'pickArea', 'station', 'location', 'floor', 'mod'),
            pp: p.processPath, reactive: /Reactive/i.test(p.processPath) });
        });
        SRC.pickers = { label: 'Picking Console workforce ' + PKN(), url: PICK_API, ok: true, ts: Date.now(), ms: 0, err: '' };
      } catch (e) { SRC.pickers = { label: 'Picking Console workforce ' + PKN(), url: PICK_API, ok: false, ts: Date.now(), ms: 0, err: e.message }; }
      return { entries, picked: units(K), palletized: units(PL), loaded: units(L), csx, csxOn: !!withCsx, pickers, pickTotal, pickList, pickKeys, pools, meta };
    }), force);
  }

  /* ---------- v1.14 CPT = ready-to-load time (OM guidance): pick-by, SSD rules, Rodeo audit ---------- */
  const ssdBase = d => String(d || '').replace(/\s*\(R\)\s*$/, '').toUpperCase();
  const isSSD = d => (CFG.cpt.ssd || []).map(x => String(x).toUpperCase()).includes(ssdBase(d));
  const pickBy = cpt => cpt - Math.max(0, +CFG.cpt.readyMin || 0) * 60000;
  function cptAudit(c) {
    if (!c || !c.meta || CFG.cpt.audit === false) return [];
    const now = Date.now(), pend = {}; c.entries.forEach(e => { pend[e.dest + '_' + e.cpt] = e; });
    return Object.keys(c.meta).map(k => {
      const m = c.meta[k]; if (!isSSD(m.dest)) return null;
      if (m.cpt < now - 18 * 36e5 || m.cpt > now + CFG.cpt.windowH * 36e5) return null;
      const pe = pend[k], pn = pe ? pe.units : 0, pk = c.picked[k] || 0, pl = c.palletized[k] || 0, ld = c.loaded[k] || 0, pb = pickBy(m.cpt);
      let st = 'open';
      if (pk > 0 && (pn === 0 || now >= pb)) st = 'fail';            // something is stuck in PickingPicked
      else if (pn > 0 && now >= pb) st = 'late';                      // still to pick after the pick-by time
      else if (pn === 0 && pk === 0 && (pl > 0 || ld > 0)) st = 'ok';
      return { k, dest: m.dest, cpt: m.cpt, label: m.label, pend: pn, picked: pk, pall: pl, loaded: ld, pb, st };
    }).filter(Boolean).sort((a, b) => a.cpt - b.cpt);
  }
  function cptRulesCard() {
    return `<details class="card" style="margin-top:.6em" ${UI.cptRules ? 'open' : ''}><summary data-act="cptRulesT" style="cursor:pointer"><b style="color:var(--hd)">📌 ${t('ssd_rules_title')}</b> <span class="tag ssd">SSD: ${esc((CFG.cpt.ssd || []).join(', '))}</span></summary>
      <ol class="rules"><li>${t('ssd_r1')}</li><li>${t('ssd_r2', { m: CFG.cpt.readyMin })}</li><li>${t('ssd_r3')}</li><li>${t('ssd_r4')}</li></ol></details>`;
  }
  function cptAuditCard(c) {
    const A = cptAudit(c); if (!A.length) return '';
    const S = { fail: ['r', '⛔ ' + t('aud_fail')], late: ['o', '⏰ ' + t('aud_late')], ok: ['g', '✔ ' + t('aud_ok')], open: ['na', t('aud_open')] };
    const bad = A.filter(a => a.st === 'fail' || a.st === 'late').length;
    return `<div class="card" style="margin-top:.6em;${bad ? 'border-color:rgba(255,92,92,.55)' : ''}"><h3><span>🔎 ${t('aud_title')}</span><span class="pill p-${bad ? 'r' : 'g'}" style="min-width:auto">${bad ? bad + ' ' + t('aud_bad') : '✔ OK'}</span></h3>
      <div class="hint" style="margin:0 0 .4em">${t('aud_hint')}</div><table><thead><tr><th>${t('destination')}</th><th>CPT</th><th class="n">${t('pick_by')}</th><th class="n">${t('pending')}</th><th class="n">PickingPicked</th><th class="n">${t('palletized')}</th><th class="n">${t('loaded')}</th><th>${t('status')}</th></tr></thead><tbody>` +
      A.map(a => `<tr><td><b>${esc(a.dest)}</b> <span class="tag ssd">SSD</span></td><td>${esc(a.label)}</td><td class="n">${hm(new Date(a.pb))}</td><td class="n">${fmt(a.pend)}</td><td class="n"><b class="${a.picked ? 'c-r' : 'c-g'}">${fmt(a.picked)}</b></td><td class="n">${fmt(a.pall)}</td><td class="n">${fmt(a.loaded)}</td><td><span class="pill p-${S[a.st][0]}" style="min-width:auto">${S[a.st][1]}</span></td></tr>`).join('') + '</tbody></table></div>';
  }
  // Effective pick hours (CPT monitor calcEffectiveHours)
  function effHours(from, to) {
    if (to <= from) return 0;
    const dayB = [[11, 0, 30], [15, 0, 30]], nightB = [[23, 30, 30], [3, 0, 30]];
    let mins = 0, cur = new Date(from);
    while (cur < to) {
      const x = cur.getHours() + cur.getMinutes() / 60; let prod = false;
      if (x >= 7.5 && x < 18.5) { prod = !dayB.some(b => x >= b[0] + b[1] / 60 && x < b[0] + b[1] / 60 + b[2] / 60); }
      else if (x >= 19.5 || x < 5) { prod = !nightB.some(b => x >= b[0] + b[1] / 60 && x < b[0] + b[1] / 60 + b[2] / 60); }
      if (prod) mins += 15; cur = new Date(cur.getTime() + 15 * 60000);
    }
    return Math.round(mins / 60 * 100) / 100;
  }
  function cdClass(min) { const c = CFG.cpt; if (min <= c.orange) return 'r'; if (min <= c.yellow) return 'o'; if (min <= c.green) return 'y'; return 'g'; }
  function countdown(ms) { if (ms <= 0) return '00:00:00'; const s = Math.floor(ms / 1000); return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s % 3600 / 60)) + ':' + pad(s % 60); }

  /* =====================================================================
   * 10. MODELS (attendance, plan, top performers, snapshot)
   * ===================================================================== */
  const ST_ORDER = { none: 0, out: 1, in: 2, left: 3 };
  function attModel(sh) {
    const roster = DATA.roster || [], rows = DATA.att || [];
    const map = new Map();
    rows.forEach(([id, name, mgr, shift, type, ms]) => { let e = map.get(id); if (!e) { e = { name, mgr, shift, punches: [] }; map.set(id, e); } e.punches.push({ type, t: ms }); });
    map.forEach(e => e.punches.sort((a, b) => a.t - b.t));
    const byId = new Map(roster.map(e => [e.id, e]));
    const sel = new Set(CFG.roster.letters.map(l => (sh.type === 'day' ? 'D' : 'N') + l));
    const end = +sh.end, cur = currentProcMap(sh);
    const ev = (e, a, other) => {
      const ps = a ? a.punches : []; const fi = ps.find(p => p.type === 'In') || null; const last = ps.length ? ps[ps.length - 1] : null;
      const noIn = ps.length > 0 && ps[0].type === 'Out';
      let st = 'none'; if (last) st = last.type === 'In' ? 'in' : (last.t >= end - 45 * 60000 ? 'left' : 'out');
      let late = null; const m = /X(\d{2})(\d{2})/.exec(e.shift || '');
      if (!other && fi && m && !noIn) { const s0 = new Date(sh.date); s0.setHours(+m[1], +m[2], 0, 0); late = Math.round((fi.t - s0) / 60000); }
      const sd = parseYMD(e.start); const tenure = sd ? Math.round((+sh.date - sd) / 864e5) : null;
      const dept = CFG.roster.depts[e.dept] || (e.dept ? 'other' : (cur[e.id] ? cur[e.id].dir : 'other'));
      return { e, other, ps, noIn, firstIn: fi ? fi.t : null, last: last ? last.t : null, st, late, isLate: late != null && late > CFG.roster.lateTol,
        tenure, isNew: tenure != null && tenure < CFG.roster.newDays, dept, proc: cur[e.id] || null };
    };
    const list = [], seen = new Set();
    roster.forEach(e => { if (!sel.has((e.shift || '').slice(0, 2).toUpperCase())) return; seen.add(e.id); list.push(ev(e, map.get(e.id), false)); });
    map.forEach((a, id) => { if (seen.has(id) || !a.punches.some(p => p.type === 'In')) return; const e = byId.get(id) || { id, login: '', name: a.name, mgr: a.mgr, shift: a.shift, dept: '', start: '' }; list.push(ev(e, a, true)); });
    return { list, byId };
  }
  function attCounts(list) {
    const c = { roster: 0, clocked: 0, in: 0, out: 0, left: 0, none: 0, late: 0, isNew: 0, ib: 0, ob: 0, other: 0, t1: 0, t2: 0, t3: 0, ibR: 0, obR: 0, otherR: 0 };
    list.forEach(x => {
      if (!x.other) c.roster++;
      if (!x.other) c[x.dept === 'ib' ? 'ibR' : x.dept === 'ob' ? 'obR' : 'otherR']++;
      if (x.firstIn || x.st === 'in') { c.clocked++; c[x.dept === 'ib' ? 'ib' : x.dept === 'ob' ? 'ob' : 'other']++; const tb = tenB(x); if (tb) c[tb]++; }
      c[x.st]++; if (x.isLate) c.late++; if (x.isNew) c.isNew++;
    });
    return c;
  }
  // tenure buckets: t1 = first week (0–7 days), t2 = second week (8–13), t3 = 2 weeks or more
  const tenB = x => x.tenure == null ? null : x.tenure <= 7 ? 't1' : x.tenure < 14 ? 't2' : 't3';
  function attStartEff(sh, list) { const v = UI.attStart; if (v !== 'shift') return v || 'all'; const k = hm(sh.start); return (list || []).some(x => shStart(x) === k) ? k : 'all'; }
  const shStart = x => { const m = /X(\d{2})(\d{2})/.exec(x.e.shift || ''); return m ? m[1] + ':' + m[2] : (x.e.shift ? String(x.e.shift).slice(0, 2) : '—'); };
  function currentProcMap(sh) {
    const wh = CFG.site, blocks = DATA.top[wh] || {}, nw = DATA.now[wh];
    if (nw && nw.map && Object.keys(nw.map).length) return nw.map;
    let b = currentBlock(sh); if (!b) { const past = sh.blocks.filter(x => +x.start <= Date.now()); b = past[past.length - 1]; }
    const d = b ? blocks[b.i] : null, out = {};
    if (!d) return out;
    Object.keys(d).forEach(pn => { const p = d[pn]; (p.emps || []).forEach(e => { if (!out[e.id] || e.hours > out[e.id].hours) out[e.id] = { proc: dn(pn), dir: p.dir, hours: e.hours }; }); });
    return out;
  }
  const blankPlan = () => ({ targets: {}, custom: [], hc: { ib: '', ob: '' }, notes: '' });
  const getPlan = sh => Object.assign(blankPlan(), store.get('plan_' + sh.key, {}));
  const setPlan = (sh, p) => store.set('plan_' + sh.key, p);
  function flowActual(f) {
    if (f.pid) { const fr = DATA.fr[f.wh + '|' + f.pid]; return fr ? { vol: fr.cases.vol, uph: fr.cases.uph } : { vol: null, uph: 0 }; }
    const items = (DATA.ppr[f.wh] || {}).items; if (!items) return { vol: null, uph: 0 };
    let vol = 0, uph = 0;
    (f.find || []).forEach(([name, op]) => { const it = findItem(items, name); const v = it ? (it.vol || 0) : 0, u = it ? (it.uph || it.rate || 0) : 0; vol = op === 'sum' ? vol + v : v; if (u > uph) uph = u; });
    return { vol, uph };
  }
  function planRows(sh) {
    const p = getPlan(sh), rows = [], wp = wpFor(sh);
    CFG.flows.forEach(f => {
      const a = flowActual(f), man = num(p.targets[f.id]), w = wpFlow(wp, f.id);
      const target = man != null ? man : (w ? w.vol : null);
      rows.push({ id: f.id, label: f.label, wh: f.wh, dir: f.dir, unit: f.unit || 'units', target, manual: man, wp: w, src: man != null ? 'manual' : (w && w.vol != null ? 'plan' : ''), actual: a.vol, uph: a.uph });
    });
    (p.custom || []).forEach((c, i) => { const it = findItem((DATA.ppr[c.wh] || {}).items, c.name); rows.push({ id: 'c' + i, custom: i, label: dn(c.name), wh: c.wh, dir: it ? it.dir : dirOf(c.name, ''), unit: c.unit || 'units', target: num(c.target), manual: num(c.target), src: 'manual', actual: it ? it.vol : null, uph: it ? (it.uph || it.rate) : null }); });
    rows.forEach(r => { r.pace = pace(r.target, r.actual, sh, r.uph); });
    return rows;
  }
  function metricOf(name, emps, wh, key, prefer) {
    const u = (CFG.metricUser || {})[key || name]; if (u && u !== 'auto') return u;
    const S = emps.reduce((s, e) => ({ h: s.h + (e.hours || 0), u: s.u + (e.units || 0), c: s.c + (e.cases || 0), j: s.j + (e.jobs || 0), p: s.p + (e.pallets || 0) }), { h: 0, u: 0, c: 0, j: 0, p: 0 });
    if (!(S.h > 0)) return 'UPH';
    const cand = [['UPH', S.u / S.h], ['CPH', S.c / S.h], ['JPH', S.j / S.h], ['PPH', S.p / S.h]].filter(x => x[1] > 0);
    if (!cand.length) return 'HRS';
    if (prefer) {   // a function inside a process: keep the process measure only if most people in this function have it, else the measure most people have
      const el = emps.filter(e => (e.hours || 0) >= CFG.topMinHours), cov = m => el.length ? el.filter(e => rateOf(e, m) > 0).length / el.length : 0;
      if (cand.some(x => x[0] === prefer) && cov(prefer) >= 0.7) return prefer;
      const best = cand.map(x => [x[0], cov(x[0])]).sort((a, b) => b[1] - a[1])[0]; if (best && best[1] > 0) return best[0];
    }
    const it = wh ? findItem((DATA.ppr[wh] || {}).items, name) : null;
    if (it && it.rate > 0) { cand.sort((x, y) => Math.abs(Math.log(x[1] / it.rate)) - Math.abs(Math.log(y[1] / it.rate))); return cand[0][0]; }   // the unit FCLM itself uses for this path
    return cand[0][0];   // units, then cases, then jobs, then pallets
  }
  const rateOf = (e, m) => m === 'CPH' ? e.cph : m === 'JPH' ? e.jph : m === 'TPH' ? e.tph : m === 'PPH' ? e.pph : m === 'HRS' ? e.hours : e.uph;
  function planFor(wh, name, metric) {
    const j = CFG.jph.find(x => x.wh === wh && x.name === name && x.label === metric); if (j) return j.plan;
    if (metric === 'UPH' && typeof cfgTarget === 'function') { const c = cfgTarget(wh, name); if (c) return c.rate; }
    const it = findItem((DATA.ppr[wh] || {}).items, name); return it && it.plan > 0 ? it.plan : null;
  }
  // v1.39: support / indirect roles — FCLM gives them the whole path volume, so their "rate" is not their own work. Not ranked by rate.
  const SUPPORT_RX = /lead\s*\/?\s*pa\b|\blead\b|\bpa\b|problem\s*solv|\bsupport\b|ambassador|trainer|learning|water\s*spider|admin|\bicqa\b|safety|\bhrs?\b only/i;
  const isSupport = n => (CFG.topSupport && CFG.topSupport[n] === 'direct') ? false : (NO_PLAN_PROCESSES.includes(n) || SUPPORT_RX.test(n) || ((CFG.topSupportList || []).includes(n)));
  function blockHours(sh, bi) { if (!sh) return 12; if (bi === 'all') return (Math.min(Date.now(), +sh.end) - +sh.start) / 36e5; const b = sh.blocks[bi]; return b ? (Math.min(Date.now(), +b.end) - +b.start) / 36e5 : 12; }
  function rankTop(wh, bi) {
    const blocks = DATA.top[wh] || {}, maxH = blockHours(DATA.sh || curShift(), bi) + 0.25, sup = UI.topSupport || 'hide', out = [];
    topProcs(wh).filter(p => !(isSupport(p.n) && sup === 'hide')).forEach(p => {
      let emps = [], err = null, rows = 0, info = null;
      const bl = Object.values(blocks).map(b => b && b[p.n]).filter(Boolean);
      if (!UI.topDiag && bl.length && bl.every(d => d.none)) return;   // v1.58: process does not exist in this node (e.g. QYY7 Pick on TLC1) — never shown
      if (bi === 'all') {
        const agg = {};
        Object.values(blocks).forEach(b => { const d = b && b[p.n]; if (!d) return; if (d.err) err = d.err; rows += d.rows || 0; if (d.info && !info) info = d.info;
          (d.emps || []).forEach(e => { const k = e.id + '|' + (e.fn || ''), a = agg[k] || (agg[k] = { id: e.id, name: e.name, fn: e.fn || '', hours: 0, jobs: 0, units: 0, cases: 0, totes: 0, pallets: 0 });
            ['hours', 'jobs', 'units', 'cases', 'totes', 'pallets'].forEach(f => { a[f] += e[f] || 0; }); }); });
        emps = Object.values(agg).map(frRates);
      } else { const d = blocks[bi] && blocks[bi][p.n]; if (d) { emps = (d.emps || []).map(e => e.pph == null ? frRates(Object.assign({}, e)) : e); err = d.err || null; rows = d.rows || 0; info = d.info || null; } }
      // sanity check: nobody can work more hours than the block has
      let bad = emps.filter(e => e.hours > maxH), wrong = false;
      if (bad.length && bad.length > emps.length * 0.3) { wrong = true; bad = []; } else emps = emps.filter(e => e.hours <= maxH);
      const sp = isSupport(p.n), direct = !sp && (!emps.length || emps.some(e => (e.jph || 0) > 0 || (e.uph || 0) > 0 || (e.cph || 0) > 0 || (e.pph || 0) > 0));
      // the process-level measure (all functions together), then each function on its own
      const pMetric = direct ? metricOf(p.n, emps, wh) : 'HRS';
      const fns = [...new Set(emps.map(e => e.fn || ''))], multi = fns.length > 1;
      (multi ? fns : ['']).forEach(fn => {
        const E = multi ? emps.filter(e => (e.fn || '') === fn) : (() => { const m = {}; emps.forEach(e => { const x = m[e.id] || (m[e.id] = { id: e.id, name: e.name, fn: e.fn || '', hours: 0, jobs: 0, units: 0, cases: 0, totes: 0, pallets: 0 }); ['hours', 'jobs', 'units', 'cases', 'totes', 'pallets'].forEach(f => { x[f] += e[f] || 0; }); }); return Object.values(m).map(frRates); })();
        const key = multi && fn ? p.n + ' › ' + fn : p.n;
        const fDirect = direct && E.some(e => (e.jph || 0) > 0 || (e.uph || 0) > 0 || (e.cph || 0) > 0 || (e.pph || 0) > 0);
        const metric = !direct ? 'HRS' : multi ? (fDirect ? metricOf(p.n, E, null, key, pMetric) : 'HRS') : pMetric;
        const plan = direct && !multi ? planFor(wh, p.n, metric) : null;
        let list;
        if (metric !== 'HRS') list = E.filter(e => e.hours >= CFG.topMinHours).map(e => Object.assign({}, e, { rate: rateOf(e, metric) })).filter(e => e.rate > 0).sort((a, b) => b.rate - a.rate).map(e => Object.assign(e, { pct: plan ? e.rate / plan * 100 : null }));
        else list = E.filter(e => e.hours > 0).map(e => Object.assign({}, e, { rate: e.hours, pct: null })).sort((a, b) => b.rate - a.rate);
        const odd = plan ? list.filter(e => e.pct > 400).length : 0;
        out.push({ name: p.n, fn: multi ? fn : '', key, dir: p.dir, metric, plan, list, err, count: E.length, rows, bad: multi ? 0 : bad.length, odd, wrong, support: sp || (direct && !fDirect), info,
          metricSrc: ((CFG.metricUser || {})[key] && CFG.metricUser[key] !== 'auto') ? 'user' : 'auto' });
      });
    });
    return out;
  }
  function loginOf(id) { const r = (DATA.roster || []).find(e => e.id === id); return r ? r.login : ''; }
  function snapshot(sh) {
    if (!Object.keys(DATA.ppr).length) return;
    const plan = planRows(sh).map(r => ({ label: r.label, wh: r.wh, dir: r.dir, unit: r.unit, target: r.target, actual: r.actual, pct: r.pace ? r.pace.pct : null }));
    const rates = {};
    CFG.nodes.forEach(wh => { const pp = DATA.ppr[wh]; if (!pp) return; rates[wh] = { ib: [], ob: [], prod: pp.prod };
      ['ib', 'ob'].forEach(d => rList(wh, d).forEach(n => { const it = findItem(pp.items, n); if (it) rates[wh][d].push({ name: dn(n), vol: it.vol, rate: it.rate, plan: it.plan, pct: it.pct }); })); });
    const att = attCounts(attModel(sh).list);
    const top = {};
    sh.blocks.forEach(b => { if (+b.start > Date.now()) return; top[b.label] = rankTop(CFG.site, b.i).map(p => ({ name: dn(p.name) + (p.fn ? ' › ' + p.fn : ''), dir: p.dir, metric: p.metric, list: p.list.slice(0, 3).map(e => ({ id: e.id, name: e.name, login: loginOf(e.id), rate: e.rate, pct: e.pct })) })); });
    const pl = getPlan(sh);
    const hp = hcPlan(sh), wpe = wpFor(sh);
    store.set('eos_' + sh.key, { ts: Date.now(), key: sh.key, type: sh.type, date: iso(sh.date), plan, rates, att, top, notes: pl.notes, hc: { ib: hp.ib != null ? Math.round(hp.ib) : '', ob: hp.ob != null ? Math.round(hp.ob) : '' }, week: wpe ? wpe.plan.week : '' });
    const idx = store.get('eos_index', []).filter(k => k !== sh.key); idx.unshift(sh.key); store.set('eos_index', idx.slice(0, 20));
  }


  /* =====================================================================
   * 11b. WEEKLY PLAN  (upload PDF / Excel / CSV / JSON -> targets for every shift)
   * ===================================================================== */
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

  // ---- storage + lookups ----
  const WPMEM = {};
  const wpIndex = () => store.get('wplan_index', []);
  function wpLoad(id) { if (!WPMEM[id]) WPMEM[id] = store.get('wplan_' + id, null); return WPMEM[id]; }
  function wpSave(plan) {
    const c = plan.cols.filter(x => x.date); plan.id = (plan.week || 'WK') + '_' + (c.length ? c[0].date.slice(0, 4) : new Date().getFullYear());
    store.set('wplan_' + plan.id, plan); WPMEM[plan.id] = plan;
    const idx = wpIndex().filter(x => x.id !== plan.id);
    idx.unshift({ id: plan.id, week: plan.week, from: c.length ? c[0].key : '', to: c.length ? c[c.length - 1].key : '', file: plan.file, ts: plan.ts });
    idx.sort((a, b) => String(b.from).slice(2).localeCompare(String(a.from).slice(2)));
    store.set('wplan_index', idx.slice(0, 12)); return plan;
  }
  function wpDelete(id) { store.del('wplan_' + id); delete WPMEM[id]; store.set('wplan_index', wpIndex().filter(x => x.id !== id)); }
  function wpFor(sh) {
    for (const e of wpIndex()) { const p = wpLoad(e.id); if (!p) continue; const j = p.cols.findIndex(c => c.key === sh.key); if (j >= 0) return { plan: p, j }; }
    return null;
  }
  function wpRow(sec, names) {
    if (!sec) return null; const keys = Object.keys(sec.rows), sq = s => String(s).toLowerCase().replace(/[^a-z0-9%]/g, '');
    for (const n of names) { const k = keys.find(x => sq(x) === sq(n)); if (k && sec.rows[k].some(v => v != null)) return sec.rows[k]; }
    return null;
  }
  const wpV = (wp, sec, names) => { const r = wpRow(wp.plan.sections[sec], names); return r ? r[wp.j] : null; };
  function wpSecInfo(wp, key) {
    return { vol: null, rate: wpV(wp, key, WP_RATE), hc: wpV(wp, key, WP_HC), avail: wpV(wp, key, WP_AVAIL), hrs: wpV(wp, key, WP_HRS) };
  }
  function wpFlow(wp, flowId) {
    const m = (CFG.planMap || {})[flowId]; if (!m || !wp) return null;
    const i = wpSecInfo(wp, m.sec); i.vol = wpV(wp, m.sec, m.vol || []); i.sec = m.sec; return i;
  }
  function wpHC(wp, dir) {
    if (!wp) return null; let s = 0, any = false;
    Object.keys(wp.plan.sections).forEach(k => { const sec = wp.plan.sections[k]; if (sec.dir !== dir) return; const v = wpV(wp, k, WP_HC); if (v != null) { s += v; any = true; } });
    return any ? s : null;
  }
  function hcPlan(sh) {
    const p = getPlan(sh), wp = wpFor(sh);
    const ib = num(p.hc.ib), ob = num(p.hc.ob);
    return { ib: ib != null ? ib : wpHC(wp, 'ib'), ob: ob != null ? ob : wpHC(wp, 'ob'), ibWp: wpHC(wp, 'ib'), obWp: wpHC(wp, 'ob') };
  }
  function wpChecks(plan) {
    const out = [], c = plan.cols, okDates = c.filter(x => x.date).length;
    out.push({ ok: c.length >= 2 && okDates === c.length, txt: t('wp_shifts') + ': ' + c.length + (c.length ? ' (' + (c[0].date || '?') + ' ' + t(c[0].type) + ' → ' + (c[c.length - 1].date || '?') + ' ' + t(c[c.length - 1].type) + ')' : '') });
    const hc = plan.sections.HEADCOUNT;
    out.push({ ok: !!(hc && wpRow(hc, ['Total HC (TLC1 + QYY7)', 'Total HC'])), txt: t('wp_hc') + ': ' + (hc ? Object.keys(hc.rows).length : 0) });
    const secs = Object.keys(plan.sections).filter(k => k !== 'HEADCOUNT' && !/\|Total$/.test(k));
    out.push({ ok: secs.length > 0, txt: t('wp_sections') + ': ' + (secs.length ? secs.join(', ') : t('none')) });
    CFG.flows.forEach(f => {
      const m = (CFG.planMap || {})[f.id]; if (!m) return;
      const r = wpRow(plan.sections[m.sec], m.vol || []), n = r ? r.filter(v => v != null).length : 0;
      out.push({ ok: n === c.length, warn: n > 0 && n < c.length, txt: t('wp_flow_found', { f: f.label + ' (' + m.sec + ')', n, m: c.length }) });
    });
    const sh = autoShift(); out.push({ ok: c.some(x => x.key === sh.key), warn: true, txt: t('wp_cur') + ': ' + shiftLabel(sh) });
    return out;
  }
  async function wpUpload(file) {
    if (!file) return; toast(t('wp_reading'));
    try {
      const plan = wpSave(await readPlanFile(file));
      UI.wpSel = plan.id; saveUI(); toast(t('wp_saved', { w: plan.week || plan.file, n: plan.cols.length })); render();
    } catch (e) { console.error('[TLC1 CC] plan upload', e); UI.wpErr = (e && e.message) || String(e); render(); }
  }

  /* =====================================================================
   * 11. LINKS (every link from the 4 scripts, in one place)
   * ===================================================================== */
  const PROCESS_LINKS = {
    TLC1: { 'Manual Sort -Total': '01785143512767', 'RC Sort Support': '01785143618796', 'TO Palletize': '01785143645486', 'TO RWC': '01785143680335',
      'Transfer Out Dock': '01003022', 'Transfer Out Support': '01785144518570', 'TO Lead/PA': '01003023', 'TO Problem Solve': '01003018', 'Pallet Receive': '01003032' },
    QYY7: { 'Transfer Out Pick - Total': '01003065', 'TO Palletize': '01785143645486', 'Transfer Out Support': '01785144518570', 'TO Lead/PA': '01003023',
      'TO Problem Solve': '01003018', 'Transfer Out Dock': '01003022' },
  };
  function getLinks(sh) {
    const s = CFG.site, G = getLinksRaw(sh, s);
    if (HOME()) return G;
    const P = PKN(), mapU = u => String(u).replace(/TLC1/g, s).replace(/tlc1/g, s.toLowerCase()).replace(/QYY7/g, P);
    return G.filter(g => !/^Function Rollup |^Avery$/.test(g.g) && !(g.g === 'QYY7 Pick' && !CFG.cpt.on)).map(g => ({ g: siteTxt(g.g).replace(SIS() || P, P), items: g.items.filter(([l]) => !/Flow$|Inbound Hub$/.test(l)).map(([l, u]) => [siteTxt(l), mapU(u)]) }));
  }
  function getLinksRaw(sh, s) {
    return [
      { g: 'FCLM', items: [
        ...(HOME() ? ['TLC1', 'QYY7'] : CFG.nodes).map(n => ['Process Path Rollup ' + n, pprURL(n, sh.start, sh.end)]),
        ['Employee Roster ' + s, FCLM + '/employee/employeeRoster?warehouseId=' + s], ['PPA Attendance', FCLM + '/reports/ppaAttendance?&warehouseId=' + s],
        ['Time on Task', FCLM + '/reports/timeOnTask?&warehouseId=' + s], ['Labor Transfers', FCLM + '/laborTransfer/schedule?&warehouseId=' + s] ] },
      { g: 'A to Z', items: [['Time Card (manager)', 'https://atoz.amazon.work/timecard/managerView/'],
        ['Engage', 'https://atoz.amazon.work/engage/conversation-hub?f=NrBEHkDkH0AUCUCiBZAkgZUaANAb1AG4CGANgK4CmoAXKAC4BOloAvgLptA']] },
      { g: 'Labor & floor tools', items: [['Labor Tracking Kiosk', 'https://fcmenu-iad-regionalized.corp.amazon.com/TLC1/laborTrackingKiosk'],
        ['ZoneRa (OB Dock)', 'https://zone-ra.amazon.dev/roster/tlc1/ob/dock/'], ['Troubleshoot (Tantei)', 'https://trans-logistics.amazon.com/sortcenter/tantei?nodeId=TLC1'],
        ['FC Research', 'https://qi-fcresearch-na.corp.amazon.com/TLC1/results?s='], ['ASIN Profile', 'https://rno-tools.corp.amazon.com/kiosk/asin_profile/?fc=TLC1'],
        ['STKS printers (STEM)', 'https://stem-na.corp.amazon.com/node/TLC1/equipment']] },
      { g: 'Dock & Yard', items: [['Loads (IDX day schedule)', 'https://prod-na.us-east-1.idx-website.aft.amazon.dev/en_US/TLC1/day-schedule?view=grid'],
        ['Yard (YMS)', 'https://trans-logistics.amazon.com/yms/shipclerk/#/yard?availability=false'], ['IB Dock Tracker', 'https://ib-dock-tracker.beta.harmony.a2z.com/'],
        ['Unloads (SSP Dock)', 'https://trans-logistics.amazon.com/ssp/dock/hrz/ob?'], ['OB Monitor (RXD)', 'https://rxd-mx.beta.harmony.a2z.com/'],
        ['TLC1 Flow', 'https://tlc1-flow.beta.harmony.a2z.com/?sitio=TLC1'], ['TLC1 Inbound Hub', 'https://tlc1-inbound-hub.harmony.a2z.com/']] },
      { g: 'QYY7 Pick', items: [['Rodeo ExSD QYY7', RODEO_EXSD], ['Picker eligibilities', 'https://eligibility.us-east-1-prod.picking.aft.amazon.dev/QYY7/picker-eligibilities'],
        ['Pick Console', 'https://picking-console.na.picking.aft.a2z.com/fc/QYY7/pick-workforce'], ['Consolidation', 'https://consolidation-portal-iad.iad.proxy.amazon.com/#/QYY7/consolidationRequest']] },
      { g: 'Avery', items: [['Routing Dashboard', 'https://routing-dashboard-tlc1.beta.harmony.a2z.com/'], ['Routing Tool', 'https://routing-tool-iad.aka.amazon.com/tote-route?jobName=CheckDestination']] },
      { g: 'Function Rollup TLC1', items: Object.keys(PROCESS_LINKS.TLC1).map(n => [dn(n), frURL('TLC1', PROCESS_LINKS.TLC1[n], sh.start, sh.end)]) },
      { g: 'Function Rollup QYY7', items: Object.keys(PROCESS_LINKS.QYY7).map(n => [dn(n), frURL('QYY7', PROCESS_LINKS.QYY7[n], sh.start, sh.end)]) },
    ];
  }
  const LINKSTAT = {};
  async function checkLinks(sh) {
    const all = []; getLinks(sh).forEach(g => g.items.forEach(([, u]) => all.push(u)));
    all.forEach(u => { LINKSTAT[u] = { s: 'checking' }; }); render();
    await pool(all, 4, async u => {
      try {
        const r = await http(u, { forceGM: true, timeout: 20000 });
        const login = /midway-auth|\/SSO\/|federate|signin/i.test(r.url || '');
        LINKSTAT[u] = { s: (r.status === 401 || r.status === 403 || login) ? 'login' : (r.status >= 200 && r.status < 400) ? 'ok' : 'fail', code: r.status };
      } catch (e) { LINKSTAT[u] = { s: 'fail', code: e.message }; }
      renderSoft();
    });
    render();
  }

  /* =====================================================================
   * 12. UI STATE, STYLES AND WINDOW (move / resize / minimize / maximize / full page)
   * ===================================================================== */
  const UI = Object.assign({ tab: 'overview', min: false, max: false, x: null, y: 70, w: 1120, h: 740, px: null, py: null,
    topN: 5, topBlock: 'cur', topNode: '', topDir: 'all', attQ: '', attStatus: 'all', attDept: 'all', ratesAll: false, eosKey: '', attView: 'grid', attMax: 240, topView: 'block', topAll: false, flowIB: 'recibo', flowOB: 'sort', flowProc: 'Manual Sort -Total', attStart: 'all' }, store.get('ui', {}));
  if (UI.ratesSub === 'goal') UI.ratesSub = 'rates';   // v1.15: never open on Rate vs Goal
  const VIEW_DEFAULTS = { tab: 'now', ratesSub: 'rates', ratesView: 'detail', attStatus: 'clocked', attStart: 'shift', attView: 'grid', attDept: 'all', attMgr: '', attQ: '', topView: 'block', topNode: CFG.site, topBlock: 'cur', topN: 3, topDir: 'all', topAll: true };
  if (UI.barV !== 19) { UI.min = true; UI.barV = 19; try { store.set('ui', UI); } catch (e) {} }   // v1.19: PPR bar starts closed — ▾ Dashboard opens it
  if (UI.defV !== 16) { Object.assign(UI, VIEW_DEFAULTS); UI.defV = 16; try { store.set('ui', UI); } catch (e) {} }   // v1.16 default views (once)
  const saveUI = () => store.set('ui', Object.assign({}, UI, { attQ: '', wpErr: '' }));
  const STATE = { shiftSel: null, busy: false, last: store.get('last', 0), next: 0, stage: '' };
  const TRAILER_SVG = '<svg class="ico-trl" viewBox="0 0 64 24" width="2.2em" height="0.95em" aria-hidden="true"><rect x="1" y="3" width="40" height="14" rx="1.5" fill="currentColor" opacity=".9"/><path d="M43 7h9l6 5v5H43z" fill="currentColor"/><rect x="46" y="8.5" width="5" height="3.5" rx=".6" fill="var(--bg,#0e1016)"/><g fill="var(--bg,#0e1016)" stroke="currentColor" stroke-width="2.2"><circle cx="9" cy="19.5" r="2.6"/><circle cx="16" cy="19.5" r="2.6"/><circle cx="34" cy="19.5" r="2.6"/><circle cx="54" cy="19.5" r="2.6"/></g></svg>';
  const TABS = ['ovw', 'now', 'board', 'rates', 'att', 'top', 'cpt', 'dock', 'flow', 'plans', 'eos'], HIDDEN_TABS = ['settings'], EASY_TABS = ['ovw', 'rates', 'metrics', 'flow', 'att', 'top', 'eos'];
  const EASY = () => CFG.easy !== false && !IS_TV;
  const TAB_ICON = { ovw: '🧭', board: '📣', now: '🏠', plans: '📅', overview: '🏠', flow: '🌊', rates: '📈', metrics: '📊', cpt: '⏱️', dock: TRAILER_SVG, att: '👥', top: '🏆', week: '📅', plan: '🎯', eos: '🏁', links: '🔗', sources: '🩺', settings: '⚙️' };
  let root = null, body = null, pill = null;
  function curShift() { const s = STATE.shiftSel; return (s && s.type && s.date) ? shiftAt(s.type, parseISO(s.date)) : autoShift(); }

  const CSS = `
#tcc-root{--z:1;--bg:#0e1016;--card:#161a22;--card2:#1d222c;--line:rgba(255,255,255,.09);--tx:#eef1f6;--mut:#99a2b3;
 --ib:#FFB870;--ibbg:rgba(255,184,112,.14);--ob:#7CC4FF;--obbg:rgba(124,196,255,.14);--g:#32d74b;--y:#ffd60a;--r:#ff453a;--o:#ff9f0a;
 position:fixed;z-index:2147483000;top:70px;right:16px;width:1120px;height:740px;min-width:440px;min-height:260px;display:flex;flex-direction:column;
 background:var(--bg);color:var(--tx);border:1px solid var(--line);border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.55);
 font:400 calc(13px * var(--z))/1.35 -apple-system,"Segoe UI",Roboto,Arial,sans-serif;resize:both;overflow:hidden;text-align:left}
#tcc-root *{box-sizing:border-box;font-family:inherit;letter-spacing:normal}
#tcc-root.full{inset:0!important;width:auto!important;height:auto!important;border-radius:0;resize:none}
#tcc-root.max{inset:8px!important;width:auto!important;height:auto!important;resize:none}
#tcc-root.hide{display:none}
#tcc-root.bar{border-radius:0;resize:none;min-height:0;box-shadow:0 14px 34px rgba(0,0,0,.45);border-left:0;border-right:0}
#tcc-root button,#tcc-root select,#tcc-root input,#tcc-root textarea{font-size:1em;color:var(--tx);background:var(--card2);border:1px solid var(--line);border-radius:8px;padding:.35em .6em;margin:0;height:auto;line-height:1.3;box-shadow:none}
#tcc-root button{cursor:pointer;white-space:nowrap}#tcc-root button:hover{background:#2a3140}
#tcc-root button.on{background:#2d6cdf;border-color:#2d6cdf;color:#fff}
#tcc-root a{color:#8ab4ff;text-decoration:none}#tcc-root a:hover{text-decoration:underline}
#tcc-root table{border-collapse:collapse;width:100%;font-size:1em;background:none;margin:0}
#tcc-root th,#tcc-root td{padding:.38em .55em;border:0;border-bottom:1px solid var(--line);text-align:left;color:inherit;background:none;vertical-align:middle;font-size:1em}
#tcc-root th{color:var(--mut);font-weight:600;font-size:.86em;text-transform:uppercase;letter-spacing:.03em}
#tcc-root td.n,#tcc-root th.n{text-align:right;font-variant-numeric:tabular-nums}
#tcc-root .tcc-head{white-space:nowrap;overflow:hidden}.tcc-head{display:flex;align-items:center;gap:.55em;padding:.45em .7em;background:linear-gradient(90deg,rgba(255,184,112,.16),rgba(124,196,255,.16));border-bottom:1px solid var(--line);cursor:move;user-select:none;flex-wrap:nowrap}
.tcc-brand{display:flex;align-items:baseline;gap:.35em;flex:none;white-space:nowrap}.tcc-brand b{font-size:1.2em;letter-spacing:.02em}.tcc-brand span{color:var(--mut);font-weight:600;font-size:.85em}.tcc-brand .by{font-size:.68em;opacity:.75}
@media (max-width:1500px){.tcc-brand span:not(.by){display:none}}@media (max-width:1250px){.tcc-brand .by{display:none}}
.tcc-shift{display:flex;gap:.35em;align-items:center;cursor:default;flex:none}
.tcc-hk{display:flex;gap:.35em;flex-wrap:nowrap;overflow:hidden;min-width:0;flex:1 1 auto}.tcc-sp{flex:0 0 0}
.tcc-act{display:flex;gap:.25em;align-items:center;cursor:default;flex:none}#tcc-root .tcc-head button,#tcc-root .tcc-head select,#tcc-root .tcc-head input{padding:.25em .45em}
#tcc-root .tcc-shift input[type=date]{width:8.6em}#tcc-root .tcc-shift.past select{border:2px solid #ff9f0a;color:#ff9f0a;font-weight:700}#tcc-root .tcc-shift .shnow{background:#ff9f0a!important;border-color:#ff9f0a!important;color:#111!important;font-weight:800}
#tcc-root .updbtn,#tcc-dock .updbtn{background:#16a34a!important;border-color:#16a34a!important;color:#fff!important;font-weight:800;margin-right:.3em;animation:tccpulse 1.6s ease-in-out infinite}
@keyframes tccpulse{50%{opacity:.75}}
#tcc-root .updchk,#tcc-dock .updchk{font-size:.8em;opacity:.8;margin-right:.2em}
#tcc-upd{color:var(--mut);font-size:.74em;margin-right:.2em;max-width:9.5em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tcc-tabs{display:flex;gap:.25em;padding:.4em .6em;border-bottom:1px solid var(--line);overflow-x:auto;background:#12151c}
.tcc-tabs button{border-radius:999px!important;padding:.35em .85em!important}
.tcc-body{flex:1;overflow:auto;padding:.8em}
.row{display:flex;gap:.7em;flex-wrap:wrap;align-items:stretch}.col{flex:1;min-width:16em}
.grid{display:grid;gap:.7em;grid-template-columns:repeat(auto-fill,minmax(17em,1fr))}
.grid2{display:grid;gap:.7em;grid-template-columns:repeat(auto-fit,minmax(26em,1fr))}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:.75em .85em;min-width:0;overflow-x:auto}
#tcc-root .chart{width:100%;height:auto;display:block}
#tcc-root .fitout{overflow:hidden;position:relative}#tcc-root .rfit td,#tcc-root .rfit th{padding-top:.18em!important;padding-bottom:.18em!important}#tcc-root .rfit .bar{height:.28em;margin-top:.1em}#tcc-root .rfit .grid2,#tcc-root .rfit .grid{gap:.5em}#tcc-root .rfit .card{padding:.5em .65em}#tcc-root .fitin{transform-origin:top left}
#tcc-root .snaph{display:flex;gap:.6em;align-items:center;flex-wrap:wrap;margin-bottom:.5em}#tcc-root .snaph b{font-size:1.25em}
#tcc-root .snapk{display:flex;gap:.6em;flex-wrap:wrap;margin-bottom:.6em}#tcc-root .snkn{display:flex;gap:.8em;align-items:center;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:.35em .8em}#tcc-root .snk{display:inline-flex;gap:.35em;align-items:center;font-weight:600}
#tcc-root .snapg{display:grid;gap:.6em;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch}#tcc-root .snapg .card{overflow:hidden}#tcc-root table.st{table-layout:auto}
#tcc-root table.st td,#tcc-root table.st th{padding:.24em .45em}#tcc-root table.st td{white-space:nowrap}#tcc-root table.st td:first-child{white-space:normal;word-break:break-word}
#tcc-root.easy .tcc-act [data-act=linksPop],#tcc-root.easy .tcc-act [data-act=tvOpen],#tcc-root.easy .tcc-act [data-act=simple],#tcc-root.easy .tcc-act [data-act=zoom],#tcc-root.easy .tcc-act [data-act=ppos],#tcc-root.easy .tcc-act [data-act=pH]{display:none!important}
#tcc-dock.easy [data-dk=pos],#tcc-dock.easy [data-dk=size],#tcc-dock.easy [data-dk=barH],#tcc-dock.easy [data-dk=tdHide],#tcc-dock.easy [data-dki=hideMin],#tcc-dock.easy [data-dk=tdWho],#tcc-dock.easy [data-dk=tdReview],#tcc-dock.easy [data-dk=tdTog],#tcc-dock.easy [data-dk=t12],#tcc-dock.easy [data-dk=shWin],#tcc-dock.easy [data-dk=day]{display:none!important}
#tcc-dock.easy .dkg:has(> input[data-dki=hideMin]){display:none!important}#tcc-dock.easy [data-dk=tdTot]{font-weight:900;background:#F26B00;border-color:#F26B00;color:#fff}
#tcc-root .mbox svg.chart{width:100%;height:auto;max-height:calc(100vh - 250px);display:block;margin:0 auto}
#tcc-root .tcc-dn{display:inline-flex;gap:2px;margin-right:.3em;padding:2px;border-radius:9px;background:rgba(127,127,127,.14)}#tcc-root .tcc-dn button{padding:.22em .55em;font-weight:800}
#tcc-root .tcc-dn button.on[data-v=day]{background:#f59e0b;border-color:#f59e0b;color:#111}#tcc-root .tcc-dn button.on[data-v=night]{background:#4338ca;border-color:#4338ca;color:#fff}
#tcc-root .tcc-colb{display:inline-flex;align-items:center;gap:2px}#tcc-root .tcc-colb i{display:inline-block;width:.7em;height:.9em;border-radius:3px}
#tcc-root.easy .tcc-head .tcc-shift input[type=date]{max-width:8.5em}
#tcc-root .bdviews{display:flex;flex-wrap:wrap;gap:.35em;align-items:center;font-size:.72em}#tcc-root .bdviews button{font-size:1em;font-weight:800;padding:.35em .9em}
#tcc-root .bdwrap.gray{--tx:#1a2233;--mut:#5b6577;--card:#f4f5f7;--card2:#ffffff;--line:rgba(20,30,50,.14);--g:#16a34a;--y:#ca8a04;--r:#dc2626;background:#e4e6ea;color:#1a2233;border-radius:14px;padding:.55em .7em}
#tcc-root .bdwrap.gray button{color:#1a2233;background:#fff;border-color:rgba(20,30,50,.18)}#tcc-root .bdwrap.gray button.on{background:#1c2a4b;border-color:#1c2a4b;color:#fff}
#tcc-root .bdwrap.gray .bdbar0 .bdib.on{background:var(--ibs);border-color:var(--ibs)}#tcc-root .bdwrap.gray .bdbar0 .bdob.on{background:var(--obs);border-color:var(--obs)}
#tcc-root .bdwrap.gray .c-g{color:#15803d}#tcc-root .bdwrap.gray .c-y{color:#a16207}#tcc-root .bdwrap.gray .c-r{color:#b91c1c}
#tcc-root .bdwrap.gray .bdhd{background:#1c2a4b;color:#fff}#tcc-root .bdwrap.gray .bdhd .bdk{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.2);color:#fff}
#tcc-root .bdwrap.gray .bdhd .c-g{color:#4ade80}#tcc-root .bdwrap.gray .bdhd .c-y{color:#fde047}#tcc-root .bdwrap.gray .bdhd .c-r{color:#f87171}
#tcc-root .bdwrap.gray .bdcard,#tcc-root .bdwrap.gray .bdrow{background:#f4f5f7}#tcc-root .bdwrap.gray .bdrow.t-g{background:#e3f4e8}#tcc-root .bdwrap.gray .bdrow.t-y{background:#fbf3d8}#tcc-root .bdwrap.gray .bdrow.t-r{background:#fbe4e2}
#tcc-root .bdgoalhd{display:flex;align-items:center;gap:.5em;background:#1c2a4b;color:#fff;padding:.35em .7em;border-bottom:.3em solid var(--ibs);border-radius:10px 10px 0 0;margin-bottom:.6em}
#tcc-root .bdwrap.ob .bdgoalhd{border-bottom-color:var(--obs)}#tcc-root .bdgi{font-size:2.4em}#tcc-root .bdgt{font-size:2.1em;font-weight:900;letter-spacing:.02em;line-height:1.05}#tcc-root .bdgs{font-size:.95em;opacity:.9}
#tcc-root .bdgoals{display:grid;gap:.7em;grid-template-columns:repeat(auto-fit,minmax(17em,1fr))}
#tcc-root .bdgoal{border-radius:6px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.12)}#tcc-root .bdgh{display:flex;align-items:center;gap:.4em;background:#1c2a4b;padding:.3em .6em;font-size:1.45em;font-weight:900}
#tcc-root .bdgoal.ib .bdgh{color:var(--ibs);border-left:.35em solid var(--ibs)}#tcc-root .bdgoal.ob .bdgh{color:color-mix(in srgb,var(--obs) 55%,#fff);border-left:.35em solid var(--obs)}
#tcc-root .bdgn{flex:1}#tcc-root .bdgw{font-size:.55em;color:#fff;opacity:.8}
#tcc-root .bdgb{background:#f4f5f7;color:#1c2a4b;padding:.4em .8em .55em;font-size:1.3em;font-weight:700;line-height:1.55}#tcc-root .bdgb b{font-weight:900;color:#000}#tcc-root .bdgb small{font-size:.55em;font-weight:700}
#tcc-root .bdwrap:not(.gray) .bdgb{background:var(--card);color:var(--tx)}#tcc-root .bdwrap:not(.gray) .bdgb b{color:var(--tx)}#tcc-root .bdga{font-size:.62em;color:#5b6577}
#tcc-root .bdpod{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.8em;align-items:end;margin-top:.4em}
#tcc-root .bdp{text-align:center;border-radius:16px;padding:.7em .5em .8em;background:var(--card);border:1px solid var(--line);border-top:.45em solid var(--ibs)}#tcc-root .bdp.ob{border-top-color:var(--obs)}
#tcc-root .bdp.p1{transform:translateY(-.6em);box-shadow:0 6px 18px rgba(0,0,0,.18);border-width:2px}#tcc-root .bdpm{font-size:2.6em;line-height:1}
#tcc-root .bdpav .av,#tcc-root .bdpav .avi{width:6.5em;height:6.5em;border-radius:16px;object-fit:cover;font-size:1em;display:inline-flex;align-items:center;justify-content:center}#tcc-root .bdp.p1 .bdpav .av,#tcc-root .bdp.p1 .bdpav .avi{width:8em;height:8em}
#tcc-root .bdpn{font-weight:900;font-size:1.3em;margin-top:.25em}#tcc-root .bdpl{font-size:.75em;color:var(--mut)}#tcc-root .bdpr{font-size:2.3em;font-weight:900;font-variant-numeric:tabular-nums;line-height:1.15}#tcc-root .bdpr small{font-size:.4em;color:var(--mut)}
#tcc-root .bdwrap{display:flex;flex-direction:column;gap:.5em;min-height:100%}
#tcc-root .bdbar0{display:flex;flex-wrap:wrap;align-items:center;gap:.35em;font-size:.62em}#tcc-root .bdbar0 button{font-size:1em}
#tcc-root .bdbar0 .bdib.on{background:var(--ibs);border-color:var(--ibs);color:#fff}#tcc-root .bdbar0 .bdob.on{background:var(--obs);border-color:var(--obs);color:#fff}
#tcc-root .bdsh{font-weight:700;padding:0 .3em}#tcc-root .bdclock{font-size:1.5em;font-weight:800;font-variant-numeric:tabular-nums}
#tcc-root .bdmain{flex:1;display:flex;align-items:stretch;gap:.4em;min-height:0}#tcc-root .bdslide{flex:1;min-width:0}
#tcc-root .bdnav{flex:0 0 auto;width:1.6em;font-size:2.2em;padding:0;border-radius:12px;opacity:.75}#tcc-root .bdnav:hover{opacity:1}
#tcc-root .bdhd{display:flex;align-items:center;flex-wrap:wrap;gap:.5em;padding:.35em .6em;border-radius:12px;margin-bottom:.5em;border-left:.4em solid var(--ibs);background:var(--ibbg)}
#tcc-root .bdhd.ob{border-left-color:var(--obs);background:var(--obbg)}
#tcc-root .bdtag{font-weight:900;font-size:1.05em;padding:.1em .55em;border-radius:8px;color:#fff;background:var(--ibs)}#tcc-root .bdtag.ob{background:var(--obs)}
#tcc-root .bdnode{font-weight:800;font-size:1.05em}#tcc-root .bdttl{font-weight:900;font-size:1.35em;flex:1;min-width:8em}#tcc-root .bdfn{font-weight:700;opacity:.8}
#tcc-root .bdk{font-size:.85em;padding:.15em .55em;border-radius:8px;background:var(--card2);border:1px solid var(--line)}
#tcc-root .bdgrid{display:grid;gap:.55em;grid-template-columns:repeat(auto-fit,minmax(11em,1fr))}#tcc-root .bdgrid.g2{grid-template-columns:repeat(auto-fit,minmax(15em,1fr))}
#tcc-root .bdcard{border-radius:14px;padding:.55em .7em;background:var(--card);border:1px solid var(--line);border-top:.35em solid var(--ibs)}#tcc-root .bdcard.ob{border-top-color:var(--obs)}
#tcc-root .bdcard.t-g{box-shadow:inset 0 0 0 2px rgba(50,215,75,.45)}#tcc-root .bdcard.t-y{box-shadow:inset 0 0 0 2px rgba(255,214,10,.45)}#tcc-root .bdcard.t-r{box-shadow:inset 0 0 0 2px rgba(255,69,58,.5)}
#tcc-root .bdname{font-weight:800;font-size:.95em;line-height:1.2}#tcc-root .bdbig{display:block;font-size:2.3em;font-weight:900;line-height:1.1;font-variant-numeric:tabular-nums}
#tcc-root .bdsub{font-size:.72em;color:var(--mut)}#tcc-root .bdsub b{color:var(--tx)}
#tcc-root .bdbar{height:.45em;border-radius:6px;background:rgba(127,127,127,.2);margin-top:.35em;overflow:hidden}#tcc-root .bdbar b{display:block;height:100%}
#tcc-root .bdaa{display:grid;gap:.4em;grid-template-columns:repeat(auto-fit,minmax(16em,1fr))}
#tcc-root .bdrow{display:flex;align-items:center;gap:.5em;padding:.3em .55em;border-radius:12px;background:var(--card);border:1px solid var(--line);border-left:.35em solid var(--ibs)}#tcc-root .bdrow.ob{border-left-color:var(--obs)}
#tcc-root .bdrow.t-g{background:rgba(50,215,75,.10)}#tcc-root .bdrow.t-y{background:rgba(255,214,10,.10)}#tcc-root .bdrow.t-r{background:rgba(255,69,58,.10)}
#tcc-root .bdrow .av{width:2.4em;height:2.4em;border-radius:10px;object-fit:cover}#tcc-root .bdrk{font-weight:900;font-size:1.1em;min-width:1.6em;text-align:center}
#tcc-root .bdwho{flex:1;min-width:0}#tcc-root .bdnm{font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tcc-root .bdlg{font-size:.7em;color:var(--mut)}
#tcc-root .bdrt{text-align:right}#tcc-root .bdrt b{font-size:1.45em;font-weight:900;font-variant-numeric:tabular-nums}#tcc-root .bdu{font-size:.65em;color:var(--mut)}
#tcc-root .bdfoot{display:flex;align-items:center;flex-wrap:wrap;gap:.6em;font-size:.6em}#tcc-root .bddots i{display:inline-block;width:.9em;height:.9em;border-radius:50%;background:#3a3f4b;margin:0 .2em;cursor:pointer;border:2px solid var(--ibs)}#tcc-root .bddots i.ob{border-color:var(--obs)}#tcc-root .bddots i.on{background:var(--ibs)}#tcc-root .bddots i.on.ob{background:var(--obs)}
#tcc-root.bdfs{inset:0!important;width:100vw!important;height:100vh!important;max-width:none!important;border-radius:0!important}
#tcc-root.bdfs .tcc-head,#tcc-root.bdfs .tcc-tabs,#tcc-root.bdfs #tcc-dock{display:none!important}#tcc-root.bdfs .tcc-body{padding:.6em 1em}
#tcc-root .tcc-tv{position:absolute;inset:0;z-index:30;background:#0b0d12;display:none;flex-direction:column;padding:.6em .9em}#tcc-root .tcc-tv.show{display:flex}
#tcc-root .tvh{display:flex;align-items:center;gap:.7em;flex-wrap:wrap;margin-bottom:.5em}#tcc-root .tvh b{font-size:1.35em;letter-spacing:.03em}#tcc-root .tvt{font-size:1.35em;font-weight:800}
#tcc-root .tvclock{font-size:1.35em;font-weight:800;font-variant-numeric:tabular-nums}#tcc-root .tcc-tv button{font-size:.9em}
#tcc-root .tvdots i{display:inline-block;width:.75em;height:.75em;border-radius:50%;background:#3a3f4b;margin:0 .22em;cursor:pointer}#tcc-root .tvdots i.on{background:#2d6cdf}
#tcc-root .tvb{flex:1;min-height:0}#tcc-root .tvf{color:var(--mut);font-size:.75em;text-align:right;margin-top:.3em}
#tcc-root .tvg3{display:grid;gap:.7em;grid-template-columns:repeat(3,minmax(0,1fr))}#tcc-root .tvtop{display:grid;gap:.7em;grid-template-columns:repeat(auto-fill,minmax(19em,1fr))}
#tcc-root .tved{display:flex;flex-direction:column;gap:.35em}#tcc-root .tvr{display:flex;align-items:center;gap:.5em;background:var(--card2);border:1px solid var(--line);border-radius:10px;padding:.35em .6em}#tcc-root .tvr.off{opacity:.55}#tcc-root .tvn{width:1.6em;text-align:center;font-weight:800;color:#8ab4ff}#tcc-root .tvl{flex:1;font-weight:600}
#tcc-root .eosw{display:grid;gap:.7em;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}@media (max-width:900px){#tcc-root .eosw{grid-template-columns:1fr}}
#tcc-root .eosf{display:flex;flex-direction:column;gap:.6em}#tcc-root .eosp{position:sticky;top:0}
#tcc-root .eosr{display:flex;flex-wrap:wrap;gap:.2em 1.1em}#tcc-root .eosr label{margin:.2em 0}#tcc-root label.col1{margin:.5em 0 .2em;font-weight:600}
#tcc-root .eospre{white-space:pre-wrap;word-break:break-word;background:#0b0d12;border:1px solid var(--line);border-radius:10px;padding:.7em .8em;margin:0;font:.88em/1.45 Consolas,"Segoe UI Mono",monospace;color:var(--tx);max-height:70vh;overflow:auto}
#tcc-root .eoswarn{background:rgba(255,214,10,.1);border:1px solid rgba(255,214,10,.35);color:var(--y);border-radius:10px;padding:.45em .7em;margin-bottom:.5em;font-size:.88em}
#tcc-root .sug{background:rgba(45,108,223,.08);border:1px solid rgba(45,108,223,.4);border-radius:10px;padding:.45em .6em;margin:.3em 0 .5em}#tcc-root .ntools{margin:.25em 0 0}
#tcc-root .thumbs{display:flex;flex-wrap:wrap;gap:.5em;margin-top:.5em}#tcc-root .th{position:relative;width:9em;background:var(--card2);border:1px solid var(--line);border-radius:8px;padding:.3em;font-size:.8em;text-align:center}
#tcc-root .th img{width:100%;height:5.5em;object-fit:cover;border-radius:6px;display:block;margin-bottom:.2em}#tcc-root .thr{height:3.6em;font-size:2.4em;line-height:1.5}#tcc-root .th button{position:absolute;top:.2em;right:.2em;padding:.05em .4em}
#tcc-root .steps{margin:.2em 0 .4em 1.2em;padding:0;line-height:1.7}#tcc-root button.send{background:#2eb67d;border-color:#2eb67d;color:#fff;font-weight:700}
#tcc-root .alerts{display:flex;flex-wrap:wrap;gap:.35em;align-items:center;background:var(--card);border:1px solid var(--line);border-left:4px solid var(--r);border-radius:12px;padding:.45em .7em;margin-bottom:.7em}
#tcc-root .alerts.ok{border-left-color:var(--g);color:var(--g)}#tcc-root button.al{border-radius:999px!important;padding:.2em .7em!important;font-weight:700;font-size:.92em}
#tcc-root button.al-r{background:rgba(255,69,58,.16);border-color:rgba(255,69,58,.45);color:#ff8a82}#tcc-root button.al-y{background:rgba(255,214,10,.12);border-color:rgba(255,214,10,.4);color:var(--y)}
#tcc-root.simple [data-adv]{display:none!important}
#tcc-root .mgrid{display:grid;gap:.6em;grid-template-columns:repeat(auto-fill,minmax(19em,1fr))}
#tcc-root .card.mgr{border-left:4px solid #555}#tcc-root .card.mgr.ib{border-left-color:var(--ib)}#tcc-root .card.mgr.ob{border-left-color:var(--ob)}
#tcc-root .mgrk{display:grid;grid-template-columns:repeat(3,1fr);gap:.4em;margin:.5em 0 .3em;text-align:center}#tcc-root .mgrk b{display:block;font-size:1.45em;line-height:1.1}#tcc-root .mgrk span{font-size:.78em;color:var(--mut)}
#tcc-root .clk{cursor:pointer}#tcc-root img.av.clk:hover{outline:2px solid #2d6cdf}
#tcc-root .tcc-modal{z-index:40}#tcc-root .mbox.narrow{max-width:820px}
#tcc-root .emp{display:grid;grid-template-columns:11em minmax(0,1fr);gap:1.1em;align-items:start}#tcc-root .empph{width:11em;flex:none}
#tcc-root .empph img.av,#tcc-root .empph .bigph{width:11em!important;height:13em!important;border-radius:14px;object-fit:cover;object-position:center top;cursor:zoom-in;display:block}
#tcc-root .empph .avi{width:11em!important;height:13em!important;border-radius:14px;display:flex!important;align-items:center;justify-content:center;font-size:1em}#tcc-root .empph .avi::first-line{font-size:3em}
#tcc-root .empin{min-width:0}
#tcc-root img.av{position:static!important;float:none!important;max-width:none!important;min-width:0!important;margin:0!important;padding:0!important;flex:0 0 auto!important;object-fit:cover;object-position:center top;box-sizing:border-box!important;display:inline-block;vertical-align:middle}
#tcc-root img.av:not(.lg):not(.sm):not(.xl):not(.bigph){width:2.5em!important;height:2.5em!important}#tcc-root img.av.lg{width:3.3em!important;height:3.3em!important}#tcc-root img.av.sm{width:1.9em!important;height:1.9em!important}
#tcc-root .avi{flex:0 0 auto!important;position:static!important}#tcc-root .who{display:flex!important;align-items:center;gap:.6em;min-width:0}#tcc-root .who>div{flex:1 1 auto;min-width:0;overflow:hidden}
#tcc-root button.sugb{background:rgba(45,108,223,.15);border-color:rgba(45,108,223,.5)}
#tcc-root .emp.zoom{grid-template-columns:1fr}#tcc-root .emp.zoom .empph{width:100%}#tcc-root .emp.zoom .empph .bigph{width:100%!important;height:auto!important;max-height:70vh;object-fit:contain;cursor:zoom-out;background:#000}
#tcc-root .empnm{font-size:1.6em;font-weight:800;line-height:1.15}
#tcc-root .tag.fl-r{background:rgba(255,69,58,.16);color:#ff8a82}#tcc-root .tag.fl-o{background:rgba(255,159,10,.16);color:var(--o)}#tcc-root .tag.fl-y{background:rgba(255,214,10,.14);color:var(--y)}
#tcc-root .card.mgr{cursor:pointer}#tcc-root .card.mgr.open{box-shadow:0 0 0 2px #2d6cdf inset}
#tcc-root .card.mgrx{grid-column:1/-1;background:var(--card2);border-top:3px solid #2d6cdf}
#tcc-root .tag.rtp{background:rgba(255,214,10,.14);color:var(--y)}#tcc-root .tag.nyp{background:rgba(255,159,10,.16);color:var(--o)}
#tcc-root .subtabs{border-bottom:1px solid var(--line);padding-bottom:.5em}
#tcc-root .g5{display:grid;gap:.7em;grid-template-columns:repeat(5,minmax(0,1fr))}
#tcc-root .g2{display:grid;gap:.7em;grid-template-columns:repeat(2,minmax(0,1fr));margin-top:.7em;align-items:stretch}
#tcc-root .g8{display:grid;gap:.6em;grid-template-columns:repeat(8,minmax(0,1fr))}
@media (max-width:1100px){#tcc-root .g5{grid-template-columns:repeat(3,minmax(0,1fr))}#tcc-root .g8{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media (max-width:760px){#tcc-root .g5,#tcc-root .g2{grid-template-columns:1fr}#tcc-root .g8{grid-template-columns:repeat(2,minmax(0,1fr))}}
#tcc-root .card.pop{cursor:zoom-in;display:flex;flex-direction:column;transition:transform .12s,border-color .12s}#tcc-root .card.pop:hover{border-color:rgba(138,180,255,.6);transform:translateY(-1px)}
#tcc-root .card.pop>svg,#tcc-root .card.pop>.chart{margin:auto 0}#tcc-root .zoom{margin-left:auto;color:var(--mut);font-size:.9em;padding-left:.5em}
#tcc-root .kpi.click{cursor:pointer}#tcc-root .kpi.click:hover,#tcc-root .ss:hover{border-color:rgba(138,180,255,.6)}#tcc-root .sel{border-color:#2d6cdf!important;box-shadow:0 0 0 1px #2d6cdf inset}
#tcc-root .g8 .kpi .v{font-size:1.8em}#tcc-root .g8 .kpi{min-width:0}
#tcc-root .sstart{display:grid;gap:.5em;grid-template-columns:repeat(auto-fill,minmax(12em,1fr))}

/* v1.24: FCLM page styles must not change the dashboard (they broke the People boxes) */
#tcc-root b:not([class]),#tcc-root strong:not([class]),#tcc-root span:not([class]),#tcc-root em:not([class]),#tcc-root small:not([class]){display:inline;float:none;width:auto;height:auto;min-height:0;margin:0;line-height:inherit}
#tcc-root div,#tcc-root section{float:none}#tcc-root .card{height:auto;max-height:none;float:none}
#tcc-root .kpi .s b,#tcc-root .kpi .s span{display:inline}
#tcc-root .sstart{display:grid;gap:.5em;grid-template-columns:repeat(auto-fill,minmax(14em,1fr));align-items:stretch}
#tcc-root .ss{display:flex;flex-direction:column;gap:.15em;height:auto;min-height:0;overflow:visible;line-height:1.35}#tcc-root .ss .sm{display:block}
#tcc-root .ss.sel{border-color:#ff9f0a;box-shadow:0 0 0 1px #ff9f0a inset}
#tcc-root td,#tcc-root th{float:none;height:auto}

#tcc-root .ss{background:var(--card2);border:1px solid var(--line);border-radius:10px;padding:.45em .6em;cursor:pointer}#tcc-root .ss b{font-size:1.05em}
#tcc-root .tcc-modal{position:absolute;inset:0;z-index:20;background:rgba(0,0,0,.62);display:none;align-items:center;justify-content:center;padding:2.5%}#tcc-root .tcc-modal.show{display:flex}
#tcc-root .mbox{background:var(--bg);border:1px solid rgba(255,255,255,.18);border-radius:14px;width:100%;max-width:1400px;max-height:100%;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,.6)}
#tcc-root .mhead{display:flex;gap:.6em;align-items:center;padding:.6em .9em;border-bottom:1px solid var(--line);font-size:1.15em}
#tcc-root .depl{display:grid;grid-template-columns:repeat(auto-fill,minmax(24em,1fr));gap:.25em;max-height:7.5em;overflow:auto}#tcc-root .dep-card{margin-top:.6em}#tcc-root .dep-card h3{margin-bottom:.3em}#tcc-root .depr{font-size:.9em;white-space:nowrap;overflow:hidden}#tcc-root .depr{display:flex;gap:.6em;align-items:center;padding:.25em .4em;border-radius:8px;background:var(--card2)}#tcc-root .depr:first-child{box-shadow:inset 3px 0 0 var(--g)}
#tcc-root .depb{display:none;margin-left:.35em;min-width:1.4em;padding:0 .35em;border-radius:999px;background:var(--g);color:#111;font-weight:800;font-size:.8em}
#tcc-root .ico-trl{vertical-align:-.12em;display:inline-block}#tcc-root a.trk{color:inherit;text-decoration:none;border-bottom:1px dashed var(--mut)}#tcc-root a.trk span{font-size:.85em;opacity:.55}#tcc-root a.trk.on span{opacity:1}#tcc-root a.trk:hover{color:var(--lnk);border-bottom-color:var(--lnk)}
#tcc-root .tag.clk{cursor:pointer}#tcc-root .tag.clk:hover{outline:1px solid var(--lnk)}
#tcc-root .mschip{border-radius:999px!important}#tcc-root .mschip.on{background:rgba(50,215,75,.18)!important;border-color:var(--g)!important;color:var(--tx)!important}#tcc-root .mschip .sm{opacity:.7;margin-left:.3em}
#tcc-root .dk-shift b{font-size:1.08em}#tcc-root .dk-shift input[type=date]{width:9em}
#tcc-root .dk-ks{display:grid;grid-template-columns:repeat(auto-fit,minmax(4.4em,1fr));gap:.35em;margin:.2em 0 .4em}#tcc-root .dk-k.clk{cursor:pointer}#tcc-root .dk-k.clk:hover{border-color:var(--lnk)}#tcc-root .dk-k.sel{border-color:#ff9f0a;box-shadow:0 0 0 1px #ff9f0a inset}#tcc-root .dk-k span{white-space:normal!important;line-height:1.1}#tcc-root .dk-k{background:var(--card2);border:1px solid var(--line);border-radius:10px;padding:.35em .5em;display:flex;flex-direction:column;min-width:0}
#tcc-root .dk-k b{font:800 1.45em Consolas,"Cascadia Mono",monospace}#tcc-root .dk-k span{font-size:.75em;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tcc-root .dk-k.g b{color:var(--g)}#tcc-root .dk-k.y b{color:var(--y)}#tcc-root .dk-k.o b{color:var(--o)}#tcc-root .dk-k.r b{color:var(--r)}
#tcc-root .dk-tw{overflow-x:auto}#tcc-root .dk-tb th,#tcc-root .dk-tb td{white-space:nowrap;padding:.32em .45em}#tcc-root .dk-tb td:nth-child(2){max-width:13em;overflow:hidden;text-overflow:ellipsis}#tcc-root .dk-grid>.card{min-width:0}
#tcc-root tr.dk-late td{background:rgba(255,69,58,.10)}#tcc-root tr.dk-soon td{background:rgba(255,159,10,.08)}#tcc-root .mono{font-family:Consolas,"Cascadia Mono",monospace}

#tcc-root .eosbar .seg{display:inline-flex;align-items:center;gap:.25em;padding:.15em .3em;border:1px solid var(--line);border-radius:10px;background:var(--card2)}
#tcc-root .eosbar{display:flex;flex-wrap:wrap;gap:.4em;align-items:center;margin-bottom:.3em}#tcc-root .eosbar .big{font-size:1.12em;font-weight:800;padding:.5em 1.1em}
#tcc-root .eosn{display:flex;align-items:center;gap:.5em;margin:0 0 .45em;font-size:1.05em;letter-spacing:.02em}#tcc-root .eosnum{display:inline-flex;align-items:center;justify-content:center;width:1.6em;height:1.6em;border-radius:50%;background:var(--card2);border:1px solid var(--line);font-weight:800;font-size:.85em}
#tcc-root button.blink{animation:tccBl 1s ease-in-out infinite}@keyframes tccBl{50%{box-shadow:0 0 0 4px rgba(255,159,10,.55)}}
#tcc-root .mhead>button[data-act=popNav]{font-size:1.3em;font-weight:800;padding:.05em .55em;line-height:1}
#tcc-root .mnav{position:absolute;top:50%;transform:translateY(-50%);z-index:3;width:2.6em;height:4.2em;border-radius:12px!important;font-size:1.9em!important;font-weight:800;background:rgba(17,22,31,.82)!important;color:#fff!important;border:2px solid rgba(255,255,255,.25)!important;cursor:pointer}
#tcc-root .mnav:hover{background:#ff9f0a!important;color:#111!important;border-color:#ff9f0a!important}#tcc-root .mnav.l{left:.4%}#tcc-root .mnav.r{right:.4%}
#tcc-root .mbox.big{max-width:min(1500px,92%)}#tcc-root .zcard{font-size:1.18em;border:0!important;box-shadow:none!important}
#tcc-root .zcard .chart{max-height:68vh}#tcc-root .zcard .chart.gauge{max-width:34em!important}#tcc-root .zcard svg.chart[style*="max-width:15em"]{max-width:26em!important}
#tcc-root h3 .zbtn{margin-left:auto;background:none!important;border:0!important;color:var(--mut)!important;padding:0 .2em!important;font-size:.95em;cursor:zoom-in}#tcc-root h3 .zbtn:hover{color:var(--tx)!important}
#tcc-root .card[data-zid]>h3{display:flex;align-items:center;gap:.4em}#tcc-root .mbody{overflow:auto;padding:.8em .9em}
#tcc-root .pk{display:flex;flex-wrap:wrap;gap:.35em;margin-top:.4em}#tcc-root .pkc{display:inline-flex;align-items:center;gap:.4em;background:var(--card2);border:1px solid var(--line);border-radius:999px;padding:.15em .6em .15em .2em;font-size:.82em;line-height:1.15}
#tcc-root .lgrid{display:grid;gap:.55em;grid-template-columns:repeat(auto-fill,minmax(11.5em,1fr))}
#tcc-root a.ltile{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;gap:.25em;background:var(--card);border:1px solid var(--line);border-top:3px solid var(--lc);border-radius:12px;padding:.7em .5em;color:var(--tx);text-decoration:none;transition:transform .12s,border-color .12s}
#tcc-root a.ltile:hover{transform:translateY(-2px);border-color:var(--lc);text-decoration:none}#tcc-root .lic{font-size:1.9em;line-height:1}#tcc-root .lnm{font-weight:700;font-size:.92em}#tcc-root .lhost{font-size:.72em;color:var(--mut);word-break:break-all}
#tcc-root .ldot{position:absolute;top:.5em;right:.4em}
#tcc-root .lgd{display:flex;flex-wrap:wrap;gap:.3em .9em;font-size:.85em;color:var(--mut);margin-top:.2em}#tcc-root .lgd i{display:inline-block;width:1.1em;height:.55em;border-radius:3px;margin-right:.35em;vertical-align:middle}
#tcc-root .agrid{display:grid;gap:.55em;grid-template-columns:repeat(auto-fill,minmax(17em,1fr))}
#tcc-root .pgrid{display:grid;gap:.6em;grid-template-columns:repeat(auto-fill,minmax(16em,1fr));align-items:start}
#tcc-root .acard{background:var(--card);border:1px solid var(--line);border-left:4px solid #555;border-radius:12px;padding:.6em .7em;min-width:0}
#tcc-root .acard.ib{border-left-color:var(--ib)}#tcc-root .acard.ob{border-left-color:var(--ob)}
#tcc-root .kv{display:flex;justify-content:space-between;gap:.6em;font-size:.88em;padding:.16em 0;border-top:1px solid var(--line)}#tcc-root .kv span{color:var(--mut);white-space:nowrap}#tcc-root .kv b{font-weight:600;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tcc-root .achip{display:flex;align-items:center;gap:.45em;padding:.3em .1em;border-top:1px solid var(--line)}
#tcc-root .av.lg,#tcc-root .avi.lg{width:3.3em;height:3.3em}#tcc-root .av.sm,#tcc-root .avi.sm{width:1.9em;height:1.9em;font-size:.85em}
#tcc-root .tag.st-in{background:rgba(50,215,75,.15);color:var(--g)}#tcc-root .tag.st-out{background:rgba(255,214,10,.15);color:var(--y)}#tcc-root .tag.st-left{background:rgba(255,255,255,.07);color:var(--mut)}#tcc-root .tag.st-none{background:rgba(255,69,58,.15);color:var(--r)}
#tcc-root .vlink{font-weight:700;color:var(--tx)}#tcc-root .vlink .ext{font-size:.72em;font-weight:700;color:#8ab4ff;background:rgba(138,180,255,.12);padding:.08em .45em;border-radius:999px;margin-left:.25em}
#tcc-root table.cmp td{border-left:1px solid var(--line)}#tcc-root .wk th.pick{cursor:pointer}#tcc-root .wk th.pick:hover{background:rgba(45,108,223,.25)}
#tcc-root .by{font-size:.78em;color:var(--mut);font-weight:600}
#tcc-root .drop{border:2px dashed rgba(255,255,255,.2);border-radius:14px;padding:1.2em;text-align:center;color:var(--mut);cursor:pointer}
#tcc-root .drop.over{border-color:#2d6cdf;background:rgba(45,108,223,.12);color:var(--tx)}
#tcc-root .wk td,#tcc-root .wk th{padding:.25em .4em;font-size:.9em;white-space:nowrap}#tcc-root .wk .cur{background:rgba(45,108,223,.18)}
#tcc-root .src{font-size:.75em;padding:.05em .45em;border-radius:999px;background:rgba(255,255,255,.07);color:var(--mut);margin-left:.3em}
.card.ib{border-top:3px solid var(--ib);background:linear-gradient(var(--ibbg),transparent 55%),var(--card)}
.card.ob{border-top:3px solid var(--ob);background:linear-gradient(var(--obbg),transparent 55%),var(--card)}
.card h3{margin:0 0 .5em;font-size:1.05em;font-weight:700;color:var(--tx);display:flex;align-items:center;gap:.5em;justify-content:space-between;border:0;padding:0;background:none}
.ttl{font-size:1.15em;font-weight:800;margin:.2em 0 .6em;display:flex;align-items:center;gap:.6em;flex-wrap:wrap}
.tag{display:inline-block;padding:.1em .6em;border-radius:999px;font-size:.82em;font-weight:700}
.tag.ib{background:var(--ibbg);color:var(--ib)}.tag.ob{background:var(--obbg);color:var(--ob)}.tag.mut{background:rgba(255,255,255,.07);color:var(--mut)}
.pill{display:inline-block;min-width:4.2em;text-align:center;padding:.12em .55em;border-radius:999px;font-weight:700;font-variant-numeric:tabular-nums}
.p-g{background:rgba(50,215,75,.18);color:var(--g)}.p-y{background:rgba(255,214,10,.18);color:var(--y)}.p-r{background:rgba(255,69,58,.2);color:var(--r)}.p-o{background:rgba(255,159,10,.2);color:var(--o)}.p-na{background:rgba(255,255,255,.07);color:var(--mut)}
.bar{height:.45em;background:rgba(255,255,255,.08);border-radius:999px;overflow:hidden;margin-top:.25em}.bar b{display:block;height:100%;border-radius:999px}
.b-g{background:var(--g)}.b-y{background:var(--y)}.b-r{background:var(--r)}.b-na{background:#555}.b-ib{background:var(--ib)}.b-ob{background:var(--ob)}
.kpi{flex:1;min-width:10em}.kpi .v{font-size:2.1em;font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums}.kpi .l{color:var(--mut);font-weight:600;font-size:.9em}
.kpi .s{color:var(--mut);font-size:.85em;margin-top:.2em}
.c-g{color:var(--g)}.c-y{color:var(--y)}.c-r{color:var(--r)}.c-o{color:var(--o)}.c-na,.mut{color:var(--mut)}.c-ib{color:var(--ib)}.c-ob{color:var(--ob)}
.av{width:2.5em;height:2.5em;border-radius:50%;object-fit:cover;background:#2a2f3a;flex:none;border:2px solid var(--line)}
.avi{width:2.5em;height:2.5em;border-radius:50%;background:#2a2f3a;display:inline-flex;align-items:center;justify-content:center;font-weight:700;color:var(--mut);flex:none}
.who{display:flex;align-items:center;gap:.55em;min-width:0}.who .nm{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.who .lg{color:var(--mut);font-size:.88em}
.medal{font-size:1.25em;width:1.4em;text-align:center}
.tp{display:flex;align-items:center;gap:.5em;padding:.35em 0;border-bottom:1px solid var(--line)}.tp:last-child{border-bottom:0}.tp .rt{margin-left:auto;text-align:right}
.chips{display:flex;gap:.35em;flex-wrap:wrap;align-items:center;margin-bottom:.6em}
.hint{color:var(--mut);font-size:.9em;margin:.3em 0 .7em}
.err{color:var(--r);background:rgba(255,69,58,.1);border:1px solid rgba(255,69,58,.3);padding:.5em .7em;border-radius:10px;margin:.4em 0}
.ok{color:var(--g)}.dot{display:inline-block;width:.7em;height:.7em;border-radius:50%;margin-right:.35em;vertical-align:middle}
.cpt{border-left:4px solid #555}.cpt.g{border-left-color:var(--g)}.cpt.y{border-left-color:var(--y)}.cpt.o{border-left-color:var(--o)}.cpt.r{border-left-color:var(--r)}
.cd{font-size:1.7em;font-weight:800;font-variant-numeric:tabular-nums}
.pipe{display:flex;height:.6em;border-radius:999px;overflow:hidden;background:rgba(255,255,255,.08);margin:.4em 0}
.pipe i{display:block;height:100%}
.st-in{color:var(--g)}.st-out{color:var(--y)}.st-left{color:var(--mut)}.st-none{color:var(--r)}
#tcc-root .sm{font-size:.85em}#tcc-root input.tg{width:7em;text-align:right}
#tcc-root fieldset{border:1px solid var(--line);border-radius:12px;padding:.6em .8em;margin:0 0 .7em}#tcc-root legend{color:var(--mut);font-weight:700;padding:0 .4em}
#tcc-root label{display:flex;gap:.5em;align-items:center;margin:.3em 0;color:var(--tx);font-weight:400}
#tcc-root textarea{width:100%;min-height:5em;resize:vertical}
#tcc-pill{position:fixed;z-index:2147483001;right:18px;bottom:18px;display:none;gap:.5em;align-items:center;padding:.5em .85em;border-radius:999px;
 background:#0e1016;color:#eef1f6;border:1px solid rgba(255,255,255,.15);box-shadow:0 8px 26px rgba(0,0,0,.5);font:700 13px/1.2 -apple-system,"Segoe UI",Roboto,Arial,sans-serif;cursor:grab;user-select:none}
#tcc-pill.show{display:flex}#tcc-pill{gap:.35em;padding:.35em .55em;font-size:12px}#tcc-pill .k{padding:.12em .45em;border-radius:999px;background:rgba(255,255,255,.08);white-space:nowrap}#tcc-pill .pt{padding:0 .15em;white-space:nowrap}#tcc-pill .pdot{width:.55em;height:.55em;border-radius:50%;display:inline-block}#tcc-pill:hover{border-color:#2d6cdf}
#tcc-toast{position:fixed;z-index:2147483002;left:50%;bottom:26px;transform:translateX(-50%);background:#1d222c;color:#fff;padding:.6em 1.1em;border-radius:10px;font:600 13px Arial,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.5);display:none}
`;

  /* ---------- v1.11 THEMES: dark / light (day) + glass ---------- */
  const THEME_CSS = `
#tcc-root{--btnH:#2a3140;--avbg:#2a2f3a;--tabs:#12151c;--pre:#0b0d12;--tvbg:#0b0d12;--lnk:#8ab4ff;--blobIB:rgba(255,184,112,.13);--blobOB:rgba(124,196,255,.15);--blob3:rgba(167,139,250,.10);--hl:rgba(255,255,255,.06)}
#tcc-root button:hover{background:var(--btnH)}#tcc-root .av,#tcc-root .avi{background:var(--avbg)}#tcc-root .tcc-tabs{background:var(--tabs)}#tcc-root .eospre{background:var(--pre)}#tcc-root .tcc-tv{background:var(--tvbg)}
#tcc-root a{color:var(--lnk)}#tcc-root .vlink{color:var(--tx)}#tcc-root .vlink .ext{color:var(--lnk)}#tcc-root a.ltile{color:var(--tx)}
/* glass */
#tcc-root.glass{background:var(--bg);backdrop-filter:blur(22px) saturate(170%);-webkit-backdrop-filter:blur(22px) saturate(170%);box-shadow:0 22px 60px rgba(0,0,0,.38),inset 0 1px 0 var(--hl)}
#tcc-root.glass::before{content:'';position:absolute;inset:0;pointer-events:none;z-index:0;background:radial-gradient(60% 55% at 0% 0%,var(--blobIB),transparent 70%),radial-gradient(60% 55% at 100% 0%,var(--blobOB),transparent 70%),radial-gradient(55% 50% at 50% 105%,var(--blob3),transparent 70%)}
#tcc-root.glass>.tcc-head,#tcc-root.glass>.tcc-tabs,#tcc-root.glass>.tcc-body{position:relative;z-index:1}
#tcc-root.glass .card,#tcc-root.glass .acard,#tcc-root.glass .ss,#tcc-root.glass a.ltile,#tcc-root.glass .alerts{box-shadow:inset 0 1px 0 var(--hl),0 6px 20px rgba(0,0,0,.10)}
#tcc-root.glass .mbox{backdrop-filter:blur(26px) saturate(170%);-webkit-backdrop-filter:blur(26px) saturate(170%)}#tcc-root.glass .tcc-modal{backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
#tcc-root.glass .tcc-tv{backdrop-filter:blur(26px);-webkit-backdrop-filter:blur(26px)}
#tcc-root.th-dark.glass{--bg:rgba(13,15,21,.84);--card:rgba(255,255,255,.045);--card2:rgba(255,255,255,.08);--line:rgba(255,255,255,.10);--btnH:rgba(255,255,255,.15);--tabs:rgba(255,255,255,.03);--pre:rgba(0,0,0,.28);--tvbg:rgba(10,12,17,.92)}
/* light (day) */
#tcc-root.th-light{--bg:#f3f6fa;--card:#ffffff;--card2:#eef2f7;--line:rgba(15,23,42,.10);--tx:#0f172a;--mut:#5b6476;--ib:#d9730d;--ibbg:rgba(255,170,90,.20);--ob:#1d72c2;--obbg:rgba(110,180,255,.22);
 --g:#15a34a;--y:#b7791f;--r:#dc2626;--o:#c2410c;--btnH:#dfe5ee;--avbg:#dfe5ee;--tabs:#e9eef4;--pre:#f8fafc;--tvbg:#eef2f7;--lnk:#1d5fd1;--blobIB:rgba(255,170,90,.34);--blobOB:rgba(110,180,255,.38);--blob3:rgba(196,181,253,.30);--hl:rgba(255,255,255,.9);
 box-shadow:0 18px 50px rgba(15,23,42,.22);border-color:rgba(15,23,42,.12)}
#tcc-root.th-light.glass{--bg:rgba(246,248,252,.80);--card:rgba(255,255,255,.66);--card2:rgba(255,255,255,.78);--line:rgba(15,23,42,.09);--btnH:rgba(255,255,255,.95);--tabs:rgba(255,255,255,.45);--pre:rgba(255,255,255,.7);--tvbg:rgba(240,244,249,.90);box-shadow:0 22px 60px rgba(15,23,42,.20),inset 0 1px 0 var(--hl)}
#tcc-root.th-light .tcc-head{background:linear-gradient(90deg,rgba(255,170,90,.22),rgba(110,180,255,.24))}
#tcc-root.th-light .tag.mut,#tcc-root.th-light .pill.p-na,#tcc-root.th-light .bar,#tcc-root.th-light .pipe,#tcc-root.th-light .tag.st-left,#tcc-root.th-light [style*="255,255,255,.0"]{background:rgba(15,23,42,.07)!important}
#tcc-root.th-light .p-g{background:rgba(21,163,74,.13)}#tcc-root.th-light .p-y{background:rgba(183,121,31,.14)}#tcc-root.th-light .p-r{background:rgba(220,38,38,.12)}#tcc-root.th-light .p-o{background:rgba(194,65,12,.12)}
#tcc-root.th-light .tag.fl-r,#tcc-root.th-light button.al-r{color:#b91c1c}#tcc-root.th-light button.al-y{color:#92600a}#tcc-root.th-light .tvdots i{background:#c7ced9}#tcc-root.th-light .tvdots i.on{background:#2d6cdf}
#tcc-root.th-light .drop{border-color:rgba(15,23,42,.2)}#tcc-root.th-light .mbox{border-color:rgba(15,23,42,.12);box-shadow:0 20px 60px rgba(15,23,42,.25)}#tcc-root.th-light .tcc-modal{background:rgba(15,23,42,.32)}
#tcc-root.th-light .card.mgr{border-left-color:#c7ced9}#tcc-root.th-light .card.mgr.ib{border-left-color:var(--ib)}#tcc-root.th-light .card.mgr.ob{border-left-color:var(--ob)}#tcc-root.th-light .acard{border-left-color:#c7ced9}#tcc-root.th-light .acard.ib{border-left-color:var(--ib)}#tcc-root.th-light .acard.ob{border-left-color:var(--ob)}
/* charts in light mode */
#tcc-root.th-light svg [stroke="rgba(255,255,255,.08)"]{stroke:rgba(15,23,42,.10)}#tcc-root.th-light svg [stroke="rgba(255,255,255,.35)"]{stroke:rgba(15,23,42,.35)}
#tcc-root.th-light svg [fill="rgba(255,255,255,.04)"],#tcc-root.th-light svg [fill="rgba(255,255,255,.05)"]{fill:rgba(15,23,42,.05)}#tcc-root.th-light svg [stroke="rgba(255,255,255,.06)"],#tcc-root.th-light svg [stroke="rgba(255,255,255,.07)"]{stroke:rgba(15,23,42,.08)}
#tcc-root.th-light svg [stroke="#ffffff"]{stroke:#334155}#tcc-root.th-light svg [fill="#ffffff"],#tcc-root.th-light svg [fill="#eef1f6"]{fill:#0f172a}#tcc-root.th-light svg [fill="#99a2b3"]{fill:#5b6476}#tcc-root.th-light svg [stroke="#0e1016"]{stroke:#ffffff}
#tcc-root.th-light svg [stroke="#FFB870"]{stroke:#ee8a2b}#tcc-root.th-light svg [fill="#FFB870"]{fill:#f29a45}#tcc-root.th-light svg [stroke="#7CC4FF"]{stroke:#3b8fd9}#tcc-root.th-light svg [fill="#7CC4FF"]{fill:#5aa7e8}
#tcc-root.th-light svg [stroke="#ffd60a"]{stroke:#d4a000}#tcc-root.th-light svg [fill="#ffd60a"]{fill:#d4a000}#tcc-root.th-light svg [stroke="#32d74b"]{stroke:#1fae45}#tcc-root.th-light svg [fill="#32d74b"]{fill:#1fae45}
/* minimized capsule */
/* buttons: selected and pressed states win over hover, no delay */
#tcc-root button{transition:none!important}
#tcc-root button.on,#tcc-root button.on:hover,#tcc-root button.on:focus{background:#2d6cdf;border-color:#2d6cdf;color:#fff}
#tcc-root.th-light button.on,#tcc-root.th-light button.on:hover,#tcc-root.th-light button.on:focus{background:#0f172a;border-color:#0f172a;color:#fff}
#tcc-root button:active,#tcc-root button.press{background:#2d6cdf!important;border-color:#2d6cdf!important;color:#fff!important;transform:translateY(1px)}
#tcc-root.th-light button:active,#tcc-root.th-light button.press{background:#0f172a!important;border-color:#0f172a!important;color:#fff!important}
#tcc-root button:focus-visible{outline:2px solid #2d6cdf;outline-offset:1px}
#tcc-root .iblg{order:99;margin-left:auto;display:inline-flex;align-items:center;gap:.3em;white-space:nowrap;font-size:.85em;color:var(--mut);padding:0 .3em}#tcc-root .iblg i{display:inline-block;width:.8em;height:.8em;border-radius:3px}
#tcc-root .csw i{display:inline-block;width:.85em;height:.85em;border-radius:3px;margin-right:.1em;vertical-align:middle}
#tcc-root details.danger{margin:0 0 .7em;border:2px solid rgba(220,38,38,.55);border-radius:12px;background:rgba(220,38,38,.07)}#tcc-root details.danger>summary{cursor:pointer;padding:.55em .8em;color:#ef4444;font-weight:700}
#tcc-root .dz{padding:.2em .8em .8em}#tcc-root .dzh{background:#dc2626;color:#fff;font-weight:900;font-size:1.25em;letter-spacing:.04em;border-radius:10px;padding:.45em .8em;text-align:center;margin-bottom:.5em}
#tcc-root .dzt{color:var(--tx);margin-bottom:.4em;line-height:1.45}#tcc-root .dzok{font-weight:700;color:#ef4444!important}#tcc-root .dz textarea[readonly]{opacity:.55;cursor:not-allowed}#tcc-root .dz textarea.unl{border-color:#dc2626;opacity:1}
#tcc-pill.sq{flex-direction:column;align-items:stretch;width:10.6em;padding:.45em .5em;border-radius:14px;gap:.35em}
#tcc-pill.sq .sqh{display:flex;justify-content:space-between;align-items:center;font-size:11px;white-space:nowrap;cursor:grab}
#tcc-pill.sq .sqg{display:grid;grid-template-columns:1fr 1fr;gap:.3em}#tcc-pill.sq .sqc{display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid rgba(127,127,127,.3);border-radius:9px;padding:.25em .1em;background:rgba(127,127,127,.1)}
#tcc-pill.sq .sqc b{font-size:10px;opacity:.95}#tcc-pill.sq .sqc span{font-size:15px;font-weight:800;line-height:1.1}#tcc-pill.sq .sqc i{font-style:normal;font-size:10px;opacity:.6}
#tcc-pill.sq .sqf{display:flex;justify-content:space-between;gap:.3em;font-size:11px;white-space:nowrap;overflow:hidden}
#tcc-root .tag.fl-g{background:rgba(50,215,75,.15);color:var(--g)}#tcc-root .tag.fl-n{background:rgba(127,127,127,.12);color:var(--mut)}
#tcc-pill.glass{background:rgba(13,15,21,.72);backdrop-filter:blur(18px) saturate(160%);-webkit-backdrop-filter:blur(18px) saturate(160%)}
#tcc-pill.th-light{background:#ffffff;color:#0f172a;border-color:rgba(15,23,42,.14);box-shadow:0 8px 26px rgba(15,23,42,.18)}#tcc-pill.th-light.glass{background:rgba(255,255,255,.74)}#tcc-pill.th-light .k{background:rgba(15,23,42,.06)}
`;

  /* ---------- v1.12 IB / OB colors (presets + custom) ---------- */
  const COLOR_PRESETS = { solid: ['#F26B00', '#1F6FFF'], light: ['#FFB870', '#7CC4FF'], deep: ['#F28A2E', '#3D9BE9'], vivid: ['#FF7A00', '#1E6FE0'], purple_red: ['#A855F7', '#EF4444'], teal_pink: ['#14B8A6', '#EC4899'], gold_navy: ['#EAB308', '#3B5BDB'] };
  const hexRGB = h => { const m = /^#?([0-9a-f]{6})$/i.exec(String(h || '').trim()); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgbHex = a => '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const mixHex = (h, to, f) => { const a = hexRGB(h), b = hexRGB(to); return a && b ? rgbHex(a.map((v, i) => v + (b[i] - v) * f)) : h; };
  const rgba = (h, al) => { const a = hexRGB(h) || [128, 128, 128]; return `rgba(${a[0]},${a[1]},${a[2]},${al})`; };
  function ibobColors() {
    const c = CFG.colors || {}, pr = COLOR_PRESETS[c.preset];
    const ib = pr ? pr[0] : (hexRGB(c.ib) ? c.ib : '#F28A2E'), ob = pr ? pr[1] : (hexRGB(c.ob) ? c.ob : '#3D9BE9');
    return { ib, ob };
  }
  // v1.20: every IB/OB color is made readable automatically — text color, solid bar color and light tint are derived from the chosen color
  const lumHex = h => { const a = hexRGB(h) || [128, 128, 128]; const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(a[0]) + 0.7152 * f(a[1]) + 0.0722 * f(a[2]); };
  const contrastHex = (a, b) => { const x = lumHex(a), y = lumHex(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  function readableOn(hex, bg, min) {                      // move the color toward white (dark bg) or black (light bg) until it can be read
    const to = lumHex(bg) < 0.4 ? '#ffffff' : '#000000'; let c = hex;
    for (let k = 1; k <= 12 && contrastHex(c, bg) < min; k++) c = mixHex(hex, to, k * 0.07);
    return c;
  }
  const onColor = h => contrastHex(h, '#ffffff') >= contrastHex(h, '#111111') ? '#ffffff' : '#111111';
  const colorsTooClose = (a, b) => { const x = hexRGB(a), y = hexRGB(b); if (!x || !y) return false; return Math.sqrt(x.reduce((s, v, i) => s + (v - y[i]) * (v - y[i]), 0)) < 110; };
  function colorSet(hex, L) {
    const bg = L ? '#ffffff' : '#11161f';
    const solid = readableOn(hex, bg, 2.2);                  // bars / borders / squares — always visible on the background
    const text = readableOn(hex, bg, 4.6);                   // words — always readable
    return { solid, text, chart: readableOn(hex, bg, 3.2), tint: rgba(solid, L ? 0.15 : 0.22), tint2: rgba(solid, L ? 0.08 : 0.10), on: onColor(solid) };
  }
  function applyColors() {
    const { ib, ob } = ibobColors(), L = isLight();
    RAW_IB = ib; RAW_OB = ob;
    const I = colorSet(ib, L), O = colorSet(ob, L);
    C_IB = I.chart; C_OB = O.chart;
    const set = (el, a, b) => { if (!el) return;
      el.style.setProperty('--' + a, b.text); el.style.setProperty('--' + a + 's', b.solid); el.style.setProperty('--' + a + 'bg', b.tint); el.style.setProperty('--' + a + 'on', b.on);
      el.style.setProperty('--blob' + a.toUpperCase(), b.tint2); };
    [root, pill].forEach(el => { set(el, 'ib', I); set(el, 'ob', O); });
    const dk = typeof dock !== 'undefined' ? dock : null;
    [dk, document.documentElement].forEach(el => { if (!el) return; el.style.setProperty('--tcc-ib', I.text); el.style.setProperty('--tcc-ob', O.text); el.style.setProperty('--tcc-ibs', I.solid); el.style.setProperty('--tcc-obs', O.solid); });
  }
  const QUICK_COLORS = ['#F26B00', '#FF9F0A', '#EAB308', '#16A34A', '#14B8A6', '#06B6D4', '#1F6FFF', '#2E3FD1', '#7C3AED', '#DB2777', '#DC2626', '#8B1A1A'];
  function colRefresh() { applyTheme(); try { buildHead(); } catch (e) {} render(); try { if (dock) renderDock(); if (dkIcon) dockIconPaint(); updateHead(); } catch (e) {} if (STATE.pop) renderPop(curShift()); }
  function colorPanelHTML() {
    const cur = (CFG.colors || {}).preset || 'solid', { ib, ob } = ibobColors(), close = colorsTooClose(ib, ob);
    const sw = (k, a) => `<button data-act="colPreset" data-v="${k}" class="csw ${cur === k ? 'on' : ''}" title="${esc(t('col_' + k))}"><i style="background:${a[0]}"></i><i style="background:${a[1]}"></i> ${t('col_' + k)}</button>`;
    const row = (d, val) => `<div class="cprow"><b class="tag ${d}" style="min-width:7.5em;text-align:center">${d.toUpperCase()} · ${d === 'ib' ? 'Inbound' : 'Outbound'}</b>
      <input type="color" data-inp="col${d.toUpperCase()}" value="${esc(val)}" title="${t('col_custom')}" class="cpin">
      ${QUICK_COLORS.map(c => `<button data-act="colPick" data-v="${d}|${c}" class="cpq ${val.toLowerCase() === c.toLowerCase() ? 'on' : ''}" style="background:${c}" title="${c}"></button>`).join('')}</div>`;
    const prev = d => `<div class="card ${d}" style="margin:0"><h3 class="c-${d}">${d === 'ib' ? '📥 Inbound' : '📤 Outbound'}</h3><div><span class="tag ${d}">${d.toUpperCase()}</span> <span class="c-${d}" style="font-weight:700">${t('col_sample')}</span>
      <span class="pill hk-${d}" style="min-width:auto;margin-left:.4em">${d.toUpperCase()} 95.0%</span></div><div class="bar" style="margin-top:.5em"><i class="b-${d}" style="width:70%;display:block;height:100%"></i></div></div>`;
    return `<div class="hint" style="margin-top:0">${t('col_hint2')}</div>
      <div class="ttl">${t('col_presets')}</div><div class="chips">${Object.keys(COLOR_PRESETS).map(k => sw(k, COLOR_PRESETS[k])).join('')}</div>
      <div class="ttl" style="margin-top:.7em">${t('col_pick')}</div>${row('ib', ib)}${row('ob', ob)}
      ${close ? `<div class="hint" style="color:var(--r);font-weight:700">⚠ ${t('col_close')}</div>` : ''}
      <div class="chips" style="margin-top:.5em"><button data-act="colSwap">⇄ ${t('col_swap')}</button><button data-act="colPreset" data-v="solid">↺ ${t('col_reset')}</button></div>
      <div class="ttl" style="margin-top:.7em">${t('col_preview')} (${isLight() ? '☀️' : '🌙'})</div><div class="grid2">${prev('ib')}${prev('ob')}</div>`;
  }
  function colorSettingsHTML() {
    return `<fieldset><legend>🎨 ${t('col_title')}</legend><button data-act="pop" data-v="colors">🎨 ${t('col_open')}</button> <span class="hint">${t('col_where')}</span></fieldset>`;
  }

  const VANTAGE_CSS = `
/* ===== VANTAGE style (default) — navy panels, blue uppercase titles, mono numbers, outlined pills ===== */
#tcc-root.th-vantage{--bg:#1b202b;--card:#11161f;--card2:#171d29;--line:#283143;--tx:#e6ebf3;--mut:#8a95a8;--g:#3ddc84;--y:#ffb02e;--r:#ff5c5c;--o:#ff9f0a;--hd:#5aa0ff;
 --btnH:#222a39;--avbg:#222a39;--tabs:#161b25;--pre:#0c1017;--tvbg:#151a24;--lnk:#5aa0ff;--hl:rgba(255,255,255,.04);
 background:#1b202b;border:1px solid #2a3242;border-radius:12px;box-shadow:0 18px 48px rgba(0,0,0,.55);font-family:"Amazon Ember","Segoe UI",Roboto,Arial,sans-serif}
#tcc-root.th-vantage .tcc-head{background:#1b202b;border-bottom:1px solid #262e3d}
#tcc-root.th-vantage .tcc-brand b{color:#fff;font-size:1.15em;letter-spacing:.01em}#tcc-root.th-vantage .tcc-brand b::before{content:'●';color:#ff9f0a;font-size:.55em;vertical-align:middle;margin-right:.45em}
#tcc-root.th-vantage .tcc-brand span{color:#8a95a8;font-weight:600}
#tcc-root.th-vantage .tcc-tabs{background:#161b25;border-bottom:1px solid #262e3d}
#tcc-root.th-vantage .card,#tcc-root.th-vantage .acard,#tcc-root.th-vantage a.ltile,#tcc-root.th-vantage .ss,#tcc-root.th-vantage .alerts{background:#11161f;border:1px solid #283143;border-radius:8px;box-shadow:none}
#tcc-root.th-vantage .card.ib,#tcc-root.th-vantage .card.ob{background:#11161f}
#tcc-root.th-vantage .card h3,#tcc-root.th-vantage .ttl,#tcc-root.th-vantage fieldset legend{color:var(--hd);text-transform:uppercase;letter-spacing:.045em;font-weight:800;font-size:.86em}
#tcc-root.th-vantage .card h3 .c-ib,#tcc-root.th-vantage .ttl.c-ib{color:var(--ib)}#tcc-root.th-vantage .card h3 .c-ob,#tcc-root.th-vantage .ttl.c-ob{color:var(--ob)}
#tcc-root.th-vantage .kpi .l{color:var(--hd);text-transform:uppercase;letter-spacing:.045em;font-size:.78em;font-weight:800}
#tcc-root.th-vantage th{color:#8a95a8;text-transform:uppercase;font-size:.78em;letter-spacing:.04em;font-weight:700;border-bottom:1px solid #262e3d}
#tcc-root.th-vantage td{border-bottom:1px solid #1f2736}
#tcc-root.th-vantage td.n,#tcc-root.th-vantage .kpi .v,#tcc-root.th-vantage .cd,#tcc-root.th-vantage .pill,#tcc-root.th-vantage .mgrk b,#tcc-root.th-vantage .tag,#tcc-root.th-vantage .lg,#tcc-root.th-vantage .eospre{font-family:"Cascadia Mono","JetBrains Mono",Consolas,"SF Mono",Menlo,monospace;font-variant-numeric:tabular-nums}
#tcc-root.th-vantage .pill{border-radius:6px;font-weight:700;border:1px solid transparent;padding:.08em .5em}
#tcc-root.th-vantage .p-g{background:rgba(61,220,132,.12);color:#3ddc84;border-color:rgba(61,220,132,.35)}#tcc-root.th-vantage .p-y{background:rgba(255,176,46,.12);color:#ffb02e;border-color:rgba(255,176,46,.38)}
#tcc-root.th-vantage .p-r{background:rgba(255,92,92,.13);color:#ff5c5c;border-color:rgba(255,92,92,.4)}#tcc-root.th-vantage .p-o{background:rgba(255,159,10,.13);color:#ff9f0a;border-color:rgba(255,159,10,.4)}#tcc-root.th-vantage .p-na{background:rgba(138,149,168,.12);color:#8a95a8;border-color:rgba(138,149,168,.3)}
#tcc-root.th-vantage .tag{border-radius:6px}#tcc-root.th-vantage .tag.mut{background:#1e2532;color:#9aa5b8}
#tcc-root.th-vantage .bar{height:.32em;background:#1f2736}#tcc-root.th-vantage .pipe{height:.4em;background:#1f2736}
#tcc-root.th-vantage button,#tcc-root.th-vantage select,#tcc-root.th-vantage input,#tcc-root.th-vantage textarea{background:#171d29;border:1px solid #2c3546;border-radius:7px}
#tcc-root.th-vantage button.on,#tcc-root.th-vantage button.on:hover,#tcc-root.th-vantage button.on:focus{background:rgba(255,159,10,.16);border-color:#ff9f0a;color:#ffb340}
#tcc-root.th-vantage button:active,#tcc-root.th-vantage button.press{background:rgba(255,159,10,.30)!important;border-color:#ff9f0a!important;color:#fff!important}
#tcc-root.th-vantage .tcc-tabs button.on{background:rgba(255,159,10,.16)!important;border-color:#ff9f0a!important;color:#ffb340!important}
#tcc-root.th-vantage .c-g{color:#3ddc84}#tcc-root.th-vantage .c-y{color:#ffb02e}#tcc-root.th-vantage .c-r{color:#ff5c5c}#tcc-root.th-vantage .c-o{color:#ff9f0a}
#tcc-root.th-vantage .b-g{background:#3ddc84}#tcc-root.th-vantage .b-y{background:#ffb02e}#tcc-root.th-vantage .b-r{background:#ff5c5c}
#tcc-root.th-vantage .mbox{background:#1b202b;border:1px solid #2a3242}#tcc-root.th-vantage .tcc-modal{background:rgba(5,8,13,.66)}
#tcc-root.th-vantage .agrid .acard{border-left-width:3px}#tcc-root.th-vantage .card.cpt{border-left-width:3px}
#tcc-root.th-vantage ::-webkit-scrollbar{width:9px;height:9px}#tcc-root.th-vantage ::-webkit-scrollbar-thumb{background:#c9ced8;border-radius:6px}#tcc-root.th-vantage ::-webkit-scrollbar-track{background:#11161f}
#tcc-pill.th-vantage,#tcc-dock.th-vantage{background:#1b202b;border:1px solid #2a3242;box-shadow:0 10px 30px rgba(0,0,0,.5);font-family:"Amazon Ember","Segoe UI",Roboto,Arial,sans-serif}
#tcc-pill.th-vantage .sqc{background:#11161f}#tcc-pill.th-vantage .sqc span{font-family:"Cascadia Mono",Consolas,monospace}
/* CPT pick-by + SSD */
#tcc-root .cdl{font-size:.74em;color:var(--mut);text-transform:uppercase;letter-spacing:.04em;font-weight:700}#tcc-root .cpt2{display:grid;grid-template-columns:1fr 1fr;gap:.4em;margin:.25em 0}
#tcc-root .cd.sm2{font-size:1.05em}#tcc-root .tag.ssd{background:rgba(167,139,250,.16);color:#c4b5fd;border:1px solid rgba(167,139,250,.4)}
#tcc-root .rules li{margin:.25em 0}#tcc-root .rules{margin:.3em 0 0 1.1em;padding:0}
`;
  const GLOW_CSS = `
/* ===== v1.18 SOLID IB / OB — no glow: solid color bar + solid title color, same in day and night ===== */
#tcc-root .card.ib{border-left:5px solid var(--ibs)!important}#tcc-root .card.ob{border-left:5px solid var(--obs)!important}
/* ===== v1.36 faint IB / OB ring around every box + clearer day background ===== */
#tcc-root .card.ib,#tcc-root .acard.ib{border-color:color-mix(in srgb,var(--ibs) 38%,var(--line))!important;box-shadow:0 0 0 1px color-mix(in srgb,var(--ibs) 22%,transparent),0 4px 14px -8px color-mix(in srgb,var(--ibs) 70%,transparent)!important}
#tcc-root .card.ob,#tcc-root .acard.ob{border-color:color-mix(in srgb,var(--obs) 38%,var(--line))!important;box-shadow:0 0 0 1px color-mix(in srgb,var(--obs) 22%,transparent),0 4px 14px -8px color-mix(in srgb,var(--obs) 70%,transparent)!important}
#tcc-root .acard.ib{border-left:4px solid var(--ibs)!important}#tcc-root .acard.ob{border-left:4px solid var(--obs)!important}
#tcc-root:not(.th-light){--bg:#0c1017}
#tcc-root:not(.th-light) .card{border:1px solid rgba(148,163,184,.16)}
#tcc-root.th-light{--bg:#d9dfe8;--card:#ffffff;--card2:#eef2f7;--line:rgba(15,23,42,.14);--tabs:#cfd6e1;--btnH:#d3dbe6}
#tcc-root.th-light .card{border:1px solid rgba(15,23,42,.13);box-shadow:0 1px 3px rgba(15,23,42,.10)}
#tcc-root.th-light .card.ib,#tcc-root.th-light .acard.ib{background:linear-gradient(180deg,color-mix(in srgb,var(--ibs) 6%,#fff),#fff 60%)}
#tcc-root.th-light .card.ob,#tcc-root.th-light .acard.ob{background:linear-gradient(180deg,color-mix(in srgb,var(--obs) 6%,#fff),#fff 60%)}

#tcc-root .card.ib>h3,#tcc-root .card.ob>h3{border-bottom:1px solid rgba(127,127,127,.18);padding-bottom:.35em}
#tcc-root .c-ib{color:var(--ib)!important;text-shadow:none!important}#tcc-root .c-ob{color:var(--ob)!important;text-shadow:none!important}
#tcc-root .tcc-head{position:relative}
#tcc-root .tcc-head::after{content:'';position:absolute;left:0;right:0;bottom:0;height:3px;background:linear-gradient(90deg,var(--ibs) 0 50%,var(--obs) 50% 100%);pointer-events:none}
#tcc-root .hk-ib{background:var(--ibbg)!important;border:2px solid var(--ibs)!important;color:var(--ib)!important;font-weight:800}#tcc-root .hk-ob{background:var(--obbg)!important;border:2px solid var(--obs)!important;color:var(--ob)!important;font-weight:800}
#tcc-root .tag.ib,#tcc-root .lg-ib{background:var(--ibbg)!important;color:var(--ib)!important;box-shadow:inset 0 0 0 1px var(--ibs);font-weight:800}#tcc-root .tag.ob,#tcc-root .lg-ob{background:var(--obbg)!important;color:var(--ob)!important;box-shadow:inset 0 0 0 1px var(--obs);font-weight:800}
#tcc-root .b-ib{background:var(--ibs)!important}#tcc-root .b-ob{background:var(--obs)!important}#tcc-root .card.mgr.ib,#tcc-root .acard.ib{border-left-color:var(--ibs)!important}#tcc-root .card.mgr.ob,#tcc-root .acard.ob{border-left-color:var(--obs)!important}
#tcc-root .iblg{cursor:pointer;padding:.2em .55em;border-radius:8px;border:1px solid var(--line)}#tcc-root .iblg:hover{background:var(--hl,rgba(127,127,127,.12))}#tcc-root .iblg i{border-radius:3px}
#tcc-root .cprow{display:flex;flex-wrap:wrap;align-items:center;gap:.35em;margin:.35em 0}#tcc-root .cpin{width:3em;height:2.2em;padding:0;cursor:pointer}
#tcc-root .cpq{width:1.9em;height:1.9em;min-width:0;padding:0;border-radius:7px;border:2px solid rgba(127,127,127,.35)}#tcc-root .cpq.on{outline:3px solid var(--tx);outline-offset:1px}
#tcc-root .csw i{display:inline-block;width:.9em;height:.9em;border-radius:3px;vertical-align:-.1em}
/* gauge info */
#tcc-root .gwrap{display:flex;flex-direction:column;align-items:center;gap:.25em;width:100%}
#tcc-root .ginfo{display:flex;flex-wrap:wrap;justify-content:center;gap:.35em .7em;font-size:.86em;font-variant-numeric:tabular-nums}
#tcc-root .ginfo>span{padding:.1em .45em;border-radius:6px;background:rgba(127,127,127,.12)}
#tcc-root .gmean{font-size:.8em;font-weight:700;text-align:center}
#tcc-root .gleg{display:flex;flex-wrap:wrap;justify-content:center;gap:.25em .7em;font-size:.72em;color:var(--mut)}#tcc-root .gleg i{display:inline-block;width:.75em;height:.75em;border-radius:3px;margin-right:.3em;vertical-align:-.05em}
#tcc-root .goalbox{margin-bottom:.7em}#tcc-root .g4{display:grid;grid-template-columns:repeat(auto-fit,minmax(10em,1fr));gap:.55em}
/* pickers grid */
#tcc-root .pk{display:grid;grid-template-columns:repeat(auto-fill,minmax(11.5em,1fr));gap:.35em;margin-top:.4em}
#tcc-root .pk .pkc{display:flex;align-items:center;gap:.45em;padding:.35em .45em;border-radius:8px;background:rgba(127,127,127,.10);border:1px solid rgba(127,127,127,.18);min-width:0}
#tcc-root .pk .pkc span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
`;
  function isLight() {
    const th = CFG.theme || 'vantage';
    if (th === 'light') return true; if (th === 'dark' || th === 'vantage') return false;
    if (th === 'shift') { try { return curShift().type === 'day'; } catch (e) { return false; } }
    try { return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches); } catch (e) { return false; }
  }
  function applyTheme() {
    const L = isLight(), G = CFG.glass !== false;
    try { applyColors(); } catch (e) {}
    const V = !L && (CFG.theme || 'vantage') === 'vantage';
    [root, pill, typeof dock !== 'undefined' ? dock : null].forEach(el => { if (!el) return; el.classList.toggle('th-light', L); el.classList.toggle('th-dark', !L); el.classList.toggle('th-vantage', V); el.classList.toggle('glass', G && !V && CFG.modern === false); el.classList.toggle('modern', CFG.modern !== false); });
    if (IS_FULL) document.documentElement.classList.toggle('tcc-light', L);
  }
  const MODERN_CSS = `
/* ===== v1.68 MODERN design — night + day, high contrast, soft cards ===== */
#tcc-root.modern{font-family:"Amazon Ember","Segoe UI Variable","Segoe UI",Inter,Roboto,Arial,sans-serif;letter-spacing:.005em}
#tcc-root.modern.th-dark{--bg:#0d1220;--card:#151c2c;--card2:#1c2538;--line:rgba(148,163,184,.16);--tx:#eef2f8;--mut:#9aa6ba;--g:#34d399;--y:#fbbf24;--r:#fb7185;--o:#fb923c;--hd:#93c5fd;
 --btnH:#24304a;--avbg:#24304a;--tabs:#0d1220;--pre:#0a0f1a;--tvbg:#0b1020;--lnk:#93c5fd;--sh:0 1px 0 rgba(255,255,255,.04) inset,0 10px 28px rgba(0,0,0,.35);
 background:radial-gradient(1200px 500px at 0% -10%,rgba(242,107,0,.10),transparent 60%),radial-gradient(1200px 500px at 100% -10%,rgba(31,111,255,.12),transparent 60%),#0d1220;border:1px solid #1f2a40}
#tcc-root.modern.th-light{--bg:#f1f4f9;--card:#ffffff;--card2:#f5f7fb;--line:rgba(15,23,42,.10);--tx:#0b1324;--mut:#4b5568;--g:#15803d;--y:#a16207;--r:#be123c;--o:#c2410c;--hd:#1d4ed8;
 --btnH:#e8edf5;--avbg:#e2e8f0;--tabs:#ffffff;--pre:#f8fafc;--tvbg:#eef2f7;--lnk:#1d4ed8;--sh:0 1px 2px rgba(15,23,42,.06),0 8px 24px rgba(15,23,42,.08);
 background:radial-gradient(1200px 500px at 0% -10%,rgba(242,107,0,.08),transparent 60%),radial-gradient(1200px 500px at 100% -10%,rgba(31,111,255,.09),transparent 60%),#f1f4f9;border:1px solid #d8dee9}
#tcc-root.modern .tcc-head{background:transparent!important;border-bottom:1px solid var(--line)!important;padding:.45em .7em!important;gap:.45em}
#tcc-root.modern .tcc-brand b{color:var(--tx)!important;font-weight:900}#tcc-root.modern .tcc-brand span{color:var(--mut)!important}
#tcc-root.modern .tcc-tabs{background:transparent!important;border-bottom:1px solid var(--line)!important;padding:.45em .7em!important;gap:.35em}
#tcc-root.modern .tcc-tabs button{border-radius:999px!important;padding:.42em 1em!important;font-weight:800;border:1px solid var(--line)!important;background:var(--card)!important;color:var(--tx)!important;box-shadow:none!important}
#tcc-root.modern .tcc-tabs button.on{background:linear-gradient(135deg,var(--ibs),var(--obs))!important;border-color:transparent!important;color:#fff!important;box-shadow:0 6px 16px rgba(31,111,255,.25)!important}
#tcc-root.modern button{border-radius:10px;border:1px solid var(--line);background:var(--card2);color:var(--tx);font-weight:650}
#tcc-root.modern button:hover{background:var(--btnH)}#tcc-root.modern button.on{background:#1f6fff;border-color:#1f6fff;color:#fff}
#tcc-root.modern.th-light button.on{background:#1d4ed8;border-color:#1d4ed8}
#tcc-root.modern .subtabs{padding:.2em;border-radius:12px;background:var(--card2);border:1px solid var(--line);display:inline-flex;gap:.25em}#tcc-root.modern .subtabs button{border:0;background:transparent}#tcc-root.modern .subtabs button.on{background:var(--card);color:var(--tx);box-shadow:var(--sh);border:1px solid var(--line)}
#tcc-root.modern .tcc-body{padding:.65em .8em!important}
#tcc-root.modern .card,#tcc-root.modern .acard,#tcc-root.modern .ss,#tcc-root.modern .alerts{background:var(--card)!important;border:1px solid var(--line)!important;border-radius:16px!important;box-shadow:var(--sh)!important;padding:.75em .9em!important}
#tcc-root.modern .card.ib{border-top:3px solid var(--ibs)!important}#tcc-root.modern .card.ob{border-top:3px solid var(--obs)!important}
#tcc-root.modern .card h3{font-size:.98em!important;font-weight:850!important;text-transform:none!important;letter-spacing:.01em!important;color:var(--tx)!important;margin:0 0 .55em!important}
#tcc-root.modern .card h3 .c-ib,#tcc-root.modern .c-ib{color:var(--ibs)!important}#tcc-root.modern .card h3 .c-ob,#tcc-root.modern .c-ob{color:var(--obs)!important}
#tcc-root.modern.th-light .c-ob{color:color-mix(in srgb,var(--obs) 85%,#000)!important}#tcc-root.modern.th-light .c-ib{color:color-mix(in srgb,var(--ibs) 85%,#000)!important}
#tcc-root.modern .ttl{font-size:1.05em;font-weight:900;color:var(--tx);display:flex;align-items:center;gap:.5em;flex-wrap:wrap;margin:.7em 0 .45em}
#tcc-root.modern .tag{border-radius:999px;padding:.12em .6em;font-weight:700}#tcc-root.modern .tag.mut{background:var(--card2)!important;color:var(--mut)!important;border:1px solid var(--line)}
#tcc-root.modern table{border-collapse:separate;border-spacing:0;font-size:.95em}
#tcc-root.modern th{font-size:.72em!important;text-transform:uppercase;letter-spacing:.06em;color:var(--mut)!important;font-weight:800;background:transparent!important;border-bottom:1px solid var(--line)!important;padding:.45em .55em!important;cursor:help}
#tcc-root.modern td{padding:.5em .55em!important;border-bottom:1px solid var(--line)!important;background:transparent!important;color:var(--tx)!important}
#tcc-root.modern tbody tr:nth-child(even) td{background:color-mix(in srgb,var(--card2) 55%,transparent)!important}#tcc-root.modern tbody tr:hover td{background:color-mix(in srgb,var(--obs) 8%,transparent)!important}
#tcc-root.modern td.n{font-variant-numeric:tabular-nums;font-weight:650}#tcc-root.modern td.rbig{font-size:1.1em;font-weight:850}
#tcc-root.modern .rtab tr.r-r td:first-child{box-shadow:inset 4px 0 0 var(--r)}#tcc-root.modern .rtab tr.r-y td:first-child{box-shadow:inset 4px 0 0 var(--y)}#tcc-root.modern .rtab tr.r-g td:first-child{box-shadow:inset 4px 0 0 var(--g)}
#tcc-root.modern td a,#tcc-root.modern .vlink{color:var(--tx)!important;font-weight:750;text-decoration:none}#tcc-root.modern td a:hover{color:var(--lnk)!important}
#tcc-root.modern .vlink .ext{font-size:.68em;color:var(--mut)!important;font-weight:700;opacity:.75}
#tcc-root.modern .pdesc{font-size:.74em;color:var(--mut);font-weight:500;line-height:1.25;margin-top:.1em;white-space:normal}
#tcc-root.modern .pill{border-radius:999px!important;font-weight:850!important;padding:.16em .62em!important;border:0!important;font-variant-numeric:tabular-nums}
#tcc-root.modern .pill.p-g{background:color-mix(in srgb,var(--g) 18%,transparent)!important;color:var(--g)!important}
#tcc-root.modern .pill.p-y{background:color-mix(in srgb,var(--y) 20%,transparent)!important;color:var(--y)!important}
#tcc-root.modern .pill.p-r{background:color-mix(in srgb,var(--r) 18%,transparent)!important;color:var(--r)!important}
#tcc-root.modern .pill.p-na{background:var(--card2)!important;color:var(--mut)!important}
#tcc-root.modern .bar{height:6px!important;border-radius:999px!important;background:var(--card2)!important;margin-top:.3em;overflow:hidden}#tcc-root.modern .bar b{border-radius:999px}
#tcc-root.modern .b-g{background:var(--g)!important}#tcc-root.modern .b-y{background:var(--y)!important}#tcc-root.modern .b-r{background:var(--r)!important}
#tcc-root.modern .hint{color:var(--mut)}#tcc-root.modern .mut{color:var(--mut)}
#tcc-root.modern .tabintro{display:flex;align-items:center;gap:.65em;padding:.5em .8em;margin:0 0 .6em;border-radius:14px;background:var(--card);border:1px solid var(--line);box-shadow:var(--sh);border-left:4px solid transparent;border-image:linear-gradient(var(--ibs),var(--obs)) 1;border-image-slice:0 0 0 1}
#tcc-root.modern .tabintro .tii{font-size:1.5em}#tcc-root.modern .tabintro b{display:block;font-size:1em;font-weight:900;color:var(--tx)}#tcc-root.modern .tabintro span{font-size:.82em;color:var(--mut);line-height:1.3}
#tcc-root .tabintro{display:flex;align-items:center;gap:.6em;padding:.4em .7em;margin:0 0 .5em;border-radius:12px;background:var(--card);border:1px solid var(--line)}#tcc-root .tabintro .tii{font-size:1.4em}#tcc-root .tabintro b{display:block}#tcc-root .tabintro span{font-size:.82em;color:var(--mut)}
#tcc-root .pdesc{font-size:.74em;color:var(--mut);line-height:1.25}
#tcc-root.modern .kpi .v{font-weight:900}#tcc-root.modern .tcc-shift select,#tcc-root.modern input,#tcc-root.modern select,#tcc-root.modern textarea{border-radius:10px!important;border:1px solid var(--line)!important;background:var(--card)!important;color:var(--tx)!important}
#tcc-root.modern .tcc-newtab{background:linear-gradient(135deg,var(--ibs),var(--obs))!important;color:#fff!important;border:0!important;font-weight:800}
#tcc-root.modern .mbox{background:var(--bg)!important;border-radius:18px!important;border:1px solid var(--line)!important}
#tcc-root.modern svg text{font-family:inherit}
#tcc-root.modern.th-light svg [stroke="rgba(255,255,255,.08)"]{stroke:rgba(15,23,42,.10)}#tcc-root.modern.th-light svg text[fill="#99a2b3"]{fill:#4b5568}
#tcc-root .bdgd{display:block;font-size:.5em;font-weight:600;color:#cbd5e1;letter-spacing:0;text-transform:none;margin-top:.1em}

/* v1.70 big + fill the screen */
#tcc-root.modern .rtab{table-layout:fixed;width:100%;font-size:clamp(13px,1.02vw,22px)}
#tcc-root.modern .rtab th:nth-child(1){width:34%}#tcc-root.modern .rtab th:nth-child(2){width:20%}#tcc-root.modern .rtab th:nth-child(3),#tcc-root.modern .rtab th:nth-child(4),#tcc-root.modern .rtab th:nth-child(5),#tcc-root.modern .rtab th:nth-child(6){width:11.5%}
#tcc-root.modern .rtab td{padding:.42em .5em!important;vertical-align:middle}#tcc-root.modern .rtab td:first-child{overflow:hidden;text-overflow:ellipsis}
#tcc-root.modern .rtab td:first-child a,#tcc-root.modern .rtab td:first-child{font-size:1.02em}#tcc-root.modern .rtab .pill{font-size:1.05em}#tcc-root.modern .rtab td.rbig{font-size:1.2em}
#tcc-root.modern .rtab .pdesc{font-size:.68em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#tcc-root.modern .grid{display:grid!important;gap:.6em!important;grid-template-columns:repeat(auto-fit,minmax(13em,1fr))!important}
#tcc-root.modern .grid>.card .kpi .v{font-size:2.4em}#tcc-root.modern .grid>.card h3{font-size:1.05em!important}#tcc-root.modern .grid>.card .kpi .s{font-size:.95em}
#tcc-root.modern .ttl{font-size:1.15em}
#tcc-root .stgt{display:grid;gap:.55em;grid-template-columns:repeat(auto-fit,minmax(9.5em,1fr))}
#tcc-root .stgc{background:var(--card);border:1px solid var(--line);border-top:3px solid var(--obs);border-radius:14px;padding:.55em .7em;box-shadow:var(--sh,none)}
#tcc-root .stgc.stgtot{border-top-color:var(--ibs);background:var(--card2)}
#tcc-root .stgd{font-weight:900;font-size:1.15em;letter-spacing:.03em}#tcc-root .stgn{font-size:2.3em;font-weight:900;line-height:1.05;font-variant-numeric:tabular-nums}
#tcc-root .stgb{height:6px;border-radius:999px;background:var(--card2);margin:.3em 0;overflow:hidden}#tcc-root .stgb b{display:block;height:100%;background:var(--obs);border-radius:999px}
#tcc-root .stgs{display:flex;gap:.4em;flex-wrap:wrap}#tcc-root .stgs>*{flex:1;display:flex;justify-content:space-between;gap:.3em;padding:.15em .45em;border-radius:8px;background:var(--card2);font-size:.9em;color:var(--tx);text-decoration:none}
#tcc-root .stgs span{color:var(--mut);font-weight:700}#tcc-root .stgs b{font-variant-numeric:tabular-nums}
#tcc-root.modern .tcc-body{font-size:1.06em}

/* v1.71 selected = clearly lit */
#tcc-root.modern .card.sel,#tcc-root.modern .kpi.sel,#tcc-root.modern .ss.sel,#tcc-root .card.kpi.sel{border:2px solid #3b82f6!important;box-shadow:0 0 0 3px rgba(59,130,246,.35),var(--sh,none)!important;background:color-mix(in srgb,#3b82f6 14%,var(--card))!important}
#tcc-root.modern .card.sel .l,#tcc-root .card.kpi.sel .l{color:#3b82f6!important;font-weight:900}
#tcc-root.modern .card.sel::after{content:'✔';position:absolute;top:.35em;right:.5em;font-size:.9em;color:#3b82f6;font-weight:900}#tcc-root.modern .card.kpi{position:relative}
#tcc-root.modern button.on{box-shadow:0 0 0 2px rgba(59,130,246,.35)}
#tcc-root .rdir{display:inline-flex;gap:2px;padding:2px;border-radius:10px;background:var(--card2)}#tcc-root .rdir .rd-ib.on{background:var(--ibs)!important;border-color:var(--ibs)!important;color:#fff!important}#tcc-root .rdir .rd-ob.on{background:var(--obs)!important;border-color:var(--obs)!important;color:#fff!important}
#tcc-root .stgs{display:grid!important;grid-template-columns:1fr;gap:.25em}#tcc-root .stgs>*{display:flex!important;justify-content:space-between;align-items:center;gap:.4em;min-width:0}
#tcc-root .stgs>*>span{color:var(--mut);font-weight:700}#tcc-root .stgs>*>b{font-weight:900}

/* v1.73 overview */
#tcc-root .ovbar{display:flex;flex-wrap:wrap;align-items:center;gap:.5em;margin-bottom:.6em}#tcc-root .ovk{padding:.25em .65em;border-radius:999px;background:var(--card);border:1px solid var(--line);font-size:.9em}
#tcc-root .ovnode{display:grid;grid-template-columns:2.2em minmax(0,1fr) minmax(13em,17em);gap:.6em;margin-bottom:.8em;align-items:start}
#tcc-root .ovnt{writing-mode:vertical-rl;transform:rotate(180deg);font-weight:900;letter-spacing:.2em;font-size:1.05em;text-align:center;padding:.6em 0;border-radius:12px;background:var(--card);border:1px solid var(--line);align-self:stretch}
#tcc-root .ovmain{display:flex;flex-direction:column;gap:.55em;min-width:0}
#tcc-root .ovgrid{display:grid;gap:.55em;grid-template-columns:repeat(auto-fill,minmax(15.5em,1fr))}
#tcc-root .ovc{background:var(--card);border:1px solid var(--line);border-left:4px solid var(--ibs);border-radius:14px;padding:.55em .7em;cursor:pointer;box-shadow:var(--sh,none);transition:transform .12s}
#tcc-root .ovc.ob{border-left-color:var(--obs)}#tcc-root .ovc:hover{transform:translateY(-2px)}
#tcc-root .ovh{display:flex;align-items:center;gap:.4em}#tcc-root .ovn{flex:1;min-width:0;font-weight:850;font-size:1.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tcc-root .ovp{font-size:1.35em;font-weight:900;font-variant-numeric:tabular-nums}
#tcc-root .ovbr{height:5px;border-radius:999px;background:var(--card2);margin:.3em 0 .4em;overflow:hidden}#tcc-root .ovbr b{display:block;height:100%;border-radius:999px}
#tcc-root .ovs{display:flex;justify-content:space-between;gap:.4em}#tcc-root .ovs span{display:flex;flex-direction:column;align-items:center;min-width:0}#tcc-root .ovs i{font-style:normal;font-size:.7em;color:var(--mut);white-space:nowrap}#tcc-root .ovs b{font-size:1.02em;font-variant-numeric:tabular-nums;white-space:nowrap}
#tcc-root .ovside{display:flex;flex-direction:column;gap:.55em}
#tcc-root .ovpr,#tcc-root .ovplan{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:.55em .7em;text-align:center;box-shadow:var(--sh,none)}
#tcc-root .ovpl{font-size:.85em;color:var(--mut);font-weight:800}#tcc-root .ovpv{font-size:2em;font-weight:900;line-height:1.1}#tcc-root .ovps{font-size:.78em;color:var(--mut)}#tcc-root .ovps b{color:var(--tx)}
#tcc-root .ovpr2{display:grid;grid-template-columns:1fr auto;gap:0 .4em;text-align:left;padding:.25em 0;border-top:1px solid var(--line)}#tcc-root .ovpr2 small{grid-column:1/-1;color:var(--mut);font-size:.72em}#tcc-root .ovpr2 b{font-weight:900}
#tcc-root .ovfoot{display:flex;flex-wrap:wrap;gap:.4em;margin-top:.3em;padding-top:.6em;border-top:1px solid var(--line)}#tcc-root .ovfoot button{font-weight:800;padding:.45em .9em}
#tcc-root .tcc-tabs .nt{font-size:.7em;opacity:.6}
#tcc-dock{cursor:grab}#tcc-dock button,#tcc-dock input,#tcc-dock select,#tcc-dock a{cursor:pointer}
@media (max-width:1100px){#tcc-root .ovnode{grid-template-columns:2em minmax(0,1fr)}#tcc-root .ovside{grid-column:2}}
#tcc-dock.modern{border-radius:16px;font-family:"Amazon Ember","Segoe UI Variable","Segoe UI",Inter,Roboto,Arial,sans-serif}
#tcc-dock.modern button{border-radius:10px;font-weight:750}
`;
  function injectCSS() {
    if (document.getElementById('tcc-css')) return;
    const s = document.createElement('style'); s.id = 'tcc-css';
    s.textContent = CSS + THEME_CSS + VANTAGE_CSS + GLOW_CSS + MODERN_CSS + (IS_FULL ? 'html,body{background:#0e1016!important;overflow:hidden!important} html.tcc-light,html.tcc-light body{background:#e6ebf2!important} body>*:not(#tcc-root):not(#tcc-pill):not(#tcc-toast){display:none!important}' : '');
    (document.head || document.documentElement).appendChild(s);
  }
  let toastT = null;
  function toast(msg) {
    let el = document.getElementById('tcc-toast');
    if (!el) { el = document.createElement('div'); el.id = 'tcc-toast'; document.body.appendChild(el); }
    el.textContent = msg; el.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(() => { el.style.display = 'none'; }, 2200);
  }
  function fitScale() {
    if (!CFG.autoFit || !root) return 1;
    const w = root.getBoundingClientRect().width || window.innerWidth, h = root.getBoundingClientRect().height || window.innerHeight;
    const base = (IS_FULL || UI.max) ? Math.min(w / 1500, h / 860) : Math.min(w / 1120, h / 740);
    return clamp(Math.round(base * 20) / 20, 0.72, 1.6);
  }
  function applyZoom() { if (!root) return; root.style.setProperty('--z', Math.round(CFG.zoom * fitScale() * 100) / 100); clearTimeout(STATE.fitT); STATE.fitT = setTimeout(() => { if (body) fitAll(body); if (STATE.tv) renderTV(); }, 120); }
  function applyGeom() {
    if (ONE() && dock && dock.parentElement !== root) placeDock();
    if (UI.dkIcon && dock && !ONE()) { root.classList.add('hide'); if (pill) pill.classList.remove('show'); return; }
    if (barMode()) { root.classList.remove('full', 'max'); root.classList.toggle('hide', !!UI.min); pill.classList.remove('show'); applyZoom(); layoutBar(); return; }
    root.classList.remove('bar'); root.style.bottom = '';
    root.classList.toggle('full', IS_FULL); root.classList.toggle('max', !IS_FULL && UI.max);
    root.classList.toggle('hide', !IS_FULL && UI.min);
    pill.classList.toggle('show', !IS_FULL && UI.min && !(dock && !ONE()));
    if (ONE() && !IS_FULL) { if (placeRoot()) { if (UI.px != null) { pill.style.left = clamp(UI.px, 0, window.innerWidth - 80) + 'px'; pill.style.top = clamp(UI.py, 0, window.innerHeight - 40) + 'px'; pill.style.right = 'auto'; pill.style.bottom = 'auto'; } applyZoom(); return; } }
    if (!IS_FULL && !UI.max) {
      const w = clamp(UI.w || 1120, 440, window.innerWidth - 8), h = clamp(UI.h || 740, 260, window.innerHeight - 8);
      root.style.width = w + 'px'; root.style.height = h + 'px';
      if (UI.x != null) { root.style.left = clamp(UI.x, 0, window.innerWidth - 120) + 'px'; root.style.right = 'auto'; } else { root.style.left = 'auto'; root.style.right = '16px'; }
      root.style.top = clamp(UI.y == null ? 70 : UI.y, 0, window.innerHeight - 60) + 'px';
    }
    applyZoom();
    if (UI.px != null) { pill.style.left = clamp(UI.px, 0, window.innerWidth - 80) + 'px'; pill.style.top = clamp(UI.py, 0, window.innerHeight - 40) + 'px'; pill.style.right = 'auto'; pill.style.bottom = 'auto'; }
  }
  function enableDrag() {
    const head = root.querySelector('.tcc-head');
    head.addEventListener('mousedown', e => {
      if (IS_FULL || UI.max || barMode() || pinned() || e.button !== 0 || e.target.closest('button,select,input,a,.tcc-shift,.tcc-act')) return;
      const r = root.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top;
      const mv = ev => { UI.x = clamp(ev.clientX - ox, 0, window.innerWidth - 120); UI.y = clamp(ev.clientY - oy, 0, window.innerHeight - 50); root.style.left = UI.x + 'px'; root.style.right = 'auto'; root.style.top = UI.y + 'px'; };
      const up = () => { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); saveUI(); };
      document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up); e.preventDefault();
    });
    pill.addEventListener('mousedown', e => {
      if (e.button !== 0) return;
      const r = pill.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top, sx = e.clientX, sy = e.clientY; let moved = false;
      const mv = ev => { if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 4) moved = true; if (!moved) return;
        UI.px = clamp(ev.clientX - ox, 0, window.innerWidth - 80); UI.py = clamp(ev.clientY - oy, 0, window.innerHeight - 40);
        pill.style.left = UI.px + 'px'; pill.style.top = UI.py + 'px'; pill.style.right = 'auto'; pill.style.bottom = 'auto'; };
      const up = () => { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); if (moved) saveUI(); else { UI.min = false; if (ONE()) UI.max = UI.bigOpen !== false; saveUI(); applyGeom(); render(); } };
      document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up); e.preventDefault();
    });
    if (window.ResizeObserver) {
      let rt = null;
      new ResizeObserver(() => { applyZoom(); if (IS_FULL || UI.max || UI.min || pinned()) return; clearTimeout(rt); rt = setTimeout(() => { const r = root.getBoundingClientRect(); if (r.width > 0) { UI.w = Math.round(r.width); UI.h = Math.round(r.height); saveUI(); } }, 400); }).observe(root);
    }
    window.addEventListener('resize', () => applyGeom());
  }

  /* ---------- header, tabs, pill ---------- */
  function headline(sh) {
    const pp = DATA.ppr[CFG.site];
    const ib = pp ? findItem(pp.items, 'IB Total') : null;
    const ob = pp && pp.prod && pp.prod.DA ? pp.prod.DA.pct : (pp ? ((findItem(pp.items, 'Transfer Out - Total') || {}).pct) : null);
    const att = DATA.roster ? attCounts(attModel(sh).list) : null;
    return { ib: ib ? ib.pct : null, ob: ob == null ? null : ob, clocked: att ? att.clocked : null };
  }
  function shiftOpts(sh) {
    const a = autoShift(), L = shiftList(), dw = d => (DOW[CFG.lang] || DOW.en)[d.getDay()];
    if (!L.some(x => x.key === sh.key)) L.push(sh);
    return L.map(x => `<option value="${x.type}|${iso(x.date)}"${x.key === sh.key ? ' selected' : ''}>${x.type === 'day' ? '☀️' : '🌙'} ${dw(x.date)} ${pad(x.date.getDate())}/${pad(x.date.getMonth() + 1)} · ${hm(x.start)}–${hm(x.end)}${x.key === a.key ? ' · ' + t('sh_now') : +x.start > Date.now() ? ' · ' + t('sh_future') : ''}</option>`).join('');
  }
  function buildHead() {
    applyTheme();
    const s = STATE.shiftSel, sh = curShift();
    root.querySelector('.tcc-head').innerHTML =
      `<div class="tcc-brand" title="${esc(t('title') + ' · ' + t('created_by') + ' ' + AUTHOR + ' · v' + VERSION)}"><b>${esc(CFG.nodes.join(' / '))}</b><span class="by">${esc(AUTHOR.split(' (')[0])}</span></div>
       <div class="tcc-shift${s ? ' past' : ''}"><span class="tcc-dn"><button data-act="shType" data-v="day" class="${sh.type === 'day' ? 'on' : ''}" title="${esc(t('day'))}">☀️ ${t('day')}</button><button data-act="shType" data-v="night" class="${sh.type === 'night' ? 'on' : ''}" title="${esc(t('night'))}">🌙 ${t('night')}</button></span><button data-act="shStep" data-v="-1" title="${esc(t('sh_prev'))}">◀</button><select data-inp="shiftPick" title="${t('shift_select')}">${shiftOpts(sh)}</select><button data-act="shStep" data-v="1" title="${esc(t('sh_next'))}">▶</button>
         <input type="date" data-inp="shiftDate" value="${iso(sh.date)}" title="${esc(t('sh_date'))}">${s ? `<button data-act="shNow" class="shnow" title="${esc(t('sh_now_h'))}">⟲ ${t('sh_now')}</button>` : ''}</div>
       <div class="tcc-hk" id="tcc-hk"></div><div class="tcc-sp"></div>
       <div class="tcc-act"><span id="tcc-updb"></span><span id="tcc-upd"></span>
         <button data-act="linksPop" title="${t('tab_links')}">🔗</button><button data-act="tvOpen" title="${t('tv_view')}">📺</button><button data-act="simple" class="${UI.simple ? 'on' : ''}" title="${UI.simple ? t('full_mode') : t('simple_mode')}">◐</button><button data-act="tab" data-v="settings" class="${UI.tab === 'settings' ? 'on' : ''}" title="${t('tab_settings')}">⚙</button>
         <button data-act="refresh" title="${t('refresh')}">⟳</button>
         <button data-act="theme" title="${t('theme_toggle')}">${isLight() ? '🌙' : '☀️'}</button><button data-act="lang" title="${t('language')}"><b style="opacity:${CFG.lang === 'en' ? 1 : .45}">EN</b>|<b style="opacity:${CFG.lang === 'es' ? 1 : .45}">ES</b></button>
         ${dock && !ONE() && !IS_FULL ? '' : `<button data-act="zoom" data-v="-1" title="${t('zoom')}">A−</button><button data-act="zoom" data-v="1" title="${t('zoom')}">A+</button>`}
         ${IS_FULL ? '' : `<button data-act="openTab" class="tcc-newtab" title="${t('open_tab')}">⧉ ${t('new_tab')}</button>`}
         ${IS_FULL ? '' : (ONE() ? `<span class="tcc-pos">${[['inline', '📌', 'dk_pos_inline'], ['float', '⤢', 'dk_pos_float'], ['top', '⬆', 'dk_pos_top'], ['bottom', '⬇', 'dk_pos_bottom']].map(([v, ic, l]) => `<button data-act="ppos" data-v="${v}" class="${pposNow() === v ? 'on' : ''}" title="${esc(t(l))}">${ic}</button>`).join('')}</span>${pposNow() !== 'float' ? `<button data-act="pH" title="${esc(t('dk_barh'))}">↕</button>` : ''}` : '') +
           (!ONE() || pposNow() === 'float' ? `<button data-act="max" title="${UI.max ? t('restore') : t('maximize')}">${UI.max ? '❐' : '▢'}</button>` : '') + `<button data-act="min" title="${t('minimize')}">—</button>`}
       </div>`;
    root.querySelector('.tcc-head').innerHTML = markAdv(root.querySelector('.tcc-head').innerHTML);
    setTimeout(() => { paintUpd(); fitRows(); }, 0);
    const _lg = `<span class="iblg" data-act="pop" data-v="colors" title="${esc(t('col_open'))}">🎨 <i style="background:var(--ibs)"></i><b class="c-ib">IB</b> Inbound <i style="background:var(--obs);margin-left:.6em"></i><b class="c-ob">OB</b> Outbound</span>`;
    const tabOn = k => EASY() ? (k === 'metrics' ? UI.tab === 'rates' && UI.ratesSub === 'metrics' : k === 'rates' ? UI.tab === 'rates' && UI.ratesSub !== 'metrics' : UI.tab === k) : UI.tab === k;
    root.querySelector('.tcc-tabs').innerHTML = _lg + (EASY() ? EASY_TABS : TABS).map(k => `<button data-act="tab" data-v="${k}" class="${tabOn(k) ? 'on' : ''}">${EASY() && k === 'flow' ? '📉' : TAB_ICON[k]} ${EASY() && k === 'flow' ? t('tab_charts') : t('tab_' + k)}${!IS_FULL && CFG.tabsNewTab !== false && k !== 'ovw' ? ' <span class="nt">↗</span>' : ''}${k === 'dock' ? '<span class="depb" id="tcc-depb"></span>' : ''}</button>`).join('');
    updateHead();
  }
  function buildTabsOnly() { const tb = root && root.querySelector('.tcc-tabs'); if (!tb || !EASY()) return; tb.querySelectorAll('button[data-act=tab]').forEach(b => { const k = b.getAttribute('data-v'); b.classList.toggle('on', k === 'metrics' ? UI.tab === 'rates' && UI.ratesSub === 'metrics' : k === 'rates' ? UI.tab === 'rates' && UI.ratesSub !== 'metrics' : UI.tab === k); }); }
  function kpiChip(label, v, cls) { return `<span class="pill p-${cls}" style="min-width:auto">${label} ${v}</span>`; }
  function updateHead() {
    if (!root) return;
    const sh = curShift(), h = headline(sh), hk = root.querySelector('#tcc-hk');
    const wpx = wpFor(sh);
    const aln = Object.keys(DATA.ppr).length ? alertsList(sh) : [], alr = aln.filter(a => a.lvl === 'r').length;
    if (hk) hk.innerHTML = (aln.length ? `<button class="al al-${alr ? 'r' : 'y'}" data-act="tab" data-v="now" title="${esc(aln.map(a => a.txt).join(' · '))}">⚠ ${aln.length}</button>` : '') + `<span class="tag mut">${esc(shiftLabel(sh))}</span>` + (wpx ? `<span class="tag mut" title="${t('wp_title')}">📅 ${esc(wpx.plan.week)}</span>` : '') + kpiChip('IB', fmtPct(h.ib), pctCls(h.ib)).replace('class="pill', 'class="hk-ib pill') + kpiChip('OB', fmtPct(h.ob), pctCls(h.ob)).replace('class="pill', 'class="hk-ob pill') +
      (h.clocked != null ? `<span class="pill p-na" style="min-width:auto">👥 ${h.clocked}</span>` : '');
    updateStatus(); paintUpd();
    if (dock && barMode()) { const kp = dock.querySelector('.dkkp'); if (kp) kp.outerHTML = barKpis() || '<span class="dkkp"></span>'; else renderDock(); }
    if (!UI.min && !IS_FULL) { pill.innerHTML = ''; } else {
    const LT = isLight(), PC = LT ? { g: '#15a34a', y: '#b7791f', r: '#dc2626' } : { g: '#32d74b', y: '#ffd60a', r: '#ff453a' }, col = v => PC[pctCls(v)] || '#8e8e93';
    const pp = DATA.ppr[CFG.site], tp = pp && pp.prod && pp.prod.THROUGHPUT ? pp.prod.THROUGHPUT.pct : null, hpl = hcPlan(sh), plan = (hpl.ib != null || hpl.ob != null) ? Math.round((hpl.ib || 0) + (hpl.ob || 0)) : null;
    const chip = (lab, v, lc, tip) => `<span class="k" title="${esc(tip)}" style="background:${col(v)}1f;border:1px solid ${col(v)}66"><b style="color:${lc}">${lab}</b> <b style="color:${col(v)}">${v == null ? '—' : Math.round(v) + '%'}</b></span>`;
    const now = Date.now(), nx = CFG.cpt.on && DATA.cpt ? DATA.cpt.entries.filter(e => e.cpt > now)[0] : null;
    pill.classList.toggle('sq', (CFG.miniStyle || 'square') === 'square');
    if ((CFG.miniStyle || 'square') === 'square') {
      const cell = (lab, v, lc, tip) => `<div class="sqc" title="${esc(tip)}" style="background:${col(v)}22;border-color:${col(v)}77"><b style="color:${lc}">${lab}</b><span style="color:${col(v)}">${v == null ? '—' : Math.round(v) + '%'}</span></div>`;
      pill.innerHTML = `<div class="sqh" title="${esc(CFG.nodes.join(' / ') + ' ' + t('title') + ' — ' + t('restore'))}"><span>📊 ${esc(CFG.nodes.join('/'))}</span><span class="pdot" style="background:${STATE.busy ? '#ffd60a' : '#32d74b'}"></span></div>
        <div class="sqg">${cell('IB', h.ib, C_IB, 'IB · Inbound % ' + t('plan'))}${cell('OB', h.ob, C_OB, 'OB · Outbound % ' + t('plan') + ' (DA)')}${cell('TP', tp, LT ? '#0f172a' : '#eef1f6', t('throughput'))}
        <div class="sqc" title="${esc(t('clocked_in') + (plan ? ' / ' + t('wp_planned') : ''))}"><b>👥</b><span>${h.clocked != null ? h.clocked : '—'}${plan ? '<i>/' + plan + '</i>' : ''}</span></div></div>
        <div class="sqf">${aln.length ? `<span title="${esc(aln.map(a => a.txt).join(' · '))}" style="color:${alr ? '#ff6b61' : '#e0b400'}">⚠ ${aln.length}</span>` : '<span style="color:#32d74b">✔</span>'}${nx ? `<span title="${esc(t('next_cpt') + ' ' + nx.dest + ' ' + nx.label)}">⏱ ${esc(nx.dest.replace(' (R)', ''))} <span data-cdp="${nx.cpt}">${countdown(nx.cpt - now).slice(0, 5)}</span></span>` : ''}</div>`;
    } else
    pill.innerHTML = `<span class="pt" title="${esc(CFG.nodes.join(' / ') + ' ' + t('title') + ' — ' + t('restore'))}">📊 <b>${esc(CFG.nodes.join('/'))}</b></span>` +
      chip('IB', h.ib, C_IB, t('ib') + ' % ' + t('plan')) + chip('OB', h.ob, C_OB, t('ob') + ' % ' + t('plan') + ' (DA)') + (tp != null ? chip('TP', tp, LT ? '#0f172a' : '#eef1f6', t('throughput')) : '') +
      (h.clocked != null ? `<span class="k" title="${esc(t('clocked_in') + (plan ? ' / ' + t('wp_planned') : ''))}">👥 ${h.clocked}${plan ? '<span style="opacity:.6">/' + plan + '</span>' : ''}</span>` : '') +
      (aln.length ? `<span class="k" title="${esc(aln.map(a => a.txt).join(' · '))}" style="background:${alr ? '#ff453a33' : '#ffd60a26'};color:${alr ? '#ff8a82' : '#ffd60a'}">⚠ ${aln.length}</span>` : '') +
      (nx ? `<span class="k" title="${esc(t('next_cpt') + ' ' + nx.dest + ' ' + nx.label)}" style="color:${({ g: '#32d74b', y: '#ffd60a', o: '#ff9f0a', r: '#ff453a' })[cdClass((nx.cpt - now) / 60000)]}">⏱ ${esc(nx.dest.replace(' (R)', ''))} <span data-cdp="${nx.cpt}">${countdown(nx.cpt - now).slice(0, 5)}</span></span>` : '') +
      `<span class="pdot" title="${esc(STATE.busy ? t('refreshing') : t('updated') + ' ' + (STATE.last ? hm(new Date(STATE.last)) : '—'))}" style="background:${STATE.busy ? '#ffd60a' : '#32d74b'}"></span>`;
    }
  }
  function updateStatus() {
    const el = root && root.querySelector('#tcc-upd'); if (!el) return;
    if (STATE.busy) { el.textContent = t('refreshing') + (STATE.stage ? ' ' + STATE.stage : ''); return; }
    const left = Math.max(0, Math.round((STATE.next - Date.now()) / 1000));
    el.textContent = (STATE.last ? '✔ ' + hm(new Date(STATE.last)) + ' · ' : '') + '⟳ ' + Math.floor(left / 60) + ':' + pad(left % 60); el.title = (STATE.last ? t('updated') + ' ' + hm(new Date(STATE.last)) + ' · ' : '') + t('next_in') + ' ' + Math.floor(left / 60) + ':' + pad(left % 60);
  }
  function render() {
    if (!root) return;
    if (TAB_ALIAS[UI.tab]) { const a = TAB_ALIAS[UI.tab]; UI.tab = a[0]; if (a[0] === 'rates') UI.ratesSub = a[1]; if (a[0] === 'plans') UI.plansSub = a[1]; }
    if (!TABS.includes(UI.tab) && !HIDDEN_TABS.includes(UI.tab)) UI.tab = EASY() ? 'rates' : 'now';
    if (EASY() && !['ovw', 'rates', 'flow', 'att', 'top', 'eos', 'settings'].includes(UI.tab)) UI.tab = 'ovw';
    root.classList.toggle('easy', EASY()); try { buildTabsOnly(); } catch (e) {}
    const sh = curShift(); DATA.sh = sh;
    let h = '';
    try { h = RENDER[UI.tab] ? RENDER[UI.tab](sh) : ''; h = tabIntro() + h; } catch (e) { h = `<div class="err">Render error: ${esc(e.message)}</div>`; console.error('[TLC1 CC]', e); }
    root.classList.toggle('simple', !!UI.simple);
    const st = body.scrollTop; body.innerHTML = markAdv(h); try { markZoom(body); } catch (e) {} fitAll(body); body.scrollTop = st;
    renderPop(sh);
    if (STATE.tv) renderTV();
    root.querySelectorAll('.tcc-tabs button').forEach(b => b.classList.toggle('on', b.getAttribute('data-v') === UI.tab));
    root.querySelectorAll('[data-act="tab"][data-v="settings"]').forEach(b => b.classList.toggle('on', UI.tab === 'settings'));
    updateHead();
  }
  function depBadge() { const b = root && root.querySelector('#tcc-depb'); if (b) { const n = UI.tab === 'dock' ? 0 : (STATE.depNew || 0); b.textContent = n ? n : ''; b.style.display = n ? '' : 'none'; } }
  function renderSoft() { if (!root) return; try { depBadge(); if (UI.dkIcon) dockIconPaint(); } catch (e) {} clearTimeout(STATE.rsT); STATE.rsT = setTimeout(renderSoftNow, 40); }
  function renderSoftNow() {
    if (!root) return;
    const a = document.activeElement;
    if (a && root.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) { updateHead(); return; }
    render();
  }
  function avatar(id, name, size) {
    const ini = esc(initials(name)), sz = size ? ' ' + size : '', r = id ? rosterIdx().get(id) : null, lg = r ? r.login || '' : '';
    return id ? `<img class="av${sz} clk" loading="lazy" decoding="async" src="${PHOTO(id)}" alt="" data-ini="${ini}" data-sz="${size || ''}" data-lg="${esc(lg)}" data-act="emp" data-v="${esc(id)}" title="${esc(fmtName(name) || id)}">` : `<span class="avi${sz}">${ini}</span>`;
  }
  const pctPill = p => `<span class="pill p-${pctCls(p)}">${fmtPct(p)}</span>`;
  const pctBar = p => `<div class="bar"><b class="b-${pctCls(p)}" style="width:${clamp(p || 0, 0, 120) / 1.2}%"></b></div>`;
  const legend = () => `<span class="tag mut"><span class="dot" style="background:var(--g)"></span>≥ ${CFG.green}% ${t('on_target')} <span class="dot" style="background:var(--y);margin-left:.6em"></span>${CFG.yellow}–${CFG.green}% ${t('near')} <span class="dot" style="background:var(--r);margin-left:.6em"></span>&lt; ${CFG.yellow}% ${t('below')}</span>`;
  const loadingOr = (cond, html) => cond ? html : `<div class="hint">${STATE.busy ? t('loading') : t('no_data')}</div>`;

  /* =====================================================================
   * 13. TAB RENDERERS
   * ===================================================================== */
  const kpi = (label, v, sub, extra, vcls) => `<div class="card kpi ${extra || ''}"><div class="l">${label}</div><div class="v ${vcls || ''}">${v}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div>`;
  const stLabel = { in: () => t('on_floor'), out: () => t('on_break'), left: () => t('left'), none: () => t('no_checkin') };
  const medal = i => i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '#' + (i + 1);
  const procLink = (wh, name, sh) => { const it = findItem((DATA.ppr[wh] || {}).items, name); const pid = (it && it.pid) || KNOWN_PIDS[name]; return pid ? `<a href="${esc(frURL(wh, pid, sh.start, sh.end))}" target="_blank" rel="noopener">${esc(dn(name))}</a>` : esc(dn(name)); };
  // v1.68: short descriptions so everyone knows what each screen and process means
  const TAB_INFO = {
    ovw: ['🧭', 'ti_ovw'],
    rates: ['📈', 'ti_rates'], goal: ['🎯', 'ti_goal'], metrics: ['📊', 'ti_metrics'], flow: ['📉', 'ti_flow'], top: ['🏆', 'ti_top'], eos: ['🏁', 'ti_eos'],
    now: ['🏠', 'ti_now'], board: ['📣', 'ti_board'], att: ['👥', 'ti_att'], cpt: ['⏱️', 'ti_cpt'], dock: ['🚛', 'ti_dock'], plans: ['📅', 'ti_plans'] };
  function tabIntro() {
    if (CFG.tabInfo === false || UI.tab === 'settings' || UI.tab === 'board') return '';
    const k = UI.tab === 'rates' ? (UI.ratesSub === 'goal' ? 'goal' : UI.ratesSub === 'metrics' ? 'metrics' : 'rates') : UI.tab, x = TAB_INFO[k]; if (!x) return '';
    const name = k === 'goal' ? t('rvg_title') : k === 'flow' && EASY() ? t('tab_charts') : t('tab_' + k);
    return `<div class="tabintro"><span class="tii">${x[0]}</span><div><b>${esc(name)}</b><span>${t(x[1])}</span></div></div>`;
  }
  const PROC_DESC = [
    [/each receive/i, 'pd_each_rcv'], [/case receive/i, 'pd_case_rcv'], [/pallet receive/i, 'pd_pal_rcv'], [/decant/i, 'pd_decant'], [/receive support/i, 'pd_rcv_sup'],
    [/^receive(\s*-\s*total)?$|^nvf$/i, 'pd_rcv_tot'], [/ib problem/i, 'pd_ib_ps'], [/^ib total/i, 'pd_ib_tot'], [/rc sort support/i, 'pd_sort_sup'], [/manual sort|rc sort|^sort$/i, 'pd_sort'],
    [/palletiz/i, 'pd_pltz'], [/rwc/i, 'pd_rwc'], [/transfer out dock|^dock/i, 'pd_dock'], [/transfer out support/i, 'pd_to_sup'], [/lead\s*\/?\s*pa/i, 'pd_lead'],
    [/problem solv/i, 'pd_ps'], [/transfer out pick|^pick$/i, 'pd_pick'], [/transfer out - total|transfer out total/i, 'pd_to_tot'], [/da bldg|bldg to bldg/i, 'pd_da'],
    [/case transfer in/i, 'pd_cti'], [/transfer in/i, 'pd_ti'], [/rsr/i, 'pd_rsr'], [/stow/i, 'pd_stow'], [/throughput/i, 'pd_tp'], [/water spider/i, 'pd_ws'] ];
  function procDesc(name) { const n = String(dn(name || '')).trim(), m = PROC_DESC.find(([rx]) => rx.test(n)) || PROC_DESC.find(([rx]) => rx.test(String(name || ''))); return m ? t(m[1]) : ''; }
  const pDesc = name => { if (CFG.tabInfo === false) return ''; const d = procDesc(name); return d ? `<div class="pdesc">${esc(d)}</div>` : ''; };
  function srcErr(keys) { const bad = keys.map(k => SRC[k]).filter(s => s && !s.ok); return bad.map(s => `<div class="err">${esc(s.label)}: ${esc(s.err)}</div>`).join(''); }
  function blockIdx(sh) { const b = currentBlock(sh); if (b) return b.i; const past = sh.blocks.filter(x => +x.start <= Date.now()); return past.length ? past[past.length - 1].i : 0; }

  const RENDER = {
    overview(sh) {
      const att = DATA.roster ? attCounts(attModel(sh).list) : null;
      let o = '<div class="row">';
      const hp = hcPlan(sh);
      o += kpi('👥 ' + t('clocked_in'), (att ? att.clocked : '—') + (hp.ib != null || hp.ob != null ? ` <span class="sm mut">/ ${fmt((hp.ib || 0) + (hp.ob || 0))} ${t('wp_planned').toLowerCase()}</span>` : ''),
        att ? `<b class="c-ib">IB</b> <span>${att.ib}${hp.ib != null ? ' / ' + fmt(hp.ib) : ''}</span> · <b class="c-ob">OB</b> <span>${att.ob}${hp.ob != null ? ' / ' + fmt(hp.ob) : ''}</span> · ${t('other')} ${att.other} · ${t('late')} ${att.late}` : '');
      CFG.nodes.forEach(wh => {
        const pp = DATA.ppr[wh]; const ib = pp ? findItem(pp.items, 'IB Total') : null; const da = pp && pp.prod ? pp.prod.DA : null; const tp = pp && pp.prod ? pp.prod.THROUGHPUT : null;
        o += kpi(`${wh} · ${t('ib_rate')}`, fmtPct(ib && ib.pct), ib ? `${t('rate')} ${fmt(ib.rate, 1)} / ${t('plan')} ${fmt(ib.plan, 1)}` : '', 'ib', 'c-' + pctCls(ib && ib.pct));
        o += kpi(`${wh} · ${t('ob_rate')}`, fmtPct(da && da.pct), tp ? `${t('throughput')} <span class="c-${pctCls(tp.pct)}">${fmtPct(tp.pct)}</span>` : '', 'ob', 'c-' + pctCls(da && da.pct));
      });
      o += '</div><div class="grid2" style="margin-top:.7em">';
      // plan progress
      const rows = planRows(sh).filter(r => r.target);
      o += `<div class="card"><h3>🎯 ${t('plan_progress')} <button data-act="tab" data-v="plan" class="sm">${t('tab_plan')} →</button></h3>` +
        (rows.length ? rows.map(r => { const p = r.pace; return `<div style="margin:.45em 0"><div style="display:flex;justify-content:space-between;gap:.5em"><span><span class="tag ${r.dir}">${r.dir.toUpperCase()}</span> ${esc(r.label)} <span class="mut sm">${r.wh}</span></span>
          <span>${fmt(r.actual)} / ${fmt(r.target)} · <span class="c-${pctCls(p && p.pctExp)}">${fmtPct(p && p.pctExp)} ${t('vs_expected')}</span></span></div>${pctBar(p ? p.pct : 0)}</div>`; }).join('')
          : `<div class="hint">${t('plan_hint')}</div>`) + '</div>';
      // next CPT
      if (CFG.cpt.on) {
        const c = DATA.cpt, now = Date.now(); const nx = c ? c.entries.filter(e => e.cpt > now)[0] : null;
        o += `<div class="card"><h3>⏱️ ${t('next_cpt')} · ${esc(PKN())} <button data-act="tab" data-v="cpt" class="sm">${t('tab_cpt')} →</button></h3>` +
          (nx ? `<div class="cd c-${cdClass((nx.cpt - now) / 60000)}" data-cd="${nx.cpt}">${countdown(nx.cpt - now)}</div><div>${esc(nx.dest)} · ${esc(nx.label)} · ${fmt(nx.units)} ${t('units').toLowerCase()}</div>`
            : loadingOr(c, `<div class="hint">${t('no_cpt')}</div>`)) + '</div>';
      }
      // current block leaders
      const bi = blockIdx(sh), blk = sh.blocks[bi], ranks = rankTop(CFG.site, bi).filter(p => p.list.length);
      o += `<div class="card"><h3>🏆 ${t('block_leaders')} <span class="tag mut">${blk ? blk.label : ''}</span></h3>` +
        (ranks.length ? ranks.map(p => { const e = p.list[0]; return `<div class="tp"><span class="tag ${p.dir}">${p.dir.toUpperCase()}</span><span style="min-width:9em" class="sm">${esc(dn(p.name))}</span>
          <div class="who">${avatar(e.id, e.name)}<div><div class="nm">${esc(fmtName(e.name))}</div><div class="lg">${esc(loginOf(e.id) || e.id)}</div></div></div>
          <div class="rt"><b>${fmt(e.rate, 1)}</b> <span class="mut sm">${p.metric}</span></div></div>`; }).join('') : loadingOr(false, '')) + '</div>';
      // source health
      const s = srcList(), okN = s.filter(x => x.ok).length;
      o += `<div class="card"><h3>🩺 ${t('tab_sources')} <button data-act="tab" data-v="sources" class="sm">${t('tab_sources')} →</button></h3>
        <div class="kpi"><div class="v ${okN === s.length ? 'c-g' : 'c-y'}">${okN} / ${s.length}</div><div class="s">${okN === s.length ? '✔ ' + t('src_all_ok') : t('src_some_bad')}</div></div>
        ${s.filter(x => !x.ok).slice(0, 4).map(x => `<div class="err sm">${esc(x.label)}: ${esc(x.err)}</div>`).join('')}</div>`;
      return o + '</div>';
    },

    rates(sh) {
      let o = `<div class="chips">${legend()}<button data-act="ratesAll" class="${UI.ratesAll ? 'on' : ''}">${t('all_processes')}</button></div>`;
      CFG.nodes.forEach(wh => {
        const pp = DATA.ppr[wh];
        o += `<div class="ttl">🏭 ${wh}` + (pp && pp.prod ? ['DA', 'THROUGHPUT'].map(k => { const d = pp.prod[k]; return d ? `<span class="tag mut">${k === 'DA' ? t('ob') + ' (DA)' : t('throughput')}: ${fmt(d.rate, 1)} / ${fmt(d.plan, 1)}</span>${pctPill(d.pct)}` : ''; }).join(' ') : '') + '</div>';
        o += srcErr(['ppr_' + wh]);
        if (!pp) { o += loadingOr(false, ''); return; }
        o += `<div class="${UI.ratesDir && UI.ratesDir !== 'all' ? '' : 'grid2'}" style="margin-bottom:1em">`;
        ['ib', 'ob'].filter(d => !UI.ratesDir || UI.ratesDir === 'all' || UI.ratesDir === d).forEach(d => {
          const names = UI.ratesAll ? Object.values(pp.items).filter(i => i.dir === d).map(i => i.name) : rList(wh, d);
          o += `<div class="card ${d}"><h3><span class="c-${d}">${d === 'ib' ? '📥 ' + t('ib') : '📤 ' + t('ob')}</span></h3><table class="rtab"><thead><tr><th>${t('process')}</th><th title="${esc(t('h_pct'))}">${t('pct_plan')}</th><th class="n" title="${esc(t('h_rate'))}">${t('rate')}</th><th class="n" title="${esc(t('h_plan'))}">${t('plan')}</th><th class="n" title="${esc(t('h_vol'))}">${t('volume')}</th><th class="n" title="${esc(t('h_dh'))}">${t('delta_hrs')}</th></tr></thead><tbody>`;
          names.forEach(n => {
            const it = findItem(pp.items, n);
            if (!it) { o += `<tr style="opacity:.45"><td>${esc(dn(n))}${pDesc(n)}</td><td>—</td><td class="n">—</td><td class="n">—</td><td class="n">—</td><td class="n">—</td></tr>`; return; }
            const np = NO_PLAN_PROCESSES.includes(it.name);
            o += `<tr class="r-${np ? 'na' : pctCls(it.pct)}"><td>${procLink(wh, it.name, sh)}${pDesc(it.name)}</td><td style="min-width:7.5em">${np ? '<span class="pill p-na">—</span>' : pctPill(it.pct) + pctBar(it.pct)}</td><td class="n rbig">${fmt(it.rate, 1)}</td><td class="n">${np ? `<span class="mut">${t('no_plan')}</span>` : fmt(it.plan, 1)}</td>
              <td class="n">${fmt(it.vol)}</td><td class="n ${it.delta >= 0 ? 'c-g' : 'c-r'}">${it.delta == null ? '—' : (it.delta >= 0 ? '+' : '') + Number(it.delta).toFixed(2)}</td></tr>`;
          });
          o += '</tbody></table></div>';
        });
        o += '</div>';
      });
      return o;
    },

    metrics(sh) {
      let o = `<div class="ttl">⚙️ ${t('jph_uph')} ${legend()}</div><div class="grid">`;
      CFG.jph.forEach(j => {
        const fr = DATA.fr[j.wh + '|' + j.pid], v = fr && fr.total ? fr.total[j.idx] : null, p = v != null && j.plan ? v / j.plan * 100 : null, d = dirOf(j.name, '');
        o += `<div class="card ${d}"><h3>${esc(dn(j.name))} <span class="tag mut">${j.wh}</span></h3><div class="kpi"><div class="v c-${pctCls(p)}">${fmt(v, 1)} <span class="sm mut">${j.label}</span></div>
          <div class="s">${t('plan')} ${fmt(j.plan)} · ${pctPill(p)}</div>${pctBar(p)}</div></div>`;
      });
      o += `</div><div class="ttl" style="margin-top:1em">📦 ${t('density')}</div><div class="grid">`;
      CFG.density.forEach(x => {
        const fr = DATA.fr[x.wh + '|' + x.pid], a = fr && fr.total ? fr.total[x.idx] : null, it = findItem((DATA.ppr[x.wh] || {}).items, x.name), b = it ? it.vol : null;
        const val = x.mode === 'ppr/fr' ? (a > 0 && b != null ? b / a : null) : (b > 0 && a != null ? a / b : null);
        o += `<div class="card ${dirOf(x.name, '')}"><h3>${esc(dn(x.name))} <span class="tag mut">${x.wh}</span></h3><div class="kpi"><div class="v">${fmt(val, 1)}</div><div class="s">${t(x.unit)} · ${t('volume')} ${fmt(b)} · FR ${fmt(a)}</div></div></div>`;
      });
      o += '</div>';
      // OB stages
      if (CFG.stg.on) {
        const s = DATA.stg;
        o += `<div class="ttl" style="margin-top:1em">🧱 ${t('ob_stages')} <button data-act="stg" class="sm">⟳ ${t('refresh_stg')}</button><button data-act="stgCopy" class="sm">📋 ${t('copy')}</button></div>` + srcErr(['stg']);
        if (s) {
          const dests = Object.keys(s), NN = CFG.nodes; let tt = {}; NN.forEach(n => { tt[n] = 0; });
          if (CFG.modern !== false) {   // v1.70: one tile per destination — big numbers, no empty space
            const rows = dests.map(d => { let sum = 0; NN.forEach(n => { const v = s[d][n]; tt[n] += v || 0; sum += v || 0; }); return { d, sum }; });
            const mx = Math.max(1, ...rows.map(r => r.sum));
            o += `<div class="stgt">` + rows.map(r => `<div class="stgc"><div class="stgd">${esc(r.d)}</div><div class="stgn">${fmt(r.sum)}</div><div class="stgb"><b style="width:${Math.round(r.sum / mx * 100)}%"></b></div><div class="stgs">${NN.map(n => { const v = s[r.d][n]; return `<a href="${STG_TANTEI}?nodeId=${n}&searchType=Container&searchId=STG-${esc(r.d)}" target="_blank" rel="noopener"><span>${esc(n)}</span><b>${v == null ? '—' : fmt(v)}</b></a>`; }).join('')}</div></div>`).join('') +
              `<div class="stgc stgtot"><div class="stgd">Total</div><div class="stgn">${fmt(NN.reduce((a, n) => a + tt[n], 0))}</div><div class="stgs">${NN.map(n => `<span><span>${esc(n)}</span><b>${fmt(tt[n])}</b></span>`).join('')}</div></div></div>`;
          } else {
          o += `<div class="card ob"><table><thead><tr><th>${t('destination')}</th>${NN.map(n => `<th class="n">${esc(n)}</th>`).join('')}<th class="n">Total</th></tr></thead><tbody>` +
            dests.map(d => { let sum = 0; NN.forEach(n => { const v = s[d][n]; tt[n] += v || 0; sum += v || 0; });
              const cell = (n, v) => v == null ? '<td class="n mut">—</td>' : `<td class="n"><a href="${STG_TANTEI}?nodeId=${n}&searchType=Container&searchId=STG-${d}" target="_blank" rel="noopener">${fmt(v)}</a></td>`;
              return `<tr><td><b>${d}</b></td>${NN.map(n => cell(n, s[d][n])).join('')}<td class="n"><b>${fmt(sum)}</b></td></tr>`; }).join('') +
            `<tr><td><b>Total</b></td>${NN.map(n => `<td class="n"><b>${fmt(tt[n])}</b></td>`).join('')}<td class="n"><b>${fmt(NN.reduce((a, n) => a + tt[n], 0))}</b></td></tr></tbody></table></div>`;
          }
        } else o += loadingOr(false, '');
      }
      o += `<div class="ttl" style="margin-top:1em">🔗 ${t('process_links')}</div><div class="grid2">` + CFG.nodes.map(wh => { const PL = Object.assign({}, PROCESS_LINKS[wh] || {}, (CFG.pids || {})[wh] || {}); return `<div class="card"><h3>${wh}</h3><div class="chips">` +
        Object.keys(PL).map(n => `<a class="tag ${dirOf(n, '')}" href="${esc(frURL(wh, PL[n], sh.start, sh.end))}" target="_blank" rel="noopener">${esc(dn(n))}</a>`).join('') + '</div></div>'; }).join('') + '</div>';
      return o;
    },

    cpt() {
      if (!CFG.cpt.on) return `<div class="hint">${t('cpt_off')}</div>`;
      const c = DATA.cpt; let o = srcErr(['cpt', 'pickers']);
      if (!c) return o + loadingOr(false, '');
      const now = Date.now(), lim = now + CFG.cpt.windowH * 36e5;
      if (c.pools) o += `<div class="chips"><span class="tag mut" title="${esc(t('cpt_pools_hint'))}">🐂 Rodeo: ${Object.entries(c.pools).map(([k, n]) => `${k} <b class="${n ? 'c-g' : 'c-r'}">${n}</b>`).join(' · ')}</span><a class="vlink" href="${esc(RODEO_EXSD)}" target="_blank" rel="noopener">Rodeo <span class="ext">↗</span></a></div>`;
      const active = c.entries.filter(e => e.cpt > now), win = active.filter(e => e.cpt <= lim), expired = c.entries.filter(e => e.cpt <= now);
      let pend = 0, pick = 0, pall = 0, csx = 0, rtpT = 0, nypT = 0; const dests = {};
      win.forEach(e => { const k = e.dest + '_' + e.cpt; pend += e.units; rtpT += e.rtp || 0; nypT += e.nyp || 0; pick += c.picked[k] || 0; pall += c.palletized[k] || 0; csx += c.csx[k] || 0; dests[e.dest] = 1; });
      const all = pend + pick + pall, gp = all > 0 ? Math.round((pick + pall) / all * 100) : 0, nx = win[0] || active[0];
      o += '<div class="row">';
      o += nx ? `<div class="card kpi cpt ${cdClass((pickBy(nx.cpt) - now) / 60000)}"><div class="l">⏳ ${t('pick_left')} · ${esc(nx.dest)}</div><div class="cd c-${cdClass((pickBy(nx.cpt) - now) / 60000)}" data-cd="${pickBy(nx.cpt)}">${countdown(Math.max(0, pickBy(nx.cpt) - now))}</div><div class="s">${t('pick_by')} ${hm(new Date(pickBy(nx.cpt)))} · CPT ${esc(nx.label)}</div></div>` : kpi(t('next_cpt'), '—', t('no_cpt'));
      o += kpi(t('pending'), fmt(pend), `${t('rtp')} ${fmt(rtpT)} · ${t('nyp')} ${fmt(nypT)}`) + kpi(t('picked'), fmt(pick)) + kpi(t('palletized'), fmt(pall)) + kpi(t('csx'), CFG.cpt.csx ? fmt(csx) : '—') +
        kpi(t('progress'), gp + '%', `${fmt(pick + pall)} / ${fmt(all)}`) + kpi(t('pickers'), fmt(c.pickTotal), Object.keys(dests).length + ' ' + t('destination').toLowerCase());
      o += '</div><div class="grid" style="margin-top:.7em">';
      if (!win.length) o += `<div class="hint">${t('no_cpt')}</div>`;
      win.forEach(e => {
        const k = e.dest + '_' + e.cpt, pb = pickBy(e.cpt), ms = pb - now, min = ms / 60000, cls = cdClass(min), ssd = isSSD(e.dest);
        const pk = c.picked[k] || 0, pl = c.palletized[k] || 0, ld = c.loaded[k] || 0, tot = e.units + pk + pl + ld, done = tot > 0 ? Math.round((pk + pl + ld) / tot * 100) : 0;
        const cs = c.csx[k] || 0, work = cs > 0 ? cs : e.units, eh = effHours(new Date(now), new Date(pb));
        const pits = Math.ceil((eh > 0 ? Math.ceil(work / eh) : 9999) / CFG.cpt.csxPerPit);
        const via = pits <= 3 ? `<span class="c-g">✅ ${t('viable', { n: pits })}</span>` : pits <= 6 ? `<span class="c-y">⚠️ ${t('need_pits', { n: pits })}</span>` : `<span class="c-r">⚠️ ${t('at_risk')} — ${t('need_pits', { n: pits })}</span>`;
        const w = v => tot > 0 ? (v / tot * 100) : 0;
        o += `<div class="card cpt ${cls}"><h3>🏭 ${esc(e.dest)} ${ssd ? '<span class="tag ssd">SSD</span>' : ''}${e.reactive ? `<span class="tag" style="background:rgba(255,69,58,.2);color:var(--r)">${t('reactive')}</span>` : ''}
          ${ms <= 0 ? `<span class="tag" style="background:rgba(255,92,92,.2);color:var(--r)">⛔ ${t('pick_late')}</span>` : min <= CFG.cpt.orange ? `<span class="tag" style="background:rgba(255,69,58,.2);color:var(--r)">🚨 ${t('urgent')}</span>` : ''}</h3>
          <div class="cpt2"><div><div class="cdl">⏳ ${t('pick_left')} · ${hm(new Date(pb))}</div><div class="cd c-${cls}" data-cd="${pb}">${ms > 0 ? countdown(ms) : '00:00:00'}</div></div>
            <div style="text-align:right"><div class="cdl">🚛 CPT · ${t('ready_load')}</div><div class="cd sm2 c-${cdClass((e.cpt - now) / 60000 - CFG.cpt.readyMin)}" data-cd="${e.cpt}">${countdown(e.cpt - now)}</div><div class="sm mut">${esc(e.label)}</div></div></div>
          <div class="pipe"><i style="width:${w(ld)}%;background:#5e5ce6"></i><i style="width:${w(pl)}%;background:var(--ob)"></i><i style="width:${w(pk)}%;background:var(--g)"></i><i style="width:${w(e.units)}%;background:var(--o)"></i></div>
          <div class="sm">⏳ ${fmt(e.units)} → ✅ ${fmt(pk)} → 📦 ${fmt(pl)} → 🚛 ${fmt(ld)}</div><div class="sm"><span class="tag rtp">${t('rtp')} ${fmt(e.rtp || 0)}</span> <span class="tag nyp">${t('nyp')} ${fmt(e.nyp || 0)}</span></div>
          <div class="sm" style="margin-top:.35em">${via} · ${eh.toFixed(1)} ${t('eff_hours')}</div>
          <div class="sm mut">${t('csx')} ${CFG.cpt.csx ? fmt(cs) : '—'} · ~${CFG.cpt.unitsPerPallet > 0 ? Math.ceil(e.units / CFG.cpt.unitsPerPallet) : '?'} ${t('pallets').toLowerCase()} · ${done}% · 👷 ${c.pickers[e.dest.replace(' (R)', '')] || 0}</div></div>`;
      });
      o += '</div>' + cptAuditCard(c) + '<!--PICKERS-->' + cptRulesCard();
      const later = active.filter(e => e.cpt > lim);
      if (later.length) o += `<div class="ttl" style="margin-top:.8em">🕒 ${t('cpt_later', { h: CFG.cpt.windowH })} (${later.length})</div><div class="card"><table><thead><tr><th>${t('destination')}</th><th>CPT</th><th class="n">${t('rtp')}</th><th class="n">${t('nyp')}</th><th class="n">${t('pending')}</th></tr></thead><tbody>` +
        later.map(e => `<tr><td><b>${esc(e.dest)}</b>${e.reactive ? ` <span class="tag" style="background:rgba(255,69,58,.2);color:var(--r)">${t('reactive')}</span>` : ''}</td><td>${esc(e.label)}</td><td class="n">${fmt(e.rtp || 0)}</td><td class="n">${fmt(e.nyp || 0)}</td><td class="n"><b>${fmt(e.units)}</b></td></tr>`).join('') + '</tbody></table></div>';
      if (expired.length) o += `<details style="margin-top:.8em"><summary class="mut">${t('expired')} (${expired.length})</summary><table><tbody>` +
        expired.map(e => `<tr><td>${esc(e.dest)}</td><td>${esc(e.label)}</td><td class="n">${fmt(e.units)} ${t('pending').toLowerCase()}</td></tr>`).join('') + '</tbody></table></details>';
      return o;
    },

    plan(sh) {
      const p = getPlan(sh), rows = planRows(sh);
      let o = `<div class="ttl">🎯 ${t('tab_plan')} <span class="tag mut">${esc(shiftLabel(sh))}</span></div><div class="hint">${t('plan_hint')} ${t('wp_type_hint')} ${wpFor(sh) ? `<span class="tag mut">📅 ${esc(wpFor(sh).plan.week)}</span>` : `<button data-act="tab" data-v="week" class="sm">📅 ${t('wp_upload')}</button>`}</div>`;
      o += `<div class="card"><table><thead><tr><th>${t('flow')}</th><th>${t('node')}</th><th class="n">${t('target')}</th><th class="n">${t('wp_plan_rate')}</th><th class="n">${t('wp_needed_hc')}</th><th class="n">${t('actual')}</th><th>%</th><th class="n">${t('expected')}</th><th class="n">${t('vs_expected')}</th><th class="n">${t('req_rate')}</th><th class="n">${t('hc_needed')}</th><th></th></tr></thead><tbody>` +
        rows.map(r => { const q = r.pace; return `<tr><td><span class="tag ${r.dir}">${r.dir.toUpperCase()}</span> <b>${esc(r.label)}</b> <span class="mut sm">${r.unit === 'cases' ? t('cases') : t('units')}</span></td><td>${r.wh}</td>
          <td class="n"><input class="tg" type="number" min="0" data-inp="${r.custom != null ? 'planC' : 'planT'}" data-id="${r.custom != null ? r.custom : r.id}" value="${r.target != null ? Math.round(r.target) : ''}" placeholder="${r.wp && r.wp.vol != null ? Math.round(r.wp.vol) : ''}">${r.src ? `<div class="src">${r.src === 'plan' ? t('wp_from') : t('wp_manual')}</div>` : ''}</td>
          <td class="n">${r.wp ? fmt(r.wp.rate, 1) : '—'}</td><td class="n">${r.wp ? fmt(r.wp.hc) : '—'}</td><td class="n">${fmt(r.actual)}</td><td style="min-width:7em">${q ? pctPill(q.pct) + pctBar(q.pct) : '—'}</td><td class="n">${q ? fmt(q.expected) : '—'}</td>
          <td class="n">${q ? `<span class="c-${pctCls(q.pctExp)}">${fmtD(q.delta)} (${fmtPct(q.pctExp)})</span>` : '—'}</td><td class="n">${q && q.req != null ? fmt(q.req) : '—'}</td><td class="n">${q && q.hc != null ? q.hc : '—'}</td>
          <td>${r.custom != null ? `<button data-act="planDel" data-v="${r.custom}" class="sm">✕</button>` : ''}</td></tr>`; }).join('') + '</tbody></table></div>';
      const names = []; CFG.nodes.forEach(wh => Object.keys((DATA.ppr[wh] || {}).items || {}).forEach(n => names.push(n)));
      o += `<div class="card" style="margin-top:.7em"><h3>➕ ${t('add_row')}</h3><div class="chips"><select id="tcc-addwh">${CFG.nodes.map(n => `<option>${n}</option>`).join('')}</select>
        <input id="tcc-addname" list="tcc-procs" placeholder="${t('process')}" style="min-width:18em"><datalist id="tcc-procs">${[...new Set(names)].sort().map(n => `<option value="${esc(n)}">`).join('')}</datalist>
        <input id="tcc-addtg" type="number" min="0" placeholder="${t('target')}" class="tg"><button data-act="planAdd">${t('add_row')}</button></div></div>`;
      o += `<div class="grid2" style="margin-top:.7em"><div class="card"><h3>👥 ${t('hc_plan')}</h3><label><span class="tag ib">IB</span><input type="number" min="0" class="tg" data-inp="planHC" data-id="ib" value="${esc(p.hc.ib !== '' && p.hc.ib != null ? p.hc.ib : (hcPlan(sh).ibWp != null ? Math.round(hcPlan(sh).ibWp) : ''))}" placeholder="${hcPlan(sh).ibWp != null ? Math.round(hcPlan(sh).ibWp) : ''}"></label>
        <label><span class="tag ob">OB</span><input type="number" min="0" class="tg" data-inp="planHC" data-id="ob" value="${esc(p.hc.ob !== '' && p.hc.ob != null ? p.hc.ob : (hcPlan(sh).obWp != null ? Math.round(hcPlan(sh).obWp) : ''))}" placeholder="${hcPlan(sh).obWp != null ? Math.round(hcPlan(sh).obWp) : ''}"></label></div>
        <div class="card"><h3>📝 ${t('notes')}</h3><textarea data-inp="planNotes">${esc(p.notes)}</textarea></div></div>`;
      return o;
    },

    eos(sh) {
      if (!UI.eosKey) snapshot(sh);
      const idx = store.get('eos_index', []), key = UI.eosKey && idx.includes(UI.eosKey) ? UI.eosKey : sh.key, s = store.get('eos_' + key, null);
      let o = `<div class="chips"><select data-inp="eosKey">${[sh.key].concat(idx.filter(k => k !== sh.key)).map(k => `<option value="${k}"${k === key ? ' selected' : ''}>${k.replace('D_', t('day') + ' ').replace('N_', t('night') + ' ')}</option>`).join('')}</select>
        <button data-act="ratesPNG">🖼 ${t('dl_png')}</button><button data-act="ratesCopy">📋 ${t('copy_img')}</button><button data-act="copySlack" data-v="en">📋 ${t('copy_slack_en')}</button><button data-act="copySlack" data-v="es">📋 ${t('copy_slack_es')}</button><button data-act="eosCSV">⬇ ${t('download_csv')}</button></div><div class="hint">${t('snapshot_note')}</div>`;
      if (!s) return o + loadingOr(false, '');
      const tg = s.plan.filter(r => r.target), met = tg.filter(r => r.actual >= r.target).length;
      o += `<div class="ttl">🏁 ${t('summary')} <span class="tag mut">${esc(key)}</span> <span class="tag mut">${t('updated')} ${hm(new Date(s.ts))}</span>${s.week ? ` <span class="tag mut">📅 ${esc(s.week)}</span>` : ''} ${tg.length ? `<span class="pill p-${pctCls(tg.length ? met / tg.length * 100 : null)}">${t('met_count', { a: met, b: tg.length })}</span>` : ''}</div>`;
      o += `<div class="card"><table><thead><tr><th>${t('flow')}</th><th>${t('node')}</th><th class="n">${t('target')}</th><th class="n">${t('actual')}</th><th>%</th><th>${t('status')}</th></tr></thead><tbody>` +
        s.plan.map(r => `<tr><td><span class="tag ${r.dir}">${r.dir.toUpperCase()}</span> ${esc(r.label)}</td><td>${r.wh}</td><td class="n">${fmt(r.target)}</td><td class="n">${fmt(r.actual)}</td><td>${r.target ? pctPill(r.pct) : '—'}</td>
          <td>${r.target ? (r.actual >= r.target ? `<b class="c-g">✔ ${t('met')}</b>` : `<b class="c-r">✘ ${t('not_met')}</b>`) : '<span class="mut">—</span>'}</td></tr>`).join('') + '</tbody></table></div>';
      const a = s.att || {};
      o += `<div class="ttl" style="margin-top:.8em">👥 ${t('attendance')}</div><div class="row">` + kpi(t('clocked_in'), fmt(a.clocked), `<b class="c-ib">IB</b> <span>${fmt(a.ib)}</span> · <b class="c-ob">OB</b> <span>${fmt(a.ob)}</span>`) +
        kpi(t('hc_plan'), `<span class="c-ib">${esc(s.hc && s.hc.ib || '—')}</span> / <span class="c-ob">${esc(s.hc && s.hc.ob || '—')}</span>`, 'IB / OB') + kpi(t('late'), fmt(a.late), '', '', 'c-o') + kpi(t('no_checkin'), fmt(a.none), '', '', 'c-r') + '</div>';
      o += `<div class="ttl" style="margin-top:.8em">📈 ${t('rates')}</div><div class="grid2">`;
      Object.keys(s.rates || {}).forEach(wh => { const r = s.rates[wh];
        ['ib', 'ob'].forEach(d => { o += `<div class="card ${d}"><h3><span class="c-${d}">${wh} · ${t(d)}</span>${d === 'ob' && r.prod && r.prod.DA ? pctPill(r.prod.DA.pct) : ''}</h3><table><tbody>` +
          r[d].map(x => `<tr><td>${esc(x.name)}</td><td class="n">${fmt(x.vol)}</td><td class="n">${fmt(x.rate, 1)}</td><td>${x.plan ? pctPill(x.pct) : '<span class="mut">—</span>'}</td></tr>`).join('') + '</tbody></table></div>'; }); });
      o += `</div><div class="ttl" style="margin-top:.8em">🏆 ${t('top3')}</div><div class="grid2">` + Object.keys(s.top || {}).map(bl => `<div class="card"><h3>${esc(bl)}</h3>` +
        s.top[bl].filter(p => p.list.length).map(p => `<div class="sm" style="margin:.35em 0"><span class="tag ${p.dir}">${esc(p.name)}</span> ` + p.list.map((e, i) => `${medal(i)} ${esc(fmtName(e.name) || e.id)} <span class="mut">(${esc(e.login || e.id)})</span> <b>${fmt(e.rate, 1)}</b>`).join(' · ') + '</div>').join('') + '</div>').join('') + '</div>';
      if (s.notes) o += `<div class="card" style="margin-top:.8em"><h3>📝 ${t('notes')}</h3><div style="white-space:pre-wrap">${esc(s.notes)}</div></div>`;
      return o;
    },

    links(sh) {
      const dot = u => { const s = LINKSTAT[u]; if (!s) return ''; const c = s.s === 'ok' ? 'var(--g)' : s.s === 'login' ? 'var(--y)' : s.s === 'checking' ? '#777' : 'var(--r)';
        const l = s.s === 'ok' ? t('reachable') : s.s === 'login' ? t('needs_login') : s.s === 'checking' ? t('checking') : t('failed'); return `<span class="dot" style="background:${c}" title="${esc(l + ' ' + (s.code || ''))}"></span>`; };
      return `<div class="chips"><button data-act="checkLinks">🩺 ${t('check_links')}</button><span class="hint" style="margin:0">${t('link_note')}</span>
        <span class="tag mut"><span class="dot" style="background:var(--g)"></span>${t('reachable')} <span class="dot" style="background:var(--y);margin-left:.5em"></span>${t('needs_login')} <span class="dot" style="background:var(--r);margin-left:.5em"></span>${t('failed')}</span></div>
        <div class="grid">` + getLinks(sh).map(g => `<div class="card"><h3>${esc(g.g)}</h3>` + g.items.map(([n, u]) => `<div class="tp">${dot(u)}<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>
        ${LINKSTAT[u] && LINKSTAT[u].code ? `<span class="rt mut sm">${esc(LINKSTAT[u].code)}</span>` : ''}</div>`).join('') + '</div>').join('') + '</div>';
    },

    sources() {
      const rows = Object.entries(SRC).filter(([k, x]) => !(OPTIONAL_SRC(k) && !x.ok)).sort((a, b) => (a[1].ok - b[1].ok) || a[1].label.localeCompare(b[1].label));
      return `<div class="hint" style="margin-top:0">🩺 ${t('src_explain')}</div><div class="chips"><button data-act="retest">⟳ ${t('retest')}</button><span class="hint" style="margin:0">v${VERSION} · ${t('created_by')} ${AUTHOR} · ${t('refresh_every')}: ${CFG.refreshMin}</span></div>
        <div class="card"><table><thead><tr><th>${t('status')}</th><th>${t('source')}</th><th>${t('last_ok')}</th><th class="n">${t('time_ms')}</th><th>${t('error')}</th><th></th></tr></thead><tbody>` +
        rows.map(([, s]) => `<tr><td>${s.ok ? `<b class="c-g">● ${t('ok')}</b>` : `<b class="c-r">● ${t('failed')}</b>`}</td><td>${esc(s.label)}</td><td>${s.ts ? hms(new Date(s.ts)) : '—'}</td><td class="n">${fmt(s.ms)} ms</td>
          <td class="sm c-r">${esc(s.err)}</td><td>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${t('open')}</a>` : ''}</td></tr>`).join('') + '</tbody></table></div>';
    },
  };


  RENDER.week = function (sh) {
    const idx = wpIndex(), cur = wpFor(sh);
    const selId = UI.wpSel && idx.some(x => x.id === UI.wpSel) ? UI.wpSel : (cur ? cur.plan.id : (idx[0] && idx[0].id));
    const plan = selId ? wpLoad(selId) : null;
    let o = `<div class="drop" data-drop="1" data-act="wpPick">📤 <b>${t('wp_upload')}</b><br><span class="sm">${t('wp_drop')}</span></div>
      <input type="file" id="tcc-wpfile" accept=".pdf,.xlsx,.xls,.xlsm,.csv,.json" style="display:none">`;
    if (UI.wpErr) o += `<div class="err">${esc(UI.wpErr)}</div>`;
    if (!plan) return o + `<div class="hint" style="margin-top:.8em">${t('wp_none')}</div>`;
    const curId = cur ? cur.plan.id : '';
    o += `<div class="chips" style="margin-top:.7em"><span class="mut">${t('saved_weeks')}:</span>${idx.map(x => `<button data-act="wpWeek" data-v="${esc(x.id)}" class="${x.id === selId ? 'on' : ''}" title="${esc(x.file)}">📅 <b>${esc(x.week)}</b> <span class="sm">${esc(String(x.from).slice(7))} → ${esc(String(x.to).slice(7))}</span>${x.id === curId ? ` <span class="pill p-g sm" style="min-width:auto">${t('active_now')}</span>` : ''}</button>`).join('')}</div>
      <div class="ttl" style="margin-top:.4em">📅 ${esc(plan.week)} <span class="tag mut">${esc((plan.cols[0] || {}).date || '')} → ${esc((plan.cols[plan.cols.length - 1] || {}).date || '')}</span></div><div class="chips">
      <span class="tag mut">${t('wp_file')}: ${esc(plan.file)}</span><span class="tag mut">${t('wp_loaded')}: ${esc(iso(new Date(plan.ts)) + ' ' + hm(new Date(plan.ts)))}</span>
      <button data-act="wpExport">⬇ ${t('wp_export')}</button><button data-act="wpDelete" data-v="${esc(plan.id)}">🗑 ${t('wp_delete')}</button></div>`;
    // check
    o += `<div class="card" style="margin-top:.4em"><h3>✅ ${t('wp_check')}</h3>` + wpChecks(plan).map(c => `<div class="tp"><span class="${c.ok ? 'c-g' : c.warn ? 'c-y' : 'c-r'}">${c.ok ? '✔' : c.warn ? '⚠' : '✘'}</span> <span>${esc(c.txt)}</span></div>`).join('') + '</div>';
    // this shift
    const j = plan.cols.findIndex(c => c.key === sh.key), wp = j >= 0 ? { plan, j } : null;
    if (wp) {
      const hc = plan.sections.HEADCOUNT, hv = n => { const r = wpRow(hc, [n]); return r ? r[j] : null; };
      const att = DATA.roster ? attCounts(attModel(sh).list) : null;
      o += `<div class="ttl" style="margin-top:.8em">📌 ${t('wp_this_shift')} <span class="tag mut">${esc(shiftLabel(sh))}</span></div><div class="row">` +
        kpi(t('wp_hc_vs'), `${fmt(hv('Total HC (TLC1)'))} <span class="sm mut">/ ${att ? att.clocked : '—'}</span>`, `TLC1 + QYY7: ${fmt(hv('Total HC (TLC1 + QYY7)'))} · QYY7: ${fmt(hv('Total HC (QYY7)'))}`) +
        kpi(t('attendance'), fmtPct(hv('Attendance')), `VET ${fmt(hv('Voluntary Extra Time (VET)'))} · ${t('hours')} ${fmt(hv('Shift Hours'), 1)}`) +
        kpi(t('wp_hours'), fmt(hv('Total Hours (TLC1)')), 'TLC1 · QYY7 ' + fmt(hv('Total Hours (QYY7)'))) + '</div>';
      const secs = Object.keys(plan.sections).filter(k => k !== 'HEADCOUNT' && !/\|Total/.test(k));
      o += `<div class="card" style="margin-top:.7em"><table><thead><tr><th>${t('wp_section')}</th><th class="n">${t('target')}</th><th class="n">${t('actual')}</th><th>%</th><th class="n">${t('wp_plan_rate')}</th><th class="n">${t('wp_act_rate')}</th><th>${t('pct_plan')}</th><th class="n">${t('wp_needed_hc')}</th><th class="n">${t('wp_avail_hc')}</th><th class="n">${t('wp_hours')}</th></tr></thead><tbody>` +
        secs.map(k => {
          const s = plan.sections[k], i = wpSecInfo(wp, k), f = CFG.flows.find(x => (CFG.planMap[x.id] || {}).sec === k);
          const pr = f ? planRows(sh).find(r => r.id === f.id) : null, vol = f ? wpV(wp, k, CFG.planMap[f.id].vol || []) : null;
          const act = pr ? pr.actual : null, ar = pr && pr.uph ? pr.uph : null, pct = vol && act != null ? act / vol * 100 : null, rp = i.rate && ar ? ar / i.rate * 100 : null;
          return `<tr><td><span class="tag ${s.dir || 'mut'}">${esc(s.node)}</span> <b>${esc(s.name)}</b>${f ? ` <span class="src">${esc(f.label)}</span>` : ''}</td><td class="n">${fmt(vol)}</td><td class="n">${fmt(act)}</td><td>${pct != null ? pctPill(pct) : '—'}</td>
            <td class="n">${fmt(i.rate, 1)}</td><td class="n">${fmt(ar, 1)}</td><td>${rp != null ? pctPill(rp) : '—'}</td><td class="n">${fmt(i.hc)}</td><td class="n">${fmt(i.avail)}</td><td class="n">${fmt(i.hrs)}</td></tr>`;
        }).join('') + '</tbody></table></div>';
    }
    // week grid
    const hdr = plan.cols.map((c, k) => `<th class="n pick ${k === j ? 'cur' : ''}" data-act="pickShift" data-v="${c.type}|${esc(c.date || '')}" title="${t('click_shift')}">${esc((c.date || '').slice(5))}<br>${c.type === 'day' ? '☀' : '🌙'}</th>`).join('');
    const line = (lab, arr, d) => arr ? `<tr><td>${d ? `<span class="tag ${d}">${d.toUpperCase()}</span> ` : ''}${esc(lab)}</td>${arr.map((v, k) => `<td class="n ${k === j ? 'cur' : ''}">${fmt(v, v != null && Math.abs(v) < 20 && v % 1 ? 1 : 0)}</td>`).join('')}</tr>` : '';
    let g = '';
    const hc = plan.sections.HEADCOUNT;
    if (hc) ['Total HC (TLC1 + QYY7)', 'Total HC (TLC1)', 'Total HC (QYY7)', 'Shift Hours'].forEach(n => { g += line(n, wpRow(hc, [n])); });
    CFG.flows.forEach(f => { const m = CFG.planMap[f.id]; if (!m || !plan.sections[m.sec]) return; g += line(f.label + ' · ' + t('target'), wpRow(plan.sections[m.sec], m.vol || []), f.dir); g += line(f.label + ' · ' + t('wp_needed_hc'), wpRow(plan.sections[m.sec], WP_HC), f.dir); });
    ['TLC1|Total', 'QYY7|Total'].forEach(k => { const s = plan.sections[k]; if (s) g += line(s.node + ' · Throughput', wpRow(s, ['Throughput'])); });
    o += `<div class="ttl" style="margin-top:.9em">🗓️ ${t('wp_week_view')} ${esc(plan.week)} <span class="hint" style="margin:0">${t('click_shift')}</span></div><div class="card"><table class="wk"><thead><tr><th></th>${hdr}</tr></thead><tbody>${g}</tbody></table></div>`;
    // all rows
    o += `<details style="margin-top:.8em"><summary class="mut">${t('wp_all_rows')}</summary>` + Object.keys(plan.sections).map(k => {
      const s = plan.sections[k];
      return `<div class="card" style="margin-top:.5em"><h3>${esc(k)}</h3><table class="wk"><thead><tr><th></th>${hdr}</tr></thead><tbody>` +
        Object.keys(s.rows).map(r => line(r, s.rows[r])).join('') +
        Object.keys(s.daily).map(r => `<tr><td>${esc(r)} <span class="src">${t('wp_daily')}</span></td>${s.daily[r].map(v => `<td class="n" colspan="2">${fmt(v)}</td>`).join('')}</tr>`).join('') + '</tbody></table></div>';
    }).join('') + '</details>';
    return o;
  };


  /* =====================================================================
   * 13b. CHARTS (plain SVG — no library, very fast)
   * ===================================================================== */
  let C_IB = '#FFB870', C_OB = '#7CC4FF', RAW_IB = '#FFB870', RAW_OB = '#7CC4FF';
  const C_G = '#32d74b', C_Y = '#ffd60a', C_R = '#ff453a', C_MUT = '#99a2b3', C_TGT = '#ffffff';
  const clsColor = c => c === 'g' ? C_G : c === 'y' ? C_Y : c === 'r' ? C_R : '#555';
  function niceMax(v) { if (!v || v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
  const fmtK = v => { v = Number(v) || 0; const a = Math.abs(v); return a >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : a >= 1e4 ? Math.round(v / 1e3) + 'k' : a >= 1e3 ? (v / 1e3).toFixed(1) + 'k' : String(Math.round(v * 10) / 10); };
  const lgd = items => `<div class="lgd">${items.map(i => `<span><i style="background:${i.c};${i.dash ? 'height:0;border-top:2px dashed ' + i.c + ';background:none' : ''}"></i>${esc(i.l)}</span>`).join('')}</div>`;
  const svgTxt = (x, y, s, o) => `<text x="${x.toFixed ? x.toFixed(1) : x}" y="${y.toFixed ? y.toFixed(1) : y}" font-size="${(o && o.fs) || 11}" fill="${(o && o.c) || C_MUT}" text-anchor="${(o && o.a) || 'middle'}" ${o && o.w ? 'font-weight="700"' : ''}${o && o.h ? ' stroke="var(--card,#161a22)" stroke-width="3.2" stroke-linejoin="round" paint-order="stroke"' : ''}>${esc(s)}</text>`;
  // v1.38: place chart labels so they never cover each other (moves a label up / down / sideways until it is free)
  function layLabels(items, W, H, obs) {
    const placed = (obs || []).slice(), out = [];
    const tw = (s, fs) => [...String(s)].reduce((a, ch) => a + (/[\u2E80-\uFFFF]/.test(ch) || ch.length > 1 ? fs * 1.1 : /[0-9]/.test(ch) ? fs * 0.6 : /[ .,:]/.test(ch) ? fs * 0.32 : fs * 0.62), 0) + 4;
    const box = (it, x, y) => { const fs = it.fs || 11, w = tw(it.s, fs), x0 = it.a === 'end' ? x - w : it.a === 'start' ? x : x - w / 2; return [x0, y - fs * 0.9, x0 + w, y + fs * 0.28]; };
    const hit = b => placed.some(p => b[0] < p[2] && b[2] > p[0] && b[1] < p[3] && b[3] > p[1]);
    items.filter(it => it && it.s != null && it.s !== '').map((it, i) => Object.assign({ i }, it)).sort((a, b) => (b.pri || 0) - (a.pri || 0) || a.i - b.i).forEach(it => {
      const fs = it.fs || 11, dy = fs + 2, c = [[it.x, it.y]];
      if (!it.fixed) { for (let k = 1; k <= 5; k++) c.push([it.x, it.y - k * dy], [it.x, it.y + k * dy]); for (let k = 1; k <= 4; k++) c.push([it.x + (it.a === 'start' ? 1 : -1) * k * 48, it.y]); (it.alt || []).forEach(p => c.push(p)); }
      let best = null;
      for (const [x0, y] of c) {
        if (y - fs < 1 || y > H - 1) continue; let x = x0, b = box(it, x, y);
        if (b[0] < 1) { x += 1 - b[0]; b = box(it, x, y); } if (b[2] > W - 1) { x -= b[2] - W + 1; b = box(it, x, y); }
        if (!hit(b)) { best = [x, y, b]; break; }
      }
      if (!best) { const b = box(it, it.x, it.y); best = [it.x, it.y, b]; }
      placed.push(best[2]); out.push(svgTxt(best[0], best[1], it.s, Object.assign({}, it, { h: it.h !== 0 ? 1 : 0 })));
    });
    return out.join('');
  }

  function lineChart(o) {
    const W = 640, H = o.h || CHART_H || 250, L = 50, R = 18, Tp = 24, B = 28, iw = W - L - R, ih = H - Tp - B;
    const xm = o.xMin, xM = o.xMax > o.xMin ? o.xMax : o.xMin + 1;
    let ym = o.yMin0 || 0; o.series.forEach(s => s.pts.forEach(p => { if (p[1] > ym) ym = p[1]; })); (o.hlines || []).forEach(h => { if (h.y > ym) ym = h.y; });
    const yM = o.yMax || niceMax(ym * 1.08);
    const X = x => L + (x - xm) / (xM - xm) * iw, Y = y => Tp + ih - clamp(y / yM, 0, 1.02) * ih;
    let g = '';
    (o.bands || []).forEach(b => { const a = X(Math.max(b[0], xm)), z = X(Math.min(b[1], xM)); if (z > a) g += `<rect x="${a.toFixed(1)}" y="${Tp}" width="${(z - a).toFixed(1)}" height="${ih}" fill="rgba(255,255,255,.04)"/>`; });
    for (let i = 0; i <= 4; i++) { const v = yM * i / 4, y = Y(v); g += `<line x1="${L}" x2="${W - R}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,.08)"/>` + svgTxt(L - 6, y + 4, (o.yFmt || fmtK)(v), { a: 'end' }); }
    (o.xTicks || []).forEach(tk => { const x = X(tk.x); g += svgTxt(x, H - 9, tk.label); });
    const LB = [];
    if (o.now && o.now > xm && o.now < xM) { const x = X(o.now), hl = Math.max(0, (xM - o.now) / 36e5); g += `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${Tp}" y2="${Tp + ih}" stroke="#a78bfa" stroke-width="1.6" stroke-dasharray="3 3"/>`;
      LB.push({ x, y: Tp - 3, s: '▼ ' + t('now') + ' ' + hm(new Date(o.now)) + ' · ' + (hl >= 1 ? hl.toFixed(1) + ' h' : Math.round(hl * 60) + ' min') + ' ' + t('left_s'), a: x > W * 0.7 ? 'end' : x < W * 0.3 ? 'start' : 'middle', c: '#a78bfa', w: 1, fs: 11, pri: 6, h: 0 }); }
    (o.hlines || []).forEach(h => { const y = Y(h.y), left = h.dash === '3 3'; g += `<line x1="${L}" x2="${W - R}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${h.c}" stroke-width="1.6" stroke-dasharray="${h.dash || '7 4'}"/>`;
      LB.push({ x: left ? L + 4 : W - R - 2, y: left ? y + 13 : y - 5, s: h.l, a: left ? 'start' : 'end', c: h.c, w: 1, pri: left ? 1 : 3, alt: left ? [[L + 4, y - 4]] : [[L + 60, y - 5, ]] }); });
    o.series.forEach(s => {
      if (!s.pts.length) return;
      const d = s.pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
      if (s.area) g += `<path d="${d} L${X(s.pts[s.pts.length - 1][0]).toFixed(1)} ${Y(0).toFixed(1)} L${X(s.pts[0][0]).toFixed(1)} ${Y(0).toFixed(1)} Z" fill="${s.c}" opacity=".13"/>`;
      g += `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.w || 2.6}" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>`;
      if (s.dots) s.pts.forEach(p => { g += `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3.6" fill="${p[2] || s.c}" stroke="#0e1016" stroke-width="1"><title>${esc(s.l)}: ${(o.yFmt || fmtK)(p[1])}${o.xFmt ? ' · ' + o.xFmt(p[0]) : ''}</title></circle>`; });
      if (s.endLabel) { const p = s.pts[s.pts.length - 1]; LB.push({ x: Math.min(X(p[0]) + 4, W - R - 2), y: Y(p[1]) - 8, s: (o.yFmt || fmtK)(p[1]), a: X(p[0]) > W - 80 ? 'end' : 'start', c: s.c, w: 1, fs: 12, pri: 5 }); }
    });
    g += layLabels(LB, W, H - B + 6);
    return `<svg viewBox="0 0 ${W} ${H}" class="chart">${g}</svg>` + lgd(o.series.filter(s => s.l).map(s => ({ l: s.l, c: s.c, dash: !!s.dash })).concat((o.hlines || []).filter(h => h.l).map(h => ({ l: h.l, c: h.c, dash: true }))));
  }
  function barChart(o) {  // o.bars: [{l, v, c, tip}]
    const W = 640, H = o.h || CHART_H || 240, L = 50, R = 14, Tp = 16, B = 30, iw = W - L - R, ih = H - Tp - B, n = Math.max(1, o.bars.length);
    let ym = 0; o.bars.forEach(b => { if (b.v > ym) ym = b.v; }); (o.hlines || []).forEach(h => { if (h.y > ym) ym = h.y; });
    const yM = niceMax(ym * 1.1), Y = y => Tp + ih - clamp(y / yM, 0, 1.02) * ih, bw = iw / Math.max(n, o.minSlots || 6);
    let g = ''; const LB = [];
    for (let i = 0; i <= 4; i++) { const v = yM * i / 4, y = Y(v); g += `<line x1="${L}" x2="${W - R}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,.08)"/>` + svgTxt(L - 6, y + 4, (o.yFmt || fmtK)(v), { a: 'end' }); }
    o.bars.forEach((b, i) => {
      const x = L + i * bw + bw * 0.14, w = bw * 0.72, y = Y(b.v || 0), h = Tp + ih - y;
      g += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" rx="4" fill="${b.c}" ${b.op ? `opacity="${b.op}"` : ''}><title>${esc(b.tip || (b.l + ': ' + fmt(b.v, 1)))}</title></rect>`;
      if (b.v != null && n <= 16) LB.push({ x: x + w / 2, y: y - 4, s: (o.yFmt || fmtK)(b.v), c: 'var(--tx,#eef1f6)', fs: n > 12 ? 9.5 : 10.5, pri: 5, fixed: true });
      g += svgTxt(x + w / 2, H - 10, b.l, { fs: n > 12 ? 9.5 : 11 });
    });
    (o.hlines || []).forEach(h => { const y = Y(h.y); g += `<line x1="${L}" x2="${W - R}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${h.c}" stroke-width="1.8" stroke-dasharray="7 4"/>`;
      LB.push({ x: W - R - 2, y: y - 5, s: h.l, a: 'end', c: h.c, w: 1, pri: 3, alt: [[L + 4, y - 5], [W - R - 2, Tp + 9], [L + 4, Tp + 9]] }); });
    const bobs = o.bars.map((b, i) => { const x = L + i * bw + bw * 0.14, w = bw * 0.72, y = Y(b.v || 0); return [x, y + 2, x + w, Tp + ih]; });
    g += layLabels(LB.filter(l => l.fixed), W, H) + layLabels(LB.filter(l => !l.fixed), W, H, LB.filter(l => l.fixed).map(l => { const ww = String(l.s).length * l.fs * 0.6 + 4; return [l.x - ww / 2, l.y - l.fs * 0.9, l.x + ww / 2, l.y + 3]; }).concat(bobs));
    return `<svg viewBox="0 0 ${W} ${H}" class="chart">${g}</svg>` + (o.legend ? lgd(o.legend) : '');
  }
  function hbarChart(o) {  // o.rows: [{l, v(pct), dir}]
    const rows = o.rows, rh = 22, W = 640, L = 170, R = 56, Tp = 18, H = Tp + rows.length * rh + 22, iw = W - L - R;
    const xM = Math.max(120, Math.ceil(Math.max(0, ...rows.map(r => r.v || 0)) / 10) * 10), X = v => L + clamp(v / xM, 0, 1) * iw;
    let g = '';
    [0, 50, 100].concat(xM > 120 ? [xM] : [120]).forEach(v => { g += svgTxt(X(v), H - 6, v + '%'); });
    rows.forEach((r, i) => {
      const y = Tp + i * rh, c = pctCls(r.v);
      g += `<rect x="4" y="${y + 4}" width="5" height="${rh - 8}" rx="2" fill="${r.dir === 'ib' ? C_IB : r.dir === 'ob' ? C_OB : '#666'}"/>` + svgTxt(14, y + rh / 2 + 4, r.l.length > 24 ? r.l.slice(0, 23) + '…' : r.l, { a: 'start', c: '#eef1f6' });
      g += `<rect x="${L}" y="${y + 4}" width="${iw}" height="${rh - 8}" rx="4" fill="rgba(255,255,255,.05)"/>`;
      g += `<rect x="${L}" y="${y + 4}" width="${Math.max(0, X(r.v || 0) - L).toFixed(1)}" height="${rh - 8}" rx="4" fill="${clsColor(c)}"><title>${esc(r.l)}: ${fmtPct(r.v)}</title></rect>`;
      g += svgTxt(W - R + 6, y + rh / 2 + 4, fmtPct(r.v), { a: 'start', c: clsColor(c), w: 1 });
    });
    [[100, C_TGT, t('goal') + ' 100%'], [CFG.green, C_G, CFG.green + '%'], [CFG.yellow, C_Y, CFG.yellow + '%']].forEach(([v, c, l], k) => {
      const x = X(v); g += `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${Tp - 4}" y2="${Tp + rows.length * rh}" stroke="${c}" stroke-width="${k ? 1 : 1.8}" stroke-dasharray="${k ? '3 3' : '7 4'}" opacity="${k ? .7 : 1}"/>` + (k ? '' : svgTxt(x, Tp - 7, l, { c, w: 1 }));
    });
    return `<svg viewBox="0 0 ${W} ${H}" class="chart">${g}</svg>`;
  }
  function donut(o) {  // o.seg: [{l, v, c}]
    const S = 220, r = 80, cx = S / 2, cy = S / 2, tot = o.seg.reduce((a, s) => a + (s.v || 0), 0);
    let a0 = -Math.PI / 2, g = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="30"/>`;
    if (tot > 0) o.seg.forEach(s => {
      if (!s.v) return; const a1 = a0 + s.v / tot * Math.PI * 2 - 0.0001, big = a1 - a0 > Math.PI ? 1 : 0;
      g += `<path d="M${(cx + r * Math.cos(a0)).toFixed(2)} ${(cy + r * Math.sin(a0)).toFixed(2)} A${r} ${r} 0 ${big} 1 ${(cx + r * Math.cos(a1)).toFixed(2)} ${(cy + r * Math.sin(a1)).toFixed(2)}" fill="none" stroke="${s.c}" stroke-width="30"><title>${esc(s.l)}: ${s.v} (${Math.round(s.v / tot * 100)}%)</title></path>`;
      a0 = a1;
    });
    g += svgTxt(cx, cy + 4, o.center != null ? String(o.center) : String(tot), { fs: 30, c: '#eef1f6', w: 1 }) + svgTxt(cx, cy + 24, o.sub || '', { fs: 12 });
    return `<svg viewBox="0 0 ${S} ${S}" class="chart" style="max-width:15em;margin:auto">${g}</svg>` + lgd(o.seg.map(s => ({ l: s.l + ' ' + (s.v || 0) + (tot ? ' (' + Math.round((s.v || 0) / tot * 100) + '%)' : ''), c: s.c })));
  }
  function gauge(v, label, dir) {
    // v1.16: zones show what the colors mean (red < yellow < green), white marker = GOAL (100%), glowing arc = where we are NOW
    const cx = 120, cy = 118, r = 86, MAX = 120, pv = v == null ? 0 : clamp(v, 0, MAX), cls = v == null ? 'na' : pctCls(v), c = clsColor(cls);
    const P = p => { const a = Math.PI * (1 - clamp(p, 0, MAX) / MAX); return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; };
    const Pr = (p, rr) => { const a = Math.PI * (1 - clamp(p, 0, MAX) / MAX); return [cx + rr * Math.cos(a), cy - rr * Math.sin(a)]; };
    const arc = (p0, p1, col, w, rr, extra) => { const R = rr || r, [x0, y0] = Pr(p0, R), [x1, y1] = Pr(p1, R); return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="butt" ${extra || ''}/>`; };
    const dc = dir === 'ib' ? 'var(--ib)' : dir === 'ob' ? 'var(--ob)' : 'var(--tx)';
    let g = '';
    // color zones (outer thin band) = legend built into the gauge
    g += arc(0, CFG.yellow, C_R, 5, r + 15, 'opacity=".55"') + arc(CFG.yellow, CFG.green, C_Y, 5, r + 15, 'opacity=".65"') + arc(CFG.green, MAX, C_G, 5, r + 15, 'opacity=".65"');
    g += arc(0, MAX, 'rgba(127,127,127,.18)', 18);                                     // track
    if (pv > 0) g += arc(0, Math.max(0.6, pv), c, 18, r,''); // NOW (glows)
    // goal marker (100%)
    const [g0x, g0y] = Pr(100, r - 13), [g1x, g1y] = Pr(100, r + 22), [glx, gly] = Pr(100, r + 32);
    g += `<line x1="${g0x.toFixed(1)}" y1="${g0y.toFixed(1)}" x2="${g1x.toFixed(1)}" y2="${g1y.toFixed(1)}" stroke="var(--tx)" stroke-width="3" stroke-linecap="round"/>`;
    g += svgTxt(g1x + 5, g1y - 3, '🎯 ' + t('goal') + ' 100%', { fs: 10, c: 'var(--tx)', w: 1, a: 'start', h: 1 });   // v1.38: outside the arc, never on top of the numbers
    // needle dot at NOW
    if (v != null) { const [nx, ny] = P(pv); g += `<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="7" fill="${c}" stroke="var(--card,#11161f)" stroke-width="3"/>`; }
    // scale labels
    { const [lx, ly] = Pr(0, r - 24); g += svgTxt(lx, ly + 3, '0', { fs: 9, c: 'var(--mut)' }); }   // 85 / 95 are in the color legend below (they covered the big number)
    g += svgTxt(cx, cy - 10, fmtPct(v), { fs: String(fmtPct(v)).length > 5 ? 29 : 32, c, w: 1 }) + svgTxt(cx, cy + 12, label, { fs: 13, c: dc, w: 1 });
    const gap = v == null ? null : v - 100;
    const info = v == null ? `<span class="mut">${t('no_data')}</span>` :
      `<span class="gnow" style="color:${c}">● ${t('g_now')} <b>${fmtPct(v)}</b></span><span class="ggoal">🎯 ${t('goal')} <b>100%</b></span><span class="ggap ${gap >= 0 ? 'c-g' : cls === 'y' ? 'c-y' : 'c-r'}">${gap >= 0 ? '▲ +' : '▼ '}${gap.toFixed(1)} pts</span>`;
    const mean = v == null ? '' : `<div class="gmean c-${cls}">${t('g_mean_' + cls)}</div>`;
    return `<div class="gwrap"><svg viewBox="-46 -10 332 154" class="chart gauge" overflow="hidden" style="max-width:21em;margin:auto">${g}</svg><div class="ginfo">${info}</div>${mean}
      <div class="gleg"><span><i style="background:${C_R}"></i>&lt;${CFG.yellow}%</span><span><i style="background:${C_Y}"></i>${CFG.yellow}–${CFG.green}%</span><span><i style="background:${C_G}"></i>≥${CFG.green}%</span><span><i style="background:var(--tx)"></i>${t('goal')}</span></div></div>`;
  }


  /* ---------- Flow data helpers ---------- */
  const flowsDir = d => CFG.flows.filter(f => f.dir === d);
  function cumActual(f, sh) {
    const H = DATA.hr[f.wh] || [], pts = [[+sh.start, 0]];
    if (f.find && H.length) {
      let cum = 0;
      H.forEach(h => { if (!h) return; let v = 0; f.find.forEach(([n, op]) => { const it = h.items[n]; const x = it ? (it.vol || 0) : 0; v = op === 'sum' ? v + x : x; }); cum += v; pts.push([h.end, cum]); });
    } else { const a = flowActual(f); if (a.vol != null) pts.push([Math.min(Date.now(), +sh.end), a.vol]); }
    return pts;
  }
  function flowChart(f, sh) {
    if (!f) return `<div class="hint">${t('no_data')}</div>`;
    const row = planRows(sh).find(r => r.id === f.id) || {}, target = row.target, pts = cumActual(f, sh), tot = workHours(sh, sh.start, sh.end);
    const series = [], hl = [], col = f.dir === 'ib' ? C_IB : C_OB;
    if (target && tot > 0) {
      const pace = []; for (let x = +sh.start; x <= +sh.end; x += 15 * 60000) pace.push([x, target * workHours(sh, sh.start, new Date(x)) / tot]);
      pace.push([+sh.end, target]);
      series.push({ l: t('pace_line'), c: C_TGT, pts: pace, dash: '7 5', w: 1.8 });
      hl.push({ y: target, l: t('goal') + ' ' + fmtK(target), c: C_G });
    }
    const last = pts[pts.length - 1];
    if (pts.length > 1 && last[0] < +sh.end) {
      const wh = workHours(sh, sh.start, new Date(last[0]));
      if (wh > 0.25) series.push({ l: t('projection'), c: col, pts: [last, [+sh.end, last[1] + last[1] / wh * workHours(sh, new Date(last[0]), sh.end)]], dash: '3 4', w: 2 });
    }
    const pE = target ? pace(target, last[1], sh, 0) : null, cls = pE ? pctCls(pE.pctExp) : 'na';
    series.push({ l: t('actual_line'), c: col, pts: pts.map(p => p.concat([clsColor(cls)])), area: true, dots: true, endLabel: true, w: 3 });
    const ticks = []; for (let x = +sh.start; x <= +sh.end; x += 2 * 36e5) ticks.push({ x, label: hm(new Date(x)) });
    return lineChart({ xMin: +sh.start, xMax: +sh.end, series, hlines: hl, xTicks: ticks, now: Date.now(), bands: sh.breaks.map(b => [+b[0], +b[1]]), xFmt: x => hm(new Date(x)) }) +
      `<div class="sm" style="margin-top:.3em">${t('actual')} <b>${fmt(last[1])}</b> · ${t('expected')} <b>${pE ? fmt(pE.expected) : '—'}</b> · <span class="c-${cls}"><b>${pE ? fmtPct(pE.pctExp) : '—'}</b> ${t('vs_expected')}</span>${target ? ` · ${t('target')} <b>${fmt(target)}</b>` : ` · <span class="mut">${t('plan_hint')}</span>`}</div>`;
  }
  function hourlyPctChart(sh) {
    const H = DATA.hr[CFG.site] || [], ib = [], ob = [];
    H.forEach(h => { if (!h) return; const x = h.start + 30 * 60000, a = h.items['IB Total'], d = h.prod && h.prod.DA;
      if (a && a.pct != null) ib.push([x, a.pct, clsColor(pctCls(a.pct))]); if (d && d.pct != null) ob.push([x, d.pct, clsColor(pctCls(d.pct))]); });
    const ticks = []; for (let x = +sh.start; x <= +sh.end; x += 2 * 36e5) ticks.push({ x, label: hm(new Date(x)) });
    const ym = Math.max(120, ...ib.map(p => p[1]), ...ob.map(p => p[1]));
    return lineChart({ xMin: +sh.start, xMax: +sh.end, yMax: Math.ceil(ym / 20) * 20, yFmt: v => Math.round(v) + '%', xTicks: ticks, now: Date.now(), bands: sh.breaks.map(b => [+b[0], +b[1]]),
      series: [{ l: t('ib') + ' (IB Total)', c: C_IB, pts: ib, dots: true, endLabel: true }, { l: t('ob') + ' (DA)', c: C_OB, pts: ob, dots: true, endLabel: true }],
      hlines: [{ y: 100, l: t('goal') + ' 100%', c: C_TGT }, { y: CFG.green, l: CFG.green + '%', c: C_G, dash: '3 3' }, { y: CFG.yellow, l: CFG.yellow + '%', c: C_Y, dash: '3 3' }], xFmt: x => hm(new Date(x)) });
  }
  function tpChart(sh) {   // v1.71: throughput + DA % per hour, line chart with goal 100% and now
    const H = DATA.hr[CFG.site] || [], tp = [], da = [];
    H.forEach(h => { if (!h) return; const x = h.start + 30 * 60000, a = h.prod && h.prod.THROUGHPUT, d = h.prod && h.prod.DA;
      if (a && a.pct != null) tp.push([x, a.pct, clsColor(pctCls(a.pct))]); if (d && d.pct != null) da.push([x, d.pct, clsColor(pctCls(d.pct))]); });
    if (!tp.length && !da.length) return `<div class="hint">${STATE.busy ? t('loading') : t('no_data')}</div>`;
    const ticks = []; for (let x = +sh.start; x <= +sh.end; x += 2 * 36e5) ticks.push({ x, label: hm(new Date(x)) });
    const ym = Math.max(120, ...tp.map(p => p[1]), ...da.map(p => p[1]));
    return lineChart({ xMin: +sh.start, xMax: +sh.end, yMax: Math.ceil(ym / 20) * 20, yFmt: v => Math.round(v) + '%', xTicks: ticks, now: Date.now(), bands: sh.breaks.map(b => [+b[0], +b[1]]),
      series: [{ l: t('throughput'), c: '#a78bfa', pts: tp, dots: true, endLabel: true, w: 3 }, { l: t('ob') + ' (DA)', c: C_OB, pts: da, dots: true, endLabel: true }],
      hlines: [{ y: 100, l: t('goal') + ' 100%', c: C_TGT }, { y: CFG.green, l: CFG.green + '%', c: C_G, dash: '3 3' }], xFmt: x => hm(new Date(x)) });
  }
  function hourlyRateChart(sh, name) {
    if (CFG.lineCharts !== false) {   // v1.67: line graph — rate per hour, colored dots (green / yellow / red vs plan), dashed plan line
      const H = DATA.hr[CFG.site] || [], it0 = findItem((DATA.ppr[CFG.site] || {}).items, name), plan = it0 && it0.plan > 0 ? it0.plan : null, pts = [];
      H.forEach(h => { if (!h) return; const it = h.items[name]; const v = it ? it.rate : null; if (v == null) return; const p = it && it.plan > 0 ? it.plan : plan, pc = p ? v / p * 100 : null; pts.push([h.start + 30 * 60000, v, pc == null ? (dirOf(name, '') === 'ib' ? C_IB : C_OB) : clsColor(pctCls(pc))]); });
      if (!pts.length) return `<div class="hint">${STATE.busy ? t('loading') : t('no_data')}</div>`;
      const ticks = []; for (let x = +sh.start; x <= +sh.end; x += 2 * 36e5) ticks.push({ x, label: hm(new Date(x)) });
      const ym = Math.max(plan || 0, ...pts.map(q => q[1])) * 1.15;
      return lineChart({ xMin: +sh.start, xMax: +sh.end, yMax: niceMax(ym || 1), yFmt: v => fmtK(v), xTicks: ticks, now: Date.now(), bands: sh.breaks.map(b => [+b[0], +b[1]]),
        series: [{ l: dn(name), c: dirOf(name, '') === 'ib' ? C_IB : C_OB, pts, dots: true, endLabel: true, w: 3 }], hlines: plan ? [{ y: plan, l: t('plan') + ' ' + fmt(plan, 1), c: C_TGT }] : [], xFmt: x => hm(new Date(x)) });
    }
    const H = DATA.hr[CFG.site] || [], it0 = findItem((DATA.ppr[CFG.site] || {}).items, name), plan = it0 && it0.plan > 0 ? it0.plan : null, bars = [];
    H.forEach(h => { if (!h) return; const it = h.items[name]; const v = it ? it.rate : null, p = it && it.plan > 0 ? it.plan : plan, pc = v != null && p ? v / p * 100 : null;
      bars.push({ l: hm(new Date(h.start)).slice(0, 2) + 'h', v: v || 0, c: pc == null ? (dirOf(name, '') === 'ib' ? C_IB : C_OB) : clsColor(pctCls(pc)), tip: `${hm(new Date(h.start))}: ${fmt(v, 1)} / ${fmt(p, 1)} (${fmtPct(pc)})` }); });
    if (!bars.length) return `<div class="hint">${STATE.busy ? t('loading') : t('no_data')}</div>`;
    return barChart({ bars, minSlots: Math.ceil(workHours(sh, sh.start, sh.end) + sh.breaks.length * 0.5), hlines: plan ? [{ y: plan, l: t('plan') + ' ' + fmt(plan, 1), c: C_TGT }] : [], yFmt: v => fmtK(v) });
  }
  function weekTrend(d, sh) {
    const wp = wpFor(sh); if (!wp) return `<div class="hint">${t('wp_none')}</div>`;
    const plan = wp.plan, f = CFG.flows.find(x => x.id === (d === 'ib' ? UI.flowIB : UI.flowOB)) || flowsDir(d)[0]; if (!f) return '';
    const m = CFG.planMap[f.id], rowv = m ? wpRow(plan.sections[m.sec], m.vol || []) : null;
    const pl = [], ac = [];
    plan.cols.forEach((c, i) => {
      if (rowv && rowv[i] != null) pl.push([i, rowv[i]]);
      const s = c.key === sh.key ? null : store.get('eos_' + c.key, null);
      let a = null; if (c.key === sh.key) { const r = planRows(sh).find(x => x.id === f.id); a = r ? r.actual : null; } else if (s) { const r = s.plan.find(x => x.label === f.label); a = r ? r.actual : null; }
      const p = rowv ? rowv[i] : null; if (a != null) ac.push([i, a, clsColor(pctCls(p ? a / p * 100 : null))]);
    });
    const col = d === 'ib' ? C_IB : C_OB;
    return lineChart({ xMin: 0, xMax: plan.cols.length - 1, xTicks: plan.cols.map((c, i) => ({ x: i, label: (c.date || '').slice(8) + (c.type === 'day' ? 'D' : 'N') })),
      series: [{ l: t('target') + ' (' + plan.week + ')', c: C_TGT, pts: pl, dash: '7 5', w: 2, dots: true }, { l: t('actual') + ' · ' + f.label, c: col, pts: ac, dots: true, w: 3, endLabel: true }],
      now: plan.cols.findIndex(c => c.key === sh.key), xFmt: i => { const c = plan.cols[Math.round(i)]; return c ? c.date + ' ' + t(c.type) : ''; } });
  }

  RENDER.flow = function (sh) {
    const pp = DATA.ppr[CFG.site] || null, h = headline(sh), att = DATA.roster ? attCounts(attModel(sh).list) : null, hp = hcPlan(sh);
    const tp = pp && pp.prod && pp.prod.THROUGHPUT ? pp.prod.THROUGHPUT.pct : null;
    const chipsFlow = (d, cur) => flowsDir(d).map(f => `<button data-act="${d === 'ib' ? 'flowIB' : 'flowOB'}" data-v="${f.id}" class="sm ${cur === f.id ? 'on' : ''}">${esc(f.label)} <span class="mut">${f.wh}</span></button>`).join('');
    const fIB = CFG.flows.find(f => f.id === UI.flowIB) || flowsDir('ib')[0], fOB = CFG.flows.find(f => f.id === UI.flowOB) || flowsDir('ob')[0];
    let o = `<div class="chips">${legend()}<span class="tag mut">⟳ ${t('updated')} ${STATE.last ? hm(new Date(STATE.last)) : '—'} · ${t('refresh_every')}: ${CFG.refreshMin}</span></div>`;
    o += '<div class="grid">';
    o += `<div class="card ib"><h3 class="c-ib">🎯 ${t('ib')} % ${t('plan')}</h3>${gauge(h.ib, 'IB Total', 'ib')}</div>`;
    o += `<div class="card ob"><h3 class="c-ob">🎯 ${t('ob')} % ${t('plan')}</h3>${gauge(h.ob, 'DA', 'ob')}</div>`;
    o += `<div class="card"><h3>⚡ ${t('throughput')}</h3>${gauge(tp, t('throughput'))}</div>`;
    o += `<div class="card"><h3>👥 ${t('att_mix')}</h3>${att ? donut({ seg: [{ l: t('ib'), v: att.ib, c: C_IB }, { l: t('ob'), v: att.ob, c: C_OB }, { l: t('other'), v: att.other, c: '#8e8e93' }], sub: t('clocked_in') }) : loadingOr(false, '')}</div>`;
    o += '</div><div class="grid2" style="margin-top:.7em">';
    o += `<div class="card ib"><h3><span class="c-ib">📥 ${t('cum_title')} · ${t('ib')}</span></h3><div class="chips">${chipsFlow('ib', fIB && fIB.id)}</div>${flowChart(fIB, sh)}</div>`;
    o += `<div class="card ob"><h3><span class="c-ob">📤 ${t('cum_title')} · ${t('ob')}</span></h3><div class="chips">${chipsFlow('ob', fOB && fOB.id)}</div>${flowChart(fOB, sh)}</div>`;
    o += `<div class="card"><h3>📈 ${t('hourly_pct')} · ${CFG.site}</h3>${(DATA.hr[CFG.site] || []).length ? hourlyPctChart(sh) : loadingOr(false, '')}</div>`;
    const names = trackedNames(CFG.site), pn = names.includes(UI.flowProc) ? UI.flowProc : names[0];
    o += `<div class="card"><h3>📊 ${t('hourly_rate')}</h3><div class="chips"><select data-inp="flowProc">${names.map(n => `<option value="${esc(n)}"${n === pn ? ' selected' : ''}>${esc(dn(n))}</option>`).join('')}</select>${procLinkWin(CFG.site, pn, sh.start, new Date(Math.min(Date.now(), +sh.end)), t('verify_fclm'))}</div>${hourlyRateChart(sh, pn)}</div>`;
    o += '</div><div class="grid2" style="margin-top:.7em">';
    const rows = []; if (pp) ['ib', 'ob'].forEach(d => rList(CFG.site, d).forEach(n => { const it = findItem(pp.items, n); if (it && it.plan > 0 && it.pct != null) rows.push({ l: dn(it.name), v: it.pct, dir: d }); }));
    o += `<div class="card"><h3>🏁 ${t('pct_by_process')} · ${CFG.site}</h3>${rows.length ? hbarChart({ rows }) : loadingOr(false, '')}</div>`;
    const hcb = []; if (att) { if (hp.ib != null) hcb.push({ l: 'IB ' + t('wp_planned'), v: hp.ib, c: C_IB, op: .45 }); hcb.push({ l: 'IB ' + t('actual'), v: att.ib, c: C_IB }); if (hp.ob != null) hcb.push({ l: 'OB ' + t('wp_planned'), v: hp.ob, c: C_OB, op: .45 }); hcb.push({ l: 'OB ' + t('actual'), v: att.ob, c: C_OB }); }
    o += `<div class="card"><h3>🧮 ${t('hc_vs')}</h3>${hcb.length ? barChart({ bars: hcb, h: 230 }) : loadingOr(false, '')}<div class="sm mut">${t('wp_hc_note')}</div></div>`;
    o += `<div class="card ib"><h3><span class="c-ib">🗓️ ${t('week_trend')} · ${t('ib')}</span></h3>${weekTrend('ib', sh)}</div>`;
    o += `<div class="card ob"><h3><span class="c-ob">🗓️ ${t('week_trend')} · ${t('ob')}</span></h3>${weekTrend('ob', sh)}</div>`;
    if (att) o += `<div class="card"><h3>🚦 ${t('status_mix')}</h3>${donut({ seg: [{ l: t('on_floor'), v: att.in, c: C_G }, { l: t('on_break'), v: att.out, c: C_Y }, { l: t('left'), v: att.left, c: '#8e8e93' }, { l: t('no_checkin'), v: att.none, c: C_R }], center: att.in, sub: t('on_floor') })}</div>`;
    return o + '</div>';
  };


  /* =====================================================================
   * 13i. v1.8 — MANAGERS BY DEPARTMENT (Inbound / Outbound)
   * ===================================================================== */
  const mgrKey = s => norm(String(s || '').replace(/\s*,\s*/, ',')).replace(/\s+/g, ' ');
  const _MPC = new Map(); let _MPCn = -1;
  const ntoks = s => norm(String(s || '')).replace(/[,.\-]/g, ' ').split(/\s+/).filter(w => w.length > 1);
  function mgrPerson(name) {   // the manager's own roster row (photo, login), matched by name
    const n0 = ((DATA.roster || []).length) * 7 + ((DATA.rosterQ || []).length); if (n0 !== _MPCn) { _MPC.clear(); _MPCn = n0; }
    if (_MPC.has(name)) return _MPC.get(name);
    const r = mgrPerson0(name); _MPC.set(name, r); return r;
  }
  function mgrPerson0(name) {
    const k = mgrKey(name); if (!k) return null;
    const rs = (DATA.roster || []).concat(DATA.rosterQ || []);
    let r = rs.find(e => mgrKey(e.name) === k);
    if (!r && k.indexOf(',') > 0) { const [ln, fn] = k.split(','); const f1 = (fn || '').trim().split(' ')[0]; r = rs.find(e => { const [l2, f2] = mgrKey(e.name).split(','); return l2 === ln && (f2 || '').trim().split(' ')[0] === f1; }); }
    if (!r) {  // token match: "First Last" vs "Last,First Middle", extra second last names, etc.
      const mt = ntoks(name); if (mt.length >= 2) { let best = null, bs = 0, tie = false;
        rs.forEach(e => { const et = new Set(ntoks(e.name)); const s = mt.filter(w => et.has(w)).length; if (s > bs) { bs = s; best = e; tie = false; } else if (s === bs && s > 0 && best !== e) tie = true; });
        if (best && bs >= 2 && !tie) r = best; }
    }
    return r || null;
  }
  function mgrModel(sh, list) {
    const M = {};
    (list || attModel(sh).list).forEach(x => {
      const nm = fmtName(x.e.mgr || '').trim() || '—', k = mgrKey(nm) || '—';
      const g = M[k] || (M[k] = { key: k, name: nm, n: 0, exp: 0, ck: 0, inn: 0, out: 0, left: 0, none: 0, late: 0, t1: 0, t2: 0, ib: 0, ob: 0, other: 0, procs: {}, ids: [] });
      g.n++; g.ids.push(x.e.id); if (!g.login && x.e.mgrLogin) g.login = x.e.mgrLogin; if (!g.mid && x.e.mgrId) g.mid = x.e.mgrId; g[x.dept === 'ib' ? 'ib' : x.dept === 'ob' ? 'ob' : 'other']++;
      if (!x.other) g.exp++;
      const ck = !!(x.firstIn || x.st === 'in'); if (ck) g.ck++;
      if (x.st === 'in') g.inn++; else if (x.st === 'out') g.out++; else if (x.st === 'left') g.left++; else if (!x.other) g.none++;
      if (x.isLate) g.late++; const tb = ck ? tenB(x) : null; if (tb === 't1') g.t1++; if (tb === 't2') g.t2++;
      if (x.st === 'in' && x.proc) { const pk = x.proc.dir + '|' + x.proc.proc; g.procs[pk] = (g.procs[pk] || 0) + 1; }
    });
    return Object.values(M).map(g => {
      g.dept = g.ib >= g.ob && g.ib >= g.other ? 'ib' : g.ob >= g.other ? 'ob' : 'other';
      if (g.dept === 'other' && (g.ib || g.ob)) g.dept = g.ib >= g.ob ? 'ib' : 'ob';
      g.pct = g.exp ? g.ck / Math.max(g.exp, 1) * 100 : null;
      g.p = g.name === '—' ? null : (mgrPerson(g.name) || (g.mid && rosterIdx().get(g.mid)) || (g.login && (DATA.roster || []).concat(DATA.rosterQ || []).find(e => String(e.login).toLowerCase() === String(g.login).toLowerCase())) || null);
      g.top = Object.entries(g.procs).sort((a, b) => b[1] - a[1]).slice(0, 3);
      return g;
    });
  }
  function mgrCard(g, sh) {
    const d = g.dept === 'ib' || g.dept === 'ob' ? g.dept : '', p = g.p, cls = g.pct == null ? 'na' : pctCls(g.pct);
    const pills = [['in', t('on_floor'), g.inn, 'g'], ['none', t('no_checkin'), g.none, 'r'], ['late', t('late'), g.late, 'o']];
    const open = UI.mgrOpen === g.key, need = (g._need != null ? g._need : 0);
    return `<div class="card mgr ${d} ${open ? 'open' : ''}" data-act="mgrToggle" data-v="${esc(g.key)}" title="${t('mgr_click')}"><div class="who">${mgrAvatar(g, 'lg')}<div style="min-width:0;flex:1">
        <div class="nm"><a href="#" data-act="mgrPro" data-v="${esc(g.key)}" title="${esc(t('mgr_profile'))}">${esc(g.name)}</a></div><div class="lg">${esc((p && p.login) || g.login || '')}${p && p.job ? ' · ' + esc(p.job) : ''}${p && yearsOf(p) != null ? ' · ' + fmtYears(yearsOf(p)) : ''}</div></div>${dTag(g.dept)}</div>
      <div class="mgrk"><div><b>${g.exp || '—'}</b><span>${g.exp ? t('expected') : t('mgr_noroster')}</span></div><div><b class="c-${cls}">${g.ck}</b><span>${t('clocked_in')}</span></div><div><b class="c-${cls}">${g.pct == null ? '—' : Math.round(g.pct) + '%'}</b><span>${t('mgr_att')}</span></div></div>
      <div class="bar"><b class="b-${cls}" style="width:${clamp(g.pct || 0, 0, 100)}%"></b></div>
      <div class="chips" style="margin:.45em 0 .2em">${pills.map(([st, l, v, c]) => `<span class="tag" style="background:${v ? `var(--${c === 'g' ? 'g' : c === 'r' ? 'r' : 'o'})` : 'rgba(255,255,255,.07)'};color:${v ? '#0e1016' : 'var(--mut)'};${v ? 'opacity:.9' : ''}">${l} ${v}</span>`).join('')}${g.t1 || g.t2 ? `<span class="tag" style="background:rgba(255,214,10,.15);color:var(--y)">🌱 ${t('new_aa')} ${g.t1 + g.t2}</span>` : ''}
        ${g.ib && g.ob ? `<span class="tag mut"><b class="c-ib">IB</b> ${g.ib} · <b class="c-ob">OB</b> ${g.ob}</span>` : ''}</div>
      ${g.top.length ? `<div class="sm mut" style="margin:.15em 0 .3em">📍 ${g.top.map(([k, n]) => esc(k.split('|')[1]) + ' <b style="color:var(--tx)">' + n + '</b>').join(' · ')}</div>` : ''}
      <div class="chips" style="margin:0"><button data-act="mgrToggle" data-v="${esc(g.key)}" class="sm ${open ? 'on' : ''}">${open ? '▴' : '▾'} 👥 ${t('mgr_team')} (${g.n})</button>${need ? `<span class="tag fl-r">⚠ ${need}</span>` : ''}${g.none ? `<button data-act="attMgrNone" data-v="${esc(g.key)}" class="sm">🔴 ${t('no_checkin')} (${g.none})</button>` : ''}</div></div>`;
  }
  function mgrView(sh) {
    const dsel = UI.attDept || 'all', base = attModel(sh).list.filter(x => dsel === 'all' || x.dept === dsel);
    const words = norm(UI.attQ).split(/[\s,;]+/).filter(Boolean);
    let M = mgrModel(sh, base); if (words.length) M = M.filter(g => words.every(w => norm(g.name + ' ' + ((g.p && g.p.login) || '')).includes(w)));
    const sec = [['ib', '📥 ' + t('ib')], ['ob', '📤 ' + t('ob')], ['other', t('other')]];
    const sortBy = UI.mgrSort || 'none', sorter = { none: (a, b) => b.none - a.none || b.exp - a.exp, pct: (a, b) => (a.pct == null ? 999 : a.pct) - (b.pct == null ? 999 : b.pct), size: (a, b) => b.exp - a.exp, name: (a, b) => a.name.localeCompare(b.name) }[sortBy];
    let o = `<div class="chips"><span class="mut sm">${t('mgr_sort')}:</span>${[['none', t('no_checkin')], ['pct', t('mgr_att') + ' ↑'], ['size', t('mgr_size')], ['name', t('name_az')]].map(([v, l]) => `<button data-act="mgrSort" data-v="${v}" class="sm ${sortBy === v ? 'on' : ''}">${l}</button>`).join('')}
      <button data-act="mgrCopy" class="sm">📋 ${t('mgr_copy')}</button></div>`;
    sec.forEach(([d, label]) => {
      const gs = M.filter(g => g.dept === d).sort(sorter); if (!gs.length) return;
      const tot = gs.reduce((a, g) => ({ exp: a.exp + g.exp, ck: a.ck + g.ck, inn: a.inn + g.inn, none: a.none + g.none }), { exp: 0, ck: 0, inn: 0, none: 0 });
      o += `<div class="ttl ${d === 'other' ? '' : 'c-' + d}" style="margin-top:.6em">${label} · ${gs.length} ${t('mgr_n')} <span class="tag mut">${t('expected')} ${tot.exp} · ${t('clocked_in')} ${tot.ck} · ${t('on_floor')} ${tot.inn} · <span class="c-r">${t('no_checkin')} ${tot.none}</span></span></div>
        <div class="mgrid">${gs.map(g => { g._need = base.filter(x => (mgrKey(fmtName(x.e.mgr || '').trim()) || '—') === g.key && empFlags(x).length).length; return mgrCard(g, sh) + (UI.mgrOpen === g.key ? mgrTeam(g, base, sh) : ''); }).join('')}</div>`;
    });
    return o + (M.length ? '' : `<div class="hint">${t('no_data')}</div>`);
  }
  function mgrText(sh) {
    const M = mgrModel(sh), L = ['*' + t('mgr_title') + '* — ' + shiftLabel(sh)];
    [['ib', 'Inbound'], ['ob', 'Outbound'], ['other', t('other')]].forEach(([d, l]) => { const gs = M.filter(g => g.dept === d).sort((a, b) => a.name.localeCompare(b.name)); if (!gs.length) return;
      L.push('', '*' + l + '*'); gs.forEach(g => L.push('• ' + g.name + ': ' + (g.exp ? g.ck + '/' + g.exp + ' (' + Math.round(g.pct) + '%)' : g.ck + ' ' + t('clocked_in').toLowerCase() + ' (' + t('mgr_noroster') + ')') + ' · ' + t('on_floor') + ' ' + g.inn + ' · ' + t('no_checkin') + ' ' + g.none + ' · ' + t('late') + ' ' + g.late)); });
    return L.join('\n');
  }

  /* =====================================================================
   * 13c. ATTENDANCE (grid / by process / table) and TOP PERFORMERS (by block / compare blocks)
   * ===================================================================== */
  const tdURL = (wh, id, sh) => FCLM + '/employee/timeDetails?employeeId=' + encodeURIComponent(id) + '&warehouseId=' + wh + '&spanType=Day&startDateDay=' + encodeURIComponent(ymd(sh.date));
  function procLinkWin(wh, name, a, b, label) {
    const pid = pidFor(wh, name), tx = esc(label || dn(name));
    return pid ? `<a class="vlink" href="${esc(frLink(wh, pid, a, b))}" target="_blank" rel="noopener" title="${esc((procDesc(name) ? procDesc(name) + '\n' : '') + t('verify_fclm') + ' · ' + hm(a) + '–' + hm(b))}">${tx} <span class="ext">FCLM ↗</span></a>` : tx;
  }
  const empLink = (id, name, sh) => `<a href="#" data-act="emp" data-v="${esc(id)}" title="${esc(t('emp_open'))}">${esc(fmtName(name) || id)}</a>`;
  const stTag = x => `<span class="tag st-${x.st}">${stLabel[x.st]()}</span>`;
  const dTag = d => `<span class="tag ${d === 'ib' || d === 'ob' ? d : 'mut'}" title="${d === 'ib' ? 'Inbound' : d === 'ob' ? 'Outbound' : ''}">${d === 'ib' ? 'IB' : d === 'ob' ? 'OB' : t('other')}</span>`;
  function aCard(x, sh) {
    const d = x.dept === 'ib' || x.dept === 'ob' ? x.dept : 'mut';
    return `<div class="acard ${d}"><div class="who">${avatar(x.e.id, x.e.name, 'lg')}<div style="min-width:0"><div class="nm">${empLink(x.e.id, x.e.name, sh)}</div><div class="lg">${esc(x.e.login || '—')} · ${esc(x.e.id)}</div></div></div>
      <div class="chips" style="margin:.4em 0 .25em">${dTag(x.dept)}${stTag(x)}${x.isLate ? `<span class="tag" style="background:rgba(255,159,10,.18);color:var(--o)">${t('late')} +${x.late}m</span>` : ''}${x.isNew ? `<span class="tag" style="background:rgba(255,214,10,.15);color:var(--y)">${t('new_aa')}</span>` : ''}</div>
      ${(() => { const lp = lowPerf().get(x.e.id); return lp ? `<div class="chips" style="margin:0 0 .2em"><span class="tag fl-r">⚠ ${t('fl_low')}: ${esc(lp.proc)} ${fmtPct(lp.pct)}</span></div>` : ''; })()}
      <div class="kv"><span>📍 ${t('current_process')}</span><b>${x.proc ? `<span class="tag ${x.proc.dir}">${esc(x.proc.proc)}</span>` : '—'}</b></div>
      <div class="kv"><span>${t('manager')}</span><b title="${esc(x.e.mgr)}">${mgrLink(x.e.mgr)}</b></div>
      <div class="kv"><span>${t('shift')}</span><b>${esc(x.e.shift) || '—'}</b></div>
      <div class="kv"><span>${t('first_in')} · ${t('last_punch')}</span><b>${x.firstIn ? hm(new Date(x.firstIn)) : '—'} · ${x.last ? hm(new Date(x.last)) : '—'}</b></div></div>`;
  }
  RENDER.att = function (sh) {
    let o = srcErr(['roster_' + CFG.site, 'att_' + CFG.site, 'now_' + CFG.site]);
    if (!DATA.roster) return o + loadingOr(false, '');
    const m = attModel(sh), c = attCounts(m.list), hp = hcPlan(sh), view = UI.attView || 'grid';
    o += '<div class="row">' + kpi(t('clocked_in'), c.clocked + (hp.ib != null || hp.ob != null ? ` <span class="sm mut">/ ${fmt((hp.ib || 0) + (hp.ob || 0))}</span>` : ''), `<b class="c-ib">IB</b> <span>${c.ib}${hp.ib != null ? ' / ' + fmt(hp.ib) : ''}</span> · <b class="c-ob">OB</b> <span>${c.ob}${hp.ob != null ? ' / ' + fmt(hp.ob) : ''}</span> · ${t('other')} ${c.other}`) +
      kpi(t('on_floor'), c.in, '', '', 'c-g') + kpi(t('on_break'), c.out, '', '', 'c-y') + kpi(t('left'), c.left, '', '', 'c-na') +
      kpi(t('no_checkin'), c.none, t('roster') + ' ' + c.roster, '', 'c-r') + kpi(t('late'), c.late, '> ' + CFG.roster.lateTol + ' min', '', 'c-o') + kpi(t('new_aa'), c.isNew, '< ' + CFG.roster.newDays + ' ' + t('days')) + '</div>';
    const btn = (act, v, cur, label) => `<button data-act="${act}" data-v="${v}" class="${cur === v ? 'on' : ''}">${label}</button>`;
    const nr = DATA.now[CFG.site];
    o += `<div class="chips" style="margin-top:.7em">${btn('attView', 'grid', view, '▦ ' + t('view_grid'))}${btn('attView', 'proc', view, '📍 ' + t('view_proc'))}${btn('attView', 'table', view, '☰ ' + t('view_table'))}${btn('attView', 'mgr', view, '👔 ' + t('view_mgr'))}<span class="mut">|</span>
      ${btn('attDept', 'all', UI.attDept, t('all'))}${btn('attDept', 'ib', UI.attDept, t('ib'))}${btn('attDept', 'ob', UI.attDept, t('ob'))}${btn('attDept', 'other', UI.attDept, t('other'))}<span class="mut">|</span>
      ${btn('attStatus', 'all', UI.attStatus, t('all'))}${btn('attStatus', 'in', UI.attStatus, t('on_floor'))}${btn('attStatus', 'out', UI.attStatus, t('on_break'))}${btn('attStatus', 'left', UI.attStatus, t('left'))}${btn('attStatus', 'none', UI.attStatus, t('no_checkin'))}${btn('attStatus', 'late', UI.attStatus, t('late'))}${btn('attStatus', 'new', UI.attStatus, t('new_aa'))}</div>
      <div class="chips"><input data-inp="attQ" placeholder="${t('search')}" value="${esc(UI.attQ)}" style="min-width:18em"><button data-act="copyLogins">📋 ${t('copy_logins')}</button><button data-act="attCSV">⬇ ${t('csv')}</button>
      <span class="tag mut">📍 ${t('last60')}${nr && nr.from ? ': ' + hm(new Date(nr.from)) + '–' + hm(new Date(nr.to)) : ''}</span></div>`;
    const list = attFiltered().sort((a, b) => (ST_ORDER[a.st] - ST_ORDER[b.st]) || String(a.e.name).localeCompare(String(b.e.name)));
    const max = UI.attMax || 240;
    if (UI.attMgr && view !== 'mgr') { const g = mgrModel(sh).find(x => x.key === UI.attMgr); o += `<div class="chips"><span class="pill p-na" style="min-width:auto">👔 ${t('manager')}: <b>${esc(g ? g.name : UI.attMgr)}</b> · ${list.length} ${t('rows')}</span><button data-act="attMgrClear" class="sm">✕ ${t('mgr_clear')}</button></div>`; }
    if (view === 'mgr') {
      o += mgrsSiteCard(sh) + mgrView(sh);
    } else if (view === 'grid') {
      o += `<div class="agrid">${list.slice(0, max).map(x => aCard(x, sh)).join('')}</div>`;
    } else if (view === 'proc') {
      const groups = {};
      list.forEach(x => { const k = x.proc ? x.proc.dir + '|' + x.proc.name : (x.st === 'in' ? 'zz|' : null); if (k) (groups[k] = groups[k] || []).push(x); });
      const order = k => (k.indexOf('ib|') === 0 ? 0 : k.indexOf('ob|') === 0 ? 1 : k.indexOf('zz|') === 0 ? 3 : 2);
      const [a0, b0] = nowRange(sh);
      o += '<div class="pgrid">' + Object.keys(groups).sort((a, b) => order(a) - order(b) || groups[b].length - groups[a].length).map(k => {
        const [d, name] = k.split('|'), g = groups[k].sort((a, b) => ((b.proc && b.proc.hours) || 0) - ((a.proc && a.proc.hours) || 0));
        return `<div class="card ${d === 'ib' || d === 'ob' ? d : ''}"><h3><span>${name ? procLinkWin(CFG.site, name, a0, b0) : `<span class="mut">${t('unassigned')}</span>`}</span><span class="pill p-na" style="min-width:auto">${g.length}</span></h3>` +
          g.map(x => `<div class="achip">${avatar(x.e.id, x.e.name, 'sm')}<div style="min-width:0;flex:1"><div class="nm">${empLink(x.e.id, x.e.name, sh)}</div><div class="lg">${esc(x.e.login || x.e.id)}${x.proc ? ' · ' + fmt(x.proc.hours, 2) + ' h' : ''}</div></div>${dTag(x.dept)}</div>`).join('') + '</div>';
      }).join('') + '</div>' + (Object.keys(groups).length ? '' : `<div class="hint">${STATE.busy ? t('loading') : t('no_data')}</div>`);
    } else {
      o += `<div class="card"><table><thead><tr><th>${t('associate')}</th><th>${t('dept')}</th><th>${t('manager')}</th><th>${t('shift')}</th><th>${t('first_in')}</th><th>${t('last_punch')}</th><th>${t('status')}</th><th>${t('current_process')}</th></tr></thead><tbody>` +
        list.slice(0, max).map(x => `<tr><td><div class="who">${avatar(x.e.id, x.e.name)}<div><div class="nm">${empLink(x.e.id, x.e.name, sh)}</div><div class="lg">${esc(x.e.login || x.e.id)}${x.isNew ? ' · <span class="c-y">' + t('new_aa') + '</span>' : ''}</div></div></div></td>
          <td>${dTag(x.dept)}</td><td class="sm">${mgrLink(x.e.mgr)}</td><td class="sm">${esc(x.e.shift)}</td><td>${x.firstIn ? hm(new Date(x.firstIn)) : '—'}${x.isLate ? ` <span class="c-o sm">+${x.late}m</span>` : ''}</td><td>${x.last ? hm(new Date(x.last)) : '—'}</td>
          <td>${stTag(x)}</td><td>${x.proc ? `<span class="tag ${x.proc.dir}">${esc(x.proc.proc)}</span>` : '<span class="mut">—</span>'}</td></tr>`).join('') + '</tbody></table></div>';
    }
    if (view !== 'proc' && view !== 'mgr' && list.length > max) o += `<div class="chips" style="margin-top:.6em;justify-content:center"><span class="mut">${max} ${t('of')} ${list.length}</span><button data-act="attMore">${t('show_all')}</button></div>`;
    return o;
  };

  RENDER.top = function (sh) {
    const both = UI.topNode === 'both', wh = UI.topNode && CFG.nodes.includes(UI.topNode) ? UI.topNode : CFG.site, view = UI.topView || 'block';
    const bi = UI.topBlock === 'cur' ? blockIdx(sh) : UI.topBlock, nowE = new Date(Math.min(Date.now(), +sh.end));
    const rng = b => b === 'all' ? [sh.start, nowE] : [sh.blocks[b].start, new Date(Math.min(+sh.blocks[b].end, +nowE))];
    const B = (act, v, on, label, extra) => `<button data-act="${act}" data-v="${v}" class="${on ? 'on' : ''}" ${extra || ''}>${label}</button>`;
    let o = '<div class="chips">' + B('topView', 'block', view === 'block', '🏆 ' + t('by_block')) + B('topView', 'compare', view === 'compare', '▥ ' + t('compare_blocks')) + '<span class="mut">|</span>' +
      CFG.nodes.map(n => B('topNode', n, !both && n === wh, '🏭 ' + n)).join('') + B('topNode', 'both', both, '🏭 ' + CFG.nodes.join(' + ')) + '<span class="mut">|</span>' +
      (view === 'block' ? sh.blocks.map(b => B('topBlock', b.i, bi === b.i, b.label + (currentBlock(sh) === b ? ' •' : ''), +b.start > Date.now() ? 'disabled style="opacity:.4"' : '')).join('') + B('topBlock', 'all', bi === 'all', t('shift_total')) + '<span class="mut">|</span>' : '') +
      [2, 3, 5, 10].map(n => B('topN', n, UI.topN === n, t('top_n') + ' ' + n)).join('') + '<span class="mut">|</span>' +
      ['all', 'ib', 'ob'].map(d => B('topDir', d, UI.topDir === d, d === 'all' ? t('all') : t(d))).join('') +
      B('topAll', 1, UI.topAll, '🧩 ' + t('all_paths')) + B('topSup', (UI.topSupport || 'hide') === 'hide' ? 'hours' : 'hide', (UI.topSupport || 'hide') !== 'hide', '🛟 ' + t('sup_btn') + ': ' + ((UI.topSupport || 'hide') === 'hide' ? t('sup_hidden') : t('sup_hours')), 'title="' + esc(t('sup_h')) + '"') + B('topEmpty', 1, UI.topHideEmpty !== false, '🙈 ' + t('te_btn') + ': ' + (UI.topHideEmpty === false ? t('te_off') : t('te_on')), 'title="' + esc(t('te_h')) + '"') + B('topDiag', 1, UI.topDiag, '🔎 ' + t('diag')) + `</div><div class="hint">${t('note_top')} ${t('min_hours')}: ${CFG.topMinHours} · ${t('verify_hint')}</div>`;
    const nodesV = both ? CFG.nodes.slice() : [wh];
    STATE.topLoadAt = STATE.topLoadAt || {};
    nodesV.forEach(n => { if (topStale(n) && !(Date.now() - (STATE.topLoadAt[n] || 0) < 45000)) { STATE.topLoadAt[n] = Date.now(); loadTopAll(n, sh, false).then(() => renderSoft()).catch(() => {}); } });
    nodesV.forEach((wh, ni) => {
    if (both) o += `<div class="ttl" style="font-size:1.2em;margin-top:${ni ? 1.2 : .6}em;border-bottom:2px solid var(--bd);padding-bottom:.2em">🏭 ${esc(wh)}${DATA.top[wh] ? '' : ' <span class="mut sm">' + t('loading') + '</span>'}</div>`;
    o += `<details class="card" style="margin:.5em 0;padding:.4em .7em"${UI.pidPaste ? ' open' : ''}><summary style="cursor:pointer;font-weight:700" data-act="pidPasteT">🔗 ${t('pl_title')} <span class="mut sm">— ${t('pl_sub')}</span></summary>
      <div class="hint" style="margin:.4em 0">${t('pl_h')}</div><textarea id="tcc-pidpaste" rows="3" placeholder="https://fclm-portal.amazon.com/reports/functionRollup?warehouseId=QYY7&...&processId=01003065"></textarea>
      <div class="chips" style="margin-top:.3em"><button data-act="pidPaste" class="on">➕ ${t('pl_add')}</button>${Object.keys((CFG.pids || {})).length ? `<span class="mut sm">${t('pl_saved')}: ${CFG.nodes.map(n => n + ' ' + Object.keys((CFG.pids || {})[n] || {}).length).join(' · ')}</span>` : ''}</div></details>`;
    { const miss = DATA.ppr[wh] ? missingPids(wh) : [];             // v1.23: processes we could not find an ID for — fill once, saved for everyone on this PC
      if (miss.length) o += `<details class="card" style="margin:.5em 0;border-left:5px solid var(--y);padding:.4em .7em"><summary style="cursor:pointer;font-weight:700">⚠ ${t('pid_missing_t', { n: miss.length, wh })} <span class="mut sm">— ${t('pid_open')}</span></summary><div class="hint" style="margin:.4em 0">${t('pid_missing_h')}</div>
        <div class="grid2">${miss.map(n => `<label class="sm" style="display:flex;gap:.4em;align-items:center"><span class="tag ${dirOf(n, '')}">${dirOf(n, '').toUpperCase()}</span><span style="flex:1">${esc(dn(n))}</span><input data-inp="pid" data-wh="${esc(wh)}" data-n="${esc(n)}" placeholder="processId" style="width:9.5em"></label>`).join('')}</div>
        <div class="chips" style="margin-top:.4em"><a class="vlink" href="${esc(FCLM + '/reports/functionRollup?reportFormat=HTML&warehouseId=' + wh)}" target="_blank" rel="noopener">Function Rollup ${esc(wh)} <span class="ext">↗</span></a><button data-act="pidRetry" data-v="${esc(wh)}">⟳ ${t('retest')}</button></div></details>`; }
    const dirs = UI.topDir === 'all' ? ['ib', 'ob'] : [UI.topDir];
    const entry = (e, i, p, big) => `<div class="tp"><span class="medal">${medal(i)}</span><div class="who">${avatar(e.id, e.name, big ? '' : 'sm')}<div style="min-width:0"><div class="nm">${empLink(e.id, e.name, sh)}</div><div class="lg">${esc(loginOf(e.id) || e.id)} · ${fmt(e.hours, 2)} h</div></div></div>
      <div class="rt"><div><b style="font-size:${big ? 1.15 : 1}em">${fmt(e.rate, 1)}</b> <span class="mut sm">${p.metric}</span></div>${e.pct != null ? `<span class="pill p-${pctCls(e.pct)} sm">${fmtPct(e.pct)}</span>` : ''}</div></div>`;
    const empty = p => `<div class="hint">${p.err ? `<span class="c-r">${esc(p.err)}</span>` : (STATE.busy ? t('loading') : t('no_associates'))}</div>`;
    if (view === 'block') {
      const ranks = rankTop(wh, bi), [a, b] = rng(bi);
      dirs.forEach(d => {
        const all = ranks.filter(p => p.dir === d && (UI.topDiag || p.err || p.list.length || (!p.fn && p.count)));
        const full = all.filter(p => p.list.length), hollow = all.filter(p => !p.list.length);   // v1.57: cards with data first, empty ones hidden (toggle)
        const rs = UI.topHideEmpty === false ? full.concat(hollow) : full;
        if (!rs.length && !hollow.length) return;
        o += `<div class="ttl c-${d}" style="margin-top:.6em">${d === 'ib' ? '📥 ' + t('ib') : '📤 ' + t('ob')} <span class="tag mut">${bi === 'all' ? t('shift_total') : sh.blocks[bi].label}</span></div><div class="grid2">` +
          (rs.length ? '' : `<div class="hint">${t('te_none')}</div>`) + rs.map(p => `<div class="card ${p.dir}${p.list.length ? '' : ' tcc-empty'}"><h3><span>${procLinkWin(wh, p.name, a, b)}${p.fn ? ` <span class="tag ${p.dir}" title="${esc(t('tm_fn_h'))}">› ${esc(p.fn)}</span>` : ''}</span><span class="tag mut clk" data-act="topMetric" data-v="${esc(p.key || p.name)}" title="${esc(t('tm_h'))}">${p.metric}${p.support ? '' : (p.metricSrc === 'user' ? ' ✎' : ' · auto')}${p.plan ? ' · ' + t('plan') + ' ' + fmt(p.plan) : ''}</span></h3>` +
            (UI.topDiag && p.info && p.info.cols ? `<details class="sm" style="margin:.2em 0 .3em"><summary>🔎 ${t('tm_tbl')}</summary><div class="mono sm">${(() => { const c = (p.fn && p.info.fns && p.info.fns[p.fn]) || p.info.cols; return ['hours', 'jobs', 'units', 'cases', 'totes', 'pallets'].map(k => `<div><b>${k}</b>: ${esc(c[k] || '—')}</div>`).join(''); })()}<div style="margin-top:.3em">${(p.info.sample || []).filter(s => !p.fn || s.fn === p.fn).map(s => esc(s.name) + ' — h ' + fmt(s.hours, 2) + ' · jobs ' + fmt(s.jobs) + ' · units ' + fmt(s.units) + ' · cases ' + fmt(s.cases) + ' · totes ' + fmt(s.totes) + ' · pallets ' + fmt(s.pallets || 0)).join('<br>')}</div></div></details>` : (UI.topDiag && !p.err ? `<div class="sm c-y">⚠ ${t('tm_nohdr')}</div>` : '')) +
            (UI.topDiag ? `<div class="sm mut">${t('rows')}: ${p.rows || 0} · ${t('associate')}: ${p.count}${p.err ? ' · <span class="c-r">' + esc(p.err) + '</span>' : ''}</div>` : '') +
            (p.support ? `<div class="sm mut" style="margin:.15em 0 .3em">🛟 ${t('sup_note')}</div>` : '') +
            (p.bad ? `<div class="sm c-y" style="margin:.15em 0 .3em" title="${esc(t('bad_h'))}">⚠ ${p.bad} ${t('bad_rows')}</div>` : '') +
            (p.wrong ? `<div class="sm c-y" style="margin:.15em 0 .3em">⚠ ${t('wrong_cols')}</div>` : '') +
            (p.odd ? `<div class="sm c-y" style="margin:.15em 0 .3em" title="${esc(t('odd_h'))}">⚠ ${t('odd_rows')}</div>` : '') +
            (p.list.length ? p.list.slice(0, UI.topN).map((e, i) => entry(e, i, p, true)).join('') : empty(p)) +
            (!p.list.length && UI.topDiag && p.info && p.info.raw ? (() => { const r = p.info.raw[p.fn || '—'] || Object.values(p.info.raw)[0]; return r ? `<details class="sm"><summary>🧪 ${t('te_raw')}</summary><div class="mono sm" style="white-space:normal;word-break:break-all;max-height:14em;overflow:auto"><b>H=${r.H} U=${r.U} C=${r.C} P=${r.P} J=${r.J} · W=${r.W} · cells=${r.cells}</b><br><b>header</b> ${esc(r.hdr)}<br><b>row 1</b> ${esc(r.row)}</div></details>` : ''; })() : '') + '</div>').join('') + '</div>' +
          (hollow.length ? `<div class="chips" style="margin:.35em 0"><button data-act="topEmpty" class="${UI.topHideEmpty === false ? 'on' : ''}" title="${esc(t('te_h'))}">${UI.topHideEmpty === false ? '🙈 ' + t('te_hide', { n: hollow.length }) : '👁 ' + t('te_show', { n: hollow.length })}</button><span class="mut sm">${esc(hollow.map(p => dn(p.name) + (p.fn ? ' › ' + p.fn : '')).join(' · '))}</span></div>` : '');
      });
    } else {
      const cols = sh.blocks.filter(x => +x.start <= Date.now()).map(x => x.i).concat(['all']), R = {};
      cols.forEach(cc => { R[cc] = rankTop(wh, cc); });
      dirs.forEach(d => {
        const procs = (R[cols[0]] || []).filter(p => p.dir === d); if (!procs.length) return;
        o += `<div class="ttl c-${d}" style="margin-top:.6em">${d === 'ib' ? '📥 ' + t('ib') : '📤 ' + t('ob')}</div><div class="card ${d}"><table class="cmp"><thead><tr><th>${t('process')}</th>` +
          cols.map(cc => `<th>${cc === 'all' ? t('shift_total') : sh.blocks[cc].label}${cc !== 'all' && currentBlock(sh) === sh.blocks[cc] ? ' •' : ''}</th>`).join('') + '</tr></thead><tbody>' +
          procs.filter(p0 => UI.topHideEmpty === false ? (!p0.fn || p0.list.length || UI.topDiag) : cols.some(cc => ((R[cc].find(x => (x.key || x.name) === (p0.key || p0.name)) || {}).list || []).length)).map(p0 => `<tr><td style="vertical-align:top"><b>${esc(dn(p0.name))}</b>${p0.fn ? `<div class="sm">› ${esc(p0.fn)}</div>` : ''}<div class="sm mut">${p0.metric}${p0.plan ? ' · ' + t('plan') + ' ' + fmt(p0.plan) : ''}</div></td>` + cols.map(cc => {
            const p = R[cc].find(x => (x.key || x.name) === (p0.key || p0.name)) || { list: [] }, [a, b] = rng(cc);
            return `<td style="vertical-align:top;min-width:15em"><div class="sm" style="margin-bottom:.2em">${procLinkWin(wh, p0.name, a, b, '🔗')}</div>${p.list.length ? p.list.slice(0, UI.topN).map((e, i) => entry(e, i, p, false)).join('') : empty(p)}</td>`;
          }).join('') + '</tr>').join('') + '</tbody></table></div>';
      });
    }
    });
    return o;
  };


  /* =====================================================================
   * 13d. v1.3 — FLOW LAYOUT + CLICK-TO-EXPAND POPUPS
   * ===================================================================== */
  let CHART_H = 0;  // when > 0, charts render taller (used inside popups)
  const big = fn => { const w = Math.max(600, Math.min(window.innerWidth * 0.92, 1500) - 80), h = Math.max(320, window.innerHeight - 300); CHART_H = clamp(Math.round(640 * h / w), 220, 420); try { return fn(); } finally { CHART_H = 0; } };   // v1.69: popup chart keeps the screen's shape, so it is never cut off
  const tbl = (heads, rows) => `<div class="card" style="margin-top:.6em"><table><thead><tr>${heads.map((h, i) => `<th${i ? ' class="n"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('') || `<tr><td colspan="${heads.length}" class="mut">${t('no_data')}</td></tr>`}</tbody></table></div>`;
  const tr = cells => `<tr>${cells.map((c, i) => `<td${i ? ' class="n"' : ''}>${c}</td>`).join('')}</tr>`;
  const popCard = (id, cls, title, inner) => `<div class="card pop ${cls || ''}" data-act="pop" data-v="${id}" title="${t('click_details')}"><h3>${title}<span class="zoom">⤢</span></h3>${inner}</div>`;
  const hrLabel = h => hm(new Date(h.start)) + '–' + hm(new Date(h.end || h.fullEnd));
  function ratesRows(d) {
    const out = [];
    CFG.nodes.forEach(wh => { const pp = DATA.ppr[wh]; if (!pp) return; rList(wh, d).forEach(n => { const it = findItem(pp.items, n); if (!it) return; const sh = curShift();
      out.push(tr([`<span class="tag mut">${wh}</span> ${procLinkWin(wh, it.name, sh.start, new Date(Math.min(Date.now(), +sh.end)))}`, fmt(it.vol), fmt(it.rate, 1), it.plan ? fmt(it.plan, 1) : '—', it.plan ? pctPill(it.pct) : '—', it.delta == null ? '—' : Number(it.delta).toFixed(2)])); }); });
    return out;
  }
  function cumRows(f, sh) {
    const H = DATA.hr[f.wh] || [], row = planRows(sh).find(r => r.id === f.id) || {}, tgt = row.target, tot = workHours(sh, sh.start, sh.end); let cum = 0;
    return H.filter(Boolean).map(h => { let v = 0; (f.find || []).forEach(([n, op]) => { const it = h.items[n]; const x = it ? (it.vol || 0) : 0; v = op === 'sum' ? v + x : x; }); cum += v;
      const exp = tgt && tot ? tgt * workHours(sh, sh.start, new Date(h.end)) / tot : null, pe = exp ? cum / exp * 100 : null;
      return tr([hrLabel(h), fmt(v), fmt(cum), fmt(exp), pe != null ? pctPill(pe) : '—']); });
  }
  function weekRows(d, sh) {
    const wp = wpFor(sh); if (!wp) return [];
    const f = CFG.flows.find(x => x.id === (d === 'ib' ? UI.flowIB : UI.flowOB)) || flowsDir(d)[0], m = f && CFG.planMap[f.id], rv = m ? wpRow(wp.plan.sections[m.sec], m.vol || []) : null;
    return wp.plan.cols.map((c, i) => {
      let a = null; if (c.key === sh.key) { const r = planRows(sh).find(x => x.id === f.id); a = r ? r.actual : null; } else { const s = store.get('eos_' + c.key, null); if (s) { const r = s.plan.find(x => x.label === f.label); a = r ? r.actual : null; } }
      const tg = rv ? rv[i] : null, pc = tg && a != null ? a / tg * 100 : null;
      return tr([`${esc(c.date)} ${c.type === 'day' ? '☀ ' + t('day') : '🌙 ' + t('night')}${c.key === sh.key ? ' <span class="pill p-g sm" style="min-width:auto">' + t('now') + '</span>' : ''}`, fmt(tg), fmt(a), pc != null ? pctPill(pc) : '—']);
    });
  }
  function goalBox(v, title) {
    if (v == null) return '';
    const cls = pctCls(v), gap = v - 100;
    return `<div class="g4 goalbox"><div class="card kpi"><div class="l">● ${t('g_now')}</div><div class="v c-${cls}">${fmtPct(v)}</div><div class="s">${esc(title)}</div></div>
      <div class="card kpi"><div class="l">🎯 ${t('goal')}</div><div class="v">100%</div><div class="s">${t('g_goal_s')}</div></div>
      <div class="card kpi"><div class="l">${t('g_gap')}</div><div class="v ${gap >= 0 ? 'c-g' : 'c-' + cls}">${gap >= 0 ? '+' : ''}${gap.toFixed(1)} pts</div><div class="s">${gap >= 0 ? t('g_above') : t('g_below')}</div></div>
      <div class="card kpi"><div class="l">${t('status')}</div><div class="v c-${cls}" style="font-size:1.05em">${t('g_mean_' + cls)}</div><div class="s">🔴 &lt;${CFG.yellow}% · 🟡 ${CFG.yellow}–${CFG.green}% · 🟢 ≥${CFG.green}%</div></div></div>`;
  }
  const POP = {
    colors: () => ({ title: '🎨 ' + t('col_title'), html: colorPanelHTML() }),
    g_ib: sh => ({ title: '📥 ' + t('ib') + ' % ' + t('plan'), html: goalBox(headline(sh).ib, 'IB Total') + `<div class="grid2">${'<div>' + gauge(headline(sh).ib, 'IB Total', 'ib') + '</div><div>' + big(() => hourlyPctChart(sh)) + '</div>'}</div>` + tbl([t('process'), t('volume'), t('rate'), t('plan'), t('pct_plan'), t('delta_hrs')], ratesRows('ib')) }),
    g_ob: sh => ({ title: '📤 ' + t('ob') + ' % ' + t('plan'), html: goalBox(headline(sh).ob, 'DA') + `<div class="grid2">${'<div>' + gauge(headline(sh).ob, 'DA', 'ob') + '</div><div>' + big(() => hourlyPctChart(sh)) + '</div>'}</div>` + tbl([t('process'), t('volume'), t('rate'), t('plan'), t('pct_plan'), t('delta_hrs')], ratesRows('ob')) }),
    g_tp: sh => ({ title: '⚡ ' + t('throughput') + ' / DA', html: goalBox((((DATA.ppr[CFG.site] || {}).prod || {}).THROUGHPUT || {}).pct, t('throughput')) + `<div class="card" style="margin:.5em 0"><h3>📉 ${t('throughput')} · ${t('hourly_pct')}</h3>${big(() => tpChart(sh))}</div>` + tbl([t('node'), t('process'), t('volume'), t('rate'), t('plan'), t('pct_plan')], [].concat(...CFG.nodes.map(wh => ['DA', 'THROUGHPUT'].map(k => { const d = ((DATA.ppr[wh] || {}).prod || {})[k]; return d ? tr([wh, k === 'DA' ? t('ob') + ' (DA)' : t('throughput'), fmt(d.vol), fmt(d.rate, 1), fmt(d.plan, 1), pctPill(d.pct)]) : ''; })))) }),
    d_att: sh => { const m = attModel(sh), c = attCounts(m.list), hp = hcPlan(sh), where = {};
      m.list.filter(x => x.st === 'in' && x.proc).forEach(x => { const k = x.proc.dir + '|' + x.proc.proc; where[k] = (where[k] || 0) + 1; });
      return { title: '👥 ' + t('att_mix'), html: `<div class="grid2"><div>${donut({ seg: [{ l: t('ib'), v: c.ib, c: C_IB }, { l: t('ob'), v: c.ob, c: C_OB }, { l: t('other'), v: c.other, c: '#8e8e93' }], sub: t('clocked_in') })}</div><div>` +
        tbl([t('dept'), t('expected'), t('wp_planned'), t('clocked_in'), t('on_floor')], [['ib', c.ibR, hp.ib, c.ib], ['ob', c.obR, hp.ob, c.ob], ['other', c.otherR, null, c.other]].map(([d, r, pl, ck]) => tr([dTag(d), fmt(r), fmt(pl), fmt(ck), fmt(m.list.filter(x => x.st === 'in' && x.dept === d).length)]))) + '</div></div>' +
        tbl([t('current_process'), t('on_floor')], Object.entries(where).sort((a, b) => b[1] - a[1]).map(([k, n]) => { const [d, pr] = k.split('|'); return tr([`<span class="tag ${d}">${esc(pr)}</span>`, n]); })) };
    },
    d_status: sh => { const m = attModel(sh), c = attCounts(m.list), lst = s => m.list.filter(x => s(x)).slice(0, 150);
      const row = x => tr([`<div class="who">${avatar(x.e.id, x.e.name, 'sm')}<div><div class="nm">${empLink(x.e.id, x.e.name, sh)}</div><div class="lg">${esc(x.e.login || x.e.id)}</div></div></div>`, dTag(x.dept), esc(fmtName(x.e.mgr)), esc(x.e.shift), x.late != null ? '+' + x.late + 'm' : '—']);
      return { title: '🚦 ' + t('status_mix'), html: `<div class="grid2"><div>${donut({ seg: [{ l: t('on_floor'), v: c.in, c: C_G }, { l: t('on_break'), v: c.out, c: C_Y }, { l: t('left'), v: c.left, c: '#8e8e93' }, { l: t('no_checkin'), v: c.none, c: C_R }], center: c.in, sub: t('on_floor') })}</div><div>` +
        `<div class="ttl c-r">${t('no_checkin')} (${c.none})</div>` + tbl([t('associate'), t('dept'), t('manager'), t('shift'), t('late')], lst(x => x.st === 'none' && !x.other).map(row)) + '</div></div>' +
        `<div class="ttl c-o">${t('late')} (${c.late})</div>` + tbl([t('associate'), t('dept'), t('manager'), t('shift'), t('late')], lst(x => x.isLate).map(row)) };
    },
    cum_ib: sh => { const f = CFG.flows.find(x => x.id === UI.flowIB) || flowsDir('ib')[0]; return { title: '📥 ' + t('cum_title') + ' · ' + (f ? f.label : ''), html: `<div class="chips">${flowsDir('ib').map(x => `<button data-act="flowIB" data-v="${x.id}" class="sm ${f && f.id === x.id ? 'on' : ''}">${esc(x.label)}</button>`).join('')}</div>` + big(() => flowChart(f, sh)) + (f ? tbl([t('hour'), t('volume'), t('cumulative'), t('expected'), t('vs_expected')], cumRows(f, sh)) : '') }; },
    cum_ob: sh => { const f = CFG.flows.find(x => x.id === UI.flowOB) || flowsDir('ob')[0]; return { title: '📤 ' + t('cum_title') + ' · ' + (f ? f.label : ''), html: `<div class="chips">${flowsDir('ob').map(x => `<button data-act="flowOB" data-v="${x.id}" class="sm ${f && f.id === x.id ? 'on' : ''}">${esc(x.label)}</button>`).join('')}</div>` + big(() => flowChart(f, sh)) + (f ? tbl([t('hour'), t('volume'), t('cumulative'), t('expected'), t('vs_expected')], cumRows(f, sh)) : '') }; },
    hr_pct: sh => ({ title: '📈 ' + t('hourly_pct'), html: big(() => hourlyPctChart(sh)) + tbl([t('hour'), 'IB %', 'OB (DA) %', t('throughput') + ' %'], (DATA.hr[CFG.site] || []).filter(Boolean).map(h => { const a = h.items['IB Total'], d = h.prod && h.prod.DA, tp = h.prod && h.prod.THROUGHPUT; return tr([hrLabel(h), a && a.pct != null ? pctPill(a.pct) : '—', d && d.pct != null ? pctPill(d.pct) : '—', tp && tp.pct != null ? pctPill(tp.pct) : '—']); })) }),
    hr_rate: sh => { const names = trackedNames(CFG.site), pn = names.includes(UI.flowProc) ? UI.flowProc : names[0];
      return { title: '📊 ' + t('hourly_rate') + ' · ' + dn(pn), html: `<div class="chips"><select data-inp="flowProc">${names.map(n => `<option value="${esc(n)}"${n === pn ? ' selected' : ''}>${esc(dn(n))}</option>`).join('')}</select>${procLinkWin(CFG.site, pn, sh.start, new Date(Math.min(Date.now(), +sh.end)), t('verify_fclm'))}</div>` + big(() => hourlyRateChart(sh, pn)) +
        tbl([t('hour'), t('volume'), t('rate'), t('plan'), t('pct_plan'), ''], (DATA.hr[CFG.site] || []).filter(Boolean).map(h => { const it = h.items[pn]; return tr([hrLabel(h), fmt(it && it.vol), fmt(it && it.rate, 1), fmt(it && it.plan, 1), it && it.pct != null ? pctPill(it.pct) : '—', procLinkWin(CFG.site, pn, new Date(h.start), new Date(h.end), '🔗')]); })) };
    },
    pct_proc: sh => ({ title: '🏁 ' + t('pct_by_process'), html: `<div class="grid2"><div><div class="ttl c-ib">📥 ${t('ib')}</div>${tbl([t('process'), t('volume'), t('rate'), t('plan'), t('pct_plan'), t('delta_hrs')], ratesRows('ib'))}</div><div><div class="ttl c-ob">📤 ${t('ob')}</div>${tbl([t('process'), t('volume'), t('rate'), t('plan'), t('pct_plan'), t('delta_hrs')], ratesRows('ob'))}</div></div>` }),
    hc: sh => { const c = DATA.roster ? attCounts(attModel(sh).list) : {}, hp = hcPlan(sh), wp = wpFor(sh);
      const secs = wp ? Object.keys(wp.plan.sections).filter(k => k !== 'HEADCOUNT' && !/\|Total/.test(k)).map(k => { const s = wp.plan.sections[k], i = wpSecInfo(wp, k); return tr([`<span class="tag ${s.dir || 'mut'}">${esc(s.node)}</span> ${esc(s.name)}`, fmt(i.hc), fmt(i.avail), fmt(i.hrs), fmt(i.rate, 1)]); }) : [];
      return { title: '🧮 ' + t('hc_vs'), html: tbl([t('dept'), t('wp_planned'), t('clocked_in'), 'Δ'], [['ib', hp.ib, c.ib], ['ob', hp.ob, c.ob]].map(([d, pl, a]) => tr([dTag(d), fmt(pl), fmt(a), pl != null && a != null ? `<b class="${a >= pl ? 'c-g' : 'c-r'}">${fmtD(a - pl)}</b>` : '—']))) +
        (secs.length ? `<div class="ttl">📅 ${esc(wp.plan.week)} · ${t('wp_this_shift')}</div>` + tbl([t('wp_section'), t('wp_needed_hc'), t('wp_avail_hc'), t('wp_hours'), t('wp_plan_rate')], secs) : `<div class="hint">${t('wp_none')}</div>`) };
    },
    wk_ib: sh => ({ title: '🗓️ ' + t('week_trend') + ' · ' + t('ib'), html: `<div class="chips">${flowsDir('ib').map(x => `<button data-act="flowIB" data-v="${x.id}" class="sm ${UI.flowIB === x.id ? 'on' : ''}">${esc(x.label)}</button>`).join('')}</div>` + big(() => weekTrend('ib', sh)) + tbl([t('shift'), t('target'), t('actual'), '%'], weekRows('ib', sh)) }),
    wk_ob: sh => ({ title: '🗓️ ' + t('week_trend') + ' · ' + t('ob'), html: `<div class="chips">${flowsDir('ob').map(x => `<button data-act="flowOB" data-v="${x.id}" class="sm ${UI.flowOB === x.id ? 'on' : ''}">${esc(x.label)}</button>`).join('')}</div>` + big(() => weekTrend('ob', sh)) + tbl([t('shift'), t('target'), t('actual'), '%'], weekRows('ob', sh)) }),
  };
  /* v1.38: every box on a tab can open big. Inside the pop-up: ‹ › (or ← → keys / swipe) go through all boxes of the tab, ✕ / Esc closes. */
  function markZoom(el) {
    let i = 0;
    el.querySelectorAll('.card').forEach(c => {
      if (c.classList.contains('pop') || (c.parentElement && c.parentElement.closest('.card'))) return;
      const h = c.querySelector(':scope > h3'); if (!h || c.querySelector('textarea,input,[id]')) return;
      c.setAttribute('data-zid', i); if (!h.querySelector('.zbtn')) h.insertAdjacentHTML('beforeend', `<button class="zbtn" data-act="zoomCard" data-v="${i}" title="${esc(t('zm_open'))}">⤢</button>`); i++;
    });
  }
  function popSeq() {
    if (!body || !body.querySelectorAll) return [];
    try { return [...body.querySelectorAll('.card.pop[data-v], .card[data-zid]')].filter(c => !(c.parentElement && c.parentElement.closest('.card.pop,.card[data-zid]')))
      .map(c => c.hasAttribute('data-zid') ? 'zoom:' + c.getAttribute('data-zid') : c.getAttribute('data-v')).filter((k, i, a) => a.indexOf(k) === i && (/^zoom:/.test(k) || POP[k])); } catch (e) { return []; }
  }
  function popNav(d) { const s = popSeq(), i = s.indexOf(STATE.pop); if (i < 0 || s.length < 2) return; STATE.pop = s[(i + d + s.length) % s.length]; STATE.popTop = 1; renderPop(curShift()); }
  POP.__zoom = () => {
    const c = body && body.querySelector('[data-zid="' + String(STATE.pop).slice(5) + '"]'); if (!c) return { title: '—', html: `<div class="hint">${t('no_data')}</div>` };
    const x = c.cloneNode(true), h = x.querySelector(':scope > h3'); let title = '';
    if (h) { h.querySelectorAll('.zbtn,.zoom').forEach(b => b.remove()); title = h.innerHTML; h.remove(); }
    x.removeAttribute('data-zid'); x.classList.add('zcard');
    return { title, html: x.outerHTML, zoom: 1 };
  };
  function renderPop(sh) {
    const el = root && root.querySelector('.tcc-modal'); if (!el) return; const _mk = 1;
    const isZ = /^zoom:/.test(String(STATE.pop || ''));
    if (!STATE.pop || (!isZ && !POP[STATE.pop])) { el.classList.remove('show'); el.innerHTML = ''; return; }
    let r; try { r = (isZ ? POP.__zoom : POP[STATE.pop])(sh); } catch (e) { r = { title: 'Error', html: `<div class="err">${esc(e.message)}</div>` }; }
    const st = el.querySelector('.mbody') && !STATE.popTop ? el.querySelector('.mbody').scrollTop : 0; STATE.popTop = 0;
    r.html = markAdv(r.html);
    const seq = popSeq(), pi = seq.indexOf(STATE.pop), nav = pi >= 0 && seq.length > 1;
    el.innerHTML = (nav ? `<button class="mnav l" data-act="popNav" data-v="-1" title="${esc(t('zm_prev'))} (←)">‹</button>` : '') +
      `<div class="mbox${r.narrow ? ' narrow' : ''}${r.zoom || nav ? ' big' : ''}"><div class="mhead">${nav ? `<button data-act="popNav" data-v="-1" title="${esc(t('zm_prev'))} (←)">‹</button>` : ''}<b>${r.title}</b>${nav ? `<button data-act="popNav" data-v="1" title="${esc(t('zm_next'))} (→)">›</button><span class="tag">${pi + 1} / ${seq.length}</span>` : ''}<span class="tag mut">${esc(shiftLabel(sh))} · ${t('updated')} ${STATE.last ? hm(new Date(STATE.last)) : '—'}</span><span style="flex:1"></span>${nav ? `<span class="mut sm">← → ${t('zm_keys')}</span>` : ''}<button data-act="popClose" title="Esc">✕</button></div><div class="mbody">${r.html}</div></div>` +
      (nav ? `<button class="mnav r" data-act="popNav" data-v="1" title="${esc(t('zm_next'))} (→)">›</button>` : '');
    el.classList.add('show'); const mb = el.querySelector('.mbody'); if (mb) mb.scrollTop = st;
    if (!el._sw) { el._sw = 1; let sx = 0, sy = 0;
      el.addEventListener('touchstart', e => { const p = e.touches[0]; sx = p.clientX; sy = p.clientY; }, { passive: true });
      el.addEventListener('touchend', e => { const p = e.changedTouches[0], dx = p.clientX - sx, dy = p.clientY - sy; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) popNav(dx < 0 ? 1 : -1); }, { passive: true }); }
  }

  RENDER.flow = function (sh) {
    const pp = DATA.ppr[CFG.site] || null, h = headline(sh), att = DATA.roster ? attCounts(attModel(sh).list) : null, hp = hcPlan(sh);
    const tp = pp && pp.prod && pp.prod.THROUGHPUT ? pp.prod.THROUGHPUT.pct : null;
    const chipsFlow = (d, cur) => flowsDir(d).map(f => `<button data-act="${d === 'ib' ? 'flowIB' : 'flowOB'}" data-v="${f.id}" class="sm ${cur === f.id ? 'on' : ''}">${esc(f.label)} <span class="mut">${f.wh}</span></button>`).join('');
    const fIB = CFG.flows.find(f => f.id === UI.flowIB) || flowsDir('ib')[0], fOB = CFG.flows.find(f => f.id === UI.flowOB) || flowsDir('ob')[0];
    let o = `<div class="chips">${legend()}<span class="tag mut">⟳ ${t('updated')} ${STATE.last ? hm(new Date(STATE.last)) : '—'} · ${t('refresh_every')}: ${CFG.refreshMin}</span><span class="tag mut">⤢ ${t('click_details')}</span><span style="flex:1"></span><button data-act="tvOpen" class="on">📺 ${t('tv_view')}</button><button data-act="tvWin">🗗 ${t('tv_window')}</button></div>`;
    o += '<div class="g5">' +
      popCard('g_ib', 'ib', `<span class="c-ib">🎯 ${t('ib')} %</span>`, gauge(h.ib, 'IB Total', 'ib')) +
      popCard('g_ob', 'ob', `<span class="c-ob">🎯 ${t('ob')} %</span>`, gauge(h.ob, 'DA', 'ob')) +
      popCard('g_tp', '', `⚡ ${t('throughput')}`, gauge(tp, t('throughput'))) +
      popCard('d_att', '', `👥 ${t('att_mix')}`, att ? donut({ seg: [{ l: t('ib'), v: att.ib, c: C_IB }, { l: t('ob'), v: att.ob, c: C_OB }, { l: t('other'), v: att.other, c: '#8e8e93' }], sub: t('clocked_in') }) : loadingOr(false, '')) +
      popCard('d_status', '', `🚦 ${t('status_mix')}`, att ? donut({ seg: [{ l: t('on_floor'), v: att.in, c: C_G }, { l: t('on_break'), v: att.out, c: C_Y }, { l: t('left'), v: att.left, c: '#8e8e93' }, { l: t('no_checkin'), v: att.none, c: C_R }], center: att.in, sub: t('on_floor') }) : loadingOr(false, '')) +
      '</div><div class="g2">';
    o += popCard('cum_ib', 'ib', `<span class="c-ib">📥 ${t('cum_title')} · ${t('ib')}</span>`, `<div class="chips">${chipsFlow('ib', fIB && fIB.id)}</div>${flowChart(fIB, sh)}`);
    o += popCard('cum_ob', 'ob', `<span class="c-ob">📤 ${t('cum_title')} · ${t('ob')}</span>`, `<div class="chips">${chipsFlow('ob', fOB && fOB.id)}</div>${flowChart(fOB, sh)}`);
    o += popCard('hr_pct', '', `📈 ${t('hourly_pct')} · ${CFG.site}`, (DATA.hr[CFG.site] || []).length ? hourlyPctChart(sh) : loadingOr(false, ''));
    const names = trackedNames(CFG.site), pn = names.includes(UI.flowProc) ? UI.flowProc : names[0];
    o += popCard('hr_rate', '', `📊 ${t('hourly_rate')}`, `<div class="chips"><select data-inp="flowProc">${names.map(n => `<option value="${esc(n)}"${n === pn ? ' selected' : ''}>${esc(dn(n))}</option>`).join('')}</select>${procLinkWin(CFG.site, pn, sh.start, new Date(Math.min(Date.now(), +sh.end)), t('verify_fclm'))}</div>${hourlyRateChart(sh, pn)}`);
    const rows = []; if (pp) ['ib', 'ob'].forEach(d => rList(CFG.site, d).forEach(n => { const it = findItem(pp.items, n); if (it && it.plan > 0 && it.pct != null) rows.push({ l: dn(it.name), v: it.pct, dir: d }); }));
    o += popCard('pct_proc', '', `🏁 ${t('pct_by_process')} · ${CFG.site}`, rows.length ? hbarChart({ rows }) : loadingOr(false, ''));
    const hcb = []; if (att) { if (hp.ib != null) hcb.push({ l: 'IB ' + t('wp_planned'), v: hp.ib, c: C_IB, op: .45 }); hcb.push({ l: 'IB ' + t('actual'), v: att.ib, c: C_IB }); if (hp.ob != null) hcb.push({ l: 'OB ' + t('wp_planned'), v: hp.ob, c: C_OB, op: .45 }); hcb.push({ l: 'OB ' + t('actual'), v: att.ob, c: C_OB }); }
    o += popCard('hc', '', `🧮 ${t('hc_vs')}`, (hcb.length ? barChart({ bars: hcb, h: 230, minSlots: 4 }) : loadingOr(false, '')) + `<div class="sm mut">${t('wp_hc_note')}</div>`);
    o += popCard('wk_ib', 'ib', `<span class="c-ib">🗓️ ${t('week_trend')} · ${t('ib')}</span>`, weekTrend('ib', sh));
    o += popCard('wk_ob', 'ob', `<span class="c-ob">🗓️ ${t('week_trend')} · ${t('ob')}</span>`, weekTrend('ob', sh));
    return o + '</div>';
  };

  /* ---------- CPT: who is picking each destination ---------- */
  function personOf(p) {
    const rs = (DATA.roster || []).concat(DATA.rosterQ || []), lg = String(p.login || '').toLowerCase(), id = String(p.id || '');
    return rs.find(e => (lg && String(e.login || '').toLowerCase() === lg) || (id && (e.id === id || e.badge === id)) || (lg && (e.id === p.login || e.badge === p.login))) || null;
  }
  function pickerChips(c, dest) {
    const list = (c.pickList || {})[String(dest).replace(' (R)', '')] || [];
    if (!list.length) return `<div class="sm mut" style="margin-top:.35em">👷 ${t('no_pickers')}</div>`;
    return `<div class="pk">${list.map(p => { const r = personOf(p), nm = r ? fmtName(r.name) : (p.name || p.login || p.id || '?'), id = r ? r.id : (/^\d{6,}$/.test(p.id) ? p.id : '');
      return `<span class="pkc" title="${esc((p.zone ? p.zone + ' · ' : '') + p.pp)}">${avatar(id, nm, 'sm')}<span><b>${esc(nm)}</b><br><span class="mut">${esc((r && r.login) || p.login || p.id || '')}</span></span></span>`; }).join('')}</div>`;
  }
  const cptBase = RENDER.cpt;
  RENDER.cpt = function (sh) {
    let h = cptBase(sh); const c = DATA.cpt; if (!c || !CFG.cpt.on) return h;
    const now = Date.now(), lim = now + CFG.cpt.windowH * 36e5, win = c.entries.filter(e => e.cpt > now && e.cpt <= lim);
    // put the picker list inside each CPT card (cards are rendered in the same order as win)
    let k = 0; h = h.replace(/(<div class="sm mut">[^<]*?👷 \d+<\/div>)<\/div>/g, (m0, inner) => { const e = win[k++]; return inner + (e ? pickerChips(c, e.dest) : '') + '</div>'; });
    const dests = Object.keys(c.pickList || {}).sort(), named = dests.some(d => c.pickList[d].some(p => p.login || p.name || p.id));
    let pk = `<div class="ttl" style="margin-top:.9em">👷 ${t('pickers_by_dest')} <span class="tag mut">${fmt(c.pickTotal)} ${t('pickers').toLowerCase()}</span><a class="vlink" href="https://picking-console.na.picking.aft.a2z.com/fc/${esc(PKN())}/pick-workforce" target="_blank" rel="noopener">Pick Console <span class="ext">↗</span></a></div>`;
    pk += dests.length ? `<div class="pgrid">${dests.map(d => `<div class="card ob"><h3><span>🏭 ${esc(d)}</span><span class="pill p-na" style="min-width:auto">${c.pickList[d].length}</span></h3>${pickerChips(c, d)}</div>`).join('')}</div>` : `<div class="hint">${t('no_pickers')}</div>`;
    if (dests.length && !named && c.pickKeys) pk += `<div class="hint">Picking Console fields: ${esc(c.pickKeys)}</div>`;
    return h.includes('<!--PICKERS-->') ? h.replace('<!--PICKERS-->', pk) : h + pk;
  };

  /* ---------- v1.33 CPT visuals: pick progress chart on top + RXD outbound (staged / trailers / dwell / capacity) ---------- */
  function cptProgressChart(c) {
    const now = Date.now(), lim = now + CFG.cpt.windowH * 36e5;
    const rows = c.entries.filter(e => e.cpt > now - 2 * 36e5 && e.cpt <= lim).map(e => { const k = e.dest + '_' + e.cpt;
      return { e, rtp: e.rtp || 0, nyp: e.nyp || 0, pk: c.picked[k] || 0, pl: c.palletized[k] || 0, ld: c.loaded[k] || 0, men: (c.pickers || {})[String(e.dest).replace(' (R)', '')] || 0 }; })
      .filter(r => r.rtp + r.nyp + r.pk + r.pl + r.ld > 0).slice(0, 14);
    if (!rows.length) return '';
    const T = r => r.rtp + r.nyp + r.pk + r.pl + r.ld, mx = Math.max(...rows.map(T)), W = 760, L = 180, R = 150, rh = 26, Tp = 8, H = Tp + rows.length * rh + 26, iw = W - L - R;
    const seg = [['ld', '#5e5ce6', t('loaded')], ['pl', C_OB, t('palletized')], ['pk', C_G, t('picked')], ['nyp', '#ffb02e', t('nyp')], ['rtp', C_IB, t('rtp')]];
    let g = '', tot = { rtp: 0, nyp: 0, pk: 0, pl: 0, ld: 0 };
    rows.forEach((r, i) => {
      const y = Tp + i * rh, late = pickBy(r.e.cpt) <= now && (r.rtp + r.nyp) > 0, ssd = isSSD(r.e.dest);
      g += svgTxt(8, y + rh / 2 + 4, (ssd ? '◆ ' : '') + r.e.dest + ' · ' + hm(new Date(r.e.cpt)), { a: 'start', c: late ? C_R : 'var(--tx)', w: 1, fs: 12 });
      g += `<rect x="${L}" y="${y + 4}" width="${iw}" height="${rh - 8}" rx="4" fill="rgba(127,127,127,.12)"/>`;
      let x = L; seg.forEach(([k, col, lb]) => { const v = r[k]; tot[k] += v; if (!v) return; const w = Math.max(1.5, v / mx * iw);
        g += `<rect x="${x.toFixed(1)}" y="${y + 4}" width="${w.toFixed(1)}" height="${rh - 8}" fill="${col}"><title>${esc(r.e.dest + ' ' + r.e.label + ' — ' + lb + ': ' + fmt(v))}</title></rect>`; x += w; });
      const done = T(r) ? Math.round((r.pk + r.pl + r.ld) / T(r) * 100) : 0;
      g += svgTxt(W - R + 8, y + rh / 2 + 4, `${fmt(r.rtp + r.nyp)} ${t('left_s')} · ${done}% · 👷 ${r.men}`, { a: 'start', c: late ? C_R : done >= 95 ? C_G : 'var(--tx)', w: 1, fs: 11.5 });
    });
    g += svgTxt(L, H - 6, '0', { a: 'start' }) + svgTxt(L + iw, H - 6, fmt(mx), { a: 'end' });
    const all = tot.rtp + tot.nyp + tot.pk + tot.pl + tot.ld, dn = tot.pk + tot.pl + tot.ld;
    const K = (l, v, col, sub) => `<div class="card kpi"><div class="l">${l}</div><div class="v" ${col ? `style="color:${col}"` : ''}>${v}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div>`;
    return `<div class="card ob" style="margin-bottom:.7em"><h3><span>📊 ${t('cpt_prog_t')}</span><span class="tag mut">${t('cpt_window')} ${CFG.cpt.windowH} h</span></h3>
      <div class="g5" style="margin-bottom:.5em">${K('⏳ ' + t('to_pick'), fmt(tot.rtp + tot.nyp), C_IB, t('rtp') + ' ' + fmt(tot.rtp) + ' · ' + t('nyp') + ' ' + fmt(tot.nyp))}${K('✅ ' + t('picked'), fmt(tot.pk), C_G)}${K('📦 ' + t('palletized'), fmt(tot.pl), C_OB)}${K('🚛 ' + t('loaded'), fmt(tot.ld), '#5e5ce6')}${K('🎯 ' + t('progress'), (all ? Math.round(dn / all * 100) : 0) + '%', null, fmt(dn) + ' / ' + fmt(all) + ' · 👷 ' + fmt(c.pickTotal || 0))}</div>
      <svg viewBox="0 0 ${W} ${H}" class="chart">${g}</svg>
      <div class="gleg" style="justify-content:flex-start;margin-top:.3em">${seg.slice().reverse().map(([, col, lb]) => `<span><i style="background:${col}"></i>${esc(lb)}</span>`).join('')}<span>◆ SSD</span><span style="color:var(--r)">■ ${t('pick_late')}</span></div></div>`;
  }
  // v1.34: our own outbound view — built only from the Rodeo data the CPT tab already loads (no other script needed)
  const OB_LINKS = [['SSP Outbound Dock', 'https://trans-logistics.amazon.com/ssp/dock/hrz/ob'], ['Yard (YMS)', 'https://trans-logistics.amazon.com/yms/shipclerk/#/yard?availability=false'],
    ['Loads (IDX)', 'https://prod-na.us-east-1.idx-website.aft.amazon.dev/en_US/' + CFG.site + '/day-schedule?view=grid'], ['River', 'https://river.amazon.com/'],
    ['Rodeo ' + PKN(), 'https://rodeo-iad.amazon.com/' + PKN() + '/ExSD'], ['Pick Console ' + PKN(), 'https://picking-console.na.picking.aft.a2z.com/fc/' + PKN() + '/pick-workforce']];
  function obModel(c) {
    const now = Date.now(), by = {};
    const meta = c.meta || {}; c.entries.forEach(e => { meta[e.dest + '_' + e.cpt] = meta[e.dest + '_' + e.cpt] || { dest: e.dest, cpt: e.cpt, label: e.label }; });
    Object.keys(meta).forEach(k => { const m = meta[k]; if (!m || m.cpt < now - 12 * 36e5 || m.cpt > now + CFG.cpt.windowH * 36e5) return;
      const d = String(m.dest).replace(' (R)', ''), e = c.entries.find(x => x.dest + '_' + x.cpt === k);
      const o = by[d] = by[d] || { dest: d, pend: 0, pk: 0, pl: 0, ld: 0, next: null, ssd: isSSD(d), men: (c.pickers || {})[d] || 0 };
      o.pend += e ? e.units : 0; o.pk += c.picked[k] || 0; o.pl += c.palletized[k] || 0; o.ld += c.loaded[k] || 0;
      if (m.cpt > now && (!o.next || m.cpt < o.next.cpt)) o.next = m; });
    return Object.values(by).filter(o => o.pend + o.pk + o.pl + o.ld > 0).sort((a, b) => (a.next ? a.next.cpt : 9e15) - (b.next ? b.next.cpt : 9e15));
  }
  function rxdSection() {
    const c = DATA.cpt, upp = +CFG.cpt.unitsPerPallet || 0;
    const head = `<div class="ttl" style="margin-top:.9em">🚛 ${t('ob_t')} <span class="tag mut">Rodeo ${esc(PKN())}</span></div>
      <div class="chips" style="margin:.2em 0 .5em">${OB_LINKS.map(([l, u]) => `<a class="vlink" href="${esc(u)}" target="_blank" rel="noopener">${esc(l)} <span class="ext">↗</span></a>`).join('')}</div>`;
    if (!c) return head + `<div class="card"><div class="hint" style="margin:0">${t('no_data')}</div></div>`;
    const rows = obModel(c); if (!rows.length) return head + `<div class="card"><div class="hint" style="margin:0">${t('no_cpt')}</div></div>`;
    const pal = u => upp > 0 ? Math.ceil(u / upp) : null, now = Date.now();
    const mx = Math.max(1, ...rows.map(r => r.pk + r.pl + r.ld)), W = 760, L = 120, R = 120, rh = 22, Tp = 6, H = Tp + rows.length * rh + 18, iw = W - L - R;
    let g = '', T = { pend: 0, pk: 0, pl: 0, ld: 0, men: 0 };
    rows.forEach((r, i) => { const y = Tp + i * rh; Object.keys(T).forEach(k => T[k] += r[k] || 0);
      g += svgTxt(8, y + rh / 2 + 4, (r.ssd ? '◆ ' : '') + r.dest, { a: 'start', c: 'var(--tx)', w: 1, fs: 12 });
      g += `<rect x="${L}" y="${y + 3}" width="${iw}" height="${rh - 6}" rx="4" fill="rgba(127,127,127,.12)"/>`;
      let x = L; [['ld', '#5e5ce6', t('loaded')], ['pl', C_OB, t('palletized')], ['pk', C_G, t('picked')]].forEach(([k, col, lb]) => { const v = r[k]; if (!v) return; const w = Math.max(1.5, v / mx * iw);
        g += `<rect x="${x.toFixed(1)}" y="${y + 3}" width="${w.toFixed(1)}" height="${rh - 6}" fill="${col}"><title>${esc(r.dest + ' — ' + lb + ': ' + fmt(v))}</title></rect>`; x += w; });
      const p = pal(r.pl); g += svgTxt(W - R + 6, y + rh / 2 + 4, `${fmt(r.pl)} ${t('palletized').toLowerCase()}${p != null ? ' (~' + p + ' pal)' : ''}`, { a: 'start', c: r.pk > 0 && r.next && pickBy(r.next.cpt) <= now ? C_R : 'var(--tx)', w: 1, fs: 11 }); });
    const tbl = rows.map(r => { const ms = r.next ? r.next.cpt - now : null, cls = ms == null ? 'na' : cdClass(ms / 60000);
      return `<tr><td><b>${esc(r.dest)}</b>${r.ssd ? ' <span class="tag ssd">SSD</span>' : ''}</td><td>${r.next ? esc(r.next.label) + ` <span class="c-${cls} sm">${countdown(ms)}</span>` : '<span class="mut">—</span>'}</td>
        <td class="n">${fmt(r.pend)}</td><td class="n ${r.pk ? 'c-y' : ''}">${fmt(r.pk)}</td><td class="n"><b>${fmt(r.pl)}</b>${pal(r.pl) != null ? ` <span class="mut sm">~${pal(r.pl)}</span>` : ''}</td><td class="n">${fmt(r.ld)}</td><td class="n">👷 ${r.men}</td></tr>`; }).join('');
    return head + `<div class="g5" style="margin-bottom:.6em">${[['⏳ ' + t('to_pick'), fmt(T.pend), C_IB], ['✅ ' + t('ob_waiting'), fmt(T.pk), C_G], ['📦 ' + t('ob_staged'), fmt(T.pl) + (pal(T.pl) != null ? ' · ~' + pal(T.pl) + ' pal' : ''), C_OB], ['🚛 ' + t('loaded'), fmt(T.ld), '#5e5ce6'], ['👷 ' + t('pickers'), fmt(c.pickTotal || T.men), null]].map(([l, v, col]) => `<div class="card kpi"><div class="l">${l}</div><div class="v" ${col ? `style="color:${col}"` : ''}>${v}</div></div>`).join('')}</div>
      <div class="card ob"><h3><span>${t('ob_chart')}</span><span class="tag mut">${rows.length} ${t('destination').toLowerCase()}</span></h3><svg viewBox="0 0 ${W} ${H}" class="chart">${g}</svg>
      <div class="gleg" style="justify-content:flex-start">${[['#5e5ce6', t('loaded')], [C_OB, t('palletized')], [C_G, t('picked')]].map(([c2, l]) => `<span><i style="background:${c2}"></i>${l}</span>`).join('')}<span>◆ SSD</span></div></div>
      <div class="card" style="margin-top:.6em"><table><thead><tr><th>${t('destination')}</th><th>${t('ob_next')}</th><th class="n">${t('to_pick')}</th><th class="n">PickingPicked</th><th class="n">${t('palletized')}</th><th class="n">${t('loaded')}</th><th class="n">${t('pickers')}</th></tr></thead><tbody>${tbl}
      <tr style="font-weight:800"><td>TOTAL (${rows.length})</td><td></td><td class="n">${fmt(T.pend)}</td><td class="n">${fmt(T.pk)}</td><td class="n">${fmt(T.pl)}</td><td class="n">${fmt(T.ld)}</td><td></td></tr></tbody></table>
      <div class="hint" style="margin:.4em 0 0">${t('ob_hint')}${upp ? '' : ' ' + t('ob_upp')}</div></div>`;
  }
  const cptBase3 = RENDER.cpt;
  RENDER.cpt = function (sh) {
    let h = cptBase3(sh); const c = DATA.cpt; if (!CFG.cpt.on) return h;
    const top = c ? cptProgressChart(c) : '';
    return top + h + rxdSection();
  };

  /* ---------- Attendance: expected vs clocked, tenure, by shift start ---------- */
  const attBase = RENDER.att;
  RENDER.att = function (sh) {
    let h = attBase(sh); if (!DATA.roster) return h;
    const m = attModel(sh), c = attCounts(m.list), hp = hcPlan(sh), planHC = (hp.ib != null || hp.ob != null) ? (hp.ib || 0) + (hp.ob || 0) : null;
    const K = (st, label, v, sub, cls, extra) => `<div class="card kpi click ${extra || ''} ${UI.attStatus === st ? 'sel' : ''}" data-act="attStatus" data-v="${st}"><div class="l">${label}</div><div class="v ${cls || ''}">${v}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div>`;
    const pc = (a, b) => b ? ' · ' + Math.round(a / b * 100) + '%' : '';
    const top = '<div class="g8">' +
      K('expected', '📋 ' + t('expected_site'), c.roster, `${t('roster')}${planHC != null ? ' · ' + t('wp_planned') + ' ' + fmt(planHC) : ''}<br><b class="c-ib">IB</b> <span>${c.ibR}${hp.ib != null ? '/' + fmt(hp.ib) : ''}</span> · <b class="c-ob">OB</b> <span>${c.obR}${hp.ob != null ? '/' + fmt(hp.ob) : ''}</span>`) +
      K('clocked', '✅ ' + t('clocked_in'), c.clocked, `${t('of')} ${c.roster}${pc(c.clocked, c.roster)}<br><b class="c-ib">IB</b> <span>${c.ib}</span> · <b class="c-ob">OB</b> <span>${c.ob}</span> · ${t('other')} ${c.other}`, 'c-g') +
      K('in', '🟢 ' + t('on_floor'), c.in, `${t('on_break')} ${c.out} · ${t('left')} ${c.left}`, 'c-g') +
      K('none', '🔴 ' + t('no_checkin'), c.none, `${t('of')} ${c.roster}${pc(c.none, c.roster)}`, 'c-r') +
      K('late', '⏰ ' + t('late'), c.late, '> ' + CFG.roster.lateTol + ' min', 'c-o') +
      K('t1', '🌱 ' + t('ten_w1'), c.t1, t('ten_w1_s'), 'c-y') +
      K('t2', '🌿 ' + t('ten_w2'), c.t2, t('ten_w2_s'), 'c-y') +
      K('t3', '🌳 ' + t('ten_w3'), c.t3, t('ten_w3_s')) + '</div>';
    // by shift start time
    const g = {}; m.list.forEach(x => { const k = shStart(x); const r = g[k] || (g[k] = { exp: 0, ck: 0, inn: 0, none: 0, late: 0, ib: 0, ob: 0 }); if (!x.other) r.exp++; if (x.firstIn || x.st === 'in') { r.ck++; if (x.dept === 'ib') r.ib++; if (x.dept === 'ob') r.ob++; } if (x.st === 'in') r.inn++; if (x.st === 'none' && !x.other) r.none++; if (x.isLate) r.late++; });
    const keys = Object.keys(g).sort();
    const bys = `<div class="card" style="margin-top:.6em"><h3>🕐 ${t('by_start')}</h3><div class="sstart">${['all'].concat(keys).map(k => { const r = k === 'all' ? null : g[k];
      const asE = attStartEff(sh, m.list); return `<div class="ss ${asE === k ? 'sel' : ''}" data-act="attStart" data-v="${esc(k)}"><b>${k === 'all' ? t('all') : esc(k)}</b>${r ? `<div class="sm">${t('expected')} <b>${r.exp}</b> · ${t('clocked_in')} <b class="c-g">${r.ck}</b></div><div class="sm"><b class="c-ib">IB</b> <span>${r.ib}</span> · <b class="c-ob">OB</b> <span>${r.ob}</span> · ${t('on_floor')} ${r.inn}</div><div class="sm"><span class="c-r">${t('no_checkin')} ${r.none}</span> · <span class="c-o">${t('late')} ${r.late}</span></div>` : `<div class="sm">${c.roster} ${t('expected').toLowerCase()} · ${c.clocked} ${t('clocked_in').toLowerCase()}</div>`}</div>`; }).join('')}</div></div>`;
    // replace the first KPI row with the new summary
    const a = h.indexOf('<div class="row">'), b = h.indexOf('<div class="chips" style="margin-top:.7em">');
    if (a >= 0 && b > a) h = h.slice(0, a) + top + bys + h.slice(b);
    return h;
  };

  /* ---------- Daily plan: filled from the weekly plan ---------- */
  const planBase = RENDER.plan;
  RENDER.plan = function (sh) {
    let h = planBase(sh);
    const wp = wpFor(sh);
    h = h.replace(/(<div class="hint">)/, `<div class="chips">${wp ? `<span class="pill p-g" style="min-width:auto">📅 ${esc(wp.plan.week)} · ${t('wp_filled')}</span>` : `<button data-act="tab" data-v="week">📅 ${t('wp_upload')}</button>`}<button data-act="planReset">↺ ${t('reset_plan')}</button></div>$1`);
    return h;
  };

  /* ---------- Links as a tile grid with icons ---------- */
  const LINK_ICON = [[/rollup/i, '📊'], [/roster/i, '👥'], [/ppa|attendance/i, '🕒'], [/time on task/i, '⏱️'], [/transfer/i, '🔀'], [/time card/i, '🗓️'], [/engage/i, '💬'], [/kiosk/i, '📱'], [/zonera/i, '🧭'],
    [/tantei|troubleshoot/i, '🔧'], [/research/i, '🔍'], [/asin/i, '🧾'], [/stks|printer/i, '🖨️'], [/loads|idx/i, '🚚'], [/yard/i, '🅿️'], [/ib dock/i, '🛬'], [/unload|ssp/i, '📦'], [/ob monitor|rxd/i, '📺'],
    [/flow/i, '🌊'], [/inbound hub/i, '📥'], [/rodeo/i, '🐂'], [/eligib/i, '👤'], [/pick console/i, '🎯'], [/consolidation/i, '🧩'], [/routing dash/i, '🗺️'], [/routing/i, '🛣️'], [/sort/i, '🔃'], [/palletiz/i, '🧱'], [/dock/i, '🚛'], [/problem/i, '🛠️'], [/lead|support/i, '🧑‍💼'], [/rwc/i, '🧺'], [/receive/i, '📥']];
  const GROUP_COLOR = { 'FCLM': '#2d6cdf', 'A to Z': '#ff9900', 'Labor & floor tools': '#9b59b6', 'Dock & Yard': '#16a085', 'QYY7 Pick': '#7b2d8b', 'Avery': '#e67e22', 'Function Rollup TLC1': '#0073bb', 'Function Rollup QYY7': '#7b2d8b' };
  const iconFor = n => { const m = LINK_ICON.find(([rx]) => rx.test(n)); return m ? m[1] : '🔗'; };
  RENDER.links = function (sh) {
    const st = u => { const s = LINKSTAT[u]; if (!s) return ''; const c = s.s === 'ok' ? 'var(--g)' : s.s === 'login' ? 'var(--y)' : s.s === 'checking' ? '#777' : 'var(--r)'; const l = s.s === 'ok' ? t('reachable') : s.s === 'login' ? t('needs_login') : s.s === 'checking' ? t('checking') : t('failed'); return `<span class="dot ldot" style="background:${c}" title="${esc(l + ' ' + (s.code || ''))}"></span>`; };
    const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
    return `<div class="chips"><button data-act="checkLinks">🩺 ${t('check_links')}</button><span class="hint" style="margin:0">${t('link_note')}</span>
      <span class="tag mut"><span class="dot" style="background:var(--g)"></span>${t('reachable')} <span class="dot" style="background:var(--y);margin-left:.5em"></span>${t('needs_login')} <span class="dot" style="background:var(--r);margin-left:.5em"></span>${t('failed')}</span></div>` +
      getLinks(sh).map(g => `<div class="ttl" style="margin-top:.6em"><span class="dot" style="background:${GROUP_COLOR[g.g] || '#888'}"></span>${esc(g.g)}</div><div class="lgrid">` +
        g.items.map(([n, u]) => `<a class="ltile" href="${esc(u)}" target="_blank" rel="noopener" style="--lc:${GROUP_COLOR[g.g] || '#888'}">${st(u)}<span class="lic">${iconFor(n)}</span><span class="lnm">${esc(n)}</span><span class="lhost">${esc(host(u))}</span></a>`).join('') + '</div>').join('');
  };


  /* =====================================================================
   * 13e. v1.4 — RATES SCREENSHOT VIEW (fits the screen) + RATES IMAGE, TV VIEW, LINKS MENU
   * ===================================================================== */
  // ---- shrink (or grow, for TV) content so it fits its box with no scrolling ----
  function fitAll(scope) {
    if (!scope) return;
    scope.querySelectorAll('.fitout').forEach(o => {
      const inner = o.firstElementChild; if (!inner) return;
      if (body && o.closest('.tcc-body')) {
        const top = o.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop, pb = parseFloat(getComputedStyle(body).paddingBottom) || 0;
        o.style.height = Math.max(220, body.clientHeight - top - pb - 2) + 'px';
      }
      const Wd = o.clientWidth, Ht = o.clientHeight; if (!Wd || !Ht) return;
      const up = o.getAttribute('data-fit') === 'up' ? 1.8 : 1;
      const set = s => { inner.style.width = (Wd / s) + 'px'; inner.style.transform = 'scale(' + s + ')'; return inner.offsetHeight; };
      let s = 1;
      for (let i = 0; i < 6; i++) { const h = set(s), ns = Math.min(up, Ht / h); if (Math.abs(ns - s) < 0.005) break; s = ns; }
      let h = set(s); if (h * s > Ht + 1) { s = Ht / h; h = set(s); }
      if (s < 0.38) { s = 0.38; h = set(s); o.style.height = Math.ceil(h * s) + 'px'; }
    });
  }

  // ---- rates model (same rows as the Rates tab) ----
  function ratesModel() {
    return CFG.nodes.map(wh => {
      const pp = DATA.ppr[wh]; if (!pp) return { wh, none: true };
      const sec = d => (UI.ratesAll ? Object.values(pp.items).filter(i => i.dir === d).map(i => i.name) : rList(wh, d)).map(n => {
        const it = findItem(pp.items, n); if (!it) return null; const np = NO_PLAN_PROCESSES.includes(it.name);
        return { name: dn(it.name), raw: it.name, vol: it.vol, rate: it.rate, plan: np ? null : it.plan, pct: np ? null : it.pct, delta: np ? null : it.delta };
      }).filter(Boolean);
      return { wh, ib: sec('ib'), ob: sec('ob'), ibT: findItem(pp.items, 'IB Total'), da: pp.prod && pp.prod.DA, tp: pp.prod && pp.prod.THROUGHPUT };
    });
  }
  function ratesSnapHTML(sh) {
    const M = ratesModel(), nowE = new Date(Math.min(Date.now(), +sh.end));
    const k = (l, v, d) => `<span class="snk ${d ? 'c-' + d : ''}">${l} ${pctPill(v)}</span>`;
    let o = `<div class="snap"><div class="snaph"><b>📈 ${esc(CFG.nodes.join(' / '))} · ${t('tab_rates')}</b><span class="tag mut">${esc(shiftLabel(sh))}</span><span class="tag mut">${t('updated')} ${STATE.last ? hm(new Date(STATE.last)) : '—'}</span>${legend()}</div>`;
    o += '<div class="snapk">' + M.map(m => m.none ? '' : `<div class="snkn"><b>🏭 ${m.wh}</b>${k('IB Total', m.ibT && m.ibT.pct, 'ib')}${k(t('ob') + ' (DA)', m.da && m.da.pct, 'ob')}${k(t('throughput'), m.tp && m.tp.pct)}</div>`).join('') + '</div><div class="snapg">';
    M.forEach(m => {
      if (m.none) { o += `<div class="card"><h3>🏭 ${m.wh}</h3>${loadingOr(false, '')}</div>`; return; }
      ['ib', 'ob'].filter(d => !UI.ratesDir || UI.ratesDir === 'all' || UI.ratesDir === d).forEach(d => {
        o += `<div class="card ${d}"><h3><span class="c-${d}">${d === 'ib' ? '📥' : '📤'} ${m.wh} · ${t(d)}</span></h3><table class="st"><thead><tr><th>${t('process')}</th><th class="n">${t('volume')}</th><th class="n">${t('rate')}</th><th class="n">${t('plan')}</th><th class="n">%</th></tr></thead><tbody>` +
          (m[d].length ? m[d].map(r => `<tr><td>${procLinkWin(m.wh, r.raw, sh.start, nowE, r.name)}${pDesc(r.raw)}</td><td class="n">${fmt(r.vol)}</td><td class="n">${fmt(r.rate, 1)}</td><td class="n">${r.plan ? fmt(r.plan, 1) : '<span class="mut">—</span>'}</td><td class="n">${r.plan ? pctPill(r.pct) : '<span class="pill p-na">—</span>'}</td></tr>`).join('')
            : `<tr><td colspan="5" class="mut">${t('no_data')}</td></tr>`) + '</tbody></table></div>';
      });
    });
    return o + `</div><div class="by" style="text-align:right;margin-top:.35em">${t('created_by')} ${AUTHOR}</div></div>`;
  }
  // ---- rates as a PNG image (for the EOS report) ----
  function ratesPNG(sh) {
    const M = ratesModel().filter(m => !m.none), S = 2, Wd = 1600, pad = 24, colW = (Wd - pad * 3) / 2, rowH = 30, headH = 36;
    const nRows = m => Math.max(m.ib.length, m.ob.length, 1);
    let Ht = 96; M.forEach(m => { Ht += 46 + headH + nRows(m) * rowH + 10 + 18; }); Ht += 34;
    const cv = document.createElement('canvas'); cv.width = Wd * S; cv.height = Ht * S;
    const c = cv.getContext('2d'); c.scale(S, S);
    const F = '"Segoe UI", Roboto, Arial, sans-serif';
    const rr = (x, y, w, h, r, fill) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fillStyle = fill; c.fill(); };
    const tx = (s, x, y, o) => { o = o || {}; c.font = `${o.w || 400} ${o.s || 15}px ${F}`; c.fillStyle = o.c || '#eef1f6'; c.textAlign = o.a || 'left'; c.textBaseline = 'middle'; c.fillText(String(s), x, y); };
    const tw = (s, sz, w) => { c.font = `${w || 400} ${sz}px ${F}`; return c.measureText(String(s)).width; };
    const col = p => ({ g: '#32d74b', y: '#ffd60a', r: '#ff453a' }[pctCls(p)] || '#99a2b3');
    const bg = p => ({ g: 'rgba(50,215,75,.2)', y: 'rgba(255,214,10,.2)', r: 'rgba(255,69,58,.22)' }[pctCls(p)] || 'rgba(255,255,255,.08)');
    const pill = (p, xr, y) => { const s = fmtPct(p), w = Math.max(72, tw(s, 14, 700) + 20); rr(xr - w, y - 12, w, 24, 12, bg(p)); tx(s, xr - w / 2, y, { w: 700, s: 14, c: col(p), a: 'center' }); return w; };
    c.fillStyle = '#0e1016'; c.fillRect(0, 0, Wd, Ht);
    tx(CFG.nodes.join(' / ') + ' · ' + t('tab_rates'), pad, 32, { w: 800, s: 26 });
    tx(shiftLabel(sh) + '   ·   ' + t('updated') + ' ' + (STATE.last ? hm(new Date(STATE.last)) : '—'), pad, 64, { s: 15, c: '#99a2b3' });
    let lx = Wd - pad;
    [[`< ${CFG.yellow}% ${t('below')}`, '#ff453a'], [`${CFG.yellow}–${CFG.green}% ${t('near')}`, '#ffd60a'], [`≥ ${CFG.green}% ${t('on_target')}`, '#32d74b']].forEach(([l, cc]) => {
      tx(l, lx, 32, { s: 14, c: '#99a2b3', a: 'right' }); lx -= tw(l, 14) + 8; c.beginPath(); c.arc(lx - 6, 32, 6, 0, Math.PI * 2); c.fillStyle = cc; c.fill(); lx -= 28; });
    tx('IB = Inbound', Wd - pad - 150, 64, { s: 14, c: RAW_IB, w: 700, a: 'right' }); tx('OB = Outbound', Wd - pad, 64, { s: 14, c: RAW_OB, w: 700, a: 'right' });
    let y = 96;
    M.forEach(m => {
      rr(pad, y, Wd - pad * 2, 38, 10, '#161a22'); tx('🏭 ' + m.wh, pad + 14, y + 19, { w: 800, s: 19 });
      let xr = Wd - pad - 12;
      [[t('throughput'), m.tp && m.tp.pct], [t('ob') + ' (DA)', m.da && m.da.pct], ['IB Total', m.ibT && m.ibT.pct]].forEach(([l, v]) => { const w = pill(v, xr, y + 19); tx(l, xr - w - 8, y + 19, { s: 14, c: '#99a2b3', a: 'right' }); xr -= w + 8 + tw(l, 14) + 26; });
      y += 46;
      const n = nRows(m);
      ['ib', 'ob'].forEach((d, k) => {
        const x = pad + k * (colW + pad), ac = d === 'ib' ? RAW_IB : RAW_OB, hgt = headH + n * rowH + 10;
        rr(x, y, colW, hgt, 10, '#161a22'); c.fillStyle = ac; c.fillRect(x + 10, y, colW - 20, 3);
        const X = { name: x + 14, vol: x + colW * 0.56, rate: x + colW * 0.69, plan: x + colW * 0.81, pct: x + colW - 12 };
        tx((d === 'ib' ? '📥 ' : '📤 ') + t(d), X.name, y + 19, { w: 800, s: 15, c: ac });
        [[t('volume'), X.vol], [t('rate'), X.rate], [t('plan'), X.plan], ['% ' + t('plan'), X.pct]].forEach(([l, xx]) => tx(l.toUpperCase(), xx, y + 19, { w: 600, s: 12, c: '#99a2b3', a: 'right' }));
        m[d].forEach((r, i) => {
          const yy = y + headH + i * rowH + rowH / 2;
          if (i % 2) { c.fillStyle = 'rgba(255,255,255,.035)'; c.fillRect(x + 6, yy - rowH / 2, colW - 12, rowH); }
          let nm = r.name; const mx = X.vol - X.name - 90; while (tw(nm, 15, 600) > mx && nm.length > 4) nm = nm.slice(0, -1); if (nm !== r.name) nm += '…';
          tx(nm, X.name, yy, { w: 600, s: 15 }); tx(fmt(r.vol), X.vol, yy, { s: 15, a: 'right' }); tx(fmt(r.rate, 1), X.rate, yy, { s: 15, a: 'right' });
          tx(r.plan ? fmt(r.plan, 1) : '—', X.plan, yy, { s: 15, a: 'right', c: r.plan ? '#eef1f6' : '#99a2b3' });
          if (r.plan) pill(r.pct, X.pct, yy); else tx('—', X.pct - 36, yy, { c: '#99a2b3', a: 'center' });
        });
        if (!m[d].length) tx(t('no_data'), X.name, y + headH + rowH / 2, { c: '#99a2b3' });
      });
      y += headH + n * rowH + 10 + 18;
    });
    tx(CFG.nodes.join(' / ') + ' ' + t('title') + ' · ' + t('created_by') + ' ' + AUTHOR, Wd - pad, Ht - 16, { s: 12, c: '#99a2b3', a: 'right' });
    return cv;
  }

  // v1.41 — EOS image: the data only, in this order: Plan del turno → INBOUND rates → OUTBOUND rates (TLC1 | QYY7 side by side)
  function eosPNG(sh, lang) {
    lang = lang || eosLang(); const LL = (es, en) => lang === 'en' ? en : es;
    const M = ratesModel(), S = 2, Wd = 1600, pad = 24, colW = (Wd - pad * 3) / 2, rowH = 34, headH = 34;
    const F = '"Segoe UI", Roboto, Arial, sans-serif', P = planRows(sh);
    const plans = CFG.nodes.map(wh => P.filter(x => x.wh === wh && x.target));
    // v1.44: headcount next to the volume goal — shows WHY a goal can be missed while rates are green
    const A = eosAuto(sh), hcP = (A.hc.ib != null || A.hc.ob != null) ? Math.round((A.hc.ib || 0) + (A.hc.ob || 0)) : null, si = Math.max(0, CFG.nodes.indexOf(CFG.site));
    if (hcP && A.aa != null && plans[si]) plans[si] = plans[si].concat([{ label: 'Headcount (AA)', target: hcP, actual: A.aa, hc: 1, pace: { expected: hcP, delta: A.aa - hcP, pct: A.aa / hcP * 100 } }]);
    const goalRows = [].concat(...plans).filter(p => !p.hc), goalMet = goalRows.filter(p => { const q = p.pace || {}; return (q.pctExp != null ? q.pctExp : q.pct != null ? q.pct : (p.actual || 0) / p.target * 100) >= CFG.green; }).length;
    const shiftDone = Date.now() >= +sh.end;
    const rows = (wh, d) => { const m = M.find(x => x.wh === wh); if (!m || m.none) return []; const L = m[d].filter(x => (x.rate > 0) || (x.pct != null && x.pct > 0)); const tot = d === 'ib' ? m.ibT : null; if (tot && !L.some(x => /^IB Total$/i.test(x.raw))) L.push({ name: 'IB Total', raw: 'IB Total', rate: tot.rate, plan: tot.plan, pct: tot.pct, delta: tot.delta }); return L; };
    const perf = [].concat(...CFG.nodes.map(w => rows(w, 'ib').concat(rows(w, 'ob')))).filter(r => r.plan && r.pct != null), perfG = perf.filter(r => r.pct >= CFG.green).length;
    const sec = [{ k: 'plan', title: LL('1 · META DEL TURNO', '1 · SHIFT PLAN GOAL'), sub: LL('Volumen: plan vs real — ¿llegamos a la meta?', 'Volume: plan vs actual — did we reach the goal?'), n: Math.max(1, ...plans.map(x => x.length)) },
      { k: 'ib', title: LL('2 · DESEMPEÑO INBOUND', '2 · INBOUND PERFORMANCE'), sub: LL('Rate por hora vs plan', 'Rate per hour vs plan'), n: Math.max(1, ...CFG.nodes.map(w => rows(w, 'ib').length)) },
      { k: 'ob', title: LL('3 · DESEMPEÑO OUTBOUND', '3 · OUTBOUND PERFORMANCE'), sub: LL('Rate por hora vs plan', 'Rate per hour vs plan'), n: Math.max(1, ...CFG.nodes.map(w => rows(w, 'ob').length)) }];
    let Ht = 170; sec.forEach(s => { Ht += 62 + 46 + headH + s.n * rowH + 22; }); Ht += 70;
    const cv = document.createElement('canvas'); cv.width = Wd * S; cv.height = Ht * S; const c = cv.getContext('2d'); c.scale(S, S);
    const rr = (x, y, w, h, r, fill, stroke) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.5; c.stroke(); } };
    const tx = (s, x, y, o) => { o = o || {}; c.font = `${o.w || 400} ${o.s || 16}px ${F}`; c.fillStyle = o.c || '#eef1f6'; c.textAlign = o.a || 'left'; c.textBaseline = 'middle'; c.fillText(String(s), x, y); };
    const tw = (s, sz, w) => { c.font = `${w || 400} ${sz}px ${F}`; return c.measureText(String(s)).width; };
    const col = p => ({ g: '#32d74b', y: '#ffb340', r: '#ff5a50' }[pctCls(p)] || '#99a2b3'), bg = p => ({ g: 'rgba(50,215,75,.18)', y: 'rgba(255,179,64,.2)', r: 'rgba(255,69,58,.22)' }[pctCls(p)] || 'rgba(255,255,255,.08)');
    const pill = (p, xr, y) => { const s = fmtPct(p), w = Math.max(84, tw(s, 15, 700) + 22); rr(xr - w, y - 13, w, 26, 13, bg(p)); tx(s, xr - w / 2, y, { w: 700, s: 15, c: col(p), a: 'center' }); };
    const N = v => v == null ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: 0 });
    const NC = '#a78bfa';   // node accent (TLC1 blue, QYY7 purple)
    c.fillStyle = '#0b0f16'; c.fillRect(0, 0, Wd, Ht);
    tx('EOS · ' + CFG.nodes.join(' / '), pad, 36, { w: 800, s: 30 });
    tx(LL('Turno ' + (sh.type === 'day' ? 'Día' : 'Noche'), (sh.type === 'day' ? 'Day' : 'Night') + ' Shift') + ' · ' + dmy(sh.start) + ' ' + hm(sh.start) + ' – ' + dmy(sh.end) + ' ' + hm(sh.end) + '   ·   ' + LL('Actualizado ', 'Updated ') + (STATE.last ? hm(new Date(STATE.last)) : '—'), pad, 72, { s: 16, c: '#99a2b3' });
    let lx = Wd - pad; [[`< ${CFG.yellow}%`, '#ff5a50'], [`≥ ${CFG.yellow}%`, '#ffb340'], [`≥ ${CFG.green}%`, '#32d74b']].forEach(([l, cc]) => { tx(l, lx, 36, { s: 15, c: '#c9d1dd', a: 'right' }); lx -= tw(l, 15) + 10; c.beginPath(); c.arc(lx - 6, 36, 6, 0, Math.PI * 2); c.fillStyle = cc; c.fill(); lx -= 30; });
    tx('IB = Inbound', Wd - pad - 160, 72, { s: 15, c: RAW_IB, w: 700, a: 'right' }); tx('OB = Outbound', Wd - pad, 72, { s: 15, c: RAW_OB, w: 700, a: 'right' });
    // summary chips: goal vs performance vs headcount
    const chip = (x, label, val, good) => { const s = label + '  ' + val, w = tw(s, 17, 800) + 34; rr(x, 92, w, 40, 20, good == null ? 'rgba(255,255,255,.07)' : good ? 'rgba(50,215,75,.16)' : 'rgba(255,69,58,.18)', good == null ? 'rgba(255,255,255,.15)' : good ? '#32d74b88' : '#ff5a5088');
      tx(label, x + 17, 112, { s: 15, c: '#c9d1dd', w: 600 }); tx(val, x + 17 + tw(label + '  ', 15, 600), 112, { s: 17, w: 800, c: good == null ? '#eef1f6' : good ? '#32d74b' : '#ff5a50' }); return x + w + 14; };
    let cx2 = pad;
    cx2 = chip(cx2, LL('Meta del turno', 'Shift goal') + (shiftDone ? '' : LL(' (al ritmo)', ' (on pace)')), goalMet + ' / ' + goalRows.length, goalRows.length ? goalMet === goalRows.length : null);
    cx2 = chip(cx2, LL('Desempeño en verde', 'Performance green'), perfG + ' / ' + perf.length, perf.length ? perfG >= perf.length * 0.8 : null);
    if (hcP && A.aa != null) cx2 = chip(cx2, 'HC', A.aa + ' / ' + hcP, A.aa >= hcP * 0.95);
    let y = 160;
    sec.forEach(s => {
      const ac = s.k === 'ib' ? RAW_IB : s.k === 'ob' ? RAW_OB : '#5aa0ff', boxH = 46 + headH + s.n * rowH + 12;
      rr(pad - 8, y - 6, Wd - pad * 2 + 16, 62 + boxH + 6, 16, 'rgba(255,255,255,.02)', /^#[0-9a-f]{6}$/i.test(ac) ? ac + '66' : 'rgba(255,255,255,.15)');
      tx(s.title, pad + 8, y + 22, { w: 900, s: 26, c: '#ffffff' }); if (s.sub) tx(s.sub, pad + 8 + tw(s.title, 26, 900) + 16, y + 24, { s: 15, c: '#99a2b3' });
      y += 56;
      CFG.nodes.forEach((wh, k) => {
        const x = pad + k * (colW + pad), nc = k ? NC : '#5aa0ff';
        rr(x, y, colW, boxH, 12, '#141a24', 'rgba(255,255,255,.08)'); c.fillStyle = nc; c.fillRect(x + 14, y + 14, 4, 20); tx(wh, x + 26, y + 24, { w: 800, s: 19 });
        const hy = y + 46 + headH / 2;
        if (s.k === 'plan') {
          const X = [x + 16, x + colW * .40, x + colW * .55, x + colW * .70, x + colW * .83, x + colW - 14];
          [[LL('Flujo', 'Flow'), X[0], 'left'], [LL('Meta', 'Goal'), X[1], 'right'], [shiftDone ? LL('Meta', 'Goal') : LL('Esperado', 'Expected'), X[2], 'right'], [LL('Real', 'Actual'), X[3], 'right'], ['Δ', X[4], 'right'], ['% ' + LL('Meta', 'Goal'), X[5] - 42, 'center']].forEach(([l, xx, al]) => tx(l, xx, hy, { s: 14, c: '#99a2b3', a: al }));
          c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + 12, y + 46 + headH - 1, colW - 24, 1);
          const L = plans[k]; if (!L.length) tx(LL('Sin datos', 'No data'), X[0], hy + rowH, { c: '#99a2b3' });
          L.forEach((p, i) => { const yy = y + 46 + headH + i * rowH + rowH / 2, q = p.pace || {}, d = q.delta;
            if (p.hc) { c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + 12, yy - rowH / 2, colW - 24, 1); }
            tx(p.label, X[0], yy, { s: 16, w: p.hc ? 800 : 600, c: p.hc ? '#c9d1dd' : '#eef1f6' }); tx(N(p.target), X[1], yy, { s: 16, a: 'right' }); tx(N(q.expected), X[2], yy, { s: 16, a: 'right' }); tx(N(p.actual), X[3], yy, { s: 16, a: 'right' });
            if (d != null) { const dw = Math.max(80, tw((d >= 0 ? '+' : '') + N(d), 16, 700) + 16); rr(X[4] - dw + 6, yy - 14, dw, 28, 6, d >= 0 ? 'rgba(50,215,75,.14)' : 'rgba(255,69,58,.16)'); tx((d >= 0 ? '+' : '') + N(d), X[4], yy, { s: 16, w: 700, a: 'right', c: d >= 0 ? '#32d74b' : '#ff5a50' }); } else tx('—', X[4], yy, { a: 'right', c: '#99a2b3' });
            pill(q.pct != null ? q.pct : (p.target ? (p.actual || 0) / p.target * 100 : null), X[5], yy); });
        } else {
          const X = [x + 16, x + colW * .55, x + colW * .66, x + colW * .78, x + colW - 14];
          [[LL('Proceso', 'Process'), X[0], 'left'], ['Rate', X[1], 'right'], ['Plan', X[2], 'right'], [LL('Var (h)', 'Var (h)'), X[3], 'right'], ['% Plan', X[4] - 46, 'center']].forEach(([l, xx, al]) => tx(l, xx, hy, { s: 14, c: '#99a2b3', a: al }));
          c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + 12, y + 46 + headH - 1, colW - 24, 1);
          const L = rows(wh, s.k); if (!L.length) tx(LL('Sin datos', 'No data'), X[0], hy + rowH, { c: '#99a2b3' });
          L.forEach((r, i) => { const yy = y + 46 + headH + i * rowH + rowH / 2, tot = /total$/i.test(r.raw) && /^IB Total$/i.test(r.raw);
            if (i % 2) { c.fillStyle = 'rgba(255,255,255,.03)'; c.fillRect(x + 8, yy - rowH / 2, colW - 16, rowH); }
            let nm = r.name; while (tw(nm, 16, 600) > X[1] - X[0] - 70 && nm.length > 4) nm = nm.slice(0, -1); if (nm !== r.name) nm += '…';
            tx(nm, X[0], yy, { s: 16, w: tot ? 800 : 600 }); tx(N(r.rate), X[1], yy, { s: 16, a: 'right' }); tx(r.plan ? N(r.plan) : '—', X[2], yy, { s: 16, a: 'right', c: r.plan ? '#eef1f6' : '#99a2b3' });
            tx(r.delta == null ? '—' : (r.delta >= 0 ? '+' : '') + Number(r.delta).toFixed(2), X[3], yy, { s: 16, a: 'right', c: r.delta == null ? '#99a2b3' : r.delta >= 0 ? '#cfe9d6' : '#ffb4ae' });
            if (r.plan) { pill(r.pct, X[4], yy); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(X[4] - 92, yy + 14, 92, 3); c.fillStyle = col(r.pct); c.fillRect(X[4] - 92, yy + 14, 92 * Math.min(1, (r.pct || 0) / 100), 3); }
            else tx('—', X[4] - 46, yy, { c: '#99a2b3', a: 'center' }); });
        }
      });
      y += boxH + 22;
    });
    tx(LL('Meta del turno = volumen total vs plan (depende de HC y horas).  Desempeño = rate por hora vs plan (qué tan bien trabajamos).  Se puede tener desempeño en verde y no llegar a la meta si faltó HC.',
      'Shift goal = total volume vs plan (depends on HC and hours).  Performance = rate per hour vs plan (how well we worked).  Rates can be green and the goal missed when HC was short.'), pad, Ht - 42, { s: 14, c: '#99a2b3' });
    tx(CFG.nodes.join(' / ') + ' Command Center · ' + AUTHOR.split(' (')[0], Wd - pad, Ht - 14, { s: 12, c: '#6b7586', a: 'right' });
    return cv;
  }

  const ratesBase = RENDER.rates;
  RENDER.rates = function (sh) {
    const v = UI.ratesView || 'fit';
    const bar = `<div class="chips"><button data-act="ratesView" data-v="fit" class="${v === 'fit' ? 'on' : ''}">📸 ${t('snap_view')}</button><button data-act="ratesView" data-v="detail" class="${v === 'detail' ? 'on' : ''}">☰ ${t('detail_view')}</button>` +
      `<span class="mut">|</span><span class="rdir">${[['all', '⇄ ' + t('all')], ['ib', '📥 ' + t('ib')], ['ob', '📤 ' + t('ob')]].map(([k, l]) => `<button data-act="ratesDir" data-v="${k}" class="${(UI.ratesDir || 'all') === k ? 'on' : ''} rd-${k}">${l}</button>`).join('')}</span>` +
      `<span class="mut">|</span><button data-act="ratesScroll" class="${UI.ratesScroll ? '' : 'on'}" title="${esc(t('fit_hint'))}">⤢ ${t('fit_screen')}</button>` + (v === 'fit' ? `<span class="mut">|</span><button data-act="ratesAll" class="${UI.ratesAll ? 'on' : ''}">${t('all_processes')}</button><button data-act="ratesPNG">🖼 ${t('dl_png')}</button><button data-act="ratesCopy">📋 ${t('copy_img')}</button><span class="hint" style="margin:0">${t('snap_hint')}</span>` : '') + '</div>';
    if (v === 'detail') return bar + (UI.ratesScroll ? ratesBase(sh) : `<div class="fitout"><div class="fitin rfit">${ratesBase(sh)}</div></div>`);
    return bar + srcErr(CFG.nodes.map(wh => 'ppr_' + wh)) + `<div class="fitout"><div class="fitin">${ratesSnapHTML(sh)}</div></div>`;
  };

  // ---- Weekly Plan tab: sub-menu Plan · Links · Data Sources ----
  const weekBase = RENDER.week;
  RENDER.week = function (sh) {
    const sub = UI.weekSub || 'plan', B = (v, l) => `<button data-act="weekSub" data-v="${v}" class="${sub === v ? 'on' : ''}">${l}</button>`;
    return `<div class="chips subtabs">${B('plan', '📅 ' + t('wp_title'))}${B('links', '🔗 ' + t('tab_links'))}${B('sources', '🩺 ' + t('tab_sources'))}</div>` +
      (sub === 'links' ? RENDER.links(sh) : sub === 'sources' ? RENDER.sources(sh) : weekBase(sh));
  };
  // ---- v1.62 SITE SETUP: any site picks its site(s) and everything fills in ----
  const toMin = x => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(x || '').trim()); return m ? (+m[1]) * 60 + (+m[2]) : null; };
  const fromMin = m => { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
  const parseBreaks = s => String(s || '').split(/[,;]+/).map(x => x.trim().split(/\s*[-–]\s*/)).filter(p => p.length === 2 && toMin(p[0]) != null && toMin(p[1]) != null).map(p => [fromMin(toMin(p[0])), fromMin(toMin(p[1]))]);
  function autoBlocks(s, e, brks) {   // 3 time blocks: cut at the end of each break, or in thirds (30-min steps)
    const a = toMin(s); let b = toMin(e); if (a == null || b == null) return null; if (b <= a) b += 1440;
    let cuts = (brks || []).map(x => { let m = toMin(x[1]); if (m <= a) m += 1440; return m; }).filter(m => m > a + 60 && m < b - 30).sort((x, y) => x - y).slice(0, 2);
    if (cuts.length < 2) { const L = b - a; cuts = [a + Math.round(L / 3 / 30) * 30, a + Math.round(2 * L / 3 / 30) * 30]; }
    const pts = [a].concat(cuts, [b]); return pts.slice(0, -1).map((p, i) => [fromMin(p), fromMin(pts[i + 1])]);
  }
  const suVal = id => { const el = root && root.querySelector('#su-' + id); return el ? String(el.value || '').trim() : ''; };
  function suRead() { const v = {}; ['site', 'sis', 'cpt', 'ds', 'de', 'db', 'ns', 'ne', 'nb', 'lang', 'slack'].forEach(k => { v[k] = suVal(k); }); ['site', 'sis', 'cpt'].forEach(k => { v[k] = v[k].toUpperCase().replace(/[^A-Z0-9]/g, ''); }); STATE.su = v; return v; }
  function suDefaults() {
    const S = CFG.shifts, bs = b => (b || []).map(x => x.join('-')).join(', ');
    return { site: CFG.setupDone ? CFG.site : '', sis: CFG.setupDone ? (SIS() || '') : '', cpt: CFG.setupDone && CFG.cpt.on ? (CFG.cpt.node || '') : '', ds: S.day.start, de: S.day.end, db: bs(S.day.breaks), ns: S.night.start, ne: S.night.end, nb: bs(S.night.breaks), lang: CFG.lang, slack: (CFG.slack || {}).channel || '' };
  }
  POP.setup = () => {
    const v = STATE.su || suDefaults(), I = (id, ph, w, extra) => `<input id="su-${id}" value="${esc(v[id] || '')}" placeholder="${esc(ph)}" style="width:${w || 7}em" ${extra || ''}>`;
    if (!STATE.sites && !STATE.sitesBusy) { STATE.sitesBusy = true; loadSiteList(false).then(d => { STATE.sites = d; }).catch(e => { STATE.sitesErr = e.message; }).then(() => { STATE.sitesBusy = false; if (STATE.pop === 'setup') { suRead(); renderPop(curShift()); } }); }
    const SL = STATE.sites || {}, codes = Object.keys(SL).sort(), dl = `<datalist id="su-sitelist">${codes.map(c => `<option value="${esc(c)}">${esc(SL[c] || '')}</option>`).join('')}</datalist>`;
    const LI = 'list="su-sitelist" autocomplete="off"';
    const S = STATE.sim, simRows = S && S.res.length ? S.res.slice().sort((a, b) => b.pct - a.pct || b.jac - a.jac).slice(0, 25) : [];
    const sim = `<div class="card" style="margin-top:.6em"><h3>🔍 ${t('sim_t')} <span class="tag mut">${esc((S && S.ref) || [v.site, v.sis].filter(Boolean).join(' + ') || CFG.site)}</span></h3>
      <div class="hint sm">${t('sim_h')}</div>
      <div class="chips" style="margin:.35em 0"><label class="sm">${t('sim_pf')} <input id="su-simpf" value="${esc(STATE.simPf || '')}" placeholder="M, G, T…" style="width:7em"></label><label class="sm">${t('sim_max')} <input id="su-simmax" type="number" value="${esc(STATE.simMax || 80)}" style="width:5em"></label>
        ${S && S.run ? `<button data-act="simStop">⏹ ${t('sim_stop')}</button>` : `<button data-act="simRun" class="on"${codes.length ? '' : ' disabled'}>🔍 ${t('sim_btn')}</button>`}
        ${S ? `<span class="sm mut">${S.done}/${S.total}${S.err ? ' · ⚠ ' + S.err : ''}${S.run ? ' · ' + t('loading') : ''}</span>` : ''}</div>
      ${S && S.fail ? `<div class="sm c-r">${esc(S.fail)}</div>` : ''}
      ${simRows.length ? `<table class="sm"><thead><tr><th>${t('su_site')}</th><th class="n">${t('sim_same')}</th><th class="n">${t('sim_jac')}</th><th class="n">${t('sim_procs')}</th><th></th></tr></thead><tbody>${simRows.map(r => `<tr><td><b>${esc(r.c)}</b> <span class="mut">${esc(SL[r.c] || '')}</span></td><td class="n"><span class="pill p-${r.pct >= 80 ? 'g' : r.pct >= 60 ? 'y' : 'na'} sm">${Math.round(r.pct)}%</span></td><td class="n">${Math.round(r.jac)}%</td><td class="n">${r.same}/${r.n}</td><td><button class="sm" data-act="simUse" data-v="${esc(r.c)}">${t('sim_use')}</button> <a class="vlink sm" href="${esc(pprURL(r.c, curShift().start, curShift().end))}" target="_blank" rel="noopener">PPR ↗</a></td></tr>`).join('')}</tbody></table>` : ''}</div>`;
    const R = STATE.suRes, res = R ? `<div class="card" style="margin-top:.5em">${R.map(x => `<div class="sm">${x.ok ? '✅' : x.warn ? '⚠' : '⛔'} ${esc(x.txt)}</div>`).join('')}</div>` : '';
    const blk = (s, e, b) => { const B = autoBlocks(s, e, parseBreaks(b)); return B ? B.map(x => x.join('–')).join(' · ') : '—'; };
    return { title: '🏭 ' + t('su_title'), html: `<div class="hint" style="margin-bottom:.6em">${t('su_intro')}</div>
      <div class="grid2"><div class="card"><h3>1 · ${t('su_sites')}</h3>
        <label class="sm">${t('su_site')} ${I('site', 'TLC1', 8, LI)}</label><br>
        <label class="sm">${t('su_sis')} ${I('sis', t('su_opt'), 8, LI)}</label><br>
        <label class="sm">${t('su_cpt')} ${I('cpt', t('su_opt'), 8, LI)}</label>${dl}
        <div class="sm mut" style="margin-top:.3em">${STATE.sitesBusy ? '⏳ ' + t('sim_loading_sites') : codes.length ? '📋 ' + t('sim_sites_n', { n: codes.length }) + ` <button class="sm" data-act="siteReload">⟳</button>` : (STATE.sitesErr ? '⚠ ' + esc(STATE.sitesErr) + ` <button class="sm" data-act="siteReload">⟳</button>` : '')}</div>
        <div class="hint sm" style="margin-top:.3em">${t('su_sites_h')}</div></div>
      <div class="card"><h3>2 · ${t('su_shifts')}</h3>
        <div class="sm">☀️ ${t('day')} ${I('ds', '07:00', 4.2)} – ${I('de', '19:00', 4.2)} · ${t('su_breaks')} ${I('db', '10:30-11:00, 15:00-15:30', 12)}</div>
        <div class="sm mut" style="margin:.15em 0 .45em">${t('su_blocks')}: ${esc(blk(v.ds, v.de, v.db))}</div>
        <div class="sm">🌙 ${t('night')} ${I('ns', '19:00', 4.2)} – ${I('ne', '05:30', 4.2)} · ${t('su_breaks')} ${I('nb', '23:30-00:00, 03:00-03:30', 12)}</div>
        <div class="sm mut" style="margin-top:.15em">${t('su_blocks')}: ${esc(blk(v.ns, v.ne, v.nb))}</div></div>
      <div class="card"><h3>3 · ${t('su_more')}</h3>
        <label class="sm">${t('language')} <select id="su-lang"><option value="en"${v.lang !== 'es' ? ' selected' : ''}>English</option><option value="es"${v.lang === 'es' ? ' selected' : ''}>Español</option></select></label><br>
        <label class="sm">Slack ${I('slack', 'https://app.slack.com/client/…', 18)}</label>
        <div class="hint sm" style="margin-top:.3em">${t('su_more_h')}</div></div>
      <div class="card"><h3>4 · ${t('su_check')}</h3><div class="hint sm">${t('su_check_h')}</div>
        <div class="chips" style="margin-top:.3em"><button data-act="suCheck">🔎 ${t('su_check_btn')}</button></div>${res}</div></div>
      ${sim}
      <div class="chips" style="margin-top:.7em"><button data-act="suSave" class="on">✅ ${t('su_save')}</button><button data-act="suHome">↺ ${t('su_home')}</button><button data-act="suLater">${t('su_later')}</button></div>
      <div class="hint sm" style="margin-top:.4em">${t('su_note')}</div>` };
  };
  // v1.63: every site your FCLM login can open (FCLM's own Warehouse menu)
  function loadSiteList(force) {
    const url = FCLM + '/reports/functionRollup?reportFormat=HTML&warehouseId=' + (CFG.site || 'TLC1');
    return cached('sitelist', 7 * 864e5, () => track('sitelist', 'FCLM site list (Warehouse menu)', url, async () => {
      const doc = parseHTML(await getText(url, 2)), out = {};
      doc.querySelectorAll('select').forEach(sel => {
        if (!/warehouse/i.test((sel.name || '') + ' ' + (sel.id || ''))) return;
        [...sel.options].forEach(o => { const v = clean(o.value).toUpperCase(); if (!/^[A-Z0-9]{3,5}$/.test(v)) return; const tx = clean(o.text); out[v] = tx && tx.toUpperCase() !== v ? tx : ''; });
      });
      if (!Object.keys(out).length) throw new Error('Warehouse menu not found on the Function Rollup page');
      return out;
    }), force);
  }
  const procKeys = pl => new Set(Object.keys(pl || {}).filter(k => k !== '__raw'));
  async function findSimilar(ref) {   // compares each site's FCLM process list with yours — one small request per site, saved 7 days
    const S = STATE.sim = { run: true, done: 0, total: 0, res: [], err: 0, ref: ref.join(' + ') };
    let A = new Set();
    for (const n of ref) { try { procKeys(await loadProcList(n, false)).forEach(k => A.add(k)); } catch (e) {} }
    if (!A.size) { S.run = false; S.fail = t('sim_noref'); renderPop(curShift()); return; }
    let list = Object.keys(STATE.sites || {}).filter(c => !ref.includes(c));
    const pf = String(STATE.simPf || '').toUpperCase().split(/[\s,]+/).filter(Boolean); if (pf.length) list = list.filter(c => pf.some(x => c.startsWith(x)));
    list = list.slice(0, clamp(+STATE.simMax || 80, 5, 600)); S.total = list.length; renderPop(curShift());
    let lastR = 0;
    await pool(list, 4, async c => {
      if (!S.run) return;
      try { const B = procKeys(await loadProcList(c, false)); let same = 0; A.forEach(k => { if (B.has(k)) same++; });
        const uni = new Set([...A, ...B]).size; S.res.push({ c, pct: same / A.size * 100, jac: uni ? same / uni * 100 : 0, same, n: B.size }); }
      catch (e) { S.err++; }
      S.done++; if (Date.now() - lastR > 700) { lastR = Date.now(); if (STATE.pop === 'setup') renderPop(curShift()); }
    });
    S.run = false; if (STATE.pop === 'setup') renderPop(curShift());
  }
  function applySite(v) {
    const home = v.site === 'TLC1' && (v.sis || '') === 'QYY7', D = JSON.parse(JSON.stringify(DEFAULTS));
    CFG.site = v.site; CFG.nodes = [v.site].concat(v.sis && v.sis !== v.site ? [v.sis] : []);
    if (home) { ['rates', 'top', 'jph', 'density', 'flows', 'planMap', 'metric', 'stg'].forEach(k => { CFG[k] = D[k]; }); CFG.cpt.ssd = D.cpt.ssd; }
    else {
      CFG.rates = {}; CFG.top = {}; CFG.nodes.forEach(n => { CFG.rates[n] = { ib: [], ob: [] }; CFG.top[n] = { ib: [], ob: [] }; });
      CFG.jph = []; CFG.density = []; CFG.metric = {}; CFG.planMap = {};
      CFG.flows = CFG.nodes.map(n => ({ id: 'ib_' + n.toLowerCase(), label: 'IB ' + n, wh: n, dir: 'ib', find: [['IB Total', 'single']] }));
      const st = { on: CFG.stg && CFG.stg.on !== false }; CFG.nodes.forEach(n => { st[n] = ((CFG.stg || {})[n]) || []; }); CFG.stg = st; CFG.cpt.ssd = [];
    }
    CFG.cpt.node = v.cpt || ''; CFG.cpt.on = !!v.cpt;
    const mk = (s, e, b, def) => { const br = parseBreaks(b), bl = autoBlocks(s || def.start, e || def.end, br); return bl ? { start: fromMin(toMin(s || def.start)), end: fromMin(toMin(e || def.end)), breaks: br, blocks: bl } : def; };
    const nd = mk(v.ds, v.de, v.db, CFG.shifts.day), nn = mk(v.ns, v.ne, v.nb, CFG.shifts.night);
    if (!(home && v.ds === D.shifts.day.start && v.de === D.shifts.day.end)) CFG.shifts.day = nd; else CFG.shifts.day = D.shifts.day;
    if (!(home && v.ns === D.shifts.night.start && v.ne === D.shifts.night.end)) CFG.shifts.night = nn; else CFG.shifts.night = D.shifts.night;
    if (v.lang) CFG.lang = v.lang === 'es' ? 'es' : 'en';
    if (v.slack) { CFG.slack.channel = v.slack; if (!home) CFG.slack.name = ''; } else if (!home) { CFG.slack.channel = ''; CFG.slack.name = ''; }
    CFG.setupDone = true; saveCfg();
    UI.topNode = CFG.site; UI.pidPaste = !home; saveUI();
    try { Object.keys(MEM || {}).forEach(k => delete MEM[k]); } catch (e) {}
  }
  POP.links = sh => ({ title: '🔗 ' + t('tab_links'), html: RENDER.links(sh) });

  // ---- v1.73 OVERVIEW: the whole shift on one screen (cards per process + productivity + plan progress) ----
  RENDER.ovw = function (sh) {
    const M = ratesModel(), P = planRows(sh), nowE = new Date(Math.min(Date.now(), +sh.end)), wh0 = new Date(Math.min(Date.now(), +sh.end));
    const pc0 = P.find(r => r.pace) || {}, pq = pc0.pace || pace(1, 0, sh) || {}, h2 = v => v == null ? '—' : Math.floor(v) + 'h ' + pad(Math.round((v % 1) * 60)) + 'm';
    const dir = UI.ovDir || 'all', B = (k, l) => `<button data-act="ovDir" data-v="${k}" class="${dir === k ? 'on' : ''} rd-${k}">${l}</button>`;
    let o = `<div class="ovbar"><span class="rdir">${B('all', '⇄ ' + t('all'))}${B('ib', '📥 ' + t('ib'))}${B('ob', '📤 ' + t('ob'))}</span>
      <span class="ovk">⏱ ${t('ov_done')} <b>${h2(pq.tr)}</b></span><span class="ovk">⏳ ${t('ov_left')} <b>${h2(pq.rest)}</b></span>${legend()}<span style="flex:1"></span>
      <span class="mut sm">${t('updated')} ${STATE.last ? hm(new Date(STATE.last)) : '—'}</span></div>`;
    const card = (wh, r, d) => { const np = r.plan == null || r.pct == null, c = np ? 'na' : pctCls(r.pct);
      return `<div class="ovc ${d} t-${c}" data-act="pop" data-v="${d === 'ib' ? 'g_ib' : 'g_ob'}" title="${esc(procDesc(r.raw) || r.name)}">
        <div class="ovh"><span class="ovn">${esc(r.name)}</span><b class="ovp c-${c}">${np ? t('no_plan') : Math.round(r.pct) + '%'}</b></div>
        <div class="ovbr"><b class="b-${c}" style="width:${np ? 0 : clamp(r.pct, 0, 150) / 1.5}%"></b></div>
        <div class="ovs"><span><i>${t('volume')}</i><b>${fmt(r.vol)}</b></span><span><i>${t('rate')} / ${t('plan')}</i><b><span class="c-${c}">${fmt(r.rate)}</span>${np ? '' : ' / ' + fmt(r.plan)}</b></span><span><i>Δ ${t('hrs')}</i><b class="${r.delta >= 0 ? 'c-g' : 'c-r'}">${r.delta == null ? '—' : (r.delta >= 0 ? '+' : '') + fmt(r.delta)}</b></span></div></div>`; };
    const prod = (lab, x) => { if (!x) return ''; const c = pctCls(x.pct); return `<div class="ovpr t-${c}"><div class="ovpl">${lab}</div><div class="ovpv c-${c}">${fmtPct(x.pct)}</div><div class="ovbr"><b class="b-${c}" style="width:${clamp(x.pct || 0, 0, 150) / 1.5}%"></b></div><div class="ovps">${t('rate')} / ${t('plan')} <b>${fmt(x.rate)}</b> / ${fmt(x.plan)}</div></div>`; };
    M.forEach(m => {
      o += `<div class="ovnode"><div class="ovnt">${esc(m.wh)}</div><div class="ovmain">`;
      if (m.none) o += `<div class="hint">${t('loading')}</div>`;
      else ['ib', 'ob'].filter(d => dir === 'all' || dir === d).forEach(d => { const L = m[d].filter(r => r.vol || r.rate); if (L.length) o += `<div class="ovgrid">${L.map(r => card(m.wh, r, d)).join('')}</div>`; });
      const pr = P.filter(r => r.wh === m.wh && r.target);
      o += `</div><div class="ovside">${m.none ? '' : prod(t('ob') + ' (DA)', m.da) + prod(t('throughput'), m.tp) + (m.ibT ? prod('IB Total', m.ibT) : '')}` +
        (pr.length ? `<div class="ovplan"><div class="ovpl">🎯 ${t('bd_goal')}</div>${pr.map(r => { const q = r.pace || {}, pc = q.pctExp != null ? q.pctExp : null, c = pctCls(pc);
          return `<div class="ovpr2"><span>${esc(r.label)}</span><b class="c-${c}">${pc != null ? Math.round(pc) + '%' : '—'}</b><small>${fmt(r.actual)} / ${fmt(Math.round(q.expected || 0))} · ${t('goal')} ${fmt(r.target)}</small></div>`; }).join('')}</div>` : '') + '</div></div>';
    });
    o += `<div class="ovfoot">${(EASY_TABS).filter(k => k !== 'ovw').map(k => `<button data-act="openTabTo" data-v="${k}">${k === 'flow' ? '📉 ' + t('tab_charts') : TAB_ICON[k] + ' ' + t('tab_' + k)} ↗</button>`).join('')}</div>`;
    return o;
  };
  // ---- v1.64 START-UP BOARD: day rates per process path + every associate's rate, big for the TV / huddle ----
  const bdIcon = l => /sort/i.test(l) ? '📦' : /dock|load|carga/i.test(l) ? '🚛' : /pick/i.test(l) ? '📋' : /stow|estib/i.test(l) ? '🗄️' : /receiv|recib|nvf/i.test(l) ? '📥' : /pallet/i.test(l) ? '🧱' : '🎯';
  function bdSlides(sh) {
    const view = UI.bdView || 'goals', dirs = UI.bdDir === 'all' ? ['ib', 'ob'] : [UI.bdDir === 'ob' ? 'ob' : 'ib'], nodes = UI.bdNode === 'both' ? CFG.nodes.slice() : [CFG.nodes.includes(UI.bdNode) ? UI.bdNode : CFG.site], out = [];
    const P = planRows(sh), wp = wpFor(sh);
    if (view === 'goals') {   // one big grid like the start-up slide: every process with its volume goal + rate
      const G = P.filter(r => nodes.includes(r.wh) && dirs.includes(r.dir) && r.target).map(r => { const w = r.wp || (r.id && wp ? wpFlow(wp, r.id) : null);
        return Object.assign({}, r, { rateT: w && w.rate != null ? w.rate : null, hcT: w && w.hc != null ? w.hc : null }); });
      for (let i = 0; i < G.length; i += 6) out.push({ k: 'goals', d: dirs.length > 1 ? 'all' : dirs[0], wh: nodes.join(' / '), goals: G.slice(i, i + 6), page: i / 6 + 1, pages: Math.ceil(G.length / 6) });
      if (!out.length) out.push({ k: 'goals', d: dirs.length > 1 ? 'all' : dirs[0], wh: nodes.join(' / '), goals: [] });
      return out;
    }
    if (view === 'top') {   // one slide per process: top 3, big
      const blk = UI.bdBlk == null || UI.bdBlk === 'all' ? 'all' : +UI.bdBlk;
      nodes.forEach(wh => dirs.forEach(d => rankTop(wh, blk).filter(p => p.dir === d && p.list.length && p.metric !== 'HRS').forEach(p => out.push({ k: 'top3', wh, d, p, blk }))));
      return out;
    }
    const M = ratesModel();
    nodes.forEach(wh => dirs.forEach(d => {
      const goals = P.filter(r => r.wh === wh && r.dir === d && r.target);
      if (goals.length) out.push({ k: 'goal', wh, d, goals });
      const m = M.find(x => x.wh === wh); out.push({ k: 'rates', wh, d, m });
      const per = Math.max(6, +UI.bdPer || 12);
      rankTop(wh, 'all').filter(p => p.dir === d && p.list.length && p.metric !== 'HRS').forEach(p => {
        for (let i = 0; i < p.list.length; i += per) out.push({ k: 'aa', wh, d, p, from: i, to: Math.min(p.list.length, i + per), pages: Math.ceil(p.list.length / per), page: i / per + 1 });
      });
    }));
    return out;
  }
  function bdSlideHTML(s, sh) {
    const D = s.d === 'ib' ? t('ib') : t('ob'), ic = s.d === 'ib' ? '📥' : '📤', big = (v, c) => `<span class="bdbig c-${c}">${v}</span>`;
    const head = (title, extra) => `<div class="bdhd ${s.d}"><span class="bdtag ${s.d}">${ic} ${esc(D.toUpperCase())}</span><span class="bdnode">🏭 ${esc(s.wh)}</span><span class="bdttl">${title}</span>${extra || ''}</div>`;
    if (s.k === 'goals') {
      const now = Date.now(), cur = now >= +sh.start && now < +sh.end, night = sh.type === 'night', es = CFG.lang === 'es';
      const ttl = cur ? (night ? t('bd_goals_night') : t('bd_goals_day')) : t('bd_goals_shift') + ' · ' + shiftLabel(sh);
      return `<div class="bdgoalhd"><span class="bdgi">🎯</span><div><div class="bdgt">${esc(ttl.toUpperCase())}</div><div class="bdgs">${t('bd_goals_sub')}${s.pages > 1 ? ' · ' + s.page + '/' + s.pages : ''}</div></div></div>` +
        (s.goals.length ? `<div class="bdgoals">` + s.goals.map(r => { const u = r.unit === 'cases' ? t('bd_u_cases') : t('bd_u_units'), q = r.pace || {}, pc = q.pctExp != null ? q.pctExp : null;
          return `<div class="bdgoal ${r.dir}"><div class="bdgh"><span>${bdIcon(r.label)}</span><span class="bdgn">${esc(String(r.label).toUpperCase())}<small class="bdgd">${esc(procDesc(r.label))}</small></span>${CFG.nodes.length > 1 && !new RegExp(r.wh, 'i').test(r.label) ? `<span class="bdgw">${esc(r.wh)}</span>` : ''}</div>
            <div class="bdgb"><div>${t('volume')}: <b>${fmt(r.target)}</b></div><div>${t('rate')}: <b>${r.rateT != null ? fmt(r.rateT) : '—'}</b> <small>${esc(u)}</small></div>
            ${r.actual > 0 ? `<div class="bdga">${t('actual')}: <b>${fmt(r.actual)}</b> (${fmtPct(r.actual / r.target * 100)})${cur && pc != null ? ` · ${t('bd_pace')} <b class="c-${pctCls(pc)}">${fmtPct(pc)}</b>` : ''}</div>` : ''}</div></div>`; }).join('') + '</div>'
        : `<div class="hint" style="font-size:.8em">${t('bd_goals_none')}</div>`);
    }
    if (s.k === 'top3') {
      const p = s.p, L = p.list.slice(0, 3), it = findItem((DATA.ppr[s.wh] || {}).items, p.name), sh0 = curShift();
      const bl = s.blk === 'all' ? t('shift_total') : (sh0.blocks[s.blk] || {}).label || '';
      const avg = p.list.reduce((a, e) => a + e.rate, 0) / p.list.length, ref = p.plan || avg, order = [1, 0, 2].filter(i => L[i]);
      return head(`🏆 TOP 3 · ${esc(dn(p.name))}${p.fn ? ` <span class="bdfn">› ${esc(p.fn)}</span>` : ''}`, `<span class="bdk">⏱ ${esc(bl)}</span><span class="bdk">${p.metric}${p.plan ? ' · ' + t('plan') + ' <b>' + fmt(p.plan, 1) + '</b>' : ''}</span>${it && it.pct != null ? `<span class="bdk">${t('bd_path')} <b class="c-${pctCls(it.pct)}">${fmtPct(it.pct)}</b></span>` : ''}<span class="bdk">👥 ${p.list.length}</span>`) +
        `<div class="bdpod">` + order.map(i => { const e = L[i], pc = e.pct != null ? e.pct : (ref ? e.rate / ref * 100 : null), c = pctCls(pc);
          return `<div class="bdp p${i + 1} ${s.d}"><div class="bdpm">${['🥇', '🥈', '🥉'][i]}</div><div class="bdpav">${avatar(e.id, e.name, 'xl')}</div><div class="bdpn">${esc(fmtName(e.name))}</div><div class="bdpl">${esc(loginOf(e.id) || e.id)} · ${fmt(e.hours, 2)} h</div><div class="bdpr c-${c}">${fmt(e.rate, 1)} <small>${p.metric}</small></div>${pc != null ? `<span class="pill p-${c}">${fmtPct(pc)}${e.pct == null ? ' ' + t('bd_vs_avg') : ''}</span>` : ''}</div>`; }).join('') + '</div>';
    }
    if (s.k === 'goal') {
      return head('🎯 ' + t('bd_goal')) + `<div class="bdgrid g2">` + s.goals.map(r => { const q = r.pace || {}, pc = q.pctExp != null ? q.pctExp : q.pct != null ? q.pct : (r.actual != null ? r.actual / r.target * 100 : null), c = pctCls(pc);
        return `<div class="bdcard ${s.d} t-${c}"><div class="bdname">${esc(r.label)}</div>${big(fmtPct(pc), c)}<div class="bdsub">${t('actual')} <b>${fmt(r.actual)}</b> / ${t('goal')} <b>${fmt(r.target)}</b>${q.expected != null && Date.now() < +sh.end ? ` · ${t('expected')} <b>${fmt(Math.round(q.expected))}</b>` : ''}</div><div class="bdbar"><b class="b-${c}" style="width:${clamp((r.actual || 0) / r.target * 100, 0, 100)}%"></b></div></div>`; }).join('') + '</div>';
    }
    if (s.k === 'rates') {
      const m = s.m; if (!m || m.none) return head('📈 ' + t('bd_rates')) + `<div class="hint">${t('loading')}</div>`;
      const rows = m[s.d].filter(x => x.rate > 0 || x.pct != null), tot = s.d === 'ib' ? m.ibT : m.da, totL = s.d === 'ib' ? 'IB Total' : t('ob') + ' (DA)';
      const green = rows.filter(r => r.plan && r.pct >= CFG.green).length, withPlan = rows.filter(r => r.plan && r.pct != null).length;
      return head('📈 ' + t('bd_rates'), `<span class="bdk">${esc(totL)} ${tot && tot.pct != null ? `<b class="c-${pctCls(tot.pct)}">${fmtPct(tot.pct)}</b>` : '—'}</span><span class="bdk">🟢 ${green} / ${withPlan}</span>`) +
        (rows.length ? `<div class="bdgrid">` + rows.map(r => { const hasP = r.plan && r.pct != null && !isNaN(r.pct), c = hasP ? pctCls(r.pct) : 'na';
          return `<div class="bdcard ${s.d} t-${c}"><div class="bdname">${esc(r.name)}</div>${pDesc(r.raw)}${big(hasP ? fmtPct(r.pct) : fmt(r.rate, 1), c)}<div class="bdsub">${t('rate')} <b>${fmt(r.rate, 1)}</b>${r.plan ? ` · ${t('plan')} <b>${fmt(r.plan, 1)}</b>` : ''}${r.vol != null ? ` · ${t('volume')} <b>${fmt(r.vol)}</b>` : ''}</div>${hasP ? `<div class="bdbar"><b class="b-${c}" style="width:${clamp(r.pct, 0, 120) / 1.2}%"></b></div>` : ''}</div>`; }).join('') + '</div>' : `<div class="hint">${t('no_data')}</div>`);
    }
    const p = s.p, it = findItem((DATA.ppr[s.wh] || {}).items, p.name), L = p.list.slice(s.from, s.to);
    const avg = p.list.reduce((a, e) => a + e.rate, 0) / p.list.length, ref = p.plan || avg;
    return head(`👷 ${esc(dn(p.name))}${p.fn ? ` <span class="bdfn">› ${esc(p.fn)}</span>` : ''}`, `<span class="bdk">${p.metric}${p.plan ? ' · ' + t('plan') + ' <b>' + fmt(p.plan, 1) + '</b>' : ' · ' + t('bd_avg') + ' <b>' + fmt(avg, 1) + '</b>'}</span>${it && it.pct != null ? `<span class="bdk">${t('bd_path')} <b class="c-${pctCls(it.pct)}">${fmtPct(it.pct)}</b></span>` : ''}<span class="bdk">👥 ${p.list.length}${s.pages > 1 ? ' · ' + s.page + '/' + s.pages : ''}</span>`) +
      `<div class="bdaa">` + L.map((e, k) => { const i = s.from + k, pc = e.pct != null ? e.pct : (ref ? e.rate / ref * 100 : null), c = pctCls(pc);
        return `<div class="bdrow ${s.d} t-${c}"><span class="bdrk">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span>${avatar(e.id, e.name, '')}<div class="bdwho"><div class="bdnm">${esc(fmtName(e.name))}</div><div class="bdlg">${esc(loginOf(e.id) || e.id)} · ${fmt(e.hours, 2)} h</div></div><div class="bdrt"><b class="c-${c}">${fmt(e.rate, 1)}</b> <span class="bdu">${p.metric}</span>${e.pct != null ? `<div><span class="pill p-${c}">${fmtPct(e.pct)}</span></div>` : ''}</div></div>`; }).join('') + '</div>';
  }
  RENDER.board = function (sh) {
    const nodesV = UI.bdNode === 'both' ? CFG.nodes : [CFG.nodes.includes(UI.bdNode) ? UI.bdNode : CFG.site];
    STATE.topLoadAt = STATE.topLoadAt || {};
    nodesV.forEach(n => { if (topStale(n) && !(Date.now() - (STATE.topLoadAt[n] || 0) < 45000)) { STATE.topLoadAt[n] = Date.now(); loadTopAll(n, sh, false).then(() => renderSoft()).catch(() => {}); } });
    const S = bdSlides(sh), n = S.length; STATE.bdI = n ? ((STATE.bdI || 0) % n + n) % n : 0;
    const B = (act, v, on, label, cls) => `<button data-act="${act}" data-v="${v}" class="${on ? 'on' : ''} ${cls || ''}">${label}</button>`, d = UI.bdDir === 'ob' ? 'ob' : UI.bdDir === 'all' ? 'all' : 'ib', view = UI.bdView || 'goals';
    const fs = !!root && document.fullscreenElement === root, W = fs ? ((window.screen && window.screen.width) || 1600) : ((root && root.clientWidth) || 1200);
    const blkBtns = view === 'top' ? '<span class="mut">|</span>' + B('bdBlk', 'all', UI.bdBlk == null || UI.bdBlk === 'all', '⏱ ' + t('shift_total')) + sh.blocks.filter(x => +x.start <= Date.now()).map(x => B('bdBlk', x.i, String(UI.bdBlk) === String(x.i), x.label)).join('') : '';
    let o = `<div class="bdwrap ${d}${fs ? ' fs' : ''}${UI.bdGray !== false ? ' gray' : ''}" style="font-size:${clamp(Math.round(W / (fs ? 62 : 72)), 12, 44)}px">
      <div class="bdviews">${B('bdView', 'goals', view === 'goals', '🎯 ' + t('bd_v_goals'))}${B('bdView', 'rates', view === 'rates', '📈 ' + t('bd_v_rates'))}${B('bdView', 'top', view === 'top', '🏆 ' + t('bd_v_top'))}<span style="flex:1"></span>${B('bdGray', 1, UI.bdGray !== false, '◐ ' + t('bd_gray'))}</div>
      <div class="bdbar0">${B('bdDir', 'all', d === 'all', '⇄ ' + t('all'))}${B('bdDir', 'ib', d === 'ib', '📥 ' + t('ib'), 'bdib')}${B('bdDir', 'ob', d === 'ob', '📤 ' + t('ob'), 'bdob')}${blkBtns}<span class="mut">|</span>
        ${CFG.nodes.map(x => B('bdNode', x, UI.bdNode !== 'both' && nodesV[0] === x, '🏭 ' + x)).join('')}${CFG.nodes.length > 1 ? B('bdNode', 'both', UI.bdNode === 'both', '🏭 ' + CFG.nodes.join(' + ')) : ''}<span class="mut">|</span>
        <span class="bdsh">${esc(shiftLabel(sh))}</span><button data-act="shStep" data-v="-1" title="${esc(t('sh_prev'))}">◀ ${t('bd_prev_sh')}</button><button data-act="shStep" data-v="1" title="${esc(t('sh_next'))}">▶</button>
        <span style="flex:1"></span><span class="bdclock" data-clock="1">${hms(new Date())}</span>
        ${B('bdAuto', 1, !!STATE.bdAuto, (STATE.bdAuto ? '⏸ ' : '▶ ') + t('bd_auto'))}${B('bdFull', 1, fs, fs ? '🗗 ' + t('bd_exit') : '⛶ ' + t('bd_full'))}</div>`;
    if (!n) return o + `<div class="hint">${STATE.busy ? t('loading') : t('no_data')}</div></div>`;
    const s = S[STATE.bdI];
    o += `<div class="bdmain"><button class="bdnav" data-act="bdNav" data-v="-1" title="${esc(t('bd_prev'))}">‹</button><div class="bdslide">${bdSlideHTML(s, sh)}</div><button class="bdnav" data-act="bdNav" data-v="1" title="${esc(t('bd_next'))}">›</button></div>
      <div class="bdfoot"><span class="bddots">${S.map((x, i) => `<i class="${i === STATE.bdI ? 'on' : ''} ${x.d}" data-act="bdGo" data-v="${i}" title="${esc(x.wh + ' · ' + (x.p ? dn(x.p.name) + (x.p.fn ? ' › ' + x.p.fn : '') : x.k === 'goal' || x.k === 'goals' ? t('bd_goal') : t('bd_rates')))}"></i>`).join('')}</span>
      <span class="mut">${STATE.bdI + 1} / ${n} · ← → · ${t('updated')} ${STATE.last ? hm(new Date(STATE.last)) : '—'}</span>${legend()}</div></div>`;
    return o;
  };
  // ---- TV VIEW ----
  const TV_SLIDES = ['kpi', 'rates', 'flow', 'top', 'att', 'cpt'];
  const TV_NAMES = { kpi: 'tv_kpi', rates: 'tab_rates', flow: 'tv_flow', top: 'tv_top', att: 'tv_att', cpt: 'tv_cpt' };
  const TV_ICON = { kpi: '🎯', rates: '📈', flow: '🌊', top: '🏆', att: '👥', cpt: '⏱️' };
  function tvOrder() { const on = (Array.isArray(CFG.tvSlides) ? CFG.tvSlides : TV_SLIDES).filter((k, i, a) => TV_SLIDES.includes(k) && a.indexOf(k) === i); return { on, off: TV_SLIDES.filter(k => !on.includes(k)) }; }
  function tvEditor() {
    const { on, off } = tvOrder();
    return `<div class="tved">` + on.map((k, i) => `<div class="tvr"><span class="tvn">${i + 1}</span><span class="tvl">${TV_ICON[k]} ${t(TV_NAMES[k])}</span>
      <button data-act="tvUp" data-v="${k}" ${i === 0 ? 'disabled' : ''}>▲</button><button data-act="tvDown" data-v="${k}" ${i === on.length - 1 ? 'disabled' : ''}>▼</button><button data-act="tvTog" data-v="${k}" class="on">✔ ${t('tv_on')}</button></div>`).join('') +
      off.map(k => `<div class="tvr off"><span class="tvn">–</span><span class="tvl">${TV_ICON[k]} ${t(TV_NAMES[k])}</span><button data-act="tvTog" data-v="${k}">＋ ${t('tv_add')}</button></div>`).join('') + '</div>';
  }
  const tvList = () => { const l = tvOrder().on.filter(k => k !== 'cpt' || (CFG.cpt.on && DATA.cpt)); return l.length ? l : ['kpi']; };
  function tvSlide(k, sh) {
    const nowv = Date.now();
    if (k === 'kpi') {
      const att = DATA.roster ? attCounts(attModel(sh).list) : null, hp = hcPlan(sh), c = DATA.cpt, nx = c && CFG.cpt.on ? c.entries.filter(e => e.cpt > nowv)[0] : null;
      const g = CFG.nodes.map(wh => { const pp = DATA.ppr[wh] || {}, ib = findItem(pp.items || {}, 'IB Total'), pr = pp.prod || {};
        return `<div class="card ib"><h3 class="c-ib">📥 ${wh} · ${t('ib')}</h3>${gauge(ib && ib.pct, 'IB Total', 'ib')}</div><div class="card ob"><h3 class="c-ob">📤 ${wh} · ${t('ob')}</h3>${gauge(pr.DA && pr.DA.pct, 'DA', 'ob')}</div><div class="card"><h3>⚡ ${wh} · ${t('throughput')}</h3>${gauge(pr.THROUGHPUT && pr.THROUGHPUT.pct, t('throughput'))}</div>`; }).join('');
      return { title: '🎯 ' + t('tv_kpi'), html: `<div class="tvg3">${g}</div><div class="g5" style="margin-top:.7em">` +
        kpi('✅ ' + t('clocked_in'), att ? att.clocked : '—', (hp.ib != null || hp.ob != null ? t('wp_planned') + ' ' + fmt((hp.ib || 0) + (hp.ob || 0)) + ' · ' : '') + (att ? `<b class="c-ib">IB</b> <span>${att.ib}</span> · <b class="c-ob">OB</b> <span>${att.ob}</span>` : ''), '', 'c-g') +
        kpi('🟢 ' + t('on_floor'), att ? att.in : '—', '', '', 'c-g') + kpi('🔴 ' + t('no_checkin'), att ? att.none : '—', '', '', 'c-r') + kpi('⏰ ' + t('late'), att ? att.late : '—', '', '', 'c-o') +
        (nx ? `<div class="card kpi"><div class="l">⏱️ ${t('next_cpt')} · ${esc(nx.dest)}</div><div class="v c-${cdClass((nx.cpt - nowv) / 60000)}" data-cd="${nx.cpt}">${countdown(nx.cpt - nowv)}</div><div class="s">${esc(nx.label)}</div></div>` : kpi('⏱️ ' + t('next_cpt'), '—')) + '</div>' };
    }
    if (k === 'rates') return { title: '📈 ' + t('tab_rates'), html: ratesSnapHTML(sh) };
    if (k === 'flow') {
      const fIB = CFG.flows.find(f => f.id === UI.flowIB) || flowsDir('ib')[0], fOB = CFG.flows.find(f => f.id === UI.flowOB) || flowsDir('ob')[0], pp = DATA.ppr[CFG.site], rows = [];
      if (pp) ['ib', 'ob'].forEach(d => rList(CFG.site, d).forEach(n => { const it = findItem(pp.items, n); if (it && it.plan > 0 && it.pct != null) rows.push({ l: dn(it.name), v: it.pct, dir: d }); }));
      return { title: '🌊 ' + t('tv_flow'), html: `<div class="g2" style="margin-top:0"><div class="card ib"><h3 class="c-ib">📥 ${t('cum_title')} · ${esc(fIB ? fIB.label : '')}</h3>${flowChart(fIB, sh)}</div><div class="card ob"><h3 class="c-ob">📤 ${t('cum_title')} · ${esc(fOB ? fOB.label : '')}</h3>${flowChart(fOB, sh)}</div>` +
        `<div class="card"><h3>📈 ${t('hourly_pct')}</h3>${(DATA.hr[CFG.site] || []).length ? hourlyPctChart(sh) : loadingOr(false, '')}</div><div class="card"><h3>🏁 ${t('pct_by_process')}</h3>${rows.length ? hbarChart({ rows }) : loadingOr(false, '')}</div></div>` };
    }
    if (k === 'top') {
      const bi = blockIdx(sh), blk = sh.blocks[bi], ranks = rankTop(CFG.site, bi).filter(p => p.list.length).sort((a, b) => (a.dir === b.dir ? 0 : a.dir === 'ib' ? -1 : 1));
      return { title: '🏆 ' + t('tv_top') + (blk ? ' · ' + blk.label : ''), html: ranks.length ? `<div class="tvtop">${ranks.map(p => `<div class="card ${p.dir}"><h3><span class="c-${p.dir}">${esc(dn(p.name))}</span><span class="tag mut">${p.metric}</span></h3>` +
        p.list.slice(0, 3).map((e, i) => `<div class="tp"><span class="medal">${medal(i)}</span><div class="who">${avatar(e.id, e.name)}<div style="min-width:0"><div class="nm">${esc(fmtName(e.name) || e.id)}</div><div class="lg">${esc(loginOf(e.id) || e.id)}</div></div></div><div class="rt"><b>${fmt(e.rate, 1)}</b>${e.pct != null ? ` <span class="pill p-${pctCls(e.pct)} sm">${fmtPct(e.pct)}</span>` : ''}</div></div>`).join('') + '</div>').join('')}</div>` : loadingOr(false, '') };
    }
    if (k === 'att') {
      if (!DATA.roster) return { title: '👥 ' + t('tv_att'), html: loadingOr(false, '') };
      const c = attCounts(attModel(sh).list);
      return { title: '👥 ' + t('tv_att'), html: '<div class="g5">' + kpi('📋 ' + t('expected_site'), c.roster, `<b class="c-ib">IB</b> <span>${c.ibR}</span> · <b class="c-ob">OB</b> <span>${c.obR}</span>`) + kpi('✅ ' + t('clocked_in'), c.clocked, `<b class="c-ib">IB</b> <span>${c.ib}</span> · <b class="c-ob">OB</b> <span>${c.ob}</span>`, '', 'c-g') +
        kpi('🟢 ' + t('on_floor'), c.in, '', '', 'c-g') + kpi('🔴 ' + t('no_checkin'), c.none, '', '', 'c-r') + kpi('⏰ ' + t('late'), c.late, '', '', 'c-o') + '</div><div class="g5" style="margin-top:.7em">' +
        `<div class="card"><h3>👥 ${t('att_mix')}</h3>${donut({ seg: [{ l: t('ib'), v: c.ib, c: C_IB }, { l: t('ob'), v: c.ob, c: C_OB }, { l: t('other'), v: c.other, c: '#8e8e93' }], sub: t('clocked_in') })}</div>` +
        `<div class="card"><h3>🚦 ${t('status_mix')}</h3>${donut({ seg: [{ l: t('on_floor'), v: c.in, c: C_G }, { l: t('on_break'), v: c.out, c: C_Y }, { l: t('left'), v: c.left, c: '#8e8e93' }, { l: t('no_checkin'), v: c.none, c: C_R }], center: c.in, sub: t('on_floor') })}</div>` +
        kpi('🌱 ' + t('ten_w1'), c.t1, t('ten_w1_s'), '', 'c-y') + kpi('🌿 ' + t('ten_w2'), c.t2, t('ten_w2_s'), '', 'c-y') + kpi('🌳 ' + t('ten_w3'), c.t3, t('ten_w3_s')) + '</div>' };
    }
    const c = DATA.cpt, lim = nowv + CFG.cpt.windowH * 36e5, win = c ? c.entries.filter(e => e.cpt > nowv && e.cpt <= lim).slice(0, 8) : [];
    return { title: '⏱️ ' + t('tv_cpt'), html: win.length ? `<div class="tvtop">${win.map(e => { const kk = e.dest + '_' + e.cpt, pk = c.picked[kk] || 0, pl = c.palletized[kk] || 0, ld = c.loaded[kk] || 0, tot = e.units + pk + pl + ld, cls = cdClass((e.cpt - nowv) / 60000);
      return `<div class="card cpt ${cls}"><h3>🏭 ${esc(e.dest)}${e.reactive ? ` <span class="tag" style="background:rgba(255,69,58,.2);color:var(--r)">${t('reactive')}</span>` : ''}</h3><div class="mut">CPT ${esc(e.label)}</div><div class="cd c-${cls}" data-cd="${e.cpt}">${countdown(e.cpt - nowv)}</div>
        <div>⏳ ${fmt(e.units)} · ${tot > 0 ? Math.round((pk + pl + ld) / tot * 100) : 0}% · 👷 ${c.pickers[e.dest.replace(' (R)', '')] || 0}</div></div>`; }).join('')}</div>` : `<div class="hint">${t('no_cpt')}</div>` };
  }
  function renderTV() {
    const el = root && root.querySelector('.tcc-tv'); if (!el) return;
    if (!STATE.tv) { el.classList.remove('show'); el.innerHTML = ''; return; }
    const sh = curShift(), list = tvList(); STATE.tvI = ((STATE.tvI || 0) % list.length + list.length) % list.length;
    let s; try { s = tvSlide(list[STATE.tvI], sh); } catch (e) { s = { title: 'Error', html: `<div class="err">${esc(e.message)}</div>` }; }
    el.style.fontSize = clamp(Math.round((root.clientWidth || 1200) / 78), 12, 34) + 'px';
    el.innerHTML = `<div class="tvh"><b>${esc(CFG.nodes.join(' / '))}</b><span class="tvt">${s.title}</span><span class="tag mut">${esc(shiftLabel(sh))}</span><span class="tvclock" data-clock="1">${hms(new Date())}</span><span style="flex:1"></span>
      <span class="tvdots">${list.map((x, i) => `<i class="${i === STATE.tvI ? 'on' : ''}" data-act="tvGo" data-v="${i}" title="${x}"></i>`).join('')}</span>
      <button data-act="tvPrev">◀</button><button data-act="tvPause">${STATE.tvPause ? '▶' : '⏸'}</button><button data-act="tvNext">▶</button><button data-act="tvCfg" class="${STATE.tvCfg ? 'on' : ''}">⚙ ${t('tv_screens')}</button><button data-act="tvFull" title="Full screen">⛶</button><button data-act="tvExit">✕</button></div>
      ${STATE.tvCfg ? `<div class="tvb" style="overflow:auto"><div class="card" style="max-width:42em;margin:0 auto"><h3>⚙ ${t('tv_screens')}</h3><div class="hint">${t('tv_order_hint')}</div>${tvEditor()}<div class="chips" style="margin-top:.7em"><button data-act="tvCfg" class="on">✔ ${t('done')}</button></div></div></div>` : `<div class="tvb fitout" data-fit="up"><div class="fitin">${s.html}</div></div>`}<div class="tvf">⟳ ${t('updated')} ${STATE.last ? hm(new Date(STATE.last)) : '—'} · ${CFG.tvSec}s / slide · ${t('created_by')} ${AUTHOR}</div>`;
    el.classList.add('show'); fitAll(el);
  }


  /* =====================================================================
   * 13f. v1.5 — ONE-CLICK EOS REPORT (Slack text, Mexican Spanish, numbers filled in automatically)
   * ===================================================================== */
  const WIP_EN = { 'Jaulas para estiba': 'Cages for stow', 'Jaulas Pick': 'Pick cages', 'Pallets Sort': 'Sort pallets', 'Pallets en estaciones de recibo': 'Pallets at receive stations', 'Tarimas etiquetadas para CtC': 'Labeled pallets for CtC', 'Jaulas para dock': 'Cages for dock' };
  const EOS_WIP = ['Jaulas para estiba', 'Jaulas Pick', 'Pallets Sort', 'Pallets en estaciones de recibo', 'Tarimas etiquetadas para CtC', 'Jaulas para dock'];
  const EOS_DEF = () => ({ aa: '', ls: '', pa: '', ps: '', tin: '', tout: '', late: '', dest: '', wip: {}, wipx: '', ib: '', ob: '', pick: '', dock: '', bridge: '', ibBridge: '', obBridge: '', q_empty: '', q_full: '', q_pend: '',
    inc: { mgr: true, rates: false, plan: false, stg: true, cpt: true, top: false, img: true, tot: true } });
  function getEosR(sh) { const d = EOS_DEF(), s = store.get('eosr_' + sh.key, {}) || {}; if (s.inc && !s.incV) { delete s.inc.rates; delete s.inc.plan; s.incV = 41; } const r = Object.assign(d, s, { wip: Object.assign({}, s.wip || {}), inc: Object.assign(d.inc, s.inc || {}) }); if (r.bridge && !r.obBridge) { r.obBridge = r.bridge; r.bridge = ''; } return r; }
  const setEosR = (sh, v) => store.set('eosr_' + sh.key, v);
  const dmy = d => pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear();
  const nlines = s => String(s == null ? '' : s).split(/\r?\n/).map(x => x.replace(/\s+$/, '')).filter(x => x.trim());
  const bullets = s => nlines(s).map(x => '• ' + x.trim().replace(/^[-*•·]+\s*/, ''));
  const blank = v => v == null || String(v).trim() === '';
  const pickV = (man, auto) => !blank(man) ? String(man).trim() : (auto == null ? '' : String(auto));
  const dv = v => blank(v) ? '—' : v;
  function eosAuto(sh) {
    const a = { aa: null, ib: null, ob: null, other: null, pa: null, ps: null, hc: hcPlan(sh) };
    if (DATA.roster) {
      const m = attModel(sh), c = attCounts(m.list); a.aa = c.clocked; a.ib = c.ib; a.ob = c.ob; a.other = c.other;
      const ck = m.list.filter(x => x.firstIn || x.st === 'in'), has = (x, rx, jrx) => (x.proc && rx.test(x.proc.name)) || jrx.test(x.e.job || '');
      a.pa = ck.filter(x => has(x, /lead\s*\/?\s*pa|\bPA\b/i, /process assistant|\bPA\b/i)).length;
      a.ps = ck.filter(x => has(x, /problem solve/i, /problem solv/i)).length;
    }
    const T = (DATA.ppr.TLC1 || {}).items || {}, rec = findItem(T, 'Receive - Total'), stow = CFG.flows.find(f => f.id === 'stow');
    a.recv = rec ? rec.vol : null; a.sort = findItem(T, 'Manual Sort -Total');
    a.stow = stow ? flowActual(stow).vol : null; a.stowUnit = stow && stow.unit === 'cases' ? 'CAJAS' : 'UNIDADES';
    if (DATA.cpt) { const now = Date.now(), lim = now + CFG.cpt.windowH * 36e5; a.pickPend = DATA.cpt.entries.filter(e => e.cpt > now && e.cpt <= lim).reduce((s, e) => s + e.units, 0); }
    return a;
  }
  // "UTLC1->GDL1 | 115FWV91J | 12"  ·  "DD128 QYY7-TLC1/MEX6 VRID:113HGF4Q1 14"  ·  "TLC1 MEX2 116FQGBRC 20"
  function parseOut(s) {
    return nlines(s).map(l => {
      let route = '', vrid = '', pal = '';
      const vm = /VRID\s*[:#]?\s*([A-Z0-9]{6,14})/i.exec(l);
      if (l.indexOf('|') >= 0) { const p = l.split('|').map(x => x.trim()); route = p[0] || ''; vrid = p[1] || ''; pal = p[2] || ''; }
      else if (vm) { route = l.slice(0, vm.index).trim(); vrid = vm[1]; pal = l.slice(vm.index + vm[0].length).trim(); }
      else { const m = /^(.*?)\s+([A-Z0-9]{8,14})(?:\s+(\d+))?\s*$/i.exec(l.trim()); if (m) { route = m[1]; vrid = m[2]; pal = m[3] || ''; } else route = l.trim(); }
      route = route.replace(/^DD\d+\s+/i, '').replace(new RegExp('^U(?=' + NRX() + ')', 'i'), '').replace(/^([A-Z]{3}\d)\s+([A-Z]{3}\d)$/i, '$1 → $2').replace(new RegExp('^((?:' + NRX() + ')(?:-(?:' + NRX() + '))?)\\s*\\/\\s*([A-Z]{3}\\d)$', 'i'), '$1 → $2').replace(/\s*(-+>|→|>)\s*/g, ' → ').replace(/\s*\/\s*/g, '/').trim();
      const pm = /(\d+)/.exec(pal || ''); return { route, vrid: vrid.replace(/^VRID\s*[:#]?\s*/i, ''), pal: pm ? +pm[1] : null, raw: l };
    });
  }

  /* =====================================================================
   * 13g. v1.6 — EOS: notes at the bottom, truck auto-fill, images, Send to Slack, writing helper
   * ===================================================================== */
  // ---------- writing helper (runs in the browser, nothing is sent outside) ----------
  const ES_FIX = { dia: 'día', dias: 'días', camion: 'camión', tambien: 'también', continuacion: 'continuación', atencion: 'atención', informacion: 'información', operacion: 'operación',
    revision: 'revisión', ubicacion: 'ubicación', estacion: 'estación', recepcion: 'recepción', encunetran: 'encuentran', encuntran: 'encuentran', despues: 'después', aqui: 'aquí', ahi: 'ahí',
    asi: 'así', numero: 'número', ultimo: 'último', ultima: 'última', transito: 'tránsito', area: 'área', areas: 'áreas', linea: 'línea', lineas: 'líneas', rapido: 'rápido', minimo: 'mínimo',
    maximo: 'máximo', critico: 'crítico', critica: 'crítica', logistica: 'logística', mercancia: 'mercancía', segun: 'según', todavia: 'todavía', porfavor: 'por favor', xfa: 'favor de',
    xfavor: 'favor de', xq: 'porque', pq: 'porque', tmb: 'también', tb: 'también', seguimeinto: 'seguimiento', seguimento: 'seguimiento', continuida: 'continuidad', priorida: 'prioridad',
    dañado: 'dañado', danados: 'dañados', danado: 'dañado', ano: 'año', manana: 'mañana', proximo: 'próximo', proxima: 'próxima', vehiculo: 'vehículo', categoria: 'categoría',
    capacitacion: 'capacitación', platica: 'plática', valoracion: 'valoración', sobreocupacion: 'sobreocupación', pateamos: 'pateamos', tambein: 'también', pallests: 'pallets', palets: 'pallets',
    push: 'empuje', pushear: 'empujar', pusheamos: 'empujamos', q: 'que', k: 'que', xk: 'porque' };
  const UP_TERMS = /(?<![\p{L}\d])(tlc1|qyy7|mex\d|gdl\d|mty\d|bjx\d|hmo\d|mid\d|tij\d|vxk\d|cpt|vrid|aa|hc|ib|ob|nvf|fba|tsi|tso|wip|ctc|rc|fifo|ps|icqa|uph|jph|tph|cplh|ls|ot|vto|vet)(?![\p{L}\d])/giu;
  const EN_W = new Set('the and we is are was were please need needs with for to of on at have has had will still more less from because due all our they there this that it done completed was were by be been not no yes today tomorrow next shift trucks truck loaded unloaded pending issue issues team should could would can cannot did does working worked help'.split(' '));
  const ES_W = new Set('de la el que se en los las por con para una un del al favor es son quedan hay se pendiente turno siguiente camiones jaulas fue fueron tenemos tuvimos queda'.split(' '));
  const keepCase = (src, rep) => src[0] === src[0].toUpperCase() && src[0] !== src[0].toLowerCase() ? rep[0].toUpperCase() + rep.slice(1) : rep;
  function polishLine(l0) {
    const ch = []; let l = String(l0);
    const em = l.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, ''); if (em !== l) { ch.push(t('pl_emoji')); l = em; }
    l = l.replace(/^\s*[-*•·>]+\s*/, '').replace(/\s+/g, ' ').trim();
    if (!l) return { out: '', ch, en: false };
    l = l.replace(/(?<![\p{L}\d])([\p{L}]+)(?![\p{L}\d])/gu, w => { const k = w.toLowerCase(), f = ES_FIX[k]; if (f && f !== k) { ch.push(w + ' → ' + f); return keepCase(w, f); } return w; });
    l = l.replace(/(?<![\p{L}])(en|de|del|la) ti(?![\p{L}])/giu, (m0, p1) => p1 + ' TI');
    l = l.replace(UP_TERMS, w => { const u = w.toUpperCase(); if (u !== w) ch.push(w + ' → ' + u); return u; });
    const l2 = l.replace(/\s+([,.;:!?])/g, '$1').replace(/([,;])(?=\S)/g, '$1 ').replace(/([!?.]){2,}/g, '$1'); if (l2 !== l) { ch.push(t('pl_punct')); l = l2; }
    if (/^[a-záéíóúñ]/.test(l)) { l = l[0].toUpperCase() + l.slice(1); ch.push(t('pl_cap')); }
    if (!/[.:!?)]$/.test(l)) { l += '.'; ch.push(t('pl_period')); }
    return { out: l, ch, en: isEnglish(l) };
  }
  function polishText(txt) {
    const lines = nlines(txt), res = lines.map(polishLine), changes = [], english = [];
    res.forEach((r, i) => { r.ch.forEach(c => changes.push(t('pl_line') + ' ' + (i + 1) + ': ' + c)); if (r.en) english.push(i + 1); });
    return { text: res.map(r => r.out).filter(Boolean).join('\n'), changes, english, same: res.map(r => r.out).join('\n') === lines.map(x => x.trim()).join('\n') };
  }
  const NOTE_FIELDS = ['ib', 'ibBridge', 'pick', 'ob', 'dock', 'obBridge'];
  const noteLabel = id => ({ ib: t('eos_notes_ib'), ibBridge: 'Bridge Inbound', ob: t('eos_notes_ob'), dock: 'Dock ' + CFG.site, obBridge: 'Bridge Outbound', pick: 'Pick' }[id] || id);
  function reviewAll(sh) { const r = getEosR(sh), out = {}; NOTE_FIELDS.forEach(id => { if (!nlines(r[id]).length) return; const p = polishText(r[id]); if (!p.same || p.english.length) out[id] = p; }); return out; }
  function quickPrompt(sh) {
    const r = getEosR(sh), parts = NOTE_FIELDS.filter(id => nlines(r[id]).length).map(id => noteLabel(id) + ':\n' + nlines(r[id]).join('\n'));
    return 'Pule y traduce estas notas de EOS de ' + CFG.nodes.join(' / ') + ' a español mexicano profesional, claro y conciso (estilo Amazon). Mantén todos los números, códigos (CPT, VRID, MEX2, etc.) y el sentido. ' +
      'Traduce "push" como "empuje". Sin emojis. Devuelve cada sección con el mismo título y una viñeta por línea.\n\n' + parts.join('\n\n');
  }
  function sugBox(id) {
    const s = (STATE.sug || {})[id]; if (!s) return '';
    return `<div class="sug"><div class="sm"><b>✍ ${t('pl_sug')}</b>${s.english.length ? ` <span class="c-y">· ⚠ ${t('pl_english2', { l: s.english.join(', ') })}</span>` : ''}</div>
      <textarea data-inp="eossug" data-id="${id}" rows="${Math.min(8, Math.max(2, nlines(s.text).length + 1))}">${esc(s.text)}</textarea>
      ${s.changes.length ? `<details class="sm"><summary>${s.changes.length} ${t('pl_changes')}</summary>${s.changes.map(c => '• ' + esc(c)).join('<br>')}</details>` : `<div class="sm ok">✔ ${t('pl_nochange')}</div>`}
      <div class="chips" style="margin:.3em 0 0"><button data-act="eosSugOk" data-v="${id}" class="on">✔ ${t('pl_use')}</button><button data-act="eosSugNo" data-v="${id}">✕ ${t('pl_keep')}</button>${s.tr && s.tr.length ? `<span class="tag mut">🌐 ${t('tr_done')}: ${s.tr.join(', ')}</span>` : ''}</div></div>`;
  }
  const noteTools = id => `<div class="chips ntools"><button data-act="eosPolish" data-v="${id}" class="sm on">✨ ${t('pl_polish')}</button></div>${sugBox(id)}`;

  // ---------- loaded trucks: smart paste / auto from IDX ----------
  const VRID_RX = /(?<![A-Z0-9])1[0-9A-Z]{7,9}(?![A-Z0-9])/gi;
  function parseTrucks(txt) {
    const DEST = new Set([].concat(...CFG.nodes.map(n => CFG.stg[n] || []))), rows = String(txt || '').split(/\r?\n/).map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean), out = [], seen = new Set();
    const destIn = s => { const m = new RegExp('(?:' + NRX() + ')(?:\\s*[-\\/]\\s*(?:' + NRX() + '))?\\s*(?:->|→|>|-|\\/|\\s)\\s*([A-Z]{3}\\d)\\b', 'i').exec(s); if (m && DEST.has(m[1].toUpperCase())) return m[1].toUpperCase();
      const c = (s.toUpperCase().match(/\b[A-Z]{3}\d\b/g) || []).find(x => DEST.has(x)); return c || ''; };
    const palIn = s => { const m = /(?<![\w])(\d{1,3})\s*(?:pallets?|plts?|tarimas?|pals?)\b/i.exec(s) || /(?:pallets?|plts?|tarimas?)\s*[:=#]?\s*(\d{1,3})\b/i.exec(s); return m ? +m[1] : null; };
    rows.forEach((row, i) => {
      (row.match(VRID_RX) || []).filter(v => /[A-Z]/i.test(v)).map(v => v.toUpperCase()).forEach(v => {
        if (seen.has(v)) return; seen.add(v);
        const ctx = [row, rows[i + 1] || '', rows[i - 1] || ''];
        const S1 = CFG.site, S2 = SIS() || '', has = n => !!n && new RegExp(n, 'i').test(row), dest = ctx.map(destIn).find(Boolean) || '', both = has(S2) && has(S1), orig = both ? S2 + '-' + S1 : has(S2) && !has(S1) ? S2 : S1;
        const pal = palIn(row) != null ? palIn(row) : palIn(rows[i + 1] || '');
        out.push({ route: orig + ' → ' + (dest || '?'), vrid: v, pal });
      });
    });
    return out;
  }
  function addTrucks(sh, list) {
    const r = getEosR(sh), cur = parseOut(r.tout), by = {}; list.forEach(x => { by[x.vrid] = x; });
    let filled = 0; const lines = cur.map(x => { const n = by[String(x.vrid).toUpperCase()]; if (!n) return x.raw;
      const pal = x.pal == null && n.pal != null ? (filled++, n.pal) : x.pal, route = /\?/.test(x.route) || !x.route ? n.route : x.route;
      return route + ' | ' + x.vrid + ' | ' + (pal == null ? '' : pal); });
    const have = new Set(cur.map(x => String(x.vrid).toUpperCase())), add = list.filter(x => !have.has(x.vrid));
    r.tout = lines.concat(add.map(x => x.route + ' | ' + x.vrid + ' | ' + (x.pal == null ? '' : x.pal))).join('\n'); setEosR(sh, r);
    return { added: add.length, dup: list.length - add.length, filled };
  }
  const SLACK_TEAM = '';
  const IDX_URL = 'https://prod-na.us-east-1.idx-website.aft.amazon.dev/en_US/' + CFG.site + '/day-schedule?view=grid';

  // ---------- v1.40 TOT check log (filled from TOT Quick Code on Time Details) → one image in the EOS ----------
  const totLogKey = sh => 'totlog_' + sh.key;
  const totLog = sh => (store.get(totLogKey(sh), []) || []);
  function totLogAdd(e) { const sh = autoShift(), l = totLog(sh).filter(x => x.id !== e.id); l.push(Object.assign({ ts: Date.now() }, e)); store.set(totLogKey(sh), l); return { sh, n: l.length }; }
  function totPNG(sh) {
    const L = totLog(sh).slice().sort((a, b) => (b.left - a.left) || String(a.name).localeCompare(b.name)), rowH = 34, W = 1400, H = 150 + Math.max(1, L.length) * rowH + 40;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), F = '"Segoe UI", Arial, sans-serif';
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = '#0f172a'; c.font = 'bold 30px ' + F; c.fillText('TOT — ' + CFG.site + ' · ' + (sh.type === 'day' ? 'Día' : 'Noche') + ' ' + dmy(sh.date), 24, 46);
    const pend = L.filter(x => x.left > 0).length; c.font = 'bold 22px ' + F; c.fillStyle = pend ? '#dc2626' : '#16a34a';
    c.fillText(pend ? `${pend} asociado(s) con TOT pendiente` : `✔ 0 TOT pendiente · ${L.length} asociado(s) revisados`, 24, 82);
    const cols = [24, 560, 760, 960, 1160]; c.fillStyle = '#64748b'; c.font = 'bold 18px ' + F; ['Asociado', 'Login', 'Codificado', 'TOT pendiente', 'Hora'].forEach((h, i) => c.fillText(h, cols[i], 122));
    c.fillStyle = '#e2e8f0'; c.fillRect(24, 130, W - 48, 2);
    L.forEach((x, i) => { const y = 160 + i * rowH; if (i % 2) { c.fillStyle = '#f1f5f9'; c.fillRect(24, y - 24, W - 48, rowH); }
      c.font = '20px ' + F; c.fillStyle = '#0f172a'; c.fillText(String(x.name || x.id).slice(0, 40), cols[0], y); c.fillText(x.login || x.id, cols[1], y); c.fillText(Math.round(x.coded || 0) + ' min', cols[2], y);
      c.font = 'bold 20px ' + F; c.fillStyle = x.left > 0 ? '#dc2626' : '#16a34a'; c.fillText(x.left > 0 ? Math.round(x.left) + ' min' : '0 ✔', cols[3], y);
      c.font = '20px ' + F; c.fillStyle = '#475569'; c.fillText(hm(new Date(x.ts)), cols[4], y); });
    return cv;
  }

  // ---------- images attached to the EOS ----------
  const imgKey = sh => 'eosimg_' + sh.key;
  const getImgs = sh => ((store.get(imgKey(sh), null) || {}).imgs || []);
  const setImgs = (sh, imgs) => store.set(imgKey(sh), { ts: Date.now(), imgs });
  function shrinkImage(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => { const im = new Image(); im.onload = () => { const mx = 1600, k = Math.min(1, mx / Math.max(im.width, im.height)), cv = document.createElement('canvas');
        cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); res(cv.toDataURL('image/jpeg', 0.84)); }; im.onerror = () => rej(new Error('Image')); im.src = fr.result; };
      fr.onerror = () => rej(new Error('Read')); fr.readAsDataURL(file);
    });
  }
  async function eosAddImages(files) {
    const sh = curShift(), list = [...(files || [])].filter(f => /^image\//.test(f.type)); if (!list.length) return;
    const imgs = getImgs(sh);
    for (const f of list) { if (imgs.length >= 8) { toast(t('img_max')); break; } try { imgs.push({ name: (f.name || 'imagen').replace(/\.[^.]+$/, ''), data: await shrinkImage(f) }); } catch (e) {} }
    setImgs(sh, imgs); toast(t('img_added', { n: list.length })); render();
  }
  const dataToBlob = (d, type) => new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; cv.getContext('2d').drawImage(im, 0, 0); cv.toBlob(res, type || 'image/png'); }; im.src = d; });
  function sendImages(sh) {  // [{name, get: () => Promise<Blob png>}]
    const r = getEosR(sh), out = [];
    if (r.inc.img !== false) out.push({ name: 'Plan + Rates', get: () => new Promise(res => eosPNG(sh).toBlob(res, 'image/png')) });
    if (r.inc.tot !== false && totLog(sh).length) out.push({ name: 'TOT', get: () => new Promise(res => totPNG(sh).toBlob(res, 'image/png')) });
    getImgs(sh).forEach(x => out.push({ name: x.name, get: () => dataToBlob(x.data, 'image/png') }));
    return out;
  }
  // v1.40: all EOS images in ONE picture (one paste in Slack)
  async function allImagesBlob(sh) {
    const list = sendImages(sh); if (!list.length) return null;
    const ims = [];
    for (const x of list) { try { const b = await x.get(); const u = URL.createObjectURL(b); const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; }); ims.push({ im, name: x.name }); } catch (e) {} }
    if (!ims.length) return null;
    const W = 1600, gap = 18, lab = 34; let H = 70;
    const sz = ims.map(({ im }) => { const k = Math.min(1, W / im.width); return [Math.round(im.width * k), Math.round(im.height * k)]; }); sz.forEach(([, h]) => { H += lab + h + gap; });
    const cv = document.createElement('canvas'); cv.width = W + 40; cv.height = H; const c = cv.getContext('2d');
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#0f172a'; c.font = 'bold 30px "Segoe UI", Arial, sans-serif';
    c.fillText(`EOS ${CFG.nodes.join(' / ')} · ${sh.type === 'day' ? 'Día' : 'Noche'} ${dmy(sh.date)} ${hm(sh.start)}–${hm(sh.end)}`, 20, 46);
    let y = 70; ims.forEach(({ im, name }, i) => { c.fillStyle = '#334155'; c.font = 'bold 22px "Segoe UI", Arial, sans-serif'; c.fillText((i + 1) + '. ' + name, 20, y + 24); y += lab;
      c.drawImage(im, 20, y, sz[i][0], sz[i][1]); c.strokeStyle = '#cbd5e1'; c.strokeRect(20, y, sz[i][0], sz[i][1]); y += sz[i][1] + gap; });
    return await new Promise(res => cv.toBlob(res, 'image/png'));
  }
  async function dlBlob(b, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }
  async function copyBlob(b) { const CI = (W && W.ClipboardItem) || window.ClipboardItem; if (!CI || !navigator.clipboard || !navigator.clipboard.write) throw new Error('clip'); await navigator.clipboard.write([new CI({ 'image/png': b })]); }

  // ---------- EOS text v1.6: numbers first, notes at the bottom ----------
  function bridgeLines(o, label, txt, lang) { const b = nlines(txt); if (b.length === 1) o.push('*' + label + ':* ' + (lang === 'en' ? b[0].trim() : polishLine(b[0]).out).replace(/^[-*•]\s*/, '')); else if (b.length) { o.push('*' + label + ':*'); o.push(...bullets(txt)); } else o.push('*' + label + ':* —'); }

  // ---------- Send to Slack ----------
  function slackLinks() {
    const ch = String((CFG.slack || {}).channel || '').trim(); if (!ch) return null;
    const team = (/\b(T[A-Z0-9]{8,})\b/.exec(ch) || [])[1] || SLACK_TEAM, cid = (/\b([CG][A-Z0-9]{8,})\b/.exec(ch) || [])[1];
    return { web: cid && team ? 'https://app.slack.com/client/' + team + '/' + cid : ch, app: cid ? 'slack://channel?team=' + team + '&id=' + cid : ch, cid, team };
  }
  function slackOpen() {
    const l = slackLinks(); if (!l) return false;
    if ((CFG.slack || {}).useApp) window.location.href = l.app; else window.open(l.web, '_blank', 'noopener');
    return true;
  }
  function webhookPost(text) {
    const url = String((CFG.slack || {}).webhook || '').trim(); if (!url) return Promise.reject(new Error('no webhook'));
    return new Promise((res, rej) => GM_xmlhttpRequest({ method: 'POST', url, headers: { 'Content-Type': 'application/json' }, data: JSON.stringify({ text }), timeout: 20000,
      onload: r => (r.status >= 200 && r.status < 300 ? res() : rej(new Error('HTTP ' + r.status + ' ' + (r.responseText || '').slice(0, 80)))), onerror: () => rej(new Error('Network')), ontimeout: () => rej(new Error('Timeout')) }));
  }
  async function eosSendNow() {
    const sh = curShift(), res = eosText(sh);
    copyText(res.text, t('eos_copied'));
    const imgs = sendImages(sh);
    if (UI.slackDl !== false) for (let i = 0; i < imgs.length; i++) { try { await dlBlob(await imgs[i].get(), `EOS_${sh.key}_${i + 1}_${imgs[i].name.replace(/[^\w-]+/g, '_')}.png`); } catch (e) {} }
    const opened = slackOpen();
    STATE.pop = 'eosGuide'; STATE.sendOpened = opened; renderPop(sh);
  }
  POP.track = sh => {
    const L = []; CFG.nodes.forEach(n => (sspRows(sh, n) || []).filter(r => (r.st === 'done' || r.st === 'ready') && r.vrid && inShift(r, sh)).forEach(r => L.push(r)));
    L.sort((a, b) => (b.sdt || 0) - (a.sdt || 0));
    const rows = L.map(r => `<tr><td><b>${r.sdt ? hm(new Date(r.sdt)) : '—'}</b></td><td>${esc(r.node)}</td><td>${esc(r.route || r.dest)}</td><td class="mono">${esc(r.vrid)}</td><td>${esc(r.door || '—')}</td><td class="n">${r.pallets == null ? '—' : r.pallets}</td><td>${esc(r.carrier || '—')}</td><td><span class="pill p-${(SSP_ST[r.st] || SSP_ST.other)[2]} sm">${(SSP_ST[r.st] || SSP_ST.other)[0]} ${t((SSP_ST[r.st] || SSP_ST.other)[1])}</span></td>
      <td><button data-act="trkOpen" data-v="${esc(r.vrid)}" class="on sm">📍 ${t('trk_btn')}</button></td></tr>`).join('');
    return { title: '📍 ' + t('trk_title') + ' · ' + L.length, html: `<div class="hint">${t('trk_pop_h')}</div><div class="chips" style="margin:.4em 0"><button data-act="trkOpenAll">↗ ${t('trk_open_all')}</button><button data-act="trkCopy">📋 ${t('trk_copy')}</button></div>
      <table class="st"><thead><tr><th>SDT</th><th>Node</th><th>${t('ssp_route')}</th><th>VRID</th><th>${t('ssp_door')}</th><th class="n">Pallets</th><th>${t('ssp_carrier')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>${rows || `<tr><td colspan="9" class="mut">${t('ssp_none_done')}</td></tr>`}</tbody></table>` };
  };
  POP.eosImg = () => ({ title: '📊 ' + t('eos_img_name'), html: `<img src="${STATE.eosPrev || ''}" style="width:100%;border-radius:10px">` });
  POP.eosReview = sh => {
    const rv = STATE.review || {}, ids = Object.keys(rv);
    return { title: '✔ ' + t('pl_review_title'), html: `<div class="hint">${t('pl_review_hint')}</div>` + ids.map(id => { const p = rv[id], cur = getEosR(sh)[id];
      return `<div class="card" style="margin-top:.5em"><h3>${esc(noteLabel(id))}${p.english.length ? ` <span class="tag" style="background:rgba(255,214,10,.15);color:var(--y)">⚠ ${t('pl_english2', { l: p.english.join(', ') })}</span>` : ''}${p.tr && p.tr.length ? ` <span class="tag mut">🌐 ${t('tr_done')}</span>` : ''}</h3>
        <div class="grid2"><div><div class="sm mut">${t('pl_yours')}</div><pre class="eospre" style="max-height:14em">${esc(nlines(cur).join('\n'))}</pre></div><div><div class="sm mut">${t('pl_sug')}</div><pre class="eospre" style="max-height:14em">${esc(p.text)}</pre></div></div>
        ${p.changes.length ? `<details class="sm"><summary>${p.changes.length} ${t('pl_changes')}</summary>${p.changes.map(c => '• ' + esc(c)).join('<br>')}</details>` : ''}</div>`; }).join('') +
      `<div class="chips" style="margin-top:.8em"><button data-act="eosApplyAllSend" class="on">✔ ${t('pl_apply_send')}</button><button data-act="eosSendAsIs">➡ ${t('pl_send_asis')}</button><button data-act="popClose">✕ ${t('cancel')}</button></div>` };
  };
  POP.eosGuide = sh => {
    const imgs = sendImages(sh), ch = String((CFG.slack || {}).channel || '').trim(), wh = String((CFG.slack || {}).webhook || '').trim();
    return { title: '🚀 ' + t('slack_title'), html: `<div class="card"><ol class="steps">
      <li>${t('slack_s1')} ${ch ? `<b>${esc((CFG.slack || {}).name || '')}</b> <a href="${esc((slackLinks() || {}).web || ch)}" target="_blank" rel="noopener">${t('slack_web')} ↗</a> · <a href="${esc((slackLinks() || {}).app || ch)}">${t('slack_app')} ↗</a>` : `<span class="c-y">${t('slack_nochan')}</span>`}</li>
      <li>${t('slack_s2')}</li><li>${t('slack_s3', { n: imgs.length })}</li><li>${t('slack_s4')}</li></ol><div class="hint">${t('slack_edit')}</div></div>
      <div class="chips" style="margin-top:.6em"><button data-act="eosCopy" class="on">📋 ${t('eos_copy')}</button>${imgs.map((x, i) => `<button data-act="eosImgCopy" data-v="${i}">🖼 ${t('copy')} ${i + 1}: ${esc(x.name)}</button>`).join('')}
      <button data-act="eosImgDl">⬇ ${t('img_dl_all')}</button>${ch ? `<button data-act="slackOpen">💬 ${t('slack_open')}</button>` : `<button data-act="tab" data-v="settings">⚙ ${t('slack_set')}</button>`}</div>
      ${wh ? `<div class="card" style="margin-top:.6em"><h3>⚡ Webhook</h3><div class="hint">${t('slack_wh_note')}</div><button data-act="eosWebhook">📤 ${t('slack_wh_send')}</button></div>` : ''}` };
  };
  // names typed once are remembered for the next shifts (change them any time)
  // v1.46: managers on site = managers who punched in this shift (job title) + managers with their team on the floor
  const MGR_JOB = /manager|gerente|jefe|supervisor|\bAM\b|\bOM\b|area mgr|ops mgr|operations/i;
  const firstLast = s => { s = clean(s || ''); const m = /^([^,]+),\s*(.+)$/.exec(s); return m ? (m[2] + ' ' + m[1]).replace(/\s+/g, ' ').trim() : s; };
  // candidates for "on site": managers who clocked in (job title) → why 'in'; managers with their team on the floor → why 'team'
  function mgrsOnSiteInfo(sh) {
    if (!DATA.roster) return [];
    const L = attModel(sh).list, on = x => !!(x.firstIn || x.st === 'in'), out = new Map();
    L.filter(x => on(x) && MGR_JOB.test(x.e.job || '')).forEach(x => out.set(norm(firstLast(x.e.name)), { name: firstLast(x.e.name), why: 'in', n: 0, id: x.e.id, st: x.st }));
    const teams = {}; L.filter(on).forEach(x => { const m = clean(x.e.mgr || ''); if (m && m !== '—') teams[m] = (teams[m] || 0) + 1; });
    Object.keys(teams).sort((a, b) => teams[b] - teams[a]).forEach(m => { const k = norm(firstLast(m)), o = out.get(k);
      if (o) o.n = teams[m]; else out.set(k, { name: firstLast(m), why: teams[m] >= (CFG.mgrMinTeam || 5) ? 'team' : 'small', n: teams[m] }); });
    return [...out.values()];
  }
  function mgrsOnSite(sh) { return mgrsOnSiteInfo(sh).filter(x => x.why !== 'small').map(x => x.name); }
  // the list the lead confirms for this shift (People → Managers, or EOS box 8). Saved per shift.
  const msKey = sh => 'mgrsite_' + sh.key;
  const msGet = sh => Object.assign({ on: [], off: [], add: [] }, store.get(msKey(sh), {}) || {});
  function mgrsConfirmed(sh) {
    const S = msGet(sh), auto = mgrsOnSite(sh), seen = new Set(), out = [];
    const push = n => { const k = norm(n); if (!n || seen.has(k)) return; seen.add(k); out.push(n); };
    auto.forEach(n => { if (!S.off.some(x => norm(x) === norm(n))) push(n); }); S.on.forEach(push); S.add.forEach(push);
    return out;
  }
  function mgrsToggle(sh, name) {
    const S = msGet(sh), k = norm(name), isAuto = mgrsOnSite(sh).some(n => norm(n) === k), now = mgrsConfirmed(sh).some(n => norm(n) === k);
    const rm = a => a.filter(x => norm(x) !== k);
    S.on = rm(S.on); S.off = rm(S.off); S.add = rm(S.add);
    if (now) { if (isAuto) S.off.push(name); } else if (!isAuto) S.on.push(name);
    store.set(msKey(sh), S);
  }
  function mgrsSiteCard(sh, compact) {
    const info = mgrsOnSiteInfo(sh), conf = mgrsConfirmed(sh), isOn = n => conf.some(x => norm(x) === norm(n)), S = msGet(sh);
    const cands = info.slice(); S.add.concat(S.on).forEach(n => { if (!cands.some(c => norm(c.name) === norm(n))) cands.push({ name: n, why: 'add', n: 0 }); });
    cands.sort((a, b) => (isOn(b.name) - isOn(a.name)) || ({ in: 0, team: 1, add: 2, small: 3 }[a.why] - { in: 0, team: 1, add: 2, small: 3 }[b.why]) || b.n - a.n);
    const why = c => c.why === 'in' ? '🟢 ' + t('ms_in') : c.why === 'team' ? '👥 ' + c.n + ' ' + t('ms_team') : c.why === 'small' ? '👥 ' + c.n : '✍ ' + t('ms_added');
    const chips = cands.map(c => `<button data-act="msToggle" data-v="${esc(c.name)}" class="mschip ${isOn(c.name) ? 'on' : ''}" title="${esc(why(c))}">${isOn(c.name) ? '✔' : '＋'} ${esc(c.name)} <span class="sm">${why(c)}</span></button>`).join('');
    return `<div class="card mssite"><h3>👔 ${t('ms_title')} <span class="pill p-${conf.length ? 'g' : 'na'}" style="min-width:auto">${conf.length}</span><span class="tag mut">${esc(shiftLabel(sh))}</span></h3>
      <div class="chips">${chips || `<span class="mut">${DATA.roster ? t('ms_none') : t('loading')}</span>`}</div>
      <div class="chips" style="margin-top:.35em"><input data-inp="msAdd" placeholder="${esc(t('ms_add_ph'))}" style="width:16em"><button data-act="msAdd">＋ ${t('ms_add')}</button>${S.on.length || S.off.length || S.add.length ? `<button data-act="msReset" class="sm">↺ ${t('ms_reset')}</button>` : ''}
      ${compact ? '' : `<span class="hint" style="margin:0">→ EOS: <b>Managers on Site: ${esc(conf.join(', ') || '—')}</b></span>`}</div></div>`;
  }
  const eosMgrsAuto = sh => mgrsConfirmed(sh).join(', ');
  const eosMgrs = (r, sh) => String(!blank(r.mgrs) ? r.mgrs : ((sh && eosMgrsAuto(sh)) || store.get('eosMgrs', '') || AUTHOR.split(' (')[0])).replace(/\s*\n+\s*/g, ', ').trim();
  const eosLang = () => UI.eosLang === 'en' ? 'en' : 'es';
  function eosText(sh, lang) {
    lang = lang || eosLang(); const L = (es, en) => lang === 'en' ? en : es;
    // v1.41 — same order as the team template: title → head count → inbound → WIP → outbound (pick, dock) → stages → notes IB + bridge → notes OB + dock + bridge
    const r = getEosR(sh), a = eosAuto(sh), o = [], warn = [], H = s => o.push('', '*' + s + '*');
    const N = v => v == null || v === '' ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: 0 });
    const tipo = sh.type === 'day' ? L('Día', 'Day') : L('Noche', 'Night');
    o.push('*EOS - ' + L('Turno ' + tipo, tipo + ' Shift') + ' ' + dmy(sh.start) + ' ' + hm(sh.start) + ' - ' + dmy(sh.end) + ' ' + hm(sh.end) + '*', '*' + L('FECHA', 'DATE') + ':* ' + dmy(sh.date) + ' | *' + L('SITIO', 'SITE') + ':* ' + CFG.nodes.join(' / '));
    // HEAD COUNT
    H('HEAD COUNT');
    const aa = pickV(r.aa, a.aa); if (blank(aa)) warn.push(t('eos_w_aa'));
    o.push('• ' + dv(aa) + ' AA' + (a.ib != null && blank(r.aa) ? ' (IB ' + a.ib + ' / OB ' + a.ob + (a.other ? ' / ' + L('Otros', 'Other') + ' ' + a.other : '') + ')' : ''));
    o.push('• ' + dv(pickV(r.ls, 0)) + ' LS ICQA', '• ' + dv(pickV(r.pa, a.pa)) + ' PA', '• ' + dv(pickV(r.ps, a.ps)) + ' PS');
    if (a.hc.ib != null || a.hc.ob != null) o.push('• ' + L('HC planeado', 'Planned HC') + ': ' + Math.round((a.hc.ib || 0) + (a.hc.ob || 0)) + ' (IB ' + fmt(a.hc.ib) + ' / OB ' + fmt(a.hc.ob) + ')');
    if (r.inc.rates) {
      const ls = [];
      CFG.nodes.forEach(wh => { const pp = DATA.ppr[wh]; if (!pp) return; const ib = findItem(pp.items, 'IB Total'), pr = pp.prod || {};
        ls.push('• ' + wh + ' — IB: ' + fmtPct(ib && ib.pct) + ' | OB (DA): ' + fmtPct(pr.DA && pr.DA.pct) + ' | Throughput: ' + fmtPct(pr.THROUGHPUT && pr.THROUGHPUT.pct)); });
      if (ls.length) { H(L('RATES (% AL PLAN)', 'RATES (% TO PLAN)')); o.push(...ls); }
    }
    if (r.inc.plan) {
      const rows = planRows(sh).filter(x => x.target);
      if (rows.length) { H(L('PLAN VS REAL', 'PLAN VS ACTUAL')); rows.forEach(x => o.push('• ' + x.label + ' (' + x.wh + '): ' + N(x.actual) + ' / ' + N(x.target) + ' — ' + fmtPct(x.pace ? x.pace.pct : null))); }
    }
    // INBOUND
    H('INBOUND');
    const tin = nlines(r.tin).map(x => x.trim()), ti = tin.filter(x => new RegExp(SIS() || PKN(), 'i').test(x)).length;
    o.push('• ' + L('Unidades recibidas', 'Units received') + ': ' + N(a.recv) + ' ' + L('UNIDADES', 'UNITS'), '• ' + L('Unidades estibadas (QYY7)', 'Units stowed (QYY7)') + ': ' + N(a.stow) + ' ' + (a.stowUnit === 'CAJAS' ? L('CAJAS', 'CASES') : L('UNIDADES', 'UNITS')));
    o.push('• ' + L('Camiones descargados', 'Trucks unloaded') + ': ' + tin.length + (tin.length ? ' (' + ti + ' TI ' + L('y', 'and') + ' ' + (tin.length - ti) + ' NVF)' : ''));
    tin.forEach(x => o.push('   ' + x));
    // WIP (one section: next shift + QYY7 cages)
    const wip = EOS_WIP.filter(l => !blank(r.wip[l])).map(l => '• ' + (lang === 'en' ? (WIP_EN[l] || l) : l) + ': ' + String(r.wip[l]).trim())
      .concat(!blank(r.q_empty) ? ['• ' + L('Jaulas vacías QYY7', 'Empty cages QYY7') + ': ' + r.q_empty] : [], !blank(r.q_full) ? ['• ' + L('Jaulas con mercancía QYY7', 'Full cages QYY7') + ': ' + r.q_full] : [], !blank(r.q_pend) ? ['• ' + L('Pendientes QYY7', 'Pending QYY7') + ': ' + r.q_pend] : [], bullets(r.wipx));
    H(L('WIP SIGUIENTE TURNO', 'WIP NEXT SHIFT')); if (wip.length) o.push(...wip); else { o.push('• —'); warn.push(t('eos_w_wip')); }
    // OUTBOUND
    H('OUTBOUND');
    o.push('*Pick*');
    if (r.inc.cpt && a.pickPend != null) o.push('• ' + L('Pendiente de pick QYY7 (próximas ', 'Pending pick QYY7 (next ') + CFG.cpt.windowH + ' h): ' + N(a.pickPend) + ' ' + L('unidades', 'units'));
    if (nlines(r.pick).length) o.push(...bullets(r.pick)); else if (!(r.inc.cpt && a.pickPend != null)) o.push('• —');
    const toutAuto = blank(r.tout) ? sspEosLines(sh).join('\n') : '', outs = parseOut(blank(r.tout) ? toutAuto : r.tout), pal = outs.reduce((s, x) => s + (x.pal || 0), 0), noPal = outs.map((x, i) => x.pal == null ? i + 1 : 0).filter(Boolean), noDest = outs.map((x, i) => /\?/.test(x.route) ? i + 1 : 0).filter(Boolean);
    o.push('*Dock*', '• ' + L('Cargamos ', 'Loaded ') + outs.length + ' OB' + (pal ? ' | ' + pal + ' pallets' : ''));
    outs.forEach((x, i) => o.push((i + 1) + '. ' + x.route + ' | ' + dv(x.vrid) + (x.pal == null ? '' : ' | ' + x.pal)));
    if (!blank(r.late)) o.push('• ' + L('Unidades late', 'Late units') + ': ' + r.late); if (!blank(r.dest)) o.push('• ' + L('Cambios de destino', 'Destination changes') + ': ' + r.dest);
    if (!outs.length) warn.push(t('eos_w_out'));
    if (noPal.length) warn.push(t('eos_w_pal', { l: noPal.join(', ') }));
    if (noDest.length) warn.push(t('eos_w_dest', { l: noDest.join(', ') }));
    // STAGES
    if (r.inc.stg && DATA.stg) CFG.nodes.forEach(n => {
      const ds = Object.keys(DATA.stg).filter(d => DATA.stg[d][n] != null); if (!ds.length) return;
      H('STAGE OUTBOUND ' + n); ds.forEach(d => o.push('• ' + n + ' → ' + d + ': ' + DATA.stg[d][n]));
    });
    if (r.inc.top) {
      const bl = sh.blocks.filter(b => +b.start <= Date.now());
      if (bl.length) { H(L('MEJORES AA POR BLOQUE', 'TOP AA BY BLOCK'));
        bl.forEach(b => { o.push('_' + b.label + '_'); rankTop(CFG.site, b.i).filter(p => p.list.length).forEach(p => o.push('• ' + dn(p.name) + (p.fn ? ' › ' + p.fn : '') + ': ' + p.list.slice(0, 3).map((e, i) => (i + 1) + ') ' + (fmtName(e.name) || e.id) + ' (' + (loginOf(e.id) || e.id) + ') ' + fmt(e.rate, 1) + ' ' + p.metric).join(' · '))); }); }
    }
    // NOTES (bottom)
    H(L('NOTAS INBOUND', 'INBOUND NOTES'));
    if (nlines(r.ib).length) o.push(...bullets(r.ib)); else { o.push('• —'); warn.push(t('eos_w_ib')); }
    bridgeLines(o, 'Bridge Inbound', r.ibBridge, lang);
    H(L('NOTAS OUTBOUND', 'OUTBOUND NOTES'));
    if (nlines(r.ob).length) o.push(...bullets(r.ob)); else { o.push('• —'); warn.push(t('eos_w_ob')); }
    if (nlines(r.dock).length) { o.push('*Dock ' + CFG.site + '*'); o.push(...bullets(r.dock)); }
    bridgeLines(o, 'Bridge Outbound', r.obBridge, lang);
    const mg = eosMgrs(r, sh); o.push('', 'Managers on Site: ' + (mg || '—')); if (!mg) warn.push(t('eos_w_mgrs'));
    const eng = lang === 'en' ? [] : NOTE_FIELDS.filter(id => nlines(r[id]).some(l => polishLine(l).en)); if (eng.length) warn.push(t('eos_w_en2', { f: eng.map(noteLabel).join(', ') }));
    return { text: siteTxt(o.join('\n').replace(/\n{3,}/g, '\n\n')), warn, outs, pal, tin: tin.length };
  }

  function eosReportUI(sh) {
    const r = getEosR(sh), a = eosAuto(sh), res = eosText(sh), imgs = getImgs(sh);
    const I = (id, ph, w) => `<input data-inp="eosr" data-id="${id}" value="${esc(r[id])}" placeholder="${esc(ph == null ? '' : ph)}" style="width:${w || 7}em">`;
    const TA = (id, ph, rows) => `<textarea data-inp="eosr" data-id="${id}" rows="${rows || 3}" placeholder="${esc(ph || '')}">${esc(r[id])}</textarea>`;
    const CB = (k, l) => `<label style="display:inline-flex;margin:0 .6em 0 0"><input type="checkbox" data-inp="eosinc" data-id="${k}" ${r.inc[k] !== false ? 'checked' : ''}> ${l}</label>`;
    const auto = v => `<span class="src">${t('eos_auto')}: ${v == null || v === '' ? '—' : v}</span>`;
    const ch = String((CFG.slack || {}).channel || '').trim();
    const step = STATE.eosStep === sh.key;
    const sec = (n, ic, title, cls) => `<div class="eosn ${cls || ''}"><span class="eosnum">${n}</span><b>${ic} ${title}</b></div>`;
    const lg = eosLang();
    let o = `<div class="eosbar"><span class="seg" title="${esc(t('eos_lang_h'))}"><span class="mut sm">${t('eos_lang')}:</span><button data-act="eosLang" data-v="es" class="${lg === 'es' ? 'on' : ''}">🇲🇽 Español</button><button data-act="eosLang" data-v="en" class="${lg === 'en' ? 'on' : ''}">🇺🇸 English</button></span><button data-act="eosCopyAll" class="big on${step ? ' blink' : ''}" title="${esc(t('eos_all_h'))}">${step ? '🖼 ' + t('eos_all2') : '📋 ' + t('eos_all1') + ' (' + lg.toUpperCase() + ')'}</button><button data-act="eosDlAll" class="big" title="${esc(t('eos_dl_h'))}">⬇ ${t('eos_dl_all')}</button><button data-act="eosSend" class="send">🚀 ${t('slack_send')}</button><button data-act="eosReviewOpen">✨ ${t('pl_review_all')}</button>
      <span class="mut">|</span><button data-act="eosCopy" class="sm">📋 ${t('eos_only_text')}</button><button data-act="eosImgAll" class="sm">🖼 ${t('eos_only_img')}</button><button data-act="eosReset" class="sm">↺ ${t('eos_reset')}</button>
      ${ch ? `<span class="tag mut" title="${esc(ch)}">💬 ${esc((CFG.slack || {}).name || t('slack_chan_set'))}</span>` : `<button data-act="tab" data-v="settings" class="sm">⚙ ${t('slack_set')}</button>`}</div>
      <div class="hint">${t('eos_hint3')}</div>
      <details class="sm" style="margin:.2em 0 .5em"><summary>⚙ ${t('eos_include')}</summary><div class="chips" style="margin-top:.3em">${CB('stg', 'Stages')}${CB('cpt', 'Pick QYY7')}${CB('img', t('eos_img_name'))}${CB('tot', 'TOT')}${CB('rates', t('tab_rates') + ' (' + t('eos_in_text') + ')')}${CB('plan', t('tab_plan') + ' (' + t('eos_in_text') + ')')}${CB('top', t('tab_top'))}</div></details>`;
    o += `<div class="eosw"><div class="eosf">`;
    o += `<div class="card">${sec(1, '👥', 'HEAD COUNT')}<div class="eosr"><label>AA ${I('aa', a.aa)}${auto(a.aa != null ? a.aa + ' (IB ' + a.ib + ' / OB ' + a.ob + ')' : '')}</label>
      <label>LS ICQA ${I('ls', 0, 4)}</label><label>PA ${I('pa', a.pa, 4)}${auto(a.pa)}</label><label>PS ${I('ps', a.ps, 4)}${auto(a.ps)}</label></div>
</div>`;
    o += `<div class="card ib">${sec(2, '📥', 'INBOUND', 'c-ib')}<div class="sm">${t('eos_received')}: <b>${dv(a.recv == null ? '' : fmt(a.recv))}</b> · ${t('eos_stowed')}: <b>${dv(a.stow == null ? '' : fmt(a.stow))}</b> <span class="src">${t('eos_auto')}</span></div>
      <label class="col1">${t('eos_trucks_in')} <span class="pill p-na sm" style="min-width:auto">${res.tin}</span> <span class="mut sm">${t('eos_ti_hint')}</span></label>${TA('tin', t('eos_one_per_line'), 3)}</div>`;
    o += `<div class="card">${sec(3, '📦', 'WIP SIGUIENTE TURNO')}<div class="eosr">${EOS_WIP.map(l => `<label>${esc(l)} <input data-inp="eoswip" data-id="${esc(l)}" value="${esc(r.wip[l] || '')}" style="width:5em"></label>`).join('')}
      <label>${t('eos_q_empty')} ${I('q_empty', '', 5)}</label><label>${t('eos_q_full')} ${I('q_full', '', 5)}</label><label>${t('eos_q_pend')} ${I('q_pend', '', 10)}</label></div>
      <label class="col1">${t('eos_wip_other')}</label>${TA('wipx', '', 2)}</div>`;
    o += `<div class="card ob">${sec(4, '📤', 'OUTBOUND', 'c-ob')}
      <label class="col1">Pick <span class="mut sm">${r.inc.cpt && a.pickPend != null ? t('eos_auto') + ': ' + fmt(a.pickPend) + ' ' + t('eos_units_pend') : ''}</span></label>${TA('pick', '', 2)}${noteTools('pick')}
      <label class="col1">Dock — ${t('eos_trucks_out')} <span class="pill p-na sm" style="min-width:auto">${res.outs.length}</span> <span class="pill p-na sm" style="min-width:auto">${res.pal} pallets</span>${blank(r.tout) && res.outs.length ? ` <span class="src">${t('eos_auto')} · SSP</span>` : ''} <button data-act="dockToEos" class="sm" title="${esc(t('ssp_to_eos_h'))}">⟳ ${t('ssp_from')}</button></label><div class="pdesc" style="grid-column:1/-1">ℹ️ ${t('src_dock')}</div>${TA('tout', 'DD128 QYY7-TLC1/MEX6 VRID:113HGF4Q1 14', 4)}
      <details class="sm" ${UI.trkOpen ? 'open' : ''}><summary data-act="trkToggle">⚡ ${t('trk_auto')}</summary><div class="hint" style="margin:.3em 0">${t('trk_hint')}</div>
        <textarea id="tcc-trkpaste" rows="3" placeholder="${t('trk_ph')}"></textarea><div class="chips" style="margin-top:.3em"><button data-act="eosTrkParse" class="on">➕ ${t('trk_add')}</button><button data-act="eosTrkIdx">⟳ ${t('trk_idx')}</button><a class="vlink" href="${IDX_URL}" target="_blank" rel="noopener">IDX <span class="ext">↗</span></a><a class="vlink" href="https://trans-logistics.amazon.com/yms/shipclerk/#/yard?availability=false" target="_blank" rel="noopener">YMS <span class="ext">↗</span></a></div></details>
      <div class="eosr" style="margin-top:.4em"><label>${t('eos_late')} ${I('late', '', 6)}</label><label>${t('eos_dest')} ${I('dest', '', 6)}</label></div></div>`;
    const stgN = DATA.stg ? CFG.nodes.map(n => n + ': ' + Object.keys(DATA.stg).filter(d => DATA.stg[d][n] != null).length).join(' · ') : '—';
    o += `<div class="card">${sec(5, '🚚', 'STAGE OUTBOUND ' + CFG.nodes.join(' / '))}<div class="sm">${r.inc.stg ? `✔ ${t('eos_stg_auto')} <b>${esc(stgN)}</b> ${t('eos_dest_n')}` : `<span class="mut">${t('eos_stg_off')}</span>`}</div><div class="pdesc">ℹ️ ${t('src_stg')}</div></div>`;
    o += `<div class="card ib">${sec(6, '📝', t('eos_notes_ib') + ' + Bridge', 'c-ib')}${trBadge()}<div class="hint" style="margin:0 0 .3em">${t('eos_lang_hint2')}</div>${TA('ib', t('eos_notes_hint'), 4)}${noteTools('ib')}
      <label class="col1">🌉 Bridge Inbound <span class="mut sm">${t('bridge_hint')}</span></label>${TA('ibBridge', '', 2)}${noteTools('ibBridge')}</div>`;
    o += `<div class="card ob">${sec(7, '📝', t('eos_notes_ob') + ' + Bridge', 'c-ob')}${TA('ob', t('eos_notes_hint'), 4)}${noteTools('ob')}
      <label class="col1">Dock ${esc(CFG.site)}</label>${TA('dock', '', 2)}${noteTools('dock')}
      <label class="col1">🌉 Bridge Outbound <span class="mut sm">${t('bridge_hint')}</span></label>${TA('obBridge', '', 2)}${noteTools('obBridge')}</div>`;
    o += `<div class="card">${sec(8, '👔', 'MANAGERS ON SITE')}${blank(r.mgrs) ? mgrsSiteCard(sh, true) : ''}${(() => { const au = eosMgrsAuto(sh); return `<input data-inp="eosr" data-id="mgrs" value="${esc(r.mgrs || '')}" placeholder="${esc(au || 'Justice Menyah, …')}" style="width:100%">
      <div class="hint" style="margin:.3em 0 0">${au ? `✔ <span class="src">${t('eos_auto')}</span> ${esc(au)} — ${t('eos_mgrs_auto_h')}` : t('eos_mgrs_none')}${!blank(r.mgrs) ? ` <button data-act="eosMgrsAuto" class="sm">↺ ${t('eos_mgrs_back')}</button>` : ''}</div>`; })()}</div>`;
    o += `<div class="card">${sec(9, '🖼', t('img_title'))} <span class="pill p-na sm" style="min-width:auto">${sendImages(sh).length}</span>
      <div class="drop" data-drop="img" data-act="imgPick">📎 <b>${t('img_add')}</b><br><span class="sm">${t('img_drop')}</span></div><input type="file" id="tcc-eosimg" accept="image/*" multiple style="display:none">
      <div class="thumbs">${r.inc.img !== false ? `<div class="th" data-act="eosImgView" title="${esc(t('eos_img_view'))}" style="cursor:zoom-in"><div class="thr">📊</div><span>${t('eos_img_name')} (auto)</span></div>` : ''}${totLog(sh).length ? `<div class="th" title="${esc(t('tot_log_h'))}"><div class="thr">⏱</div><span>TOT · ${totLog(sh).length} AA${totLog(sh).some(x => x.left > 0) ? ' ⚠' : ' ✔'}</span><button data-act="totLogClear" class="sm">✕</button></div>` : ''}${imgs.map((x, i) => `<div class="th"><img src="${x.data}" alt=""><span>${esc(x.name)}</span><button data-act="imgDel" data-v="${i}" class="sm">✕</button></div>`).join('')}</div></div>`;
    o += `</div><div class="eosp"><div class="card"><h3>👀 ${t('eos_preview')} <span class="tag mut">Slack · ${eosLang() === 'en' ? 'English' : 'Español'}</span></h3><div id="tcc-eoswarn">${eosWarnHTML(res.warn)}</div><pre id="tcc-eospre" class="eospre">${esc(res.text)}</pre></div></div></div>`;
    return o;
  }
  const eosWarnHTML = w => w.length ? `<div class="eoswarn">⚠ ${t('eos_warn')}:<br>${w.map(x => '• ' + esc(x)).join('<br>')}</div>` : `<div class="ok sm" style="margin-bottom:.4em">✔ ${t('eos_ok')}</div>`;
  function eosPreviewUpdate() {
    const sh = curShift(), res = eosText(sh), pre = root && root.querySelector('#tcc-eospre'), w = root && root.querySelector('#tcc-eoswarn');
    if (pre) pre.textContent = res.text; if (w) w.innerHTML = eosWarnHTML(res.warn);
  }
  const eosBase = RENDER.eos;
  RENDER.eos = function (sh) {
    if (!UI.eosKey) snapshot(sh);
    const sub = UI.eosSub || 'report', B = (v, l) => `<button data-act="eosSub" data-v="${v}" class="${sub === v ? 'on' : ''}">${l}</button>`;
    return `<div class="chips subtabs">${B('report', '📝 ' + t('eos_report'))}${B('summary', '🏁 ' + t('summary'))}</div>` + (sub === 'report' ? eosReportUI(sh) : eosBase(sh));
  };


  /* =====================================================================
   * 13h. v1.7 — NEW LAYOUT (8 tabs), ALERTS BAR, SIMPLE MODE, IN-PAGE POLISH (Chrome translator + EOS phrases)
   * ===================================================================== */
  // ---------- tab aliases (old buttons keep working) ----------
  const TAB_ALIAS = { overview: ['now'], metrics: ['rates', 'metrics'], plan: ['plans', 'daily'], week: ['plans', 'week'], links: ['plans', 'links'], sources: ['plans', 'sources'] };
  function goTab(v) {
    if (EASY() && v === 'rates' && UI.ratesSub === 'metrics') UI.ratesSub = 'rates';
    const a = TAB_ALIAS[v]; if (a) { v = a[0]; if (v === 'rates') UI.ratesSub = a[1]; if (v === 'plans') UI.plansSub = a[1]; }
    if (v === 'rates' && !TAB_ALIAS[v] && UI.ratesSub === 'metrics' && STATE.fromAlias !== true) {}
    UI.tab = v; saveUI(); render(); loadLazy(false).then(renderSoft).catch(() => {});
  }

  // ---------- ALERTS ----------
  function alertsList(sh) {
    const A = [], add = (lvl, txt, tab, title) => A.push({ lvl, txt, tab, title: title || '' });
    const h = headline(sh);
    if (h.ib != null && pctCls(h.ib) !== 'g') add(pctCls(h.ib), 'IB ' + fmtPct(h.ib), 'rates');
    if (h.ob != null && pctCls(h.ob) !== 'g') add(pctCls(h.ob), 'OB ' + fmtPct(h.ob), 'rates');
    CFG.nodes.forEach(wh => { const pp = DATA.ppr[wh]; if (!pp) return;
      ['ib', 'ob'].forEach(d => rList(wh, d).forEach(n => { const it = findItem(pp.items, n); if (!it || !(it.plan > 0) || it.pct == null || /total$/i.test(it.name) && /^IB Total$/i.test(it.name)) return;
        if (it.pct < CFG.yellow) add('r', (CFG.nodes.length > 1 ? wh + ' ' : '') + dn(it.name) + ' ' + fmtPct(it.pct), 'rates', t('rate') + ' ' + fmt(it.rate, 1) + ' / ' + t('plan') + ' ' + fmt(it.plan, 1)); })); });
    planRows(sh).forEach(r => { const q = r.pace; if (!q || q.pctExp == null || q.tr < 0.5) return; if (q.pctExp < CFG.yellow) add('r', r.label + ' ' + t('al_behind') + ' ' + fmtD(q.delta), 'plans', fmt(r.actual) + ' / ' + fmt(q.expected) + ' ' + t('expected').toLowerCase()); else if (q.pctExp < CFG.green) add('y', r.label + ' ' + fmtPct(q.pctExp) + ' ' + t('vs_expected'), 'plans'); });
    if (CFG.cpt.on && DATA.cpt) {
      const now = Date.now(), lim = now + CFG.cpt.windowH * 36e5, c = DATA.cpt;
      c.entries.filter(e => e.cpt > now && e.cpt <= lim).forEach(e => {
        const k = e.dest + '_' + e.cpt, pb = pickBy(e.cpt), min = (pb - now) / 60000, cs = c.csx[k] || 0, work = cs > 0 ? cs : e.units, eh = effHours(new Date(now), new Date(pb));
        const pits = Math.ceil((eh > 0 ? Math.ceil(work / eh) : 9999) / CFG.cpt.csxPerPit);
        if (min <= 0) add('r', e.dest + ' ' + t('pick_late') + ' (' + fmt(e.units) + ')', 'cpt', t('pick_by') + ' ' + hm(new Date(pb)) + ' · CPT ' + e.label);
        else if (min <= CFG.cpt.orange) add('r', e.dest + ' ' + t('pick_by') + ' ' + Math.round(min) + ' min', 'cpt', fmt(e.units) + ' ' + t('pending').toLowerCase());
        else if (pits > 6) add('r', e.dest + ' ' + t('at_risk'), 'cpt', t('need_pits', { n: pits }));
        else if (min <= CFG.cpt.yellow) add('y', e.dest + ' ' + t('pick_by') + ' ' + Math.round(min) + ' min', 'cpt');
      });
      cptAudit(c).filter(a => a.st === 'fail').forEach(a => add('r', '⛔ ' + a.dest + ' PickingPicked ' + fmt(a.picked), 'cpt', t('aud_fail') + ' · CPT ' + a.label));
    }
    CFG.nodes.forEach(n => { const R = sspRows(sh, n); if (!R) return; const S = sspStats(R, sh); if (S.late) add('r', '🚚 ' + n + ' ' + S.late + ' ' + t('ssp_late_al'), 'dock', t('ssp_late_h')); });
    if (DATA.roster) {
      const c = attCounts(attModel(sh).list), hp = hcPlan(sh), plan = (hp.ib != null || hp.ob != null) ? (hp.ib || 0) + (hp.ob || 0) : null;
      if (plan && Date.now() > +sh.start + 45 * 60000 && c.clocked < plan * 0.95) add(c.clocked < plan * 0.85 ? 'r' : 'y', 'HC ' + c.clocked + '/' + Math.round(plan), 'att', t('clocked_in') + ' / ' + t('wp_planned'));
      if (c.none > 0 && Date.now() > +sh.start + 30 * 60000) add('y', c.none + ' ' + t('no_checkin').toLowerCase(), 'att');
      if (c.late > 0) add('y', c.late + ' ' + t('late').toLowerCase(), 'att');
    }
    const bad = srcList().filter(s => !s.ok); if (bad.length) add('y', bad.length + ' ' + t('al_src'), 'plans', bad.map(s => s.label).join(' · '));
    const ord = { r: 0, y: 1 }; return A.sort((a, b) => ord[a.lvl] - ord[b.lvl]);
  }
  function alertsBar(sh) {
    const A = alertsList(sh), max = 10;
    if (!Object.keys(DATA.ppr).length) return `<div class="alerts"><span class="mut">${STATE.busy ? t('loading') : t('no_data')}</span></div>`;
    if (!A.length) return `<div class="alerts ok"><b>✔ ${t('al_ok')}</b></div>`;
    const r = A.filter(a => a.lvl === 'r').length;
    return `<div class="alerts"><b class="${r ? 'c-r' : 'c-y'}">⚠ ${A.length}</b>` + A.slice(0, max).map(a => `<button class="al al-${a.lvl}" data-act="tab" data-v="${a.tab}" title="${esc(a.title)}">${esc(a.txt)}</button>`).join('') + (A.length > max ? `<span class="mut">+${A.length - max}</span>` : '') + '</div>';
  }
  RENDER.now = sh => alertsBar(sh) + RENDER.overview(sh);

  // ---------- RATES (+ Metrics) ----------
  const ratesV14 = RENDER.rates;
  RENDER.rates = function (sh) {
    const sub = ['metrics', 'goal'].includes(UI.ratesSub) ? UI.ratesSub : 'rates', B = (v, l) => `<button data-act="ratesSub" data-v="${v}" class="${sub === v ? 'on' : ''}">${l}</button>`;
    if (EASY()) return (sub === 'metrics' ? '' : `<div class="chips subtabs">${B('rates', '📈 ' + t('tab_rates'))}${B('goal', '🎯 ' + t('rvg_title'))}</div>`) + (sub === 'metrics' ? RENDER.metrics(sh) : sub === 'goal' ? RENDER.rvg(sh) : ratesV14(sh));
    return `<div class="chips subtabs">${B('rates', '📈 ' + t('tab_rates'))}${B('goal', '🎯 ' + t('rvg_title'))}${B('metrics', '⚙️ ' + t('sub_metrics'))}</div>` + (sub === 'metrics' ? RENDER.metrics(sh) : sub === 'goal' ? RENDER.rvg(sh) : ratesV14(sh));
  };
  // ---------- PLANS (Daily, Weekly, Links, Data Sources) ----------
  RENDER.plans = function (sh) {
    const sub = ['daily', 'week', 'links', 'sources'].includes(UI.plansSub) ? UI.plansSub : 'daily', B = (v, l) => `<button data-act="plansSub" data-v="${v}" class="${sub === v ? 'on' : ''}">${l}</button>`;
    const bad = srcList().filter(s => !s.ok).length;
    return `<div class="chips subtabs">${B('daily', '🎯 ' + t('tab_plan'))}${B('week', '📅 ' + t('wp_title'))}${B('links', '🔗 ' + t('tab_links'))}${B('sources', '🩺 ' + t('tab_sources') + (bad ? ` <span class="pill p-r sm" style="min-width:auto">${bad}</span>` : ''))}</div>` +
      (sub === 'daily' ? RENDER.plan(sh) : sub === 'week' ? weekBase(sh) : sub === 'links' ? RENDER.links(sh) : RENDER.sources(sh));
  };

  // ---------- SIMPLE MODE: hide advanced buttons ----------
  const ADV_ACTS = ['topAll', 'topDiag', 'ratesAll', 'ratesView', 'checkLinks', 'retest', 'eosTxt', 'eosReset', 'eosReviewOpen', 'copyLogins', 'attCSV', 'stgCopy', 'zoom', 'openTab', 'openWin', 'tvWin', 'exportCfg', 'wpExport', 'eosImgDl', 'planReset', 'planAdd'];
  const ADV_RX = new RegExp('data-act="(' + ADV_ACTS.join('|') + ')"', 'g');
  const markAdv = h => String(h).replace(ADV_RX, '$& data-adv="1"');

  // ---------- LAZY LOADING: heavy data only when its tab is open ----------
  const wantCsx = () => CFG.cpt.on && CFG.cpt.csx && (UI.tab === 'cpt' || !!STATE.tv);
  async function loadLazy(force) {
    if (STATE.lazyBusy) return; STATE.lazyBusy = true;
    const sh = curShift(), site = CFG.site, tab = UI.tab, jobs = [];
    try {
      if (tab === 'att' || tab === 'eos') jobs.push(loadNow(site, sh, force).then(d => { DATA.now[site] = d; }).catch(() => {}));
      if (tab === 'flow' || STATE.tv) jobs.push(Promise.all(CFG.nodes.map(wh => loadHourly(wh, sh, force).then(d => { DATA.hr[wh] = d; }).catch(() => {}))));
      if (tab === 'top') (UI.topNode === 'both' ? CFG.nodes : [UI.topNode]).filter(n => n && n !== site && CFG.nodes.includes(n)).forEach(n => jobs.push(loadTopAll(n, sh, force, () => curShift().key === sh.key).catch(() => {})));
      if (wantCsx() && DATA.cpt && !DATA.cpt.csxOn) jobs.push(loadCPT(true, true).then(d => { DATA.cpt = d; }).catch(() => {}));
      if (jobs.length) { await Promise.all(jobs); renderSoft(); }
    } finally { STATE.lazyBusy = false; }
  }
  // ---------- WARM START: show the last saved data at once, then refresh in the background ----------
  function warmStart() {
    const sh = curShift(), g = k => { const c = store.get('c_' + k, null); if (c) MEM[k] = MEM[k] || c; return c ? c.data : null; };
    CFG.nodes.forEach(wh => { const d = g('ppr_' + wh + '_' + sh.key); if (d) DATA.ppr[wh] = d; DATA.top[wh] = DATA.top[wh] || {};
      sh.blocks.forEach(b => { const x = g('top2_' + wh + '_' + sh.key + '_' + b.i); if (x) DATA.top[wh][b.i] = x; }); });
    CFG.jph.concat(CFG.density).concat(CFG.flows.filter(f => f.pid)).forEach(j => { const k = j.wh + '|' + j.pid, d = g('fr_' + j.wh + '_' + j.pid + '_' + sh.key); if (d) DATA.fr[k] = d; });
    const r = g('rost2_' + CFG.site); if (r) DATA.roster = r; const a = g('att_' + CFG.site + '_' + sh.key); if (a) DATA.att = a;
    CFG.nodes.forEach(wh => { const c = g('pprcfg_' + wh); if (c) DATA.cfgT[wh] = c; });
    const s = g('stg'); if (s) DATA.stg = s; const c = g('cpt5x') || g('cpt5'); if (c) DATA.cpt = c; const q = SIS() ? g('rost2_' + SIS()) : null; if (q) DATA.rosterQ = q;
    const n = g('now2_' + CFG.site + '_' + sh.key + '_cfg'); if (n) DATA.now[CFG.site] = n;
    // drop "fresh" flag so the first refresh still updates everything that is older than the refresh time
  }

  // ---------- POLISH: B = EOS phrase library (EN -> Mexican Spanish), A = Chrome built-in translator ----------
  const SHORT_EN = /^(and|with|without|for|from|to|in|on|at|of|the|is|are|was|were|but|all|still|left|done|late|first|push|support|continue|hour|hours|minutes|none|remaining|pending|today|tomorrow|yesterday)$/i;
  const EN_PH = [
    ['all trucks (were|have been|got)? ?loaded', 'se cargaron todos los camiones'], ['we loaded all (the )?trucks', 'se cargaron todos los camiones'], ['all trucks (were|have been)? ?unloaded', 'se descargaron todos los camiones'],
    ['we unloaded', 'se descargaron'], ['we loaded', 'se cargaron'], ['(were|was) loaded', 'se cargaron'], ['(were|was) unloaded', 'se descargaron'],
    ['please follow up on', 'favor de dar seguimiento a'], ['please follow up', 'favor de dar seguimiento'], ['please continue with', 'favor de dar continuidad a'], ['please continue', 'favor de dar continuidad'],
    ['we need to push', 'necesitamos dar empuje a'], ['need to push', 'hay que dar empuje a'], ['the ([A-Z]{3}\\d) cages', 'las jaulas de $1'], ['([A-Z]{3}\\d) cages', 'jaulas de $1'], ['the ([A-Z]{3}\\d) pallets', 'los pallets de $1'], ['([A-Z]{3}\\d) pallets', 'pallets de $1'], ['the ([A-Z]{3}\\d) trucks', 'los camiones de $1'], ['([A-Z]{3}\\d) trucks', 'camiones de $1'], ['please (prioriti[sz]e|focus on)', 'favor de priorizar'], ['please (check|review|verify)', 'favor de revisar'],
    ['please (escalate)', 'favor de escalar'], ['please (help|support)( with)?', 'favor de apoyar con'], ['please (move|send)', 'favor de mover'], ['please (stage)', 'favor de stagear'], ['please', 'favor de'],
    ['next shift', 'el siguiente turno'], ['for the next shift', 'para el siguiente turno'], ['previous shift', 'el turno anterior'], ['this shift', 'este turno'], ['end of shift', 'fin de turno'], ['start of shift', 'inicio de turno'],
    ['is still full', 'sigue lleno'], ['are still pending', 'siguen pendientes'], ['is still pending', 'sigue pendiente'], ['still pending', 'aún pendiente'], ['left pending', 'quedan pendientes'], ['pending to (be )?(picked|pick)', 'pendiente de pick'],
    ['pending to (be )?(loaded|load)', 'pendiente de cargar'], ['pending to (be )?(stowed|stow)', 'pendiente de estibar'], ['pending to (be )?(sorted|sort)', 'pendiente de sort'],
    ['the yard is (still )?full', 'el patio sigue lleno'], ['yard is full', 'el patio está lleno'], ['dock is full', 'el dock está lleno'], ['staging is full', 'el staging está lleno'], ['over capacity', 'sobre capacidad'],
    ['we (could not|couldn\'t|were not able to|weren\'t able to) (finish|complete)', 'no se logró completar'], ['(could not|couldn\'t) (finish|complete)', 'no se logró completar'], ['was (completed|finished)', 'se completó'],
    ['were (completed|finished)', 'se completaron'], ['completed', 'completado'], ['fully picked', 'pickeado por completo'], ['was picked', 'se pickeó'], ['were picked', 'se pickearon'], ['picked', 'pickeado'],
    ['was stowed', 'se estibó'], ['were stowed', 'se estibaron'], ['stowed', 'estibado'], ['was sorted', 'se sorteó'], ['were sorted', 'se sortearon'], ['palletized', 'paletizado'], ['received', 'recibido'],
    ['damaged (units|items|product)', 'unidades dañadas'], ['damaged', 'dañado'], ['missing (units|items)', 'unidades faltantes'], ['missing', 'faltante'], ['problem solve', 'problem solve'],
    ['we had to', 'tuvimos que'], ['we have to', 'tenemos que'], ['we need to', 'necesitamos'], ['needs to be', 'necesita ser'], ['need to be', 'necesitan ser'], ['we have', 'tenemos'], ['we had', 'tuvimos'], ['there (are|were|is|was)', 'hay'],
    ['due to', 'debido a'], ['because of', 'debido a'], ['because', 'porque'], ['in order to', 'para'], ['as soon as possible', 'lo antes posible'], ['asap', 'lo antes posible'], ['on time', 'a tiempo'], ['late', 'tarde'],
    ['low (rate|rates)', 'rate bajo'], ['high volume', 'volumen alto'], ['low volume', 'volumen bajo'], ['no volume', 'sin volumen'], ['lack of (headcount|hc|labor|people)', 'falta de personal'], ['short (staffed|on hc|on headcount)', 'con poco personal'],
    ['headcount', 'HC'], ['associates', 'asociados'], ['associate', 'asociado'], ['learning ambassador', 'learning ambassador'], ['training', 'capacitación'], ['meeting', 'junta'], ['safety talk', 'plática de seguridad'],
    ['the cages', 'las jaulas'], ['cages', 'jaulas'], ['cage', 'jaula'], ['the pallets', 'los pallets'], ['pallets', 'pallets'], ['the trucks', 'los camiones'], ['trucks', 'camiones'], ['truck', 'camión'], ['trailers', 'cajas'], ['trailer', 'caja'],
    ['big boxes', 'cajas grandes'], ['large boxes', 'cajas grandes'], ['small boxes', 'cajas pequeñas'], ['ticket (was )?opened', 'se levantó ticket'], ['need (\\d+) more', 'se necesitan $1 más'], ['we need (\\d+) more', 'se necesitan $1 más'],
    ['totes', 'totes'], ['boxes', 'cajas'], ['cases', 'cajas'], ['units', 'unidades'], ['labels', 'etiquetas'], ['label', 'etiqueta'], ['stations', 'estaciones'], ['station', 'estación'], ['lanes', 'carriles'], ['lane', 'carril'],
    ['appointments', 'citas'], ['appointment', 'cita'], ['tickets were (opened|raised|created)', 'se levantaron tickets'], ['(opened|raised|created) (a )?tickets?', 'se levantó ticket'], ['ticket', 'ticket'],
    ['printer (is )?(down|not working)', 'impresora fuera de servicio'], ['(is )?(down|not working)', 'fuera de servicio'], ['system issue', 'falla de sistema'], ['scanner(s)?', 'escáner'],
    ['moved to', 'se movieron a'], ['moved', 'se movieron'], ['to the dock', 'al dock'], ['to dock', 'al dock'], ['before the cpt', 'antes del CPT'], ['before cpt', 'antes del CPT'], ['after the cpt', 'después del CPT'],
    ['push', 'empuje'], ['pushed', 'se empujó'], ['priority', 'prioridad'], ['first', 'primero'], ['continue', 'continuar'], ['follow up', 'seguimiento'], ['support', 'apoyo'], ['issue(s)?', 'incidencia'], ['problem(s)?', 'problema'],
    ['today', 'hoy'], ['tomorrow', 'mañana'], ['yesterday', 'ayer'], ['monday', 'lunes'], ['tuesday', 'martes'], ['wednesday', 'miércoles'], ['thursday', 'jueves'], ['friday', 'viernes'], ['saturday', 'sábado'], ['sunday', 'domingo'],
    ['hours', 'horas'], ['hour', 'hora'], ['minutes', 'minutos'], ['all', 'todos'], ['none', 'ninguno'], ['still', 'aún'], ['remaining', 'restantes'], ['left', 'restantes'], ['pending', 'pendiente'], ['done', 'listo'],
    ['and', 'y'], ['with', 'con'], ['without', 'sin'], ['for', 'para'], ['from', 'de'], ['to', 'a'], ['in', 'en'], ['on', 'en'], ['at', 'en'], ['of', 'de'], ['the', ''], ['is', 'está'], ['are', 'están'], ['was', 'fue'], ['were', 'fueron'], ['but', 'pero'],
  ].sort((a, b) => b[0].length - a[0].length).map(([en, es]) => ({ rx: new RegExp('(?<![\\p{L}\\d])' + en + '(?![\\p{L}\\d])', 'giu'), es, short: SHORT_EN.test(en) }));
  function phraseLine(l, englishLine) {
    let out = l, n = 0;
    EN_PH.forEach(({ rx, es, short }) => { if (short && !englishLine) return; out = out.replace(rx, (...g) => { n++; if (!es) return ''; const v = es.replace(/\$(\d)/g, (x, k) => String(g[+k] || '').toUpperCase()); return keepCase(g[0], v); }); });
    out = out.replace(/\s{2,}/g, ' ').replace(/\s+([,.;:])/g, '$1').replace(/\s+(a|de|con|para|en)\s*([.!?]?)$/i, '$2').trim();
    return { out, n };
  }
  // A) Chrome built-in Translator API (on-device, Chrome 138+)
  const TRX = { st: null, tr: null, p: null };
  function trApi() { try { return (W && W.Translator) || (typeof Translator !== 'undefined' ? Translator : null) || globalThis.Translator || null; } catch (e) { return null; } }
  async function trStatus() {
    const T = trApi(); if (!T || !T.availability) { TRX.st = 'none'; return TRX.st; }
    try { TRX.st = await T.availability({ sourceLanguage: 'en', targetLanguage: 'es' }); } catch (e) { TRX.st = 'none'; }
    return TRX.st;
  }
  async function trGet() {
    if (TRX.tr) return TRX.tr; const T = trApi(); if (!T) return null;
    if (!TRX.p) TRX.p = T.create({ sourceLanguage: 'en', targetLanguage: 'es', monitor(m) { try { m.addEventListener('downloadprogress', e => toast(t('tr_dl') + ' ' + Math.round((e.loaded || 0) * 100) + '%')); } catch (x) {} } })
      .then(x => { TRX.tr = x; TRX.st = 'available'; return x; }).catch(e => { TRX.p = null; TRX.st = 'none'; return null; });
    return TRX.p;
  }
  async function polishTextFull(txt) {
    const lines = nlines(txt), outs = [], changes = [], english = [], tr = [];
    let translator = null, triedTr = false;
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i], p0 = polishLine(raw); let line = p0.out, ch = p0.ch.slice();
      if (p0.en) {
        if (!triedTr) { triedTr = true; const st = TRX.st || await trStatus(); if (st && st !== 'none' && st !== 'unavailable') translator = await trGet(); }
        let done = false;
        if (translator) { try { const pre = raw.replace(/(?<![\p{L}\d])push(ed)?(?![\p{L}\d])/giu, m => /ed$/i.test(m) ? 'moved' : 'move'); const x = await translator.translate(pre); if (x && x.trim()) { line = polishLine(x).out; ch = [t('tr_done')]; done = true; tr.push(i + 1); } } catch (e) {} }
        if (!done) { const ph = phraseLine(raw, true); const p1 = polishLine(ph.out); line = p1.out; if (ph.n) ch.push(t('tr_phr', { n: ph.n })); if (p1.en) english.push(i + 1); }
      }
      outs.push(line); ch.forEach(c => changes.push(t('pl_line') + ' ' + (i + 1) + ': ' + c));
    }
    const text = outs.filter(Boolean).join('\n');
    return { text, changes, english, tr, same: text === lines.map(x => x.trim()).join('\n') };
  }
  async function reviewAllFull(sh) {
    const r = getEosR(sh), out = {};
    for (const id of NOTE_FIELDS) { if (!nlines(r[id]).length) continue; const p = await polishTextV2(r[id]); if (!p.same || p.english.length) out[id] = p; }
    return out;
  }
  function trBadge() {
    const st = TRX.st;
    if (st == null) { trStatusV2().then(() => renderSoft()); return ''; }
    const m = st === 'available' ? ['g', t('tr_ready')] : (st === 'downloadable' || st === 'downloading') ? ['y', t('tr_dlable')] : ['na', t('tr_none')];
    return `<button class="pill p-${m[0]} sm" style="min-width:auto;border:0;cursor:pointer" data-act="trTest" title="${esc(t('tr_note') + (TRX.err ? ' · ' + TRX.err : ''))}">🌐 ${m[1]} · ${t('tr_test')}</button>`;
  }


  /* ---------- v1.7.1 translation engine: wide English detection + word dictionary + safe Chrome translator ---------- */
  const EN_VOCAB = new Set(('the a an and or but so we i you he she they it is are was were be been being am have has had do does did done will would can could should must may might ' +
    'not no yes all any some more less most many much few each every both other another this that these those there here what which who when where why how than then also only just still even ' +
    'very really too again already yet now today tonight tomorrow yesterday soon later before after during while until since because due about above below over under into onto from with without ' +
    'for to of on at by in out up down off near next last first second third shift shifts team teams work worked working help helped need needs needed want wanted get got getting go going went gone ' +
    'make made take took put keep kept give gave send sent move moved moving come came start started finish finished complete completed stop stopped run ran wait waiting waited check checked ' +
    'please thanks thank follow continue continued support supported prioritize focus escalate escalated report reported note notes issue issues problem problems delay delayed delays ' +
    'truck trucks trailer trailers load loaded loading unload unloaded unloading dock docks yard door doors lane lanes cage cages pallet pallets tote totes box boxes case cases unit units ' +
    'label labels station stations printer printers scanner scanners system systems pick picked picking pack packed packing stow stowed stowing sort sorted sorting receive received receiving ' +
    'ship shipped shipping inbound outbound transfer transfers damaged damage missing pending left remaining full empty late early behind ahead high low volume rate rates goal target plan ' +
    'associates associate people person headcount staff staffing training meeting area areas floor line lines appointment appointments ticket tickets hours hour minutes ok okay fine good bad ' +
    'great well better worse broken down working fixed new old big small large heavy many lot lots our their his her my your its them us me him').split(' '));
  const ES_VOCAB = new Set(('de la el los las que se en por con para una un unos unas del al favor es son está están estaba fue fueron hay había quedan queda pendiente pendientes turno siguiente ' +
    'camiones camión jaulas jaula tarimas cajas unidades tenemos tuvimos hicimos hace hizo pero también todavía ya muy más menos sin sobre entre hasta desde cuando donde como porque ' +
    'continuidad seguimiento dar darle apoyo apoyar mover se cargan cargaron descargaron estiba estibar pick recibo patio carril carriles estaciones etiquetas citas día noche hoy mañana ayer').split(' '));
  const EN_STRONG = /(?<![\p{L}])(the|and|we|with|please|was|were|have|has|been|will|would|should|could|still|because|need|needs|trucks|loaded|unloaded|yard|pending|follow|waiting)(?![\p{L}])/iu;
  function isEnglish(text) {
    const toks = String(text).toLowerCase().match(/\p{L}+/gu) || []; if (!toks.length) return false;
    if (/[áéíóúñ¿¡]/i.test(text) && !EN_STRONG.test(text)) return false;
    const en = toks.filter(x => EN_VOCAB.has(x) && !ES_VOCAB.has(x)).length, es = toks.filter(x => ES_VOCAB.has(x) && !EN_VOCAB.has(x)).length;
    if (en === 0) return false;
    return en > es && (en >= 2 || en / toks.length >= 0.34 || EN_STRONG.test(text));
  }
  // word-level fallback for anything the phrase list did not cover
  const EN_WORD = { yard: 'patio', dock: 'dock', door: 'puerta', doors: 'puertas', lane: 'carril', lanes: 'carriles', full: 'lleno', empty: 'vacío', late: 'tarde', early: 'temprano', behind: 'atrasado', ahead: 'adelantado',
    high: 'alto', low: 'bajo', volume: 'volumen', rate: 'rate', rates: 'rates', goal: 'meta', target: 'meta', plan: 'plan', waiting: 'en espera', wait: 'esperar', waited: 'esperó', broken: 'descompuesto', fixed: 'reparado',
    delay: 'retraso', delays: 'retrasos', delayed: 'retrasado', team: 'equipo', teams: 'equipos', work: 'trabajo', worked: 'se trabajó', working: 'trabajando', help: 'apoyo', helped: 'apoyó', need: 'se necesita', needs: 'se necesita', needed: 'se necesitó',
    move: 'mover', moving: 'moviendo', send: 'enviar', sent: 'se envió', start: 'iniciar', started: 'se inició', finish: 'terminar', finished: 'se terminó', complete: 'completar', stop: 'detener', stopped: 'se detuvo', check: 'revisar', checked: 'se revisó',
    report: 'reporte', reported: 'se reportó', note: 'nota', notes: 'notas', escalated: 'se escaló', focus: 'enfoque', load: 'carga', loading: 'cargando', unload: 'descarga', unloading: 'descargando', receiving: 'recibo', receive: 'recibir',
    pick: 'pick', picking: 'pickeando', pack: 'empacar', packing: 'empaque', stow: 'estibar', stowing: 'estibando', sort: 'sort', sorting: 'sorteando', ship: 'enviar', shipping: 'envío', damage: 'daño', transfer: 'transferencia', transfers: 'transferencias',
    people: 'personas', person: 'persona', staff: 'personal', staffing: 'personal', area: 'área', floor: 'piso', line: 'línea', lines: 'líneas', system: 'sistema', systems: 'sistemas', printer: 'impresora', printers: 'impresoras',
    tote: 'tote', box: 'caja', case: 'caja', unit: 'unidad', pallet: 'pallet', shift: 'turno', shifts: 'turnos', more: 'más', less: 'menos', most: 'la mayoría', many: 'muchos', much: 'mucho', few: 'pocos', each: 'cada', every: 'cada', both: 'ambos',
    other: 'otro', another: 'otro', this: 'este', that: 'ese', these: 'estos', those: 'esos', there: 'ahí', here: 'aquí', now: 'ahora', soon: 'pronto', later: 'después', before: 'antes de', after: 'después de', during: 'durante', while: 'mientras',
    until: 'hasta', since: 'desde', about: 'sobre', over: 'más de', under: 'menos de', into: 'a', near: 'cerca de', next: 'siguiente', last: 'último', second: 'segundo', third: 'tercero', new: 'nuevo', old: 'viejo', big: 'grande', small: 'pequeño',
    large: 'grande', heavy: 'pesado', lot: 'mucho', lots: 'muchos', good: 'bien', bad: 'mal', great: 'excelente', well: 'bien', better: 'mejor', worse: 'peor', ok: 'ok', okay: 'ok', also: 'también', only: 'solo', just: 'solo', even: 'incluso',
    very: 'muy', really: 'muy', too: 'también', again: 'otra vez', already: 'ya', yet: 'aún', not: 'no', no: 'no', yes: 'sí', any: 'algún', some: 'algunos', our: 'nuestro', their: 'su', my: 'mi', your: 'tu', its: 'su', them: 'ellos', us: 'nosotros',
    we: 'nosotros', they: 'ellos', it: '', i: 'yo', you: 'tú', he: 'él', she: 'ella', be: 'ser', been: 'sido', being: 'siendo', am: 'soy', have: 'tener', has: 'tiene', had: 'tuvo', do: 'hacer', does: 'hace', did: 'hizo',
    will: '', would: '', can: 'puede', could: 'podría', should: 'debe', must: 'debe', may: 'puede', might: 'podría', get: 'obtener', got: 'se obtuvo', go: 'ir', going: 'yendo', went: 'fue', make: 'hacer', made: 'se hizo', take: 'tomar', took: 'tomó',
    put: 'poner', keep: 'mantener', kept: 'se mantuvo', give: 'dar', gave: 'dio', come: 'venir', came: 'llegó', run: 'correr', ran: 'corrió', so: 'así que', or: 'o', than: 'que', then: 'luego', what: 'qué', which: 'cual', who: 'quien', when: 'cuando',
    where: 'donde', why: 'por qué', how: 'cómo', an: 'un', out: 'fuera', up: 'arriba', down: 'abajo', off: 'fuera', by: 'por', thanks: 'gracias', thank: 'gracias', tonight: 'esta noche', between: 'entre', opened: 'abierto', closed: 'cerrado', lost: 'se perdieron', found: 'se encontraron', added: 'se agregaron', removed: 'se retiraron',
    cleaned: 'se limpió', counted: 'se contaron', audited: 'se auditó', trained: 'se capacitó', assigned: 'asignado', reassigned: 'reasignado', requested: 'se solicitó', approved: 'aprobado', arrived: 'llegó', left_: '' };
  function wordFallback(line) {
    let n = 0;
    const out = line.replace(/(?<![\p{L}\d])([A-Za-z]+)(?![\p{L}\d])/gu, w => {
      if (/^[A-Z0-9]{2,}$/.test(w) && w.length <= 6) return w;        // codes: CPT, MEX2, VRID, WIP…
      const k = w.toLowerCase(); if (!Object.prototype.hasOwnProperty.call(EN_WORD, k) || ES_VOCAB.has(k)) return w;
      n++; const v = EN_WORD[k]; return v ? keepCase(w, v) : '';
    }).replace(/\s{2,}/g, ' ').replace(/(?<![\p{L}])([aA]) el(?![\p{L}])/gu, '$1l').replace(/(?<![\p{L}])([dD]e) el(?![\p{L}])/gu, '$1l').trim();
    return { out, n };
  }
  const withTimeout = (pr, ms, label) => Promise.race([pr, new Promise((_, rej) => setTimeout(() => rej(new Error((label || 'timeout') + ' (' + ms / 1000 + 's)')), ms))]);
  function trApiV2() {
    const cands = [];
    try { cands.push(W && W.Translator); } catch (e) {} try { cands.push(window.Translator); } catch (e) {} try { cands.push(typeof Translator !== 'undefined' ? Translator : null); } catch (e) {}
    const T = cands.find(x => x && typeof x.create === 'function'); if (T) return { kind: 'Translator', T };
    try { const tl = (W && W.translation) || window.translation; if (tl && typeof tl.createTranslator === 'function') return { kind: 'translation', T: tl }; } catch (e) {}
    try { const ai = (W && W.ai) || window.ai; if (ai && ai.translator && typeof ai.translator.create === 'function') return { kind: 'ai', T: ai.translator }; } catch (e) {}
    return null;
  }
  async function trStatusV2() {
    const a = trApiV2(); TRX.kind = a ? a.kind : 'none';
    if (!a) { TRX.st = 'none'; TRX.err = t('tr_err_noapi'); return TRX.st; }
    try {
      if (a.kind === 'Translator') TRX.st = await withTimeout(a.T.availability({ sourceLanguage: 'en', targetLanguage: 'es' }), 4000, 'availability');
      else if (a.kind === 'translation') TRX.st = await withTimeout(a.T.canTranslate({ sourceLanguage: 'en', targetLanguage: 'es' }), 4000, 'canTranslate');
      else TRX.st = (await withTimeout(a.T.capabilities(), 4000, 'capabilities')).languagePairAvailable('en', 'es') || 'no';
      if (TRX.st === 'readily') TRX.st = 'available'; if (TRX.st === 'after-download') TRX.st = 'downloadable'; if (TRX.st === 'no') TRX.st = 'unavailable';
      TRX.err = TRX.st === 'unavailable' ? t('tr_err_unavail') : '';
    } catch (e) { TRX.st = 'error'; TRX.err = (e && e.message) || String(e); }
    return TRX.st;
  }
  async function trGetV2() {
    if (TRX.tr) return TRX.tr;
    const a = trApiV2(); if (!a) return null;
    try {
      const opts = { sourceLanguage: 'en', targetLanguage: 'es', monitor(m) { try { m.addEventListener('downloadprogress', e => toast(t('tr_dl') + ' ' + Math.round((e.loaded || 0) * 100) + '%')); } catch (x) {} } };
      const pr = a.kind === 'Translator' ? a.T.create(opts) : a.kind === 'translation' ? a.T.createTranslator(opts) : a.T.create(opts);
      TRX.tr = await withTimeout(pr, 120000, 'create'); TRX.st = 'available'; TRX.err = ''; return TRX.tr;
    } catch (e) { TRX.err = (e && e.message) || String(e); TRX.st = 'error'; return null; }  // retried on the next click
  }
  function protectCodes(s) { const keep = []; const out = s.replace(/(?<![\p{L}\d])([A-Z]{2,5}\d{0,2}[A-Z0-9]*|\d{6,}[A-Z0-9]*)(?![\p{L}\d])/gu, m => { keep.push(m); return '⟦' + (keep.length - 1) + '⟧'; }); return { out, keep }; }
  const unprotect = (s, keep) => String(s).replace(/⟦\s*(\d+)\s*⟧/g, (m, i) => keep[+i] != null ? keep[+i] : m);
  async function translateLine(raw) {      // returns { out, how }
    const pre = raw.replace(/(?<![\p{L}\d])push(ed|ing)?(?![\p{L}\d])/giu, m => /ed$/i.test(m) ? 'moved' : /ing$/i.test(m) ? 'moving' : 'move');
    if (TRX.st == null || TRX.st === 'error') await trStatusV2();
    if (TRX.st && !['none', 'unavailable'].includes(TRX.st)) {
      const tr = await trGetV2();
      if (tr) { try { const pc = protectCodes(pre); const x = await withTimeout(tr.translate(pc.out), 10000, 'translate'); if (x && x.trim()) return { out: unprotect(x, pc.keep), how: 'chrome' }; } catch (e) { TRX.err = (e && e.message) || String(e); } }
    }
    const ph = phraseLine(raw, true), wf = wordFallback(ph.out);
    return { out: wf.out, how: 'lib', n: ph.n + wf.n };
  }
  async function polishTextV2(txt) {
    const lines = nlines(txt), outs = [], changes = [], english = [], tr = [];
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i].replace(/^\s*[-*•·>]+\s*/, ''); let line, ch = [];
      try {
        if (isEnglish(raw)) {
          const r = await translateLine(raw), p1 = polishLine(r.out); line = p1.out; ch = p1.ch.filter(c => c !== t('pl_period') && c !== t('pl_cap'));
          if (r.how === 'chrome') { ch.unshift(t('tr_done') + ' (Chrome)'); tr.push(i + 1); } else ch.unshift(t('tr_phr', { n: r.n || 0 }));
          if (isEnglish(line)) english.push(i + 1);
        } else { const p0 = polishLine(raw); line = p0.out; ch = p0.ch; }
      } catch (e) { const p0 = polishLine(raw); line = p0.out; ch = p0.ch.concat(['⚠ ' + ((e && e.message) || e)]); }
      outs.push(line); ch.forEach(c => changes.push(t('pl_line') + ' ' + (i + 1) + ': ' + c));
    }
    const text = outs.filter(Boolean).join('\n');
    return { text, changes, english, tr, same: text === lines.map(x => x.trim()).join('\n') };
  }
  async function trTest() {
    toast(t('tr_testing')); TRX.tr = null; TRX.st = null; await trStatusV2();
    let sample = '';
    if (TRX.st && !['none', 'unavailable'].includes(TRX.st)) { const tr = await trGetV2(); if (tr) { try { sample = await withTimeout(tr.translate('We loaded all trucks, the yard is full.'), 10000, 'translate'); } catch (e) { TRX.err = e.message; } } }
    STATE.trDiag = { api: TRX.kind, st: TRX.st, err: TRX.err || '', sample, ua: (navigator.userAgent.match(/(Edg|Chrome)\/[\d.]+/g) || []).join(' '),
      lib: (await (async () => { const ph = phraseLine('We loaded all trucks, the yard is full and we are waiting for the next shift', true); return wordFallback(ph.out).out; })()) };
    STATE.pop = 'trDiag'; renderPop(curShift());
  }
  POP.trDiag = () => { const d = STATE.trDiag || {}; const ok = !!d.sample;
    return { title: '🌐 ' + t('tr_test'), html: `<div class="card"><table><tbody>
      <tr><td>${t('tr_browser')}</td><td><b>${esc(d.ua || '—')}</b></td></tr><tr><td>API</td><td><b>${esc(d.api || '—')}</b></td></tr>
      <tr><td>${t('status')}</td><td><b class="${ok ? 'c-g' : 'c-y'}">${esc(d.st || '—')}</b></td></tr><tr><td>${t('error')}</td><td class="c-r">${esc(d.err || '—')}</td></tr>
      <tr><td>Chrome</td><td>${ok ? '✔ ' + esc(d.sample) : '<span class="mut">—</span>'}</td></tr><tr><td>${t('tr_lib')}</td><td>${esc(d.lib || '')}</td></tr></tbody></table>
      <div class="hint" style="margin-top:.5em">${ok ? t('tr_ok_hint') : t('tr_fail_hint')}</div></div>` }; };


  /* =====================================================================
   * 13j. v1.9 — ASSOCIATE PROFILE POPUP, MANAGER TEAM EXPAND, NEEDS-ATTENTION FLAGS, PHOTO FALLBACK
   * ===================================================================== */
  let _RIX = null, _RIXa = null, _RIXb = null;
  function rosterIdx() {
    const a = DATA.roster || [], b = DATA.rosterQ || [];
    if (_RIX && _RIXa === a && _RIXb === b) return _RIX;
    _RIX = new Map(); b.concat(a).forEach(e => _RIX.set(e.id, e)); _RIXa = a; _RIXb = b; return _RIX;
  }
  const PHOTO2 = lg => `https://internal-cdn.amazon.com/badgephotos.amazon.com/?uid=${encodeURIComponent(lg)}`;
  const PHONETOOL = lg => `https://phonetool.amazon.com/users/${encodeURIComponent(lg)}`;
  const ATOZ_HOME = 'https://atoz.amazon.work/timecard/managerView/';
  function atozURL(r) { const tpl = String(((CFG.links || {}).atoz) || '').trim(); if (!tpl || !r) return ''; return tpl.replace(/\{login\}/g, encodeURIComponent(r.login || '')).replace(/\{id\}/g, encodeURIComponent(r.id || '')); }
  // needs-attention: low rate this shift (below yellow % of plan) per associate
  let _LP = null, _LPt = 0;
  function lowPerf() {
    if (_LP && Date.now() - _LPt < 4000) return _LP;
    _LP = new Map(); _LPt = Date.now();
    try { rankTop(CFG.site, 'all').forEach(p => { if (!p.plan) return; p.list.forEach(e => { if (e.pct != null && e.pct < CFG.yellow && e.hours >= Math.max(0.5, CFG.topMinHours)) { const c = _LP.get(e.id); if (!c || e.pct < c.pct) _LP.set(e.id, { proc: dn(p.name), pct: e.pct, metric: p.metric, rate: e.rate }); } }); }); } catch (e) {}
    return _LP;
  }
  function empFlags(x) {
    const f = [];
    if (!x) return f;
    if (x.st === 'none' && !x.other) f.push({ c: 'r', t: t('fl_none') });
    if (x.isLate) f.push({ c: 'o', t: t('fl_late') + ' +' + x.late + 'm' });
    const lp = lowPerf().get(x.e.id); if (lp) f.push({ c: 'r', t: t('fl_low') + ': ' + lp.proc + ' ' + fmtPct(lp.pct) });
    const tb = tenB(x); if (tb === 't1') f.push({ c: 'y', t: t('fl_new1') }); else if (tb === 't2') f.push({ c: 'y', t: t('fl_new2') });
    return f;
  }
  const flagTags = f => f.map(z => `<span class="tag fl-${z.c}">⚠ ${esc(z.t)}</span>`).join('');
  function empRates(id) {
    const out = [];
    try { rankTop(CFG.site, 'all').forEach(p => { const k = p.list.findIndex(v => v.id === id); if (k >= 0) { const e = p.list[k]; out.push({ name: p.name, dir: p.dir, metric: p.metric, rate: e.rate, hours: e.hours, pct: e.pct, rank: k + 1, of: p.list.length }); } }); } catch (e) {}
    return out.sort((a, b) => b.hours - a.hours);
  }
  POP.emp = sh => {
    if (!STATE.empId) return { title: '👤', html: `<div class="hint">${t('no_data')}</div>`, narrow: true };
    const id = String(STATE.empId), m = attModel(sh), x = m.list.find(v => v.e.id === id), r = rosterIdx().get(id) || (x && x.e) || { id, name: id, login: '' };
    const nm = fmtName(r.name) || id, lg = r.login || '', zoom = !!STATE.empZoom;
    const rates = empRates(id), flags = empFlags(x), g = mgrModel(sh).find(z => z.p && z.p.id === id);
    const tenure = x && x.tenure != null ? x.tenure : (() => { const sd = parseYMD(r.start); return sd ? Math.round((+sh.date - sd) / 864e5) : null; })();
    const az = atozURL(r);
    const row = (k, v) => v == null || v === '' ? '' : `<div class="kv"><span>${k}</span><b>${v}</b></div>`;
    const html = `<div class="emp ${zoom ? 'zoom' : ''}">
      <div class="empph">${id && /^\d+$/.test(id) ? `<img class="av bigph" src="${PHOTO(id)}" data-lg="${esc(lg)}" data-ini="${esc(initials(nm))}" data-sz="xl" data-act="empZoom" title="${t('emp_zoom')}" alt="">` : `<span class="avi xl">${esc(initials(nm))}</span>`}
        <div class="sm mut" style="text-align:center;margin-top:.3em">${zoom ? t('emp_zoom_out') : t('emp_zoom')}</div></div>
      <div class="empin">
        <div class="empnm">${esc(nm)}</div>
        <div class="chips" style="margin:.3em 0 .5em">${lg ? `<span class="tag mut" style="font-size:1em">@${esc(lg)}</span>` : ''}<span class="tag mut">ID ${esc(id)}</span>${x ? dTag(x.dept) + stTag(x) : ''}</div>
        <div class="chips" style="margin:0 0 .6em">${lg ? `<button data-act="cpLogin" data-v="${esc(lg)}" class="on">📋 ${t('emp_copy_login')}</button>` : ''}<button data-act="cpText" data-v="${esc(nm)}">📋 ${t('emp_copy_name')}</button><button data-act="cpText" data-v="${esc(id)}">📋 ${t('emp_copy_id')}</button><button data-act="cpText" data-v="${esc(nm + ' | ' + lg + ' | ' + id)}">📋 ${t('emp_copy_all')}</button></div>
        ${flags.length ? `<div class="chips" style="margin:0 0 .5em">${flagTags(flags)}</div>` : `<div class="sm ok" style="margin:0 0 .5em">✔ ${t('fl_ok')}</div>`}
        ${row(t('manager'), mgrLink(r.mgr || (x && x.e.mgr) || ''))}${row(t('job'), esc(r.job || ''))}${row(t('shift'), esc(r.shift || ''))}
        ${row(t('emp_status'), esc(r.status || ''))}${row(t('agency'), esc(r.agency || ''))}
        ${row(t('tenure'), tenure != null ? tenure + ' ' + t('days') + (tenure <= 13 ? ' 🌱' : '') : '')}${row(t('badge'), esc(r.badge || ''))}
        ${row(t('first_in') + ' · ' + t('last_punch'), x ? (x.firstIn ? hm(new Date(x.firstIn)) : '—') + ' · ' + (x.last ? hm(new Date(x.last)) : '—') : '')}
        ${row('📍 ' + t('current_process'), x && x.proc ? `<span class="tag ${x.proc.dir}">${esc(x.proc.proc)}</span> ${fmt(x.proc.hours, 2)} h` : '')}
      </div></div>
      ${g ? `<div class="card mgr ${g.dept}" style="margin-top:.6em"><h3>👔 ${t('emp_mgr_of', { n: g.n })}</h3><div class="sm">${t('expected')} <b>${g.exp}</b> · ${t('clocked_in')} <b>${g.ck}</b> · ${t('on_floor')} <b>${g.inn}</b> · <span class="c-r">${t('no_checkin')} <b>${g.none}</b></span> · <span class="c-o">${t('late')} <b>${g.late}</b></span></div>
        <div class="chips" style="margin-top:.4em"><button data-act="mgrPro" data-v="${esc(g.key)}" class="on">👔 ${t('mgr_profile')}</button><button data-act="empTeam" data-v="${esc(g.key)}">👥 ${t('mgr_team')} (${g.n})</button></div></div>` : ''}
      <div class="card" style="margin-top:.6em"><h3>📊 ${t('emp_rates_shift')}</h3>${rates.length ? `<table><thead><tr><th>${t('process')}</th><th class="n">${t('rate')}</th><th class="n">%</th><th class="n">${t('hours')}</th><th class="n">${t('rank')}</th></tr></thead><tbody>` +
        rates.map(q => `<tr><td><span class="tag ${q.dir}">${q.dir.toUpperCase()}</span> ${procLinkWin(CFG.site, q.name, sh.start, new Date(Math.min(Date.now(), +sh.end)))}</td><td class="n"><b>${fmt(q.rate, 1)}</b> <span class="mut sm">${q.metric}</span></td><td class="n">${q.pct != null ? pctPill(q.pct) : '—'}</td><td class="n">${fmt(q.hours, 2)}</td><td class="n">${medal(q.rank - 1)} <span class="mut sm">/ ${q.of}</span></td></tr>`).join('') + '</tbody></table>' : `<div class="hint">${t('emp_no_rates')}</div>`}</div>
      ${engCard(id, x, sh)}
      <div class="card" style="margin-top:.6em"><h3>🔗 ${t('emp_links')}</h3>${empLinksHTML(r, sh)}
        <div class="hint" style="margin-top:.5em">📘 ${t('adapt_na2')}</div></div>`;
    return { title: '👤 ' + esc(nm), html, narrow: true };
  };

  // ---------- manager: expand team below the card ----------
  function mgrTeam(g, base, sh) {
    const list = base.filter(x => (mgrKey(fmtName(x.e.mgr || '').trim()) || '—') === g.key).sort((a, b) => (ST_ORDER[a.st] - ST_ORDER[b.st]) || String(a.e.name).localeCompare(String(b.e.name)));
    const need = list.filter(x => empFlags(x).length).length;
    return `<div class="card mgrx ${g.dept === 'ib' || g.dept === 'ob' ? g.dept : ''}"><h3><span>👥 ${t('mgr_team_of')} <b>${esc(g.name)}</b> · ${list.length}</span>
      <span class="chips" style="margin:0"><span class="tag mut">${t('clocked_in')} ${g.ck}/${g.exp}</span>${need ? `<span class="tag fl-r">⚠ ${t('mgr_need', { n: need })}</span>` : ''}<button data-act="mgrCopyLogins" data-v="${esc(g.key)}" class="sm">📋 ${t('copy_logins')}</button><button data-act="attMgr" data-v="${esc(g.key)}" class="sm">▦ ${t('view_grid')}</button><button data-act="mgrToggle" data-v="${esc(g.key)}" class="sm">✕</button></span></h3>
      <div class="agrid">${list.map(x => aCard(x, sh)).join('') || `<div class="hint">${t('no_data')}</div>`}</div></div>`;
  }


  /* =====================================================================
   * 13k. v1.10 — MANAGER PROFILE POPUP, ASSOCIATE LINKS (Time Card / FCLM / ADAPT), ENGAGEMENT LOG
   * ===================================================================== */
  const encU = v => encodeURIComponent(v == null ? '' : String(v));
  function linkTpl(key, r, sh) {
    const tpl = String(((CFG.links || {})[key]) || '').trim(); if (!tpl || !r) return '';
    return tpl.replace(/\{login\}/g, encU(r.login)).replace(/\{id\}/g, encU(r.id)).replace(/\{badge\}/g, encU(r.badge)).replace(/\{site\}/g, encU(CFG.site)).replace(/\{date\}/g, encU(ymd((sh || curShift()).date)));
  }
  const siteOf = r => (r && (DATA.roster || []).indexOf(r) >= 0) ? CFG.site : (r && (DATA.rosterQ || []).indexOf(r) >= 0 ? (SIS() || '—') : '—');
  const yearsOf = r => { const sd = r && parseYMD(r.start); return sd ? (Date.now() - sd) / (365.25 * 864e5) : null; };
  const fmtYears = y => y == null ? '—' : y < 1 ? Math.max(0, Math.round(y * 12)) + ' ' + t('months') : y.toFixed(1) + ' ' + t('years');
  const mgrKeyOf = nm => mgrKey(fmtName(nm || '').trim()) || '—';
  const mgrLink = (nm, cls) => { const n = fmtName(nm || '').trim(); return n ? `<a href="#" class="${cls || ''}" data-act="mgrPro" data-v="${esc(mgrKeyOf(n))}" title="${esc(t('mgr_profile'))}">${esc(n)}</a>` : '—'; };
  function mgrAvatar(g, size) {
    const p = g.p, lg = (p && p.login) || g.login || '', sz = size ? ' ' + size : '', ini = esc(initials(g.name)), key = esc(g.key);
    if (p && /^\d+$/.test(p.id)) return `<img class="av${sz} clk" loading="lazy" src="${PHOTO(p.id)}" alt="" data-ini="${ini}" data-sz="${size || ''}" data-lg="${esc(lg)}" data-act="mgrPro" data-v="${key}" title="${esc(g.name)}">`;
    if (g.mid && /^\d+$/.test(g.mid)) return `<img class="av${sz} clk" loading="lazy" src="${PHOTO(g.mid)}" alt="" data-ini="${ini}" data-sz="${size || ''}" data-lg="${esc(lg)}" data-act="mgrPro" data-v="${key}" title="${esc(g.name)}">`;
    if (lg) return `<img class="av${sz} clk" loading="lazy" src="${PHOTO2(lg)}" alt="" data-tried="1" data-ini="${ini}" data-sz="${size || ''}" data-act="mgrPro" data-v="${key}" title="${esc(g.name)}">`;
    return `<span class="avi${sz} clk" data-act="mgrPro" data-v="${key}" title="${esc(g.name)}">${ini}</span>`;
  }
  // ---------- engagement log (saved in this browser, per associate) ----------
  const ENG_TYPES = [['ci', '✅', 'eng_ci'], ['huddle', '🗣️', 'eng_huddle'], ['coach', '🎯', 'eng_coach'], ['stu', '📘', 'eng_stu'], ['recog', '🏅', 'eng_recog']];
  const engGet = id => store.get('eng_' + id, []) || [];
  const engSet = (id, l) => store.set('eng_' + id, l.slice(-40));
  function engSuggest(x) {
    const s = [], lp = x ? lowPerf().get(x.e.id) : null, tb = x ? tenB(x) : null, l = x ? engGet(x.e.id) : [], since = Date.now() - 7 * 864e5;
    const had = ty => l.some(e => e.type === ty && e.ts >= since);
    if (lp && !had('stu') && !had('coach')) s.push({ ty: 'stu', txt: t('eng_sug_stu', { p: lp.proc, v: fmtPct(lp.pct) }) });
    if ((tb === 't1' || tb === 't2') && !had('ci')) s.push({ ty: 'ci', txt: t('eng_sug_ci') });
    if (x && x.isLate && !had('huddle')) s.push({ ty: 'huddle', txt: t('eng_sug_late') });
    return s;
  }
  function engCard(id, x, sh) {
    const l = engGet(id).slice().reverse(), sug = engSuggest(x), lab = ty => { const z = ENG_TYPES.find(q => q[0] === ty); return z ? z[1] + ' ' + t(z[2]) : ty; };
    return `<div class="card" style="margin-top:.6em"><h3>🤝 ${t('eng_title')} <span class="tag mut">${l.length}</span></h3>
      ${sug.length ? `<div class="chips" style="margin:0 0 .4em">${sug.map(s => `<button data-act="engAdd" data-v="${s.ty}" class="sm sugb">💡 ${esc(s.txt)}</button>`).join('')}</div>` : ''}
      <div class="chips" style="margin:0 0 .3em"><input id="tcc-engnote" placeholder="${t('eng_note_ph')}" style="flex:1;min-width:14em">${ENG_TYPES.map(([ty, ic, k]) => `<button data-act="engAdd" data-v="${ty}" class="sm">${ic} ${t(k)}</button>`).join('')}</div>
      ${l.length ? `<table class="st"><tbody>${l.slice(0, 12).map((e, i) => `<tr><td class="sm">${esc(iso(new Date(e.ts)))} ${esc(hm(new Date(e.ts)))}</td><td>${esc(lab(e.type))}</td><td class="sm">${esc(e.note || '')}</td><td class="sm mut">${esc(e.by || '')}</td><td><button data-act="engDel" data-v="${l.length - 1 - i}" class="sm">✕</button></td></tr>`).join('')}</tbody></table>` : `<div class="hint" style="margin:0">${t('eng_none')}</div>`}
      <div class="hint" style="margin:.4em 0 0">${t('eng_local')}</div></div>`;
  }
  // ---------- associate links ----------
  function empLinksHTML(r, sh) {
    const tc = linkTpl('timecard', r, sh), ad = linkTpl('adapt', r, sh), az = linkTpl('atoz', r, sh);
    const tile = (href, lc, ic, nm, host, act, v) => `<a class="ltile" style="--lc:${lc}" href="${esc(href || '#')}" ${act ? `data-act="${act}" data-v="${esc(v || '')}"` : 'target="_blank" rel="noopener"'}><span class="lic">${ic}</span><span class="lnm">${nm}</span><span class="lhost">${host}</span></a>`;
    return `<div class="lgrid">` +
      (tc ? tile(tc, '#ff9900', '🕒', t('tc_link'), 'A to Z') : tile('#', '#ff9900', '🕒', t('tc_link'), t('tc_copy_open'), 'tcGo', r.id)) +
      tile(tdURL(CFG.site, r.id, sh), '#2d6cdf', '⏱️', 'FCLM ' + t('emp_fclm'), 'fclm-portal') +
      (ad ? tile(ad, '#e74c3c', '📘', 'ADAPT', 'ADAPT') : tile('#', '#e74c3c', '📘', 'ADAPT', t('adapt_set'), 'tab', 'settings')) +
      (az ? tile(az, '#ff9900', '🅰️', 'A to Z', t('emp_profile')) : '') +
      tile(PHOTO(r.id), '#16a085', '🪪', t('emp_photo'), 'badgephotos') + '</div>';
  }
  // ---------- MANAGER PROFILE ----------
  POP.mgr = sh => {
    const base = attModel(sh).list, g = mgrModel(sh, base).find(z => z.key === STATE.mgrKey);
    if (!g) return { title: '👔', html: `<div class="hint">${t('no_data')}</div>`, narrow: true };
    const p = g.p, lg = (p && p.login) || g.login || '', yrs = yearsOf(p), cls = g.pct == null ? 'na' : pctCls(g.pct), az = linkTpl('atozMgr', p || { login: lg, id: g.mid || '' }, sh) || (p ? linkTpl('atoz', p, sh) : '');
    const team = base.filter(x => mgrKeyOf(x.e.mgr) === g.key), need = team.map(x => ({ x, f: empFlags(x) })).filter(z => z.f.length);
    const row = (k, v) => v == null || v === '' ? '' : `<div class="kv"><span>${k}</span><b>${v}</b></div>`;
    const tile = (href, lc, ic, nm, host, act, v) => `<a class="ltile" style="--lc:${lc}" href="${esc(href || '#')}" ${act ? `data-act="${act}" data-v="${esc(v || '')}"` : 'target="_blank" rel="noopener"'}><span class="lic">${ic}</span><span class="lnm">${nm}</span><span class="lhost">${host}</span></a>`;
    const html = `<div class="emp"><div class="empph">${mgrAvatar(g, 'xl')}</div><div class="empin">
        <div class="empnm">${esc(g.name)}</div>
        <div class="chips" style="margin:.3em 0 .5em">${lg ? `<span class="tag mut" style="font-size:1em">@${esc(lg)}</span>` : ''}${dTag(g.dept)}<span class="tag mut">🏭 ${esc(p ? siteOf(p) : CFG.site)}</span><span class="tag mut">👔 ${t('emp_mgr_of', { n: g.n })}</span></div>
        <div class="chips" style="margin:0 0 .6em">${lg ? `<button data-act="cpLogin" data-v="${esc(lg)}" class="on">📋 ${t('emp_copy_login')}</button>` : ''}<button data-act="cpText" data-v="${esc(g.name)}">📋 ${t('emp_copy_name')}</button><button data-act="mgrCopyLogins" data-v="${esc(g.key)}">📋 ${t('copy_logins')} (${g.n})</button></div>
        ${row(t('job'), esc((p && p.job) || ''))}${row('🗓️ ' + t('mgr_years'), p ? fmtYears(yrs) + (p.start ? ` <span class="mut sm">(${esc(p.start)})</span>` : '') : `<span class="mut">${t('mgr_not_found')}</span>`)}
        ${row('🏭 ' + t('mgr_site'), esc(p ? siteOf(p) + (p.dept ? ' · ' + (CFG.roster.depts[p.dept] === 'ib' ? 'Inbound' : CFG.roster.depts[p.dept] === 'ob' ? 'Outbound' : 'Dept ' + p.dept) : '') : CFG.site))}
        ${row(t('shift'), esc((p && p.shift) || ''))}${row(t('manager'), p && p.mgr ? mgrLink(p.mgr) : '')}
      </div></div>
      <div class="mgrk" style="margin-top:.6em"><div><b>${g.n}</b><span>${t('mgr_team_n')}</span></div><div><b>${g.exp}</b><span>${t('expected')}</span></div><div><b class="c-${cls}">${g.ck}</b><span>${t('clocked_in')}</span></div><div><b class="c-${cls}">${g.pct == null ? '—' : Math.round(g.pct) + '%'}</b><span>${t('mgr_att')}</span></div>
        <div><b class="c-g">${g.inn}</b><span>${t('on_floor')}</span></div><div><b class="c-r">${g.none}</b><span>${t('no_checkin')}</span></div><div><b class="c-o">${g.late}</b><span>${t('late')}</span></div><div><b class="c-y">${g.t1 + g.t2}</b><span>${t('new_aa')}</span></div></div>
      <div class="bar"><b class="b-${cls}" style="width:${clamp(g.pct || 0, 0, 100)}%"></b></div>
      ${g.top.length ? `<div class="sm" style="margin:.5em 0">📍 ${g.top.map(([k, n]) => `<span class="tag ${k.split('|')[0]}">${esc(k.split('|')[1])} ${n}</span>`).join(' ')}</div>` : ''}
      <div class="card" style="margin-top:.6em"><h3>⚠ ${t('mgr_need_list')} <span class="tag ${need.length ? 'fl-r' : 'mut'}">${need.length}</span></h3>${need.length ? need.slice(0, 40).map(({ x, f }) => `<div class="achip">${avatar(x.e.id, x.e.name, 'sm')}<div style="min-width:0;flex:1"><div class="nm">${empLink(x.e.id, x.e.name, sh)}</div><div class="lg">${esc(x.e.login || x.e.id)}</div></div><div class="chips" style="margin:0;justify-content:flex-end">${flagTags(f)}</div></div>`).join('') : `<div class="sm ok">✔ ${t('fl_ok')}</div>`}</div>
      <div class="card" style="margin-top:.6em"><h3>🔗 ${t('emp_links')}</h3><div class="lgrid">
        ${az ? tile(az, '#ff9900', '🅰️', 'A to Z', t('emp_profile')) : tile('#', '#ff9900', '🅰️', 'A to Z', t('atoz_copy_open'), 'atozGo', lg || g.name)}
        ${lg ? tile(PHONETOOL(lg), '#9b59b6', '👤', 'Phonetool', 'phonetool') : ''}
        ${p ? tile(tdURL(siteOf(p) === '—' ? CFG.site : siteOf(p), p.id, sh), '#2d6cdf', '⏱️', 'FCLM ' + t('emp_fclm'), 'fclm-portal') : ''}
        ${lg ? tile('mailto:' + lg + '@amazon.com', '#16a085', '✉️', t('email'), lg + '@amazon.com') : ''}
        ${p ? tile(PHOTO(p.id), '#16a085', '🪪', t('emp_photo'), 'badgephotos') : ''}</div>
        ${p ? '' : `<div class="hint" style="margin-top:.5em">${t('mgr_not_found_hint')}</div>`}</div>
      <div class="chips" style="margin-top:.7em"><button data-act="empTeam" data-v="${esc(g.key)}" class="on">👥 ${t('mgr_team')} (${g.n})</button></div>`;
    return { title: '👔 ' + esc(g.name), html, narrow: true };
  };


  /* =====================================================================
   * 13l. v1.13 — PAGE TOOLS (FCLM page-aware dock), pprConfig TARGETS, RATE vs GOAL, 12-HOUR TIME
   * ===================================================================== */
  const PAGE = (() => {
    const p = location.pathname;
    const type = /processPathRollup/i.test(p) ? 'ppr' : /functionRollup/i.test(p) ? 'fr' : /ppaTimeOnTask/i.test(p) ? 'ppatot' : /timeOnTask/i.test(p) ? 'tot'
      : /pprConfig/i.test(p) ? 'pprcfg' : /timeDetails/i.test(p) ? 'td' : /employeeRoster/i.test(p) ? 'roster' : /\/node\b/i.test(p) ? 'node' : /laborTransfer/i.test(p) ? 'transfer' : /\/reports\//i.test(p) ? 'report' : 'other';
    return { type, wh: (new URLSearchParams(location.search).get('warehouseId') || '').toUpperCase(), isReport: /\/reports\//i.test(p) || type === 'node' };
  })();
  const PAGE_NAME = { ppr: 'Process Path Rollup', fr: 'Function Rollup', tot: 'Time on Task', ppatot: 'PPA Time on Task', pprcfg: 'PPR Config', td: 'Time Details', roster: 'Employee Roster', node: 'Node', transfer: 'Labor Transfer', report: 'Report', other: 'FCLM' };

  // ---------- pprConfig: target rates per process path ----------
  const CFG_URL = wh => FCLM + '/config/pprConfig?warehouseId=' + wh;
  function cellVal(td) {
    if (!td) return '';
    const inp = td.querySelector('input:not([type=hidden]):not([type=checkbox]),select,textarea');
    if (inp) return clean(inp.tagName === 'SELECT' ? (inp.options[inp.selectedIndex] || {}).text || inp.value : inp.value);
    return clean(td.textContent);
  }
  function parsePPRConfig(doc) {
    const items = {}, headsSeen = [];
    const RATE_RX = /(rate|uph|jph|tph|cplh|plan|goal|target|productiv)/i, NOT_RX = /(hour|hrs|volume|vol\b|date|time|id\b|shift|percent|%)/i;
    doc.querySelectorAll('table').forEach(tb => {
      const rows = [...tb.querySelectorAll('tr')]; if (rows.length < 2) return;
      let hi = rows.findIndex(r => r.querySelector('th')); if (hi < 0) hi = 0;
      const heads = [...rows[hi].querySelectorAll('th,td')].map(c => clean(c.textContent));
      const nameCol = heads.findIndex(h => /(process|line ?item|name|path|function)/i.test(h));
      const rateCols = heads.map((h, i) => (RATE_RX.test(h) && !NOT_RX.test(h)) ? i : -1).filter(i => i >= 0 && i !== nameCol);
      if (heads.some(Boolean)) headsSeen.push(heads.filter(Boolean).join(' | '));
      if (nameCol < 0 || !rateCols.length) return;
      const primary = rateCols.find(i => /(plan|goal|target)/i.test(heads[i])) != null ? rateCols.find(i => /(plan|goal|target)/i.test(heads[i])) : rateCols[0];
      rows.slice(hi + 1).forEach(tr => {
        const tds = [...tr.querySelectorAll('td,th')]; if (tds.length <= nameCol) return;
        const name = cellVal(tds[nameCol]); if (!name || name.length > 80) return;
        const cols = {}; rateCols.forEach(i => { const v = num(cellVal(tds[i])); if (v != null) cols[heads[i]] = v; });
        const rate = num(cellVal(tds[primary]));
        if (rate == null && !Object.keys(cols).length) return;
        if (!items[name]) items[name] = { name, rate: rate != null ? rate : Object.values(cols)[0], col: heads[primary], cols };
      });
    });
    // fallback: PPR-style rows (td.lineItemName + numeric cells)
    if (!Object.keys(items).length) doc.querySelectorAll('tr').forEach(tr => {
      const nc = tr.querySelector('td.lineItemName'); if (!nc) return; const name = clean(nc.textContent.split('\n')[0]);
      const v = [...tr.querySelectorAll('td')].map(cellVal).map(num).filter(x => x != null); if (name && v.length) items[name] = { name, rate: v[v.length - 1], col: 'last number', cols: {} };
    });
    return { items, n: Object.keys(items).length, heads: headsSeen.slice(0, 4) };
  }
  function loadCfgTargets(wh, force) {
    const url = CFG_URL(wh);
    return cached('pprcfg_' + wh, 12 * 36e5, () => track('pprcfg_' + wh, 'FCLM pprConfig (target rates) ' + wh, url, async () => {
      const r = parsePPRConfig(parseHTML(await getText(url, 2))); r.note = r.n ? '' : t('cfg_optional'); return r;   // v1.20: no rate column on pprConfig = fine, PPR plan rate is used
    }), force);
  }
  function cfgTarget(wh, name) {
    const c = (DATA.cfgT || {})[wh]; if (!c || !c.items) return null;
    const it = findItem(c.items, name) || findItem(c.items, dn(name)); return it && it.rate > 0 ? it : null;
  }

  // ---------- RATE vs GOAL ----------
  function flowForProc(wh, name) {
    const sq = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
    return CFG.flows.find(f => f.wh === wh && (f.find || []).some(([n]) => sq(n) === sq(name))) || null;
  }
  function rvgRows(sh, wh) {
    const pp = DATA.ppr[wh]; if (!pp) return null;
    const names = UI.ratesAll ? Object.values(pp.items).map(i => i.name) : [].concat(rList(wh, 'ib'), rList(wh, 'ob'));
    const prs = planRows(sh), wp = wpFor(sh);
    return names.map(n => {
      const it = findItem(pp.items, n); if (!it) return null;
      const ct = cfgTarget(wh, it.name), target = ct ? ct.rate : (it.plan > 0 ? it.plan : null), tsrc = ct ? 'cfg' : (it.plan > 0 ? 'ppr' : '');
      const perf = target && it.rate != null ? it.rate / target * 100 : null;
      const f = flowForProc(wh, it.name), pr = f ? prs.find(r => r.id === f.id) : null, wf = f && wp ? wpFlow(wp, f.id) : null;
      const goal = pr && pr.target ? pr.target : null, gpct = goal && pr.actual != null ? pr.actual / goal * 100 : null, pace = pr && pr.pace ? pr.pace.pctExp : null;
      // v1.72 headcount-aware: how many AAs are really on this path now, and what each one must do to still hit the goal
      const pc = pr && pr.pace, aaNow = it.hours > 0 && pc && pc.tr > 0 ? it.hours / pc.tr : null, needHr = pc && pc.req != null ? pc.req : null;
      const needAA = needHr != null && aaNow > 0 ? needHr / aaNow : null, hcPlanF = wf && wf.hc != null ? wf.hc : null;
      return { name: it.name, dir: it.dir, rate: it.rate, target, tsrc, perf, vol: it.vol, goal, gpct, pace, wpRate: wf ? wf.rate : null, flow: f ? f.label : '', aaNow, needAA, needHr, hcPlanF, rest: pc ? pc.rest : null };
    }).filter(Boolean);
  }
  function rvgVerdict(r) {
    const ok = v => v != null && v >= CFG.green, mid = v => v != null && v >= CFG.yellow;
    if (r.perf == null && r.pace == null) return ['na', '—'];
    if (r.pace == null) return [ok(r.perf) ? 'g' : mid(r.perf) ? 'y' : 'r', ok(r.perf) ? t('rvg_rate_ok') : t('rvg_rate_low')];
    if (ok(r.perf) && ok(r.pace)) return ['g', '✔ ' + t('rvg_both_ok')];
    if (ok(r.perf) && !ok(r.pace)) return ['y', t('rvg_rate_ok_goal_bad')];
    if (!ok(r.perf) && ok(r.pace)) return ['y', t('rvg_goal_ok_rate_bad')];
    return ['r', t('rvg_both_bad')];
  }
  RENDER.rvg = function (sh) {
    let o = `<div class="chips">${legend()}<button data-act="ratesAll" class="${UI.ratesAll ? 'on' : ''}">${t('all_processes')}</button><span class="hint" style="margin:0">${t('rvg_hint')}</span></div>`;
    CFG.nodes.forEach(wh => {
      const rows = rvgRows(sh, wh), ct = (DATA.cfgT || {})[wh];
      o += `<div class="ttl" style="margin-top:.6em">🏭 ${wh} <span class="tag ${ct ? 'mut' : 'fl-y'}">🎯 pprConfig: ${ct ? ct.n + ' ' + t('rvg_targets') : t('rvg_no_cfg')}</span><a class="vlink" href="${esc(CFG_URL(wh))}" target="_blank" rel="noopener">pprConfig <span class="ext">↗</span></a></div>` + srcErr(['pprcfg_' + wh]);
      if (!rows) { o += loadingOr(false, ''); return; }
      ['ib', 'ob'].forEach(d => {
        const rs = rows.filter(r => r.dir === d); if (!rs.length) return;
        o += `<div class="card ${d}" style="margin-bottom:.6em"><h3><span class="c-${d}">${d === 'ib' ? '📥 IB · Inbound' : '📤 OB · Outbound'}</span></h3><table><thead><tr><th>${t('process')}</th>
          <th class="n">${t('rvg_target')}</th><th class="n">${t('rate')}</th><th class="n">${t('rvg_perf')}</th><th class="n">${t('rvg_goal')}</th><th class="n">${t('volume')}</th><th class="n">${t('rvg_goal_pct')}</th><th class="n">${t('rvg_pace')}</th><th class="n" title="${esc(t('rvg_aa_h'))}">${t('rvg_aa')}</th><th class="n" title="${esc(t('rvg_need_h'))}">${t('rvg_need')}</th><th>${t('status')}</th></tr></thead><tbody>` +
          rs.map(r => { const [vc, vt] = rvgVerdict(r);
            return `<tr><td>${procLinkWin(wh, r.name, sh.start, new Date(Math.min(Date.now(), +sh.end)), dn(r.name))}${r.flow ? ` <span class="src">${esc(r.flow)}</span>` : ''}</td>
              <td class="n">${fmt(r.target, 1)}${r.tsrc ? ` <span class="src">${r.tsrc === 'cfg' ? 'cfg' : 'PPR'}</span>` : ''}${r.wpRate ? `<div class="sm mut">📅 ${fmt(r.wpRate, 1)}</div>` : ''}</td>
              <td class="n"><b>${fmt(r.rate, 1)}</b></td><td class="n">${r.perf != null ? pctPill(r.perf) : '—'}</td>
              <td class="n">${r.goal ? fmt(r.goal) : '<span class="mut">—</span>'}</td><td class="n">${fmt(r.vol)}</td><td class="n">${r.gpct != null ? pctPill(r.gpct) : '—'}</td><td class="n">${r.pace != null ? pctPill(r.pace) : '—'}</td>
              <td class="n">${r.aaNow != null ? `<b>${fmt(r.aaNow, 1)}</b>` : '—'}${r.hcPlanF != null ? `<div class="sm mut">📅 ${fmt(r.hcPlanF)}</div>` : ''}</td>
              <td class="n">${r.needAA != null ? `<b class="c-${r.rate != null && r.rate >= r.needAA ? 'g' : 'r'}">${fmt(r.needAA, 1)}</b><div class="sm mut">${fmt(r.needHr)}/h · ${fmt(r.rest, 1)} h</div>` : '—'}</td>
              <td><span class="tag fl-${vc === 'g' ? 'g' : vc === 'y' ? 'y' : vc === 'r' ? 'r' : 'n'}">${esc(vt)}</span></td></tr>`; }).join('') + '</tbody></table></div>';
      });
    });
    const cfgRows = CFG.nodes.map(wh => (DATA.cfgT || {})[wh]).filter(Boolean);
    if (cfgRows.length) o += `<details style="margin-top:.4em"><summary class="mut">🎯 ${t('rvg_cfg_list')}</summary>` + CFG.nodes.map(wh => { const c = (DATA.cfgT || {})[wh]; if (!c) return '';
      return `<div class="card" style="margin-top:.4em"><h3>${wh} · ${c.n}</h3><table class="st"><tbody>${Object.values(c.items).slice(0, 150).map(x => `<tr><td>${esc(x.name)}</td><td class="n"><b>${fmt(x.rate, 2)}</b> <span class="mut sm">${esc(x.col || '')}</span></td></tr>`).join('')}</tbody></table></div>`; }).join('') + '</details>';
    return o;
  };

  // ---------- 12-hour time (from "Convert 24-Hour Time to 12-Hour Time") ----------
  const T12_RX = /(?<![\d:])([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?(?!\s?[AaPp][Mm])(?![\d:])/g;
  const T12 = new Map();
  function time12Undo() { T12.forEach((orig, n) => { try { if (n.isConnected) n.nodeValue = orig; } catch (e) {} }); T12.clear(); }
  function time12Run() {
    if (!document.body || !CFG.time12) return;
    const skip = el => !el || el.closest('#tcc-root,#tcc-pill,#tcc-dock,#tcc-toast,script,style,textarea,input,select,.rightAlign');
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => (T12_RX.test(n.nodeValue) && (T12_RX.lastIndex = 0, !skip(n.parentElement))) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
    const list = []; while (w.nextNode()) list.push(w.currentNode);
    list.forEach(n => { if (!T12.has(n)) T12.set(n, n.nodeValue); n.nodeValue = n.nodeValue.replace(T12_RX, (m, h, mi, s) => { h = +h; const ap = h >= 12 ? 'PM' : 'AM'; const hh = h % 12 === 0 ? 12 : h % 12; return hh + ':' + mi + (s ? ':' + s : '') + ' ' + ap; }); });
  }

  // ---------- table tools: % colors, row profile icons ----------
  function pageRows() {
    if (!document.querySelectorAll || PAGE.type === 'other') return [];
    if (PAGE.type === 'ppr') return [...document.querySelectorAll('tr')].filter(tr => tr.querySelector('td.lineItemName'));
    return [...document.querySelectorAll('table tr')].filter(tr => tr.querySelector('td') && (tr.querySelector('a[href*="mployeeId="]') || tr.classList.contains('tot-row') || tr.classList.contains('lineItem') || tr.classList.contains('empl-all') || tr.classList.contains('empl-amzn')));
  }
  function rowKey(tr) {
    if (PAGE.type === 'ppr') { const nc = tr.querySelector('td.lineItemName'); const a = nc && nc.querySelector('a'); return clean(a ? a.textContent : String(nc ? nc.textContent : '').split('\n')[0]); }
    const a = tr.querySelector('a[href*="mployeeId="]'); if (a) { const m = /mployeeId=([^&#]+)/.exec(a.getAttribute('href') || ''); if (m) return 'e:' + decodeURIComponent(m[1]); }
    const td = tr.querySelector('td'); return clean(td ? td.textContent : '').slice(0, 60);
  }
  const rowEmp = tr => { const a = tr.querySelector('a[href*="mployeeId="]'); const m = a && /mployeeId=([^&#]+)/.exec(a.getAttribute('href') || ''); return m ? decodeURIComponent(m[1]) : ''; };
  const hlKey = () => 'hl_' + PAGE.type + '_' + (PAGE.wh || 'X');
  const hlGet = () => new Set(store.get(hlKey(), []) || []);
  function pageTableApply() {
    const rows = pageRows(), hl = hlGet(), only = !!STATE.dkOnly, q = norm(STATE.dkQ || '');
    rows.forEach(tr => {
      const k = rowKey(tr); if (!k) return;
      const td = tr.querySelector('td'); if (td && !td.querySelector('.tcc-rowp')) {
        const id = rowEmp(tr); if (id) { const b = document.createElement('span'); b.className = 'tcc-rowp'; b.textContent = panelHere() ? '👤' : '🕘'; b.title = panelHere() ? t('emp_open') : t('toth_td'); b.setAttribute('data-id', id); td.insertBefore(b, td.firstChild); }
      }
      tr.classList.remove('tcc-hl'); if (tr.style.display === 'none') tr.style.display = '';
    });
    if (PAGE.type === 'ppr') pprHighlight();
    else if (CFG.dock.colors !== false) document.querySelectorAll('td.ratioToPlan, td.ratio').forEach(td => {
      const v = num(td.textContent); td.classList.remove('tcc-rg', 'tcc-ry', 'tcc-rr'); if (v == null || v <= 0) return; td.classList.add(v >= CFG.green ? 'tcc-rg' : v >= CFG.yellow ? 'tcc-ry' : 'tcc-rr');
    });
    return { rows: rows.length, starred: rows.filter(tr => hl.has(rowKey(tr))).length };
  }

  // ---------- v1.19 Process Path Rollup highlight: green = goal met, red = not met (whole line) ----------
  function cellCols(table) {                                     // real column index of every cell (handles rowspan / colspan)
    const occ = [], out = new Map();
    [...table.rows].forEach((tr, ri) => { occ[ri] = occ[ri] || []; let c = 0;
      [...tr.cells].forEach(td => { while (occ[ri][c]) c++; out.set(td, c); const rs = Math.max(1, td.rowSpan || 1), cs = Math.max(1, td.colSpan || 1);
        for (let r = 0; r < rs; r++) { occ[ri + r] = occ[ri + r] || []; for (let k = 0; k < cs; k++) occ[ri + r][c + k] = 1; } c += cs; }); });
    return out;
  }
  function pprHighlight() {
    const mode = CFG.dock.hl || 'goal'; let n = 0;
    document.querySelectorAll('.tcc-hl-g,.tcc-hl-y,.tcc-hl-r,.tcc-pc-g,.tcc-pc-y,.tcc-pc-r').forEach(el => el.classList.remove('tcc-hl-g', 'tcc-hl-y', 'tcc-hl-r', 'tcc-pc-g', 'tcc-pc-y', 'tcc-pc-r'));
    if (mode === 'off') return 0;
    document.querySelectorAll('table').forEach(tb => {
      if (tb.closest('#tcc-root,#tcc-dock,#tcc-totwrap,#tcc-pill')) return;   // v1.67: only FCLM's own tables, never the dashboard
      const ths = [...tb.querySelectorAll('th')]; const pth = ths.find(th => /%\s*to\s*plan/i.test(th.textContent) && (th.colSpan || 1) === 1); if (!pth) return;
      const cols = cellCols(tb), pc = cols.get(pth), lth = ths.find(th => /line\s*items?/i.test(th.textContent)), lc = lth ? cols.get(lth) : 0;
      const vth = ths.find(th => /^\s*vol(ume)?\s*$/i.test(th.textContent)), vc = vth ? cols.get(vth) : null;
      [...tb.rows].forEach(tr => {
        const cells = [...tr.cells].filter(td => td.tagName === 'TD'); if (!cells.length) return;
        const pcell = cells.find(td => cols.get(td) === pc); if (!pcell) return;
        const v = num(pcell.textContent); if (v == null) return;
        const vol = vc != null ? num((cells.find(td => cols.get(td) === vc) || {}).textContent) : null;
        if (v <= 0 && !(vol > 0)) return;                          // no volume and 0% = no data, leave it plain
        const c = mode === 'tiers' ? (v >= CFG.green ? 'g' : v >= CFG.yellow ? 'y' : 'r') : (v >= 100 ? 'g' : 'r');
        cells.forEach(td => { if (cols.get(td) >= lc) td.classList.add('tcc-hl-' + c); });
        pcell.classList.add('tcc-pc-' + c); n++;
      });
    });
    STATE.hlN = n; return n;
  }

  // ---------- intraday shift buttons + node switcher ----------
  // v1.22: the 4 buttons are always REAL shifts that already started (current + the 3 before it), each with its own date and time.
  // (Before, "Day today / Night today" pointed to shifts that had not started yet after midnight, so they loaded nothing.)
  const DOW = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], es: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'] };
  const tm = d => CFG.time12 ? ((d.getHours() % 12 || 12) + (d.getMinutes() ? ':' + pad(d.getMinutes()) : '') + (d.getHours() < 12 ? 'a' : 'p')) : hm(d);
  function shiftBtnLabel(sh) {
    const d = sh.date, dw = (DOW[CFG.lang] || DOW.en)[d.getDay()];
    return `${sh.type === 'day' ? '☀️' : '🌙'} ${dw} ${pad(d.getDate())}/${pad(d.getMonth() + 1)}<span class="dkti"> · ${tm(sh.start)}–${tm(sh.end)}</span>`;
  }
  function dockShifts() {
    let cur = autoShift(new Date()); if (+cur.start > Date.now()) cur = prevShiftOf(cur);   // between 05:30 and 07:00 the day shift has not started yet
    const now0 = cur; for (let k = 0; k < (STATE.dkOff || 0); k++) cur = prevShiftOf(cur);
    const list = [cur];
    for (let k = 0; k < 3; k++) list.push(prevShiftOf(list[list.length - 1]));
    return list.reverse().map((sh, i) => [sh.key, sh.type === 'day' ? '☀️' : '🌙', (sh.type === 'day' ? t('day') : t('night')) + ' ' + ymd(sh.date) + (sh.key === now0.key ? ' (' + t('dk_now') + ')' : ''), sh]);
  }
  // which shift the report on this page is showing right now (read from the form / URL)
  function shiftOfPage() {
    try {
      const q = new URLSearchParams(location.search), sd = (document.getElementById('startDateIntraday') || {}).value || q.get('startDateIntraday'), hh = (document.getElementById('startHourIntraday') || {}).value || q.get('startHourIntraday');
      const sp = q.get('spanType') || ((document.querySelector('input[name=spanType]:checked') || {}).value);
      if (!sd || hh == null || hh === '' || (sp && !/intraday/i.test(sp))) return null;
      const m = /(\d{4})[\/-](\d{2})[\/-](\d{2})/.exec(sd); if (!m) return null;
      const d = new Date(+m[1], +m[2] - 1, +m[3], +hh, 0, 0), day0 = new Date(+m[1], +m[2] - 1, +m[3]);
      const c = [shiftAt('day', day0), shiftAt('night', day0), shiftAt('night', addDays(day0, -1))].find(s => Math.abs(+s.start - +d) < 36e5);
      return c || null;
    } catch (e) { return null; }
  }
  function pageShiftKey() { const s = shiftOfPage(); return s ? s.key : ''; }
  function setSel(id, v) {
    const el = document.getElementById(id); if (!el) return false;
    const opt = [...el.options].find(o => o.value !== '' && +o.value === v) || [...el.options].find(o => +clean(o.text) === v);
    if (opt) el.value = opt.value; else el.selectedIndex = /Minute/.test(id) ? Math.round(v / 15) : v;
    el.dispatchEvent(new Event('change', { bubbles: true })); return true;
  }
  const BOOL_FIELDS = /^(privateView|adjustPlanHours|hideEmptyLineItems|employeeStatusActive|employeeType\w*)$/;   // FCLM rejects these when empty (HTTP 400)
  function intradayURL(sh, base) {
    const a = sh.start, b = sh.end, u = new URL(base || location.href), P = u.searchParams;
    P.set('spanType', 'Intraday'); if (!P.get('maxIntradayDays')) P.set('maxIntradayDays', '1'); if (!P.get('reportFormat')) P.set('reportFormat', 'HTML');
    P.set('startDateIntraday', ymd(a)); P.set('startHourIntraday', a.getHours()); P.set('startMinuteIntraday', a.getMinutes());
    P.set('endDateIntraday', ymd(b)); P.set('endHourIntraday', b.getHours()); P.set('endMinuteIntraday', b.getMinutes());
    ['startDateDay', 'startDateWeek', 'startDateMonth'].forEach(k => { if (P.has(k)) P.set(k, ymd(a)); });
    [...P.keys()].forEach(k => { if (BOOL_FIELDS.test(k) && !/^(true|false)$/i.test(P.get(k))) P.set(k, 'false'); });
    if (!P.has('privateView')) P.set('privateView', 'false');
    return u.toString();
  }
  function applyIntraday(sh) {
    const a = sh.start, b = sh.end, sd = document.getElementById('startDateIntraday'), f = sd && sd.form;
    toast(t('dk_loading') + ' ' + shiftBtnLabel(sh).replace(/<[^>]+>/g, ''));
    if (f) {   // fill the visible form too, so you can see exactly what was asked
      const rb = f.querySelector('input[name=spanType][value=Intraday]') || [...f.querySelectorAll('input[name=spanType]')].find(x => /intraday/i.test(x.value)); if (rb) { rb.checked = true; rb.dispatchEvent(new Event('change', { bubbles: true })); }
      sd.value = ymd(a); const ed = document.getElementById('endDateIntraday'); if (ed) ed.value = ymd(b);
      setSel('startHourIntraday', a.getHours()); setSel('startMinuteIntraday', a.getMinutes()); setSel('endHourIntraday', b.getHours()); setSel('endMinuteIntraday', b.getMinutes());
      if (CFG.dock.autoGo === false) { toast(t('dk_filled')); return; }
      if (String(f.method || 'get').toLowerCase() === 'get') {   // build the URL from the whole form (keeps every hidden field) — works the same every time
        const P = new URLSearchParams(); new FormData(f).forEach((v, k) => { if (typeof v !== 'string') return; if (BOOL_FIELDS.test(k) && !/^(true|false)$/i.test(v)) v = 'false'; P.append(k, v); });
        const base = new URL(f.getAttribute('action') || location.pathname, location.href); base.search = P.toString();
        location.href = intradayURL(sh, base.toString()); return;
      }
      const btn = f.querySelector('input[type=submit],button[type=submit]'); if (btn) btn.click(); else f.submit(); return;
    }
    location.href = intradayURL(sh);
  }
  function switchNode(wh) {   // v1.72: one click = the same report, same shift and options, other node — no extra "load page" click
    toast(t('dk_switch') + ' ' + wh + '…');
    const sel = document.querySelector('select[name=warehouseId],#warehouseId'), f = sel && sel.form;
    if (f && String(f.method || 'get').toLowerCase() === 'get' && PAGE.isReport) {
      const P = new URLSearchParams(); new FormData(f).forEach((v, k) => { if (typeof v !== 'string') return; if (BOOL_FIELDS.test(k) && !/^(true|false)$/i.test(v)) v = 'false'; P.append(k, v); });
      P.set('warehouseId', wh); if (!P.get('reportFormat')) P.set('reportFormat', 'HTML');
      const base = new URL(f.getAttribute('action') || location.pathname, location.href); base.search = P.toString();
      const u = P.get('startDateIntraday') || P.get('startDateDay') || P.get('startDateWeek') ? base.toString() : intradayURL(root ? curShift() : autoShift(), base.toString());
      location.href = u; return;
    }
    const u = new URL(location.href); u.searchParams.set('warehouseId', wh);
    location.href = PAGE.isReport && !u.searchParams.get('startDateIntraday') && !u.searchParams.get('startDateDay') ? intradayURL(root ? curShift() : autoShift(), u.toString()) : u.toString();
  }

  // ---------- TIME ON TASK helper + change function helper ----------
  function liveRows() {
    const rows = pageRows().filter(tr => rowEmp(tr)), table = rows[0] && rows[0].closest('table');
    const heads = table ? [...(table.querySelector('thead tr:last-child') || table.querySelector('tr')).querySelectorAll('th,td')].map(c => clean(c.textContent)) : [];
    return { heads, rows: rows.map(tr => ({ id: rowEmp(tr), cells: [...tr.querySelectorAll('td')].map(td => clean(td.textContent.replace(/[☆★👤]/g, ''))) })) };
  }
  POP.tot = sh => {
    const L = liveRows(), q = norm(STATE.totQ || ''), rs = L.rows.filter(r => !q || norm(r.cells.join(' ')).includes(q)).slice(0, 300);
    return { title: '⏱ ' + esc(PAGE_NAME[PAGE.type]) + ' · ' + esc(PAGE.wh), html: `<div class="chips"><input data-inp="totQ" value="${esc(STATE.totQ || '')}" placeholder="${t('search')}" style="min-width:16em"><span class="tag mut">${rs.length} / ${L.rows.length}</span><span class="hint" style="margin:0">${t('tot_hint')}</span></div>
      <div class="card"><table class="st"><thead><tr><th></th>${L.heads.slice(0, 8).map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rs.map(r => `<tr><td style="white-space:nowrap"><button class="sm" data-act="emp" data-v="${esc(r.id)}">👤</button><button class="sm" data-act="chgOpen" data-v="${esc(r.id)}">↪ ${t('chg_btn')}</button></td>${r.cells.slice(0, 8).map(c => `<td class="sm">${esc(c)}</td>`).join('')}</tr>`).join('') || `<tr><td class="mut">${t('no_data')}</td></tr>`}</tbody></table></div>` };
  };
  POP.chg = sh => {
    const id = STATE.chgId, r = rosterIdx().get(id) || { id, name: id, login: '' }, wh = PAGE.wh || CFG.site, pp = DATA.ppr[wh];
    const procs = pp ? Object.values(pp.items).filter(i => i.pid && (i.dir === 'ib' || i.dir === 'ob')).sort((a, b) => (a.dir + a.name).localeCompare(b.dir + b.name)) : [];
    const sel = STATE.chgProc || '';
    return { title: '↪ ' + t('chg_title') + ' · ' + esc(fmtName(r.name) || id), narrow: true, html: `<div class="card"><div class="who">${avatar(id, r.name, 'lg')}<div><div class="nm">${esc(fmtName(r.name) || id)}</div><div class="lg">${esc(r.login || '')} · ${esc(id)}</div></div></div></div>
      <div class="card" style="margin-top:.6em"><h3>1. ${t('chg_pick')}</h3><select data-inp="chgProc" style="width:100%"><option value="">—</option>${['ib', 'ob'].map(d => `<optgroup label="${d === 'ib' ? 'IB · Inbound' : 'OB · Outbound'}">${procs.filter(p => p.dir === d).map(p => `<option value="${esc(p.name)}"${sel === p.name ? ' selected' : ''}>${esc(dn(p.name))}</option>`).join('')}</optgroup>`).join('')}</select>
        <h3 style="margin-top:.7em">2. ${t('chg_do')}</h3><div class="chips"><button data-act="chgGo" data-v="transfer" class="on">🔀 ${t('chg_transfer')}</button><button data-act="chgGo" data-v="kiosk">📱 ${t('chg_kiosk')}</button><button data-act="cpLogin" data-v="${esc(r.login || id)}">📋 ${t('emp_copy_login')}</button></div>
        <div class="hint" style="margin-top:.5em">${t('chg_note')}</div></div>` };
  };

  // ---------- the DOCK (v1.17: page-aware, sits under the date form, movable, resizable) ----------
  let dock = null;
  const PANEL_PAGES = ['ppr', 'fr', 'tot', 'ppatot', 'roster', 'other'];
  const panelHere = () => IS_FULL || (Array.isArray(CFG.panelPages) ? CFG.panelPages : ['ppr']).includes(PAGE.type);
  function ensurePanel() { if (!root && typeof bootPanel === 'function') bootPanel(); return !!root; }
  const ONE = () => CFG.oneIcon === true && !IS_FULL;   // v1.59: one square icon — click = dashboard big, — = back to the square. Page tools live inside the dashboard.
  const PPOS = ['inline', 'float', 'top', 'bottom'];
  const pposNow = () => { const v = (UI.pposBy || {})[PAGE.type] || 'float'; return PPOS.includes(v) ? v : 'float'; };
  const pinned = () => ONE() && !IS_FULL && pposNow() !== 'float';
  function placeRoot() {   // v1.60: 📌 under the date form · ⤢ free window · ⬆ fixed top · ⬇ fixed bottom
    if (!root) return false;
    root.classList.remove('pin-in', 'pin-top', 'pin-bot');
    let pos = pposNow();
    if (!ONE() || IS_FULL) pos = 'float';
    if (pos === 'inline') { const an = dockAnchor(); if (!an) pos = 'top'; else { const [el, wh] = an; if (!(wh === 'afterend' ? el.nextElementSibling === root : wh === 'beforebegin' ? el.previousElementSibling === root : el.firstElementChild === root)) el.insertAdjacentElement(wh, root); } }
    if (pos !== 'inline' && root.parentElement !== document.body) document.body.appendChild(root);
    let pad = 0;
    if (pos !== 'float' && !UI.min) {
      root.classList.add(pos === 'inline' ? 'pin-in' : pos === 'top' ? 'pin-top' : 'pin-bot'); root.classList.remove('max', 'full', 'bar');
      const h = Math.round(window.innerHeight * clamp(+CFG.barH || 62, 30, 92) / 100);
      root.style.left = root.style.right = root.style.top = root.style.bottom = root.style.width = ''; root.style.height = h + 'px';
      if (pos !== 'inline') pad = h + 6;
    }
    try { document.body.style.paddingTop = pos === 'top' && pad ? pad + 'px' : ''; document.body.style.paddingBottom = pos === 'bottom' && pad ? pad + 'px' : ''; } catch (e) {}
    return pos !== 'float';
  }
  function openFromIcon() { if (!ensurePanel()) return; UI.dkIcon = false; UI.min = false; UI.max = UI.bigOpen !== false; saveUI(); if (dkIcon) dkIcon.style.display = 'none'; placeDock(); applyGeom(); render(); }
  const dkPos = () => { if (ONE()) return 'panel'; const pb = CFG.dock.posBy || {}, v = pb[PAGE.type] || (PAGE.type === 'ppr' ? 'top' : CFG.dock.pos); return ['inline', 'float', 'top', 'bottom'].includes(v) ? v : 'inline'; };
  const barMode = () => !IS_FULL && PAGE.type === 'ppr' && !!dock && (dkPos() === 'top' || dkPos() === 'bottom');
  const NO_DASH = () => PAGE.type === 'td' || (PAGE.type === 'other' && /employeeId=/i.test(location.search));
  function barKpis() {
    if (!root || !Object.keys(DATA.ppr || {}).length) return '';
    try { const sh = curShift(), h = headline(sh), tp = (((DATA.ppr[CFG.site] || {}).prod || {}).THROUGHPUT || {}).pct, al = alertsList(sh), ar = al.filter(a => a.lvl === 'r').length;
      const K = (cls, l, v, c) => `<span class="dkk ${cls}"><i>${l}</i><b class="${c ? 'k-' + c : ''}">${v}</b></span>`;
      return `<span class="dkkp">${K('kib', 'IB', fmtPct(h.ib), pctCls(h.ib))}${K('kob', 'OB', fmtPct(h.ob), pctCls(h.ob))}${K('', 'TP', fmtPct(tp), pctCls(tp))}${h.clocked != null ? K('', '👥', h.clocked) : ''}${al.length ? K('', '⚠', al.length, ar ? 'r' : 'y') : ''}</span>`;
    } catch (e) { return ''; }
  }
  function dockHTML() {
    const ds = dockShifts(), cur = ds[ds.length - 1][3].key, wh = PAGE.wh, min = !!UI.dkMin && !ONE(), pos = dkPos();
    const B = (act, v, label, on, title, cls) => `<button data-dk="${act}" data-v="${esc(v || '')}" class="${on ? 'on' : ''} ${cls || ''}" title="${esc(title || '')}">${label}</button>`;
    const nodes = `<span class="dkg dk0">${CFG.nodes.map(n => B('node', n, n, n === wh, t('dk_switch') + ' ' + n)).join('')}</span>`;
    // top row: handle + title + position / size / minimize (always on top)
    const open = barMode() && root && !UI.min;
    const top = `<div class="dkt"><span class="dkh" title="${esc(t('dk_drag'))}">⠿</span><span class="dkupd"></span><span class="dkh dkn">🧰 <b>${esc(PAGE_NAME[PAGE.type] || 'FCLM')}</b></span>${min ? nodes : ''}${min && PAGE.type === 'td' && CFG.td.totBatch !== false ? B('tdTot', '', '⚡ ' + t('td_tot'), totOpen(), t('td_tot_h')) : ''}${min && PAGE.type === 'ppr' && !barMode() ? B('open', '', (root && !UI.min ? '▴ ' : '📊 ') + t('dk_open_dash'), !!(root && !UI.min), t('dk_open')) + B('win', '', '⧉', false, t('open_tab')) : ''}${barMode() ? barKpis() + B('drop', '', (open ? '▴ ' : '▾ ') + t('dk_open_dash'), open, t('dk_open'), 'drop') : ''}<span class="dksp"></span>
      <span class="dkctl">${[['inline', '📌', t('dk_pos_inline')], ['float', '⤢', t('dk_pos_float')], ['top', '⬆', t('dk_pos_top')], ['bottom', '⬇', t('dk_pos_bottom')]].map(([v, ic, l]) => B('pos', v, ic, pos === v, l, 'sm')).join('')}
      ${barMode() ? B('barH', '', '↕', false, t('dk_barh'), 'sm') : ''}${B('size', '-1', 'A−', false, t('dk_smaller'), 'sm')}${B('size', '1', 'A+', false, t('dk_bigger'), 'sm')}${B('min', '', min ? '▴' : '▾', false, min ? t('restore') : t('minimize'), 'sm')}${B('icon', '', '▣', false, t('dk_to_icon'), 'sm dkico')}</span></div>`;
    if (min) return top;
    let h = '<div class="dkr">' + nodes;
    if (PAGE.isReport) { const shown = pageShiftKey(), dash = root ? curShift().key : '', selK = dash || shown;
      h += `<span class="dkg">${B('shWin', '1', '◀', false, t('sh_prev_days'))}${dockShifts().map(([k, ic, l, sh]) => B('shift', k, shiftBtnLabel(sh) + (sh.key === cur ? ' <b class="dknow">●</b>' : '') + (dash && shown === sh.key && dash !== shown ? ' <span title="' + esc(t('sh_on_page')) + '">📄</span>' : ''), selK ? sh.key === selK : false, l + ' · ' + ymd(sh.start) + ' ' + hm(sh.start) + ' → ' + ymd(sh.end) + ' ' + hm(sh.end) + (root ? ' — ' + t('sh_click_h') : ''))).join('')}${(STATE.dkOff || 0) > 0 ? B('shWin', '-1', '▶', false, t('sh_next_days')) : ''}</span>`; }
    if (PAGE.type === 'td') {
      const T = CFG.td;
      const pd = tdPageDate(), isT = pd && +sod(pd) === +sod(new Date()), isY = pd && +sod(pd) === +addDays(sod(new Date()), -1);
      h += `<span class="dkg">${B('day', '-1', '◀ ' + t('td_prev'))}${pd ? `<button class="on dkdate" data-dk="noop" title="${esc(t('td_showing'))}">📅 ${(DOW[CFG.lang] || DOW.en)[pd.getDay()]} ${pad(pd.getDate())}/${pad(pd.getMonth() + 1)}${isT ? ' · ' + t('td_today') : isY ? ' · ' + t('td_yday') : ''}</button>` : ''}${B('day', '0', t('td_today'), isT)}${B('day', '1', t('td_next') + ' ▶')}</span>`;
      h += `<span class="dkg">${B('tdHide', '', '🙈 ' + t('td_hide'), T.hideOn !== false, t('td_hide_h'))}<input data-dki="hideMin" type="number" min="0" value="${esc(T.hideMin)}" style="width:4.2em"> min</span>`;
      const wt = document.querySelector('table.ganttChart.tcc-we-on');
      h += `<span class="dkg">${B('tdWho', '', '✍ ' + t('td_who') + (STATE.weN != null ? ' (' + STATE.weN + ')' : ''), !!wt, t('td_who_h'))}${B('tdReview', '', '📊 ' + t('td_review') + ' ▾', !!STATE.rvOpen, t('td_review_h'))}${B('tdTot', '', '⚡ ' + t('td_tot'), totOpen(), t('td_tot_h'))}${B('tdTog', 'info', '🪪 ' + t('td_info'), T.info !== false)}</span>`;
    }
    if (PAGE.type === 'pprcfg') h += `<span class="dkg">${B('cfgLoad', '', '⬇ ' + t('dk_cfg_load'), false)}</span>`;
    h += `<span class="dkg"><span class="seg">${B('t12', '24', '24h', !CFG.time12, t('dk_t12'))}${B('t12', '12', '12h', !!CFG.time12, t('dk_t12'))}</span>${NO_DASH() || barMode() ? '' : B('open', '', (root && !UI.min ? '▴ ' : '📊 ') + t('dk_open_dash'), !!(root && !UI.min), t('dk_open'))}${PAGE.type === 'ppr' ? B('win', '', '⧉ ' + t('new_tab'), false, t('open_tab'), 'dkwin') : ''}</span>`;
    return top + h + '</div>' + (STATE.rvOpen && PAGE.type === 'td' ? `<div class="dkpop">${reviewHTML()}</div>` : '');
  }
  function dockAnchor() {
    const d = document.querySelector('#startDateIntraday,#startDateDay,#startDate,input[name=startDateDay],input[name=startDateIntraday],input[name=startDate]');
    const f = d && d.closest('form'); if (f) return [f, 'afterend'];
    const card = document.querySelector('.empDetailCard,.employeeInfo'); if (card) return [card, 'afterend'];
    const g = document.querySelector('table.ganttChart'); if (g) return [g, 'beforebegin'];
    const c = document.querySelector('#content-panel,#content,main'); if (c) return [c, 'afterbegin'];
    return null;
  }
  function placeDock() {
    if (!dock) return;
    if (ONE()) {
      UI.dkIcon = false;
      dock.className = dock.className.replace(/\bdk-(inline|float|top|bottom|panel)\b/g, '').trim() + ' dk-panel';
      dock.style.left = dock.style.top = ''; dock.style.fontSize = (12.5 * clamp(+CFG.dock.scale || 1.1, 0.8, 1.8)).toFixed(1) + 'px';
      if (root) { const tabs = root.querySelector('.tcc-tabs'); if (dock.parentElement !== root) root.insertBefore(dock, tabs); dock.style.display = ''; if (dkIcon) dkIcon.style.display = 'none'; root.classList.remove('bar'); }
      else { dock.style.display = 'none'; const el = dockIconEl(); el.style.display = 'flex'; dockIconPaint(); }   // no dashboard on this page yet: only the small square
      try { document.body.style.paddingTop = ''; document.body.style.paddingBottom = ''; } catch (e) {}
      return;
    }
    let pos = dkPos(); const an = pos === 'inline' ? dockAnchor() : null; if (pos === 'inline' && !an) pos = 'top';
    dock.className = dock.className.replace(/\bdk-(inline|float|top|bottom|panel)\b/g, '').trim() + ' dk-' + pos;
    dock.style.left = dock.style.top = ''; dock.style.fontSize = (12.5 * clamp(+CFG.dock.scale || 1.1, 0.8, 1.8)).toFixed(1) + 'px';
    if (pos === 'inline') { const [el, wh] = an; if (dock.previousElementSibling !== el && !(wh !== 'afterend' && dock.parentElement === el)) el.insertAdjacentElement(wh, dock); }
    else if (dock.parentElement !== document.body) document.body.appendChild(dock);
    if (pos === 'float') { const x = UI.dkx != null ? UI.dkx : window.innerWidth - 640, y = UI.dky != null ? UI.dky : 90; dock.style.left = clamp(x, 0, window.innerWidth - 120) + 'px'; dock.style.top = clamp(y, 0, window.innerHeight - 40) + 'px'; }
    layoutBar();
  }
  function layoutBar() {
    if (!dock) return; if (ONE()) { if (root) root.classList.remove('bar'); return; } const pos = dkPos(), bm = barMode(), open = bm && root && !UI.min;
    let ph = 0;
    if (root && bm) {
      root.classList.add('bar'); root.classList.remove('max');
      const dh = dock.offsetHeight || 60; ph = open ? Math.round(window.innerHeight * clamp(+CFG.barH || 62, 30, 90) / 100) : 0;
      root.style.left = '0'; root.style.right = '0'; root.style.width = 'auto'; root.style.height = ph + 'px';
      if (pos === 'top') { root.style.top = dh + 'px'; root.style.bottom = 'auto'; } else { root.style.bottom = dh + 'px'; root.style.top = 'auto'; }
      if (pill) pill.classList.remove('show');
    } else if (root) root.classList.remove('bar');
    try { const pad = (dock.offsetHeight || 0) + ph + 6; document.body.style.paddingTop = pos === 'top' ? pad + 'px' : ''; document.body.style.paddingBottom = pos === 'bottom' ? pad + 'px' : ''; } catch (e) {}
  }
  // v1.54: icon mode — bar + dashboard hidden, only a small square on screen. Click it = bar back (dashboard as it was).
  let dkIcon = null;
  function dockIconEl() {
    if (dkIcon) return dkIcon;
    dkIcon = document.createElement('div'); dkIcon.id = 'tcc-dkicon';
    dkIcon.innerHTML = '<span class="dki-t">CC</span><span class="dki-n"></span><span class="dki-b"></span>';
    document.body.appendChild(dkIcon);
    const P = store.get('dkIconPos', null); if (P) { dkIcon.style.left = clamp(P.x, 0, window.innerWidth - 50) + 'px'; dkIcon.style.top = clamp(P.y, 0, window.innerHeight - 50) + 'px'; dkIcon.style.right = 'auto'; }
    let sx = 0, sy = 0, ox = 0, oy = 0, moved = false;
    dkIcon.addEventListener('mousedown', e => { if (e.button !== 0) return; const r = dkIcon.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = sx - r.left; oy = sy - r.top; moved = false;
      const mv = ev => { if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 5) return; moved = true; dkIcon.style.left = clamp(ev.clientX - ox, 0, window.innerWidth - 46) + 'px'; dkIcon.style.top = clamp(ev.clientY - oy, 0, window.innerHeight - 46) + 'px'; dkIcon.style.right = 'auto'; };
      const up = () => { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); if (moved) { const r2 = dkIcon.getBoundingClientRect(); store.set('dkIconPos', { x: r2.left, y: r2.top }); } else if (ONE()) openFromIcon(); else { UI.dkIcon = false; saveUI(); dockIconApply(); } };
      document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up); e.preventDefault(); });
    return dkIcon;
  }
  function dockIconPaint() {
    if (!dkIcon) return; const n = dkIcon.querySelector('.dki-n'), b = dkIcon.querySelector('.dki-b');
    n.textContent = PAGE.wh || CFG.site; try { const c = ibobColors(); dkIcon.style.setProperty('--tcc-ibs', c.ib); dkIcon.style.setProperty('--tcc-obs', c.ob); } catch (e) {}
    let a = 0, red = 0; try { if (root && Object.keys(DATA.ppr || {}).length) { const L = alertsList(curShift()); a = L.length; red = L.filter(x => x.lvl === 'r').length; } } catch (e) {}
    b.textContent = a ? a : ''; b.style.display = a ? '' : 'none'; b.classList.toggle('r', !!red);
    dkIcon.title = t('dk_from_icon') + (a ? ' · ⚠ ' + a : '') + ' · v' + VERSION;
  }
  function dockIconApply() {
    if (ONE()) { placeDock(); if (root) applyGeom(); return; }
    const on = !!UI.dkIcon;
    if (dock) dock.style.display = on ? 'none' : '';
    if (on) {
      if (root) root.classList.add('hide'); if (pill) pill.classList.remove('show');   // ▣ = only ONE small icon on screen
      try { document.body.style.paddingTop = ''; document.body.style.paddingBottom = ''; } catch (e) {}
      const el = dockIconEl(); el.style.display = 'flex'; dockIconPaint();
    } else {
      if (dkIcon) dkIcon.style.display = 'none';
      if (dock) { dock.innerHTML = dockHTML(); applyTheme(); placeDock(); try { paintUpd(); } catch (e) {} fitRows(); }
      if (root) { applyGeom(); if (!UI.min) render(); }
    }
  }
  function renderDock() { if (!dock) return; if (UI.dkIcon) { dockIconApply(); return; } dock.classList.toggle('easy', EASY()); dock.innerHTML = dockHTML(); applyTheme(); placeDock(); try { paintUpd(); } catch (e) {} fitRows(); }
  function tdPageDate() {
    const q = new URLSearchParams(location.search), v = ['startTime', 'startDateDay', 'startDateIntraday', 'startDate'].map(k => q.get(k)).find(Boolean);
    let m = v && /(\d{4})[-\/](\d{2})[-\/](\d{2})(?:[T ](\d{2}))?/.exec(v);
    if (!m) { const g = document.querySelector('table.ganttChart thead th'); m = g && /(\d{4})\/(\d{2})\/(\d{2})(?:\s+(\d{2}))?/.exec(g.textContent || ''); }
    if (!m) return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 12);
    return d.getHours() < 5 ? addDays(d, -1) : d;               // a night shift that starts after midnight belongs to the day before
  }
  function shiftDays(n) {                                        // Time Details: previous / next / today keeping the URL format
    const u = new URL(location.href), q = u.searchParams, keys = ['startTime', 'endTime', 'startDateDay', 'startDateIntraday', 'endDateIntraday', 'startDate', 'endDate'];
    const first = keys.map(k => q.get(k)).find(Boolean); if (!first) return toast('⛔ ' + t('no_data'));
    const m0 = /(\d{4})[-\/](\d{2})[-\/](\d{2})/.exec(first); if (!m0) return;
    let d = n; if (n === 0) { const a = new Date(+m0[1], +m0[2] - 1, +m0[3]), b = sod(new Date()); d = Math.round((b - a) / 864e5); if (d === 0) return toast(t('td_today')); }
    keys.forEach(k => { const v = q.get(k); if (!v) return; q.set(k, v.replace(/(\d{4})([-\/])(\d{2})\2(\d{2})/, (m, y, sp, mo, da) => { const x = new Date(+y, +mo - 1, +da + d); return x.getFullYear() + sp + String(x.getMonth() + 1).padStart(2, '0') + sp + String(x.getDate()).padStart(2, '0'); })); });
    location.href = u.toString();
  }
  function setupDock() {
    if (IS_FULL || CFG.dock.on === false || document.getElementById('tcc-dock')) return;
    dock = document.createElement('div'); dock.id = 'tcc-dock'; document.body.appendChild(dock);
    STATE.dkOnly = false; STATE.dkQ = '';
    dock.addEventListener('click', e => {
      const b = e.target.closest('[data-dk]'); if (!b) return; e.preventDefault(); e.stopPropagation();
      const a = b.getAttribute('data-dk'), v = b.getAttribute('data-v');
      if (a === 'node') { if (v !== PAGE.wh) switchNode(v); return; }
      if (a === 'updInstall') { if (STATE.upd) { window.open(STATE.upd.url, '_blank'); toast(t('upd_click')); } return; }
      if (a === 'updCheck') { checkUpdate(true); return; }
      if (a === 'shift') { const s = dockShifts().find(x => x[0] === v); if (!s) return;
        if (root && !e.shiftKey && CFG.dock.pageToo !== true) { setShift(s[3]); toast('⚡ ' + shiftBtnLabel(s[3]).replace(/<[^>]+>/g, '')); return; }   // v1.37: instant — the dashboard switches, the page does not reload
        applyIntraday(s[3]); return; }
      if (a === 'shWin') { STATE.dkOff = Math.max(0, (STATE.dkOff || 0) + 2 * (+v)); renderDock(); return; }
      if (a === 'shPage') { applyIntraday(curShift()); return; }
      if (a === 'pos') { CFG.dock.posBy = Object.assign({}, CFG.dock.posBy, { [PAGE.type]: v }); saveCfg(); renderDock(); if (root) applyGeom(); return; }
      if (a === 'drop') { if (!ensurePanel()) return toast(t('dk_no_panel')); UI.min = !UI.min; saveUI(); applyGeom(); if (!UI.min) render(); renderDock(); return; }
      if (a === 'barH') { const L = [45, 62, 80]; CFG.barH = L[(L.indexOf(+CFG.barH) + 1) % L.length] || 62; saveCfg(); layoutBar(); return; }
      if (a === 'tdWho') { tdWhoClick(); return; }
      if (a === 'tdReview') { STATE.rvOpen = !STATE.rvOpen; renderDock(); return; }
      if (a === 'tdTot') { tdTotClick(); return; }
      if (a === 'size') { CFG.dock.scale = clamp(Math.round(((+CFG.dock.scale || 1.1) + (+v) * 0.1) * 10) / 10, 0.8, 1.8); if (root) CFG.zoom = Math.round(clamp(CFG.zoom + 0.1 * (+v), 0.5, 2.5) * 10) / 10; saveCfg(); placeDock(); if (root) applyZoom(); toast('A ' + Math.round((+CFG.dock.scale) * 100) + '%'); return; }
      if (a === 't12') { const on = v === '12'; if (on === !!CFG.time12) return; CFG.time12 = on; saveCfg(); if (on) time12Run(); else time12Undo(); renderDock(); if (root) render(); toast(on ? '12h' : '24h'); return; }
      if (a === 'min') { UI.dkMin = !UI.dkMin; saveUI(); renderDock(); return; }
      if (a === 'icon') { UI.dkIcon = true; saveUI(); dockIconApply(); return; }
      if (a === 'win') { window.open(FCLM + '/' + FULL_HASH, '_blank'); return; }
      if (a === 'open') { if (!ensurePanel()) return toast(t('dk_no_panel')); UI.min = !(root && !UI.min && b.classList.contains('on')) ? false : true; saveUI(); applyGeom(); if (!UI.min) render(); renderDock(); return; }
      if (a === 'rvg') { if (!ensurePanel()) return; UI.min = false; UI.tab = 'rates'; UI.ratesSub = 'goal'; saveUI(); applyGeom(); render(); return; }
      if (a === 'tot') return;
      if (a === 'noop') return;
      if (a === 'day') { shiftDays(+v); return; }
      if (a === 'tdHide') { CFG.td.hideOn = CFG.td.hideOn === false; saveCfg(); tdHideRows(); renderDock(); return; }
      if (a === 'tdTog') { CFG.td[v] = CFG.td[v] === false; saveCfg(); renderDock(); if (CFG.td[v]) { STATE.tdInfo = 0; tdRun(v); } else { document.querySelectorAll('.tcc-ei').forEach(x => x.remove()); STATE.tdInfo = 0; } return; }
      if (a === 'cfgLoad') { const r = parsePPRConfig(document); if (!r.n) return toast('⛔ ' + t('cfg_none') + (r.heads[0] ? ' — ' + r.heads[0] : ''));
        const o = { ts: Date.now(), data: r }; MEM['pprcfg_' + PAGE.wh] = o; store.set('c_pprcfg_' + PAGE.wh, o); DATA.cfgT = DATA.cfgT || {}; DATA.cfgT[PAGE.wh] = r;
        SRC['pprcfg_' + PAGE.wh] = { label: 'FCLM pprConfig (target rates) ' + PAGE.wh, url: location.href, ok: true, ts: Date.now(), ms: 0, err: '' }; store.set('src', SRC);
        toast('✔ ' + r.n + ' ' + t('rvg_targets') + ' · ' + PAGE.wh); if (root) render(); return; }
    });
    dock.addEventListener('change', e => { const el = e.target; if (el.getAttribute('data-dki') === 'hideMin') { CFG.td.hideMin = Math.max(0, parseInt(el.value, 10) || 0); saveCfg(); tdHideRows(); } });
    dock.addEventListener('keydown', e => { const el = e.target; if (e.key === 'Enter' && el.getAttribute('data-dki') === 'hideMin') { e.preventDefault(); el.blur(); } });
    dock.addEventListener('mousedown', e => {                    // drag the handle → floating, anywhere on the screen
      if (e.button !== 0 || (!e.target.closest('.dkh') && e.target.closest('button,input,select,textarea,a,label,[data-dk],[data-dki],.dkpop'))) return;   // v1.73: drag from any empty part of the bar
      const r = dock.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top; let moved = false;
      const mv = ev => { if (!moved && Math.abs(ev.clientX - e.clientX) + Math.abs(ev.clientY - e.clientY) < 5) return;
        if (!moved) { moved = true; if (dkPos() !== 'float') { CFG.dock.posBy = Object.assign({}, CFG.dock.posBy, { [PAGE.type]: 'float' }); saveCfg(); UI.dkx = r.left; UI.dky = r.top; renderDock(); } }
        UI.dkx = clamp(ev.clientX - ox, 0, window.innerWidth - 120); UI.dky = clamp(ev.clientY - oy, 0, window.innerHeight - 40); dock.style.left = UI.dkx + 'px'; dock.style.top = UI.dky + 'px'; };
      const up = () => { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); if (moved) saveUI(); };
      document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up); e.preventDefault();
    });
    window.addEventListener('resize', () => { if (dkPos() !== 'inline') placeDock(); if (root) applyGeom(); });
    // Path review popover closes when you click anywhere outside the toolbar
    document.addEventListener('mousedown', e => { if (STATE.rvOpen && !(e.target.closest && e.target.closest('#tcc-dock'))) { STATE.rvOpen = false; renderDock(); } }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && STATE.rvOpen) { STATE.rvOpen = false; renderDock(); } });
    // profile clicks inside the FCLM table (opens the dashboard only when needed)
    document.addEventListener('click', e => {
      const pr = e.target.closest && e.target.closest('.tcc-rowp'); if (pr) { e.preventDefault(); e.stopPropagation(); const id = pr.getAttribute('data-id');
        if (!panelHere()) { window.open(tdURL(PAGE.wh || CFG.site, id, { date: tdPageDate() || autoShift().date }), '_blank', 'noopener'); return; }
        if (!ensurePanel()) return; UI.min = false; saveUI(); applyGeom(); ACT.emp(id); }
    }, true);
    const go = () => { STATE.dkInfo = pageTableApply(); renderDock(); };
    go(); setTimeout(go, 1500); setTimeout(go, 4000);
    CFG.td.helpOpen = false;   // v1.31: TOT Helper removed — one tool only (⚡ TOT Quick Code on Time Details)
    if (PAGE.type === 'ppr') document.addEventListener('change', e => { if (e.target && e.target.type === 'checkbox' && !e.target.closest('#tcc-root,#tcc-dock')) setTimeout(pprHighlight, 300); }, true);
  }

  /* ---------- Time Details / employee page tools: hide short rows, edit history, path review, job level & tenure, TOT Quick Code */
  const tdDur = s => { const m = /(\d+):(\d{2})/.exec(String(s || '')); return m ? +m[1] + +m[2] / 60 : 0; };
  const fmtMin = m => { m = Math.round(m || 0); const h = Math.floor(m / 60); return h ? h + 'h ' + (m % 60) + 'm' : (m % 60) + 'm'; };
  function tdHideRows() {
    const on = CFG.td.hideOn !== false, lim = +CFG.td.hideMin || 0; let n = 0;
    document.querySelectorAll('table.ganttChart tr.direct').forEach(tr => { const v = parseInt((tr.querySelector('td:nth-child(4)') || {}).textContent, 10); const hide = on && !isNaN(v) && v < lim; tr.style.display = hide ? 'none' : ''; if (hide) n++; });
    STATE.tdHidden = n; return n;
  }
  function tdEmpId() { const q = new URLSearchParams(location.search); const v = q.get('employeeId'); if (v) return v; for (const dd of document.querySelectorAll('.employeeInfo dd')) { const x = clean(dd.textContent); if (/^\d{6,}$/.test(x)) return x; } return ''; }
  function tdLogin() { for (const dd of document.querySelectorAll('.employeeInfo dd,.empDetailCard dd')) { const x = clean([...dd.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join('')); if (x && /^[a-z][a-z0-9]{1,15}$/i.test(x) && !/^\d+$/.test(x)) return x; } return ''; }
  function infoList() { return document.querySelector('.employeeInfo dl,.empDetailCard dl,.list-side-by-side'); }
  function addInfo(label, val, after) {
    const dl = infoList(); if (!dl) return; if ([...dl.querySelectorAll('dt')].some(d => clean(d.textContent) === label)) return;
    const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = label; dd.innerHTML = val; dt.className = dd.className = 'tcc-ei';
    const ref = after && [...dl.querySelectorAll('dt')].find(d => new RegExp(after, 'i').test(d.textContent)); const at = ref && ref.nextElementSibling;
    if (at) { at.after(dt); dt.after(dd); } else { dl.appendChild(dt); dl.appendChild(dd); }
  }
  // v1.32: square badge photo with a colored frame (green = clocked in / on site, red = clocked out, grey = unknown) + manager photo
  function tdPhoto(state) {
    const card = document.querySelector('.empDetailCard,.employeeInfo') || document; let img = null, best = 0;
    const skipM = im => im.classList.contains('tcc-mgr') || !!im.closest('.tcc-mgrbox');
    card.querySelectorAll('img').forEach(im => { if (skipM(im)) return; const a = (im.naturalWidth || im.width || 0) * (im.naturalHeight || im.height || 0); if (/badgephoto|photo|employeeid=/i.test((im.src || '') + ' ' + im.className) && a >= best) { best = a; img = im; } });
    if (!img) card.querySelectorAll('img').forEach(im => { if (skipM(im)) return; const a = (im.width || 0) * (im.height || 0); if (a > best && a > 2500) { best = a; img = im; } });
    if (!img) return;
    const col = state === 'in' ? '#16a34a' : state === 'out' ? '#dc2626' : '#8a95a8';
    img.classList.add('tcc-sq'); img.style.setProperty('--tcc-ring', col);
    let p = img.parentElement; for (let k = 0; k < 3 && p && p !== card; k++, p = p.parentElement) p.classList.add('tcc-sqwrap');
    let lb = img.parentElement.querySelector('.tcc-ringlbl');
    if (!lb) { lb = document.createElement('span'); lb.className = 'tcc-ringlbl'; img.insertAdjacentElement('afterend', lb); }
    lb.style.setProperty('--tcc-ring', col); lb.textContent = state === 'in' ? '● ' + t('ei_in') : state === 'out' ? '● ' + t('ei_out') : '';
  }
  function tdMgrPhoto() {
    const dt = [...document.querySelectorAll('.employeeInfo dt,.empDetailCard dt')].find(d => /^\s*manager\s*$/i.test(d.textContent)); if (!dt) return;
    const dd = dt.nextElementSibling; if (!dd || document.querySelector('.tcc-mgrbox')) return;
    const a = dd.querySelector('a'), name = clean(dd.textContent);
    let mid = a && ((/employeeId=(\d+)/i.exec(a.getAttribute('href') || '') || [])[1]);
    if (!mid) { try { const wh = PAGE.wh || CFG.site, ro = (store.get('c_rost2_' + wh, null) || {}).data || DATA.roster || [], nm = norm(name.replace(',', ' '));
      const r = ro.find(e => norm(String(e.name || '').replace(',', ' ')) === nm) || ro.find(e => { const x = norm(String(e.name || '')); return nm.split(' ').every(w => x.includes(w)); }); if (r) mid = r.id; } catch (e) {} }
    if (!mid) return;
    const box = document.createElement('div'); box.className = 'tcc-mgrbox';
    box.innerHTML = `<img class="tcc-mgr" alt="" title="${esc(name)}" src="https://badgephotos.corp.amazon.com/?employeeid=${encodeURIComponent(mid)}"><span><small>${esc(t('ei_mgr'))}</small><b>${esc(name)}</b></span>`;
    box.querySelector('img').onerror = () => box.remove();
    const sq = document.querySelector('img.tcc-sq'), lbl = sq && sq.parentElement.querySelector('.tcc-ringlbl');
    if (sq) (lbl || sq).insertAdjacentElement('afterend', box); else dd.insertBefore(box, dd.firstChild);
  }
  async function tdInfo() {
    if (STATE.tdInfo) return; STATE.tdInfo = 1;
    const lg = tdLogin(), id = tdEmpId(), wh = PAGE.wh || CFG.site;
    const last = [...document.querySelectorAll('tr.clock-seg,tr[class*="clock"]')].pop();
    let st = '';
    if (last) { const inn = last.classList.contains('on-clock') || last.classList.contains('ClockPaid'); st = inn ? 'in' : 'out'; addInfo(t('ei_clock'), `<b style="color:${inn ? '#22c55e' : '#ef4444'}">${inn ? t('ei_in') : t('ei_out')}</b>`, 'Shift'); }
    try { tdPhoto(st); tdMgrPhoto(); setTimeout(() => { tdPhoto(st); tdMgrPhoto(); }, 1500); } catch (e) { console.warn('[TLC1 CC] photo', e); }
    if (lg) http('https://phonetool.amazon.com/users/' + encodeURIComponent(lg) + '.json', { forceGM: true }).then(r => { const j = JSON.parse(r.text); const lv = j.job_level > 1 ? j.job_level : /--/.test((document.querySelector('.empDetailCard .agency') || {}).textContent || '') ? 1 : 99; addInfo(t('ei_level'), esc(lv), 'Shift'); }).catch(() => {});
    if (lg) http('https://ekarulf.corp.amazon.com/cors/job-history/?login=' + encodeURIComponent(lg), { forceGM: true, headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' } }).then(r => {
      const jh = JSON.parse(r.text); if (!jh || !jh.length) return; const first = jh.map(j => new Date(j.start_date)).filter(d => !isNaN(d)).sort((a, b) => a - b)[0]; if (!first) return;
      const days = Math.floor((Date.now() - first) / 864e5), y = Math.floor(days / 365), mo = Math.floor((days % 365) / 30), d = days % 365 % 30;
      addInfo(t('ei_tenure'), [y ? y + ' ' + t('ei_y') : '', mo ? mo + ' ' + t('ei_m') : '', (!y && d) ? d + ' ' + t('ei_d') : ''].filter(Boolean).join(', ') || '0', 'Shift'); }).catch(() => {});
    if (id && wh) { const td = ymd(new Date()).replace(/\//g, '-');
      http(`https://sspot.iad.corp.amazon.com/api/sites/${wh}/associate-profiles?startDateTime=${td}T00%3A00%3A00&endDateTime=${td}T00%3A01%3A00&employeeIds=${id}`, { forceGM: true }).then(r => {
        const a = (((JSON.parse(r.text) || {})[id] || [])[0] || {}).associate; if (!a) throw 0;
        addInfo(t('ei_home'), esc(a.homeWorkGroup || 'N/A'), 'Shift'); addInfo(t('ei_cross'), esc(Array.isArray(a.crossTrainedWorkGroups) ? a.crossTrainedWorkGroups.join(', ') : (a.crossTrainedWorkGroups || '—')), t('ei_home'));
      }).catch(() => addInfo('SSpot', `<a href="https://midway-auth.amazon.com/login#midway" target="_blank" rel="noopener">${t('ei_midway')}</a>`, 'Shift')); }
  }
  function reviewHTML() {
    if (!document.querySelector('table.ganttChart')) return `<div class="rvh">📊 ${t('td_review')}</div><div class="rvr">${t('td_wait')}</div>`;
    let tot = 0, on = 0, off = 0, totk = 0, act = 0, idle = 0; const paths = {};
    document.querySelectorAll('tr.clock-seg').forEach(tr => { const m = tdDur((tr.querySelector('td.rightAlign') || {}).textContent); tot += m; if (tr.classList.contains('on-clock') || tr.classList.contains('paid')) on += m; else if (tr.classList.contains('off-clock') || tr.classList.contains('un-paid')) off += m; });
    document.querySelectorAll('tr.function-seg').forEach(tr => {
      const ti = clean((tr.querySelector('td') || {}).textContent), m = tdDur((tr.querySelector('td.rightAlign') || {}).textContent); if (!ti || !m) return;
      if (tr.classList.contains('timeOffTask') || /time off task/i.test(ti)) totk += m; else if (tr.classList.contains('indirect')) idle += m; else if (ti.includes('♦')) { const ps = ti.split('♦'); const pth = clean(ps[1] || ps[0]); paths[pth] = (paths[pth] || 0) + m; act += m; }
    });
    const K = (l, v, c) => `<div class="rvk"><div class="rvl">${l}</div><div class="rvv" ${c ? `style="color:${c}"` : ''}>${fmtMin(v)}</div></div>`;
    const P = Object.entries(paths).sort((x, y) => y[1] - x[1]);
    return `<div class="rvh">📊 ${t('td_review')} <span class="rvs">${esc(PAGE.wh)} · ${esc(tdLogin() || tdEmpId())} · ${t('td_close_h')}</span></div>
      <div class="rvg">${K(t('rv_total'), tot)}${K(t('rv_on'), on, '#16a34a')}${K(t('rv_off'), off)}${K(t('rv_tot'), totk, totk > 0 ? '#dc2626' : '')}${K(t('rv_active'), act, 'var(--tcc-ob,#1F6FFF)')}${K(t('rv_idle'), idle, '#d97706')}</div>
      <div class="rvp"><b>${t('rv_paths')}</b>${P.length ? P.map(([k, v]) => { const pc = act > 0 ? v / act * 100 : 0; return `<div class="rvr"><span>${esc(k)}</span><span class="rvbar"><i style="width:${pc.toFixed(1)}%"></i></span><span>${fmtMin(v)}</span><b>${pc.toFixed(1)}%</b></div>`; }).join('') : `<div class="rvr">${t('rv_none')}</div>`}</div>`;
  }
  // Edit history — returns number of edited segments matched (or null if nothing to do)
  async function tdWho() {
    const table = document.querySelector('table.ganttChart'); if (!table) return { err: t('td_wait') };
    if (table.classList.contains('tcc-we-done')) return { n: STATE.weN || 0 };
    const rows = [...table.querySelectorAll('tbody tr.function-seg.edited')]; if (!rows.length) { STATE.weN = 0; return { n: 0, none: true }; }
    const id = tdEmpId(); let wh = PAGE.wh;
    if (!wh) { const dd = [...document.querySelectorAll('.employeeInfo dd')].map(d => clean(d.textContent)).find(x => /^[A-Z]{3,4}\d\s/.test(x)); wh = dd ? dd.split(' ')[0] : CFG.site; }
    if (!id) return { err: 'Employee ID ?' };
    const q = new URLSearchParams(location.search), isPPA = /ppaTimeDetails/.test(location.pathname);
    const th = (table.querySelector('thead tr:first-child th') || {}).textContent || '', ds = th.match(/\d{4}\/\d{2}\/\d{2}/g) || [];
    const add1 = s => { const [y, m, d] = s.split('/').map(Number); return ymd(new Date(y, m - 1, d + 1)); };
    const sd0 = q.get('startDateDay') || q.get('startDateIntraday') || ds[0] || ((/(\d{4})-(\d{2})-(\d{2})/.exec(q.get('startTime') || '') || []).slice(1).join('/'));
    let url;
    if (isPPA) { if (!sd0) return { err: t('no_data') }; url = `${location.origin}/reports/audit/ppaTimeOnTask?reportFormat=HTML&warehouseId=${wh}&startDateDay=${encodeURIComponent(sd0)}&maxIntradayDays=7&spanType=Intraday&startDateIntraday=${encodeURIComponent(sd0)}&startHourIntraday=0&startMinuteIntraday=0&endDateIntraday=${encodeURIComponent(add1(sd0))}&endHourIntraday=0&endMinuteIntraday=0&employeeId=${id}`; }
    else { const s1 = ds[0] || sd0, s2 = ds.length > 1 ? ds[ds.length - 1] : (s1 ? add1(s1) : ''); if (!s1) return { err: t('no_data') }; url = `${location.origin}/reports/audit/timeOnTask?reportFormat=HTML&warehouseId=${wh}&startDate=${encodeURIComponent(s1)}&endDate=${encodeURIComponent(s2)}&employeeId=${id}`; }
    const audit = [];
    const doc = parseHTML((await http(url)).text), at = doc.getElementById('auditDetails');
    const trs = at ? [...at.querySelectorAll('tr')] : [...doc.querySelectorAll('table tr')].filter(r => { const x = r.querySelector('td a'); return x && /employeeId=/.test(x.getAttribute('href') || ''); });
    const nt = s => clean(s).replace(/\s+[A-Z]{2,4}$/, '');
    trs.forEach(r => { const c = r.querySelectorAll('td'); if (c.length < 9) return; const x = c[0].querySelector('a'); const eid = x ? ((/employeeId=(\d+)/.exec(x.getAttribute('href') || '') || [])[1] || clean(x.textContent)) : clean(c[0].textContent); if (eid !== id) return;
      audit.push({ s: nt(c[3].textContent), e: nt(c[4].textContent), prev: clean(c[5].textContent), by: clean((c[7].querySelector('a') || c[7]).textContent), at: nt(c[8].textContent) }); });
    const yr = (/(\d{4})\//.exec(th) || [])[1] || String(new Date().getFullYear());
    const np = s => { const m = /(\d{2})\/(\d{2})-(\d{2}:\d{2}:\d{2})/.exec(s || ''); return m ? `${yr}/${m[1]}/${m[2]} ${m[3]}` : clean(s); };
    const fb = x => /^\[(100|0)\]$/.test(clean(x)) ? 'BB / TOT' : (clean(x) || 'Original');
    const hr = [...table.querySelectorAll('thead tr')].find(r => r.querySelector('th[scope="col"]')) || table.querySelector('thead tr:last-child');
    if (hr) [t('we_by'), t('we_prev'), t('we_time')].forEach(h => { const x = document.createElement('th'); x.scope = 'col'; x.textContent = h; x.className = 'tcc-we'; hr.appendChild(x); });
    const f1 = table.querySelector('thead tr:first-child th[colspan]'); if (f1) f1.setAttribute('colspan', String((parseInt(f1.getAttribute('colspan'), 10) || 5) + 3));
    let n = 0;
    table.querySelectorAll('tbody tr').forEach(r => {
      const cells = [0, 1, 2].map(() => { const d = document.createElement('td'); d.className = 'tcc-we'; return d; });
      if (r.classList.contains('function-seg') && r.classList.contains('edited')) {
        const td = r.querySelectorAll('td'), st = np(td[1] && td[1].textContent), en = np(td[2] && td[2].textContent);
        let M = audit.filter(z => z.s === st); if (!M.length) M = audit.filter(z => z.e === en);
        M.sort((x, y) => x.at < y.at ? 1 : -1);
        if (M.length) { n++; cells[0].innerHTML = `<b>${esc(M[0].by)}</b>`; cells[1].textContent = fb(M[M.length - 1].prev); cells[2].textContent = M[0].at + (M.length > 1 ? ' (+' + (M.length - 1) + ')' : ''); cells[2].title = M.map(z => z.at + ' — ' + z.by + ' (' + fb(z.prev) + ')').join('\n'); r.classList.add('tcc-edited'); }
        else cells[0].textContent = '?';
      }
      cells.forEach(c => r.appendChild(c));
    });
    table.classList.add('tcc-we-done', 'tcc-we-on'); STATE.weN = n; return { n, rows: rows.length };
  }
  async function tdWhoClick() {
    const table = document.querySelector('table.ganttChart');
    if (table && table.classList.contains('tcc-we-done')) { table.classList.toggle('tcc-we-on'); renderDock(); return; }
    if (STATE.weBusy) return; STATE.weBusy = 1; toast('✍ ' + t('td_who') + '…');
    try { const r = await tdWho(); if (r.err) toast('⛔ ' + r.err); else if (r.none) toast(t('we_none')); else toast('✔ ' + t('td_who') + ': ' + r.n + ' / ' + r.rows); }
    catch (e) { toast('⛔ ' + t('td_who') + ': ' + e.message); console.warn('[TLC1 CC] who edited', e); }
    STATE.weBusy = 0; renderDock();
  }
  /* ---------- TOT Quick Code (v1.36, own engine) — code many time-off-task bars at once on FCLM Time Details ----------
   * Reads the bars FCLM draws on the page, lets you pick bars + process + function, and saves them one by one
   * through the same edit form FCLM uses when you click a bar. Lives in ONE panel under the time table. */
  const QC = { ready: false, bars: [], sel: new Set(), done: new Set(), fail: new Map(), busy: false, procs: [], funcs: [], proc: '', func: '', msg: '', mcls: '', onlyTot: false };
  const qcWin = () => (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window);
  const qcPPA = () => /ppa/i.test(location.pathname);
  function qcParse(oc) {
    const inner = String(oc).replace(/^\s*firePopup\s*\(/, '').replace(/\)\s*;?\s*$/, '').replace(/[\t\n]/g, ' ');
    try { const a = qcWin().Function('return [' + inner + ']')(); if (Array.isArray(a)) return a; } catch (e) {}
    const out = [], rx = /'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"|(-?\d+(?:\.\d+)?)|\b(true|false|null)\b/g; let m;
    while ((m = rx.exec(inner))) out.push(m[1] != null ? m[1].replace(/\\(.)/g, '$1') : m[2] != null ? m[2].replace(/\\(.)/g, '$1') : m[3] != null ? +m[3] : m[4] === 'true' ? true : m[4] === 'false' ? false : null);
    return out;
  }
  function qcRead(doc) {
    const out = [];
    (doc || document).querySelectorAll('.editable').forEach(ed => {
      const p = ed.parentNode; if (!p || !p.getAttribute || /example/.test(ed.className)) return;
      const oc = p.getAttribute('onclick') || ''; if (!/^\s*firePopup/.test(oc)) return;
      const a = qcParse(oc); if (!a || a.length < 4) return;
      out.push({ a, start: a[1], end: a[3] || '', ds: a[0] || a[1], de: a[2] || a[3] || '', proc: a[4] || '', func: a[5] || '', edited: /edited/.test(((p.parentElement || {}).className) || ''),
        tot: String(a[4] || '').toLowerCase().trim() === 'time off task' });
    });
    return out;
  }
  const qcMin = b => { const s = new Date(b.start), e = b.end ? new Date(b.end) : new Date(); const m = (e - s) / 60000; return isNaN(m) ? 0 : Math.max(0, m); };
  const qcT = s => { if (!s) return t('qc_now'); const d = new Date(s); return isNaN(d) ? String(s).slice(0, 16) : tm(d); };
  const qcD = s => { const d = new Date(s); return isNaN(d) ? '' : pad(d.getDate()) + '/' + pad(d.getMonth() + 1); };
  function qcBreak(b) {
    const s = new Date(b.start), e = b.end ? new Date(b.end) : new Date(); if (isNaN(s)) return '';
    const md = d => d.getHours() * 60 + d.getMinutes(); let bs = md(s), be = md(e); if (be <= bs) be += 1440;
    for (const k of ['day', 'night']) for (const [x, y] of ((CFG.shifts[k] || {}).breaks || [])) {
      let a1 = hm2m(x), a2 = hm2m(y); if (a2 <= a1) a2 += 1440;
      for (const off of [0, 1440]) if (bs < a2 + off && be > a1 + off) return x;
    }
    return '';
  }
  function qcMsg(m, c) { QC.msg = m; QC.mcls = c || ''; const el = document.getElementById('tcc-qcmsg'); if (el) { el.textContent = m; el.className = 'qcm ' + (c || ''); } }
  function qcLoadFuncs(cb) {
    const P = qcWin(), lbl = (QC.procs.find(p => p.v === QC.proc) || {}).l;
    QC.funcs = []; if (!QC.proc || QC.proc === '-1') return cb();
    if (qcPPA()) { try { QC.funcs = (((P.processes || {})[lbl] || {}).attributes.job_role || []).slice().sort().map(x => ({ v: x, l: x })); } catch (e) {} return cb(); }
    try {
      P.jediClient.getAllNonDirectLaborFunctionsForLaborProcessId({ ServiceName: 'FCLMJobEntryDomainInformationService', data: { warehouseId: P.command.warehouseId, processId: QC.proc }, Method: 'GetAllNonDirectLaborFunctionsForLaborProcessId',
        success: r => { QC.funcs = ((r && r.laborFunctions) || []).slice().sort((x, y) => x.laborFunctionName > y.laborFunctionName ? 1 : -1).map(f => ({ v: String(f.laborFunctionId), l: f.laborFunctionName })); cb(); } });
    } catch (e) { qcMsg('⛔ ' + e.message, 'err'); cb(); }
  }
  const qcMemKey = () => 'qcMem';
  function qcRemember() { const id = tdEmpId(); if (!id) return; const m = store.get(qcMemKey(), {}); m[id] = { proc: QC.proc, func: QC.func, ts: Date.now() }; const ks = Object.keys(m); if (ks.length > 250) ks.sort((a, b) => m[a].ts - m[b].ts).slice(0, ks.length - 250).forEach(k => delete m[k]); store.set(qcMemKey(), m); store.set('qcLast', { proc: QC.proc, func: QC.func }); }
  function qcInit() {
    QC.bars = qcRead(); QC.sel.clear(); QC.done.clear(); QC.fail.clear();
    QC.procs = [...((document.getElementById('newLaborProcessId') || {}).options || [])].filter(o => o.value !== '' && o.value !== '-1').map(o => ({ v: String(o.value), l: clean(o.text) }));
    const mem = (store.get(qcMemKey(), {}) || {})[tdEmpId()] || store.get('qcLast', null) || {};
    QC.proc = mem.proc && QC.procs.some(p => p.v === String(mem.proc)) ? String(mem.proc) : ''; QC.func = mem.func ? String(mem.func) : '';
    QC.ready = true; qcRender(); qcLoadFuncs(() => { if (!QC.funcs.some(f => f.v === QC.func)) QC.func = ''; qcRender(); });
  }
  function qcStats() {
    let tot = 0, totN = 0, coded = 0, all = 0, selM = 0;
    QC.bars.forEach((b, i) => { const m = qcMin(b); all += m; if (QC.done.has(i)) coded += m; else if (b.tot) { tot += m; totN++; } if (QC.sel.has(i)) selM += m; });
    return { tot, totN, coded, all, selM, selN: QC.sel.size };
  }
  function qcRender() {
    const box = document.getElementById('tcc-totbody'); if (!box || !QC.ready) return;
    const S = qcStats(), mx = Math.max(1, ...QC.bars.map(qcMin)), pc = S.all ? Math.round((S.all - S.tot) / S.all * 100) : 100;
    const opt = (arr, v, ph) => `<option value="">${esc(ph)}</option>` + arr.map(o => `<option value="${esc(o.v)}"${o.v === v ? ' selected' : ''}>${esc(o.l)}</option>`).join('');
    const rows = QC.bars.map((b, i) => ({ b, i })).filter(({ b, i }) => !QC.onlyTot || b.tot || QC.done.has(i)).map(({ b, i }) => {
      const m = qcMin(b), dn = QC.done.has(i), fl = QC.fail.get(i), brk = qcBreak(b), st = dn ? 'ok' : fl ? 'bad' : b.tot ? 'tot' : '';
      return `<label class="qcr ${st} ${QC.sel.has(i) ? 'sel' : ''}"><input type="checkbox" data-qcb="${i}"${QC.sel.has(i) ? ' checked' : ''}${dn || QC.busy ? ' disabled' : ''}>
        <span class="qct"><b>${esc(qcT(b.start))}</b> → <b>${esc(qcT(b.end))}</b><small>${esc(qcD(b.start))}</small></span>
        <span class="qcbar"><i style="width:${Math.max(3, m / mx * 100).toFixed(0)}%"></i><em>${Math.round(m)}m</em></span>
        <span class="qcc">${b.proc ? `${esc(b.proc)}<small>${esc(b.func || '')}</small>` : `<span class="mut">—</span>`}</span>
        <span class="qcf">${dn ? `<span class="qtag ok">✔ ${t('qc_done')}</span>` : ''}${fl ? `<span class="qtag bad" title="${esc(fl)}">✖ ${esc(String(fl).slice(0, 40))}</span>` : ''}${!dn && b.tot ? `<span class="qtag tot">TOT</span>` : ''}${brk ? `<span class="qtag brk">☕ ${esc(brk)}</span>` : ''}</span></label>`; }).join('');
    box.innerHTML = `<div class="qck">
        <div class="qkp ${S.tot > 0 ? 'bad' : 'ok'}"><span>${t('qc_left')}</span><b>${Math.round(S.tot)}m</b><small>${S.totN} ${t('qc_bars')}</small></div>
        <div class="qkp ok"><span>${t('qc_coded')}</span><b>${Math.round(S.coded)}m</b><small>${QC.done.size} ${t('qc_bars')}</small></div>
        <div class="qkp"><span>${t('qc_selected')}</span><b>${Math.round(S.selM)}m</b><small>${S.selN} ${t('qc_bars')}</small></div>
        <div class="qkp wide"><span>${t('qc_clean')} ${pc}%</span><div class="qprog"><i style="width:${pc}%"></i></div><small>${QC.bars.length} ${t('qc_bars')} · ${Math.round(S.all)}m</small></div></div>
      <div class="qca"><button data-qc="tot">◆ ${t('qc_sel_tot')} (${QC.bars.filter((b, i) => b.tot && !QC.done.has(i)).length})</button><button data-qc="all">${t('qc_sel_all')}</button><button data-qc="none">${t('qc_clear')}</button>
        <button data-qc="only" class="${QC.onlyTot ? 'on' : ''}">${t('qc_only_tot')}</button><span style="flex:1"></span><button data-qc="eos" class="${S.tot > 0 ? '' : 'on'}" title="${esc(t('qc_eos_h'))}">📸 ${t('qc_eos')}${QC.logged ? ' ✔' : ''}</button><button data-qc="reload" title="${esc(t('qc_reload_h'))}">⟳ ${t('qc_reload')}</button></div>
      <div class="qcl">${rows || `<div class="qce">✔ ${t('qc_empty')}</div>`}</div>
      <div class="qcx"><label><span>${t('qc_proc')}</span><select data-qcs="proc"${QC.busy ? ' disabled' : ''}>${opt(QC.procs, QC.proc, t('qc_pick_proc'))}</select></label>
        <label><span>${t('qc_func')}</span><select data-qcs="func"${QC.busy || !QC.proc ? ' disabled' : ''}>${opt(QC.funcs, QC.func, QC.proc && !QC.funcs.length ? t('qc_loading') : t('qc_pick_func'))}</select></label>
        <button data-qc="prev" title="${esc(t('qc_prev_h'))}">↺ ${t('qc_prev')}</button>
        <button data-qc="go" class="qgo"${QC.busy || !S.selN ? ' disabled' : ''}>${QC.busy ? '⏳ ' + t('qc_sending') : '✔ ' + t('qc_submit') + ' (' + S.selN + ')'}</button></div>
      <div id="tcc-qcmsg" class="qcm ${QC.mcls}">${esc(QC.msg || t('qc_hint'))}</div>`;
    totSum();
  }
  function qcCheck(r, b, ppa) {
    if (ppa) {
      const loc = ts => { const d = new Date(ts), o = d.getTimezoneOffset(), l = new Date(d.getTime() - o * 60000), h = String(Math.abs(Math.floor(o / 60))).padStart(2, '0'), mm = String(Math.abs(o % 60)).padStart(2, '0'); return l.toISOString().slice(0, -5) + '.' + String(l.getMilliseconds()).padStart(3, '0') + (o < 0 ? '+' : '-') + h + mm; };
      if (r && typeof r === 'object' && r.errors == null) { try { if (loc(r.laborFuncStartTime) !== b.start || loc(r.laborFuncEndTime) !== b.end) return true; } catch (e) {} return true; }
      return (r && r.errors) ? String(r.errors) : t('qc_unknown');
    }
    if (r && typeof r === 'object') return r.errors == null ? true : String(r.errors);
    const doc = new DOMParser().parseFromString(String(r || ''), 'text/html'), same = qcRead(doc).some(x => x.a.length === b.a.length && x.a.every((v, k) => v === b.a[k]));
    if (same) return true;
    const m = /<div class=" error-message message">([\s\S]*?)<\/div>/.exec(String(r || ''));
    return m ? clean(m[1]).split(' ').slice(1).join(' ') || t('qc_unknown') : t('qc_nomatch');
  }
  function qcSubmit() {
    if (QC.busy) return;
    const list = QC.bars.map((b, i) => i).filter(i => QC.sel.has(i) && !QC.done.has(i));
    if (!list.length) return qcMsg(t('qc_none_sel'), 'err');
    if (!QC.proc || !QC.func) return qcMsg(t('qc_pick'), 'err');
    const P = qcWin(), J = P.jQuery || P.$; if (!J || !J.ajax) return qcMsg('⛔ ' + t('qc_nojq'), 'err');
    const g = id => (document.getElementById(id) || {}).value || '', enc = encodeURIComponent, ppa = qcPPA();
    const base = ['startDate', 'startHour', 'startMinute', 'endDate', 'endHour', 'endMinute'].map(k => k + '=' + enc(g(k))).join('&') + '&employeeId=' + enc(g('employeeId'));
    const wh = g('warehouseId'), pl = (QC.procs.find(p => p.v === QC.proc) || {}).l || '', fl = (QC.funcs.find(f => f.v === QC.func) || {}).l || QC.func;
    QC.busy = true; let k = 0, ok = 0, mins = 0; qcRender();
    const next = () => {
      if (k >= list.length) {
        QC.busy = false; const bad = list.length - ok; if (ok) qcRemember();
        qcMsg(bad ? `⚠ ${ok} ${t('qc_ok_n')} · ${bad} ${t('qc_bad_n')}` : `✔ ${ok}/${list.length} ${t('qc_ok_n')} · ${Math.round(mins)}m`, bad ? 'err' : 'ok'); qcRender(); renderDock(); return;
      }
      const i = list[k], b = QC.bars[i]; qcMsg(`⏳ ${t('qc_sending')} ${k + 1}/${list.length}…`, 'info');
      const body = ppa
        ? base + '&oldWarehouseId=' + enc(wh) + '&laborFuncStartTime=' + enc(b.start) + '&laborFuncEndTime=' + enc(b.end) + '&warehouseId=' + enc(wh) + '&newLaborProcessId=' + enc(QC.proc) + '&newJobRole=' + String(QC.func).replace(/ /g, '+') + '&previousLaborProcess=' + enc(b.proc) + '&previousJobRole=' + enc(b.func)
        : base + '&warehouseId=' + enc(wh) + '&laborFuncStartTime=' + enc(b.start) + '&laborFuncEndTime=' + enc(b.end) + '&newLaborProcessId=' + enc(QC.proc) + '&newLaborFunctionId=' + enc(QC.func);
      const done = res => { if (res === true) { ok++; mins += qcMin(b); QC.done.add(i); QC.sel.delete(i); QC.fail.delete(i); b.proc = pl; b.func = fl; b.tot = false; } else QC.fail.set(i, res); k++; qcRender(); setTimeout(next, 150); };
      J.ajax({ type: 'POST', url: ppa ? '/ajax//employee/updatePPATimeSegment' : location.href, data: body, timeout: 15000,
        success: r => done(qcCheck(r, b, ppa)), error: (x, s) => done('HTTP ' + ((x && x.status) || s || '?')) });
    };
    next();
  }
  function qcBind(box) {
    if (box._qc) return; box._qc = 1;
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-qc]'); if (!b || b.disabled) return; e.preventDefault(); const a = b.getAttribute('data-qc');
      if (a === 'tot') { QC.bars.forEach((x, i) => { if (x.tot && !QC.done.has(i)) QC.sel.add(i); }); }
      else if (a === 'all') { QC.bars.forEach((x, i) => { if (!QC.done.has(i)) QC.sel.add(i); }); }
      else if (a === 'none') QC.sel.clear();
      else if (a === 'only') QC.onlyTot = !QC.onlyTot;
      else if (a === 'reload') { location.reload(); return; }
      else if (a === 'eos') { const S = qcStats(), id = tdEmpId(); if (!id) { qcMsg('⛔ ID?', 'err'); return; }
        if (S.tot > 0 && !window.confirm(t('qc_eos_pending', { m: Math.round(S.tot) }))) return;
        let name = ''; try { const c = store.get('c_rost2_' + (PAGE.wh || CFG.site), null), rr = c && c.data && c.data.find(x => x.id === id); name = rr ? rr.name : ''; } catch (e) {}
        if (!name) { const h = document.querySelector('.employeeInfo h2,.empDetailCard h2,.employeeInfo .name,h1'); name = h ? clean(h.textContent) : id; }
        const r = totLogAdd({ id, login: tdLogin(), name, coded: S.coded, left: S.tot, bars: QC.done.size }); QC.logged = true;
        qcMsg('📸 ' + t('qc_eos_ok', { n: r.n }), 'ok'); }
      else if (a === 'go') { qcSubmit(); return; }
      else if (a === 'prev') { const last = [...QC.bars].reverse().find(x => x.edited && x.proc); if (!last) { qcMsg(t('qc_noprev'), 'err'); return; }
        const p = QC.procs.find(o => o.l === last.proc); if (!p) { qcMsg(t('qc_noprev'), 'err'); return; } QC.proc = p.v; QC.func = '';
        qcLoadFuncs(() => { const f = QC.funcs.find(o => o.l === last.func || o.v === last.func); QC.func = f ? f.v : ''; qcMsg('↺ ' + last.proc + ' › ' + (last.func || ''), 'info'); qcRender(); }); qcRender(); return; }
      qcRender();
    });
    box.addEventListener('change', e => {
      const el = e.target;
      if (el.hasAttribute('data-qcb')) { const i = +el.getAttribute('data-qcb'); if (el.checked) QC.sel.add(i); else QC.sel.delete(i); qcRender(); return; }
      const s = el.getAttribute('data-qcs'); if (s === 'proc') { QC.proc = el.value; QC.func = ''; qcRender(); qcLoadFuncs(() => qcRender()); } else if (s === 'func') { QC.func = el.value; qcRender(); }
    });
    document.addEventListener('keydown', e => { if (totOpen() && e.ctrlKey && e.key === 'Enter') { e.preventDefault(); qcSubmit(); } });
  }
  function totWrap(create) {
    let w = document.getElementById('tcc-totwrap'); if (w || !create) return w;
    w = document.createElement('div'); w.id = 'tcc-totwrap'; w.style.display = 'none';
    w.innerHTML = `<div class="tqh"><span class="tqt">⚡ ${t('td_tot')}</span><span class="tqs" id="tcc-totsum"></span><span style="flex:1"></span>
      <button data-tq="min" title="${esc(t('minimize'))}">—</button><button data-tq="x" title="${esc(t('close'))}">✕</button></div><div id="tcc-totbody"></div>`;
    w.addEventListener('click', e => { const b = e.target.closest('[data-tq]'); if (!b) return; e.preventDefault(); e.stopPropagation();
      const a = b.getAttribute('data-tq');
      if (a === 'min') { const m = !w.classList.contains('mini'); w.classList.toggle('mini', m); b.textContent = m ? '▢' : '—'; CFG.td.totMini = m; saveCfg(); return; }
      if (a === 'x') { w.style.display = 'none'; CFG.td.totOpen = false; saveCfg(); renderDock(); } });
    w.querySelector('.tqh').addEventListener('dblclick', e => { if (!e.target.closest('button')) w.querySelector('[data-tq=min]').click(); });
    const g = document.querySelector('table.ganttChart');
    if (g) g.insertAdjacentElement('afterend', w); else document.body.appendChild(w);
    if (CFG.td.totMini) { w.classList.add('mini'); w.querySelector('[data-tq=min]').textContent = '▢'; }
    qcBind(w.querySelector('#tcc-totbody'));
    return w;
  }
  function tdTotBatch() {
    totWrap(true); if (QC.ready) return { ok: true };
    if (document.querySelector('.tot-root')) return { err: t('tot_old') };
    if (!document.getElementById('newLaborProcessId')) return { err: t('tot_need') };
    try { qcInit(); } catch (e) { console.warn('[TLC1 CC] quick code', e); return { err: e.message }; }
    return { ok: true };
  }
  function totSum() { const s = document.getElementById('tcc-totsum'); if (!s || !QC.ready) return; const S = qcStats(); s.textContent = `${Math.round(S.tot)}m TOT · ${S.totN} ${t('qc_bars')}`; }
  const totOpen = () => { const w = totWrap(false); return !!(w && w.style.display !== 'none'); };
  function tdTotClick() {
    const w = totWrap(true);
    if (totOpen()) { w.style.display = 'none'; CFG.td.totOpen = false; saveCfg(); renderDock(); return; }
    const g = document.querySelector('table.ganttChart'); if (g && w.previousElementSibling !== g) g.insertAdjacentElement('afterend', w);
    w.classList.toggle('th-light', isLight());
    const r = tdTotBatch(); if (r.err) { toast('⛔ ' + t('td_tot') + ': ' + r.err); renderDock(); return; }
    w.style.display = ''; CFG.td.totOpen = true; saveCfg(); renderDock();
    try { w.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
  }
  function tdRun(k) {
    try {
      if (!k || k === 'hide') tdHideRows();
      if ((!k || k === 'info') && CFG.td.info !== false && (document.querySelector('.employeeInfo,.empDetailCard'))) tdInfo();
      if ((!k || k === 'who') && CFG.td.who !== false && PAGE.type === 'td' && document.querySelector('table.ganttChart') && !STATE.weAuto) { STATE.weAuto = 1; tdWho().then(() => renderDock()).catch(e => console.warn('[TLC1 CC] who edited', e)); }
      if ((!k || k === 'totBatch') && CFG.td.totOpen && PAGE.type === 'td' && document.querySelector('table.ganttChart') && !STATE.totAuto) { STATE.totAuto = 1; tdTotClick(); }
    } catch (e) { console.warn('[TLC1 CC] time details tools', e); }
  }
  // wait for the FCLM time table (it can load after the page), then run the tools
  function tdWhenReady() {
    let n = 0; const go = () => { n++; const ready = !!document.querySelector('table.ganttChart'); if (ready || n > 40) { tdRun(); renderDock(); } else setTimeout(go, 400); };
    go();
  }

  function pageToolsCSS() {
    if (document.getElementById('tcc-dock-css')) return;
    const s = document.createElement('style'); s.id = 'tcc-dock-css';
    s.textContent = `#tcc-dkicon{position:fixed;z-index:2147483003;right:14px;top:10px;width:44px;height:44px;border-radius:10px;display:none;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;user-select:none;background:linear-gradient(135deg,var(--tcc-ibs,#F26B00) 0 50%,var(--tcc-obs,#1F6FFF) 50% 100%);color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.4);border:2px solid rgba(255,255,255,.85);font:800 13px/1 'Segoe UI',Arial,sans-serif;transition:transform .12s}
#tcc-dkicon:hover{transform:scale(1.08)}#tcc-dkicon .dki-t{font-size:14px;text-shadow:0 1px 2px rgba(0,0,0,.5)}#tcc-dkicon .dki-n{font-size:8px;opacity:.95;margin-top:2px;text-shadow:0 1px 2px rgba(0,0,0,.6)}#tcc-dkicon .dki-b{position:absolute;right:-7px;top:-7px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#ffd60a;color:#111;font:800 10px/18px 'Segoe UI',Arial;text-align:center}#tcc-dkicon .dki-b.r{background:#ff453a;color:#fff}
#tcc-dock .dkico{font-weight:900}
#tcc-dock{z-index:2147482990;display:flex;flex-direction:column;gap:.35em;padding:.45em .6em .55em;border-radius:12px;box-sizing:border-box;
 background:#1b202b;color:#e6ebf3;border:1px solid #2a3242;box-shadow:0 8px 26px rgba(0,0,0,.35),0 0 0 1px rgba(255,255,255,.02);font:600 12.5px/1.25 "Amazon Ember","Segoe UI",Roboto,Arial,sans-serif;text-align:left}
#tcc-dock.dk-inline{position:relative;margin:.55em 0 .7em;width:100%;max-width:100%}
#tcc-dock.dk-float{position:fixed;width:max-content;max-width:calc(100vw - 16px)}
#tcc-dock.dk-top{position:fixed;top:0;left:0;right:0;border-radius:0 0 12px 12px}
#tcc-dock.dk-panel{position:static!important;width:auto!important;max-width:none!important;margin:0!important;border-radius:0!important;box-shadow:none!important;z-index:auto!important;flex:0 0 auto;flex-direction:row;flex-wrap:wrap;align-items:center;gap:.35em;padding:.3em .6em!important;border-left:0!important;border-right:0!important;border-top:0!important}
#tcc-dock.dk-panel .dkt,#tcc-dock.dk-panel .dkr{display:contents}#tcc-dock.dk-panel .dksp{display:none}
#tcc-dock.dk-panel .dkh,#tcc-dock.dk-panel [data-dk=size],#tcc-dock.dk-panel [data-dk=pos],#tcc-dock.dk-panel [data-dk=min],#tcc-dock.dk-panel [data-dk=icon],#tcc-dock.dk-panel [data-dk=drop],#tcc-dock.dk-panel [data-dk=barH],#tcc-dock.dk-panel [data-dk=open],#tcc-dock.dk-panel .dkkp,#tcc-dock.dk-panel [data-dk=updInstall],#tcc-dock.dk-panel [data-dk=updCheck]{display:none!important}
#tcc-root.hide #tcc-dock{display:none!important}
#tcc-root.pin-in{position:relative!important;inset:auto!important;width:auto!important;max-width:100%!important;margin:.5em 0!important;z-index:5!important;resize:none!important}
#tcc-root.pin-top,#tcc-root.pin-bot{position:fixed!important;left:0!important;right:0!important;width:auto!important;border-radius:0!important;resize:none!important}
#tcc-root.pin-top{top:0!important;bottom:auto!important}#tcc-root.pin-bot{bottom:0!important;top:auto!important}
#tcc-root .tcc-pos{display:inline-flex;gap:2px;margin:0 .15em;padding:1px;border-radius:7px;background:rgba(127,127,127,.12)}#tcc-root .tcc-pos button{padding:.2em .36em}
#tcc-dock.dk-bottom{position:fixed;bottom:0;left:0;right:0;border-radius:12px 12px 0 0}
#tcc-dock.dk-top,#tcc-dock.dk-bottom{flex-direction:row;flex-wrap:nowrap;align-items:center;gap:.4em;padding:.35em .6em;overflow-x:auto;overflow-y:visible;white-space:nowrap;scrollbar-width:thin}
#tcc-dock.dk-top .dkt,#tcc-dock.dk-top .dkr,#tcc-dock.dk-bottom .dkt,#tcc-dock.dk-bottom .dkr{display:contents}
#tcc-dock.dk-top .dksp,#tcc-dock.dk-bottom .dksp{display:none}#tcc-dock.dk-top .dkctl,#tcc-dock.dk-bottom .dkctl{order:99;margin-left:auto;padding-left:.5em}
#tcc-dock.dk-top .dkg,#tcc-dock.dk-bottom .dkg{flex-wrap:nowrap;flex:0 0 auto}#tcc-dock.dk-top .dkkp,#tcc-dock.dk-bottom .dkkp{flex:0 0 auto}
#tcc-dock.dk-top button,#tcc-dock.dk-bottom button{padding:.32em .65em;min-height:2.05em}#tcc-dock.dk-top .dkh,#tcc-dock.dk-bottom .dkh{flex:0 0 auto}

/* v1.26 fit: no side scrolling */
#tcc-root .tcc-head{overflow:hidden!important}#tcc-root .tcc-head>*{min-width:0}#tcc-root .tcc-hk{overflow:hidden}
#tcc-root .tcc-head .tcc-act button{padding:.22em .38em}#tcc-root .tcc-brand .by{font-size:.62em!important;opacity:.7;display:inline!important}
#tcc-root .tcc-head.fit1 #tcc-upd,#tcc-root .tcc-head.fit1 [data-act=openWin],#tcc-root .tcc-head.fit1 [data-act=openTab]{display:none!important}
#tcc-root .tcc-head.fit2 .tcc-brand .by,#tcc-root .tcc-head.fit2 [data-act=zoom],#tcc-root .tcc-head.fit2 [data-act=tvOpen],#tcc-root .tcc-head.fit2 [data-act=simple]{display:none!important}
#tcc-root .tcc-head.fit3 .tcc-hk .tag.mut,#tcc-root .tcc-head.fit3 [data-act=linksPop]{display:none!important}
#tcc-dock.dk-top,#tcc-dock.dk-bottom{overflow:hidden!important}
#tcc-dock.fit1 .dkti,#tcc-dock.fit1 .dkh b{display:none}#tcc-dock.fit2 .dkctl [data-dk=size],#tcc-dock.fit2 .dkctl [data-dk=barH],#tcc-dock.fit2 .dkk i{display:none}
#tcc-dock.fit3 .dkctl [data-dk=pos]:not(.on),#tcc-dock.fit3 .dkkp .dkk:nth-child(n+4){display:none}
#tcc-dock .updic,#tcc-root .updic{display:inline-flex!important;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:.12em .42em!important;min-height:0!important;line-height:1!important;border-radius:8px!important;margin:0 .15em}
#tcc-dock .updic .uI,#tcc-root .updic .uI{font-size:1.05em;line-height:1}#tcc-dock .updic small,#tcc-root .updic small{font-size:.58em;font-weight:700;opacity:.85;line-height:1.1;font-family:Consolas,monospace;letter-spacing:0}
#tcc-dock .updic.new,#tcc-root .updic.new{background:#16a34a!important;border-color:#16a34a!important;color:#fff!important;animation:tccblink 1s ease-in-out infinite}
@keyframes tccblink{0%,100%{box-shadow:0 0 0 0 rgba(22,163,74,.9);opacity:1}50%{box-shadow:0 0 0 5px rgba(22,163,74,0);opacity:.55}}
#tcc-dock .dkh.dkn{cursor:grab}
#tcc-dock .dknow{color:#22c55e;font-size:.8em;margin-left:.15em}#tcc-dock button.on .dknow{color:#065f46}
#tcc-dock::before{content:'';position:absolute;left:10px;right:10px;top:0;height:3px;border-radius:2px;background:linear-gradient(90deg,var(--tcc-ib,#F26B00) 0 49%,var(--tcc-ob,#1F6FFF) 51% 100%);opacity:1}
#tcc-dock .dkt,#tcc-dock .dkr{display:flex;flex-wrap:wrap;align-items:center;gap:.4em}#tcc-dock .dksp{flex:1}
#tcc-dock .dkh{cursor:grab;padding:0 .3em;white-space:nowrap;user-select:none;color:#5aa0ff;text-transform:uppercase;letter-spacing:.04em}#tcc-dock .dkh b{color:#fff}
#tcc-dock .dkg{display:inline-flex;flex-wrap:wrap;gap:.3em;align-items:center;padding-left:.5em;border-left:1px solid rgba(127,127,127,.3)}#tcc-dock .dk0{border-left:0;padding-left:0}
#tcc-dock .dkctl{display:inline-flex;gap:.2em;align-items:center}
#tcc-dock button,#tcc-dock input{font:inherit;font-weight:700;color:inherit;background:#171d29;border:2px solid #2f394b;border-radius:9px;padding:.42em .85em;margin:0;cursor:pointer;line-height:1.2;min-height:2.25em;height:auto;box-shadow:none;transition:background .08s,border-color .08s}
#tcc-dock button.sm{padding:.25em .55em;min-height:1.9em;font-size:.92em}
#tcc-dock input{cursor:text;font-weight:600;min-height:2.25em;padding:.3em .45em}#tcc-dock button:hover{background:#222a39;border-color:#3b475c}
#tcc-dock button.on,#tcc-dock button.on:hover{background:#ff9f0a;border-color:#ff9f0a;color:#111;box-shadow:none}
#tcc-dock button:active{background:#ffb340!important;border-color:#ffb340!important;color:#111!important}
#tcc-dock .seg{display:inline-flex}#tcc-dock .seg button{border-radius:0;margin-left:-2px}#tcc-dock .seg button:first-child{border-radius:9px 0 0 9px;margin-left:0}#tcc-dock .seg button:last-child{border-radius:0 9px 9px 0}
#tcc-dock.th-light{background:#ffffff;color:#0f172a;border-color:rgba(15,23,42,.16);box-shadow:0 8px 24px rgba(15,23,42,.16)}#tcc-dock.th-light .dkh b{color:#0f172a}#tcc-dock.th-light .dkh{color:#2563eb}
#tcc-dock.th-light button,#tcc-dock.th-light input{background:#f1f5f9;border-color:#cbd5e1}#tcc-dock.th-light button:hover{background:#e2e8f0}
#tcc-dock.th-light button.on,#tcc-dock.th-light button.on:hover{background:#0f172a;border-color:#0f172a;color:#fff;box-shadow:none}
.tcc-rowp{cursor:pointer;margin-right:.3em;font-size:.95em}
#tcc-totwrap{--q0:#11161f;--q1:#171d29;--q2:#1f2736;--qt:#e6ebf3;--qm:#8a95a8;--ql:#283143;position:relative;display:block;margin:12px 0 18px;max-width:1100px;background:var(--q0);color:var(--qt);border:1px solid var(--ql);border-left:5px solid var(--tcc-obs,#1F6FFF);border-radius:12px;box-shadow:0 10px 28px rgba(0,0,0,.28);overflow:hidden;font:13px/1.35 "Amazon Ember","Segoe UI",Roboto,Arial,sans-serif;text-align:left;clear:both}
#tcc-totwrap.th-light{--q0:#ffffff;--q1:#f1f4f8;--q2:#e3e8ef;--qt:#0f172a;--qm:#5b6476;--ql:#d3dae4;box-shadow:0 6px 18px rgba(15,23,42,.12)}
#tcc-totwrap .tqh{display:flex;align-items:center;gap:.6em;padding:.55em .9em;background:#1b202b;color:#fff;cursor:pointer;user-select:none;position:relative}
#tcc-totwrap .tqh::before{content:'';position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,var(--tcc-ibs,#F26B00) 0 50%,var(--tcc-obs,#1F6FFF) 50% 100%)}
#tcc-totwrap .tqt{font-weight:800;letter-spacing:.04em;text-transform:uppercase}#tcc-totwrap .tqs{color:#ffb340;font-weight:800;font-family:Consolas,"Cascadia Mono",monospace}
#tcc-totwrap .tqh button{background:#171d29;color:#fff;border:2px solid #2f394b;border-radius:8px;padding:.15em .6em;font-weight:800;cursor:pointer}
#tcc-totwrap.mini #tcc-totbody{display:none}
#tcc-totwrap button{font:inherit;font-weight:700;color:var(--qt);background:var(--q1);border:2px solid var(--ql);border-radius:9px;padding:.4em .85em;cursor:pointer}#tcc-totwrap button:hover{background:var(--q2)}#tcc-totwrap button:disabled{opacity:.45;cursor:default}
#tcc-totwrap button.on{background:#ff9f0a;border-color:#ff9f0a;color:#111}
#tcc-totwrap .qck{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) minmax(0,1.6fr);gap:.55em;padding:.8em .9em .4em}
#tcc-totwrap .qkp{background:var(--q1);border:1px solid var(--ql);border-radius:10px;padding:.45em .7em;display:flex;flex-direction:column;gap:.1em}#tcc-totwrap .qkp span{font-size:.75em;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--qm)}
#tcc-totwrap .qkp b{font:800 1.45em Consolas,"Cascadia Mono",monospace}#tcc-totwrap .qkp small{color:var(--qm)}#tcc-totwrap .qkp.bad b{color:#ef4444}#tcc-totwrap .qkp.ok b{color:#22c55e}
#tcc-totwrap .qprog{height:.6em;border-radius:6px;background:var(--q2);overflow:hidden;margin:.35em 0 .1em}#tcc-totwrap .qprog i{display:block;height:100%;background:linear-gradient(90deg,#16a34a,#22c55e)}
#tcc-totwrap .qca,#tcc-totwrap .qcx{display:flex;flex-wrap:wrap;gap:.45em;align-items:flex-end;padding:.5em .9em}
#tcc-totwrap .qcl{margin:0 .9em;border:1px solid var(--ql);border-radius:10px;overflow:hidden}
#tcc-totwrap .qcr{display:grid;grid-template-columns:22px minmax(10em,1.1fr) minmax(8em,1fr) minmax(10em,1.4fr) minmax(6em,auto);gap:.7em;align-items:center;padding:.45em .7em;border-bottom:1px solid var(--ql);cursor:pointer}
#tcc-totwrap .qcr:last-child{border-bottom:0}#tcc-totwrap .qcr:hover{background:var(--q1)}#tcc-totwrap .qcr.sel{background:color-mix(in srgb,var(--tcc-obs,#1F6FFF) 14%,transparent)}
#tcc-totwrap .qcr.tot{box-shadow:inset 4px 0 0 #ff9f0a}#tcc-totwrap .qcr.ok{box-shadow:inset 4px 0 0 #22c55e;opacity:.8}#tcc-totwrap .qcr.bad{box-shadow:inset 4px 0 0 #ef4444}
#tcc-totwrap .qcr input{width:16px;height:16px;accent-color:#ff9f0a;margin:0}
#tcc-totwrap .qct{font-family:Consolas,"Cascadia Mono",monospace}#tcc-totwrap .qct small{margin-left:.5em;color:var(--qm)}
#tcc-totwrap .qcbar{position:relative;height:1.3em;background:var(--q2);border-radius:6px;overflow:hidden}#tcc-totwrap .qcbar i{position:absolute;left:0;top:0;bottom:0;background:color-mix(in srgb,var(--tcc-obs,#1F6FFF) 70%,transparent);border-radius:6px}
#tcc-totwrap .qcr.tot .qcbar i{background:#ff9f0a}#tcc-totwrap .qcr.ok .qcbar i{background:#22c55e}#tcc-totwrap .qcbar em{position:relative;font:700 .85em Consolas,monospace;font-style:normal;padding-left:.45em;line-height:1.55em;color:var(--qt)}
#tcc-totwrap .qcc{display:flex;flex-direction:column;min-width:0}#tcc-totwrap .qcc small{color:var(--qm);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#tcc-totwrap .qcf{display:flex;flex-wrap:wrap;gap:.25em;justify-content:flex-end}#tcc-totwrap .qtag{font-size:.75em;font-weight:800;padding:.1em .5em;border-radius:6px;border:1px solid var(--ql)}
#tcc-totwrap .qtag.tot{background:#ff9f0a;border-color:#ff9f0a;color:#111}#tcc-totwrap .qtag.ok{color:#22c55e;border-color:#22c55e}#tcc-totwrap .qtag.bad{color:#ef4444;border-color:#ef4444}#tcc-totwrap .qtag.brk{color:#eab308;border-color:#eab308}
#tcc-totwrap .qce{padding:1em;text-align:center;color:#22c55e;font-weight:700}
#tcc-totwrap .qcx label{display:flex;flex-direction:column;gap:.2em;flex:1 1 16em}#tcc-totwrap .qcx label span{font-size:.75em;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:#5aa0ff}
#tcc-totwrap select{font:inherit;color:var(--qt);background:var(--q1);border:2px solid var(--ql);border-radius:9px;padding:.4em .5em;width:100%}
#tcc-totwrap .qgo{background:#ff9f0a!important;border-color:#ff9f0a!important;color:#111!important;font-weight:800;padding:.5em 1.2em}
#tcc-totwrap .qcm{padding:.45em .9em .7em;color:var(--qm);font-size:.92em}#tcc-totwrap .qcm.ok{color:#22c55e;font-weight:700}#tcc-totwrap .qcm.err{color:#ef4444;font-weight:700}#tcc-totwrap .qcm.info{color:#5aa0ff;font-weight:700}
@media (max-width:900px){#tcc-totwrap .qck{grid-template-columns:repeat(2,minmax(0,1fr))}#tcc-totwrap .qcr{grid-template-columns:22px 1fr 1fr}#tcc-totwrap .qcc,#tcc-totwrap .qcf{grid-column:2 / -1}}
#tcc-dock button.dkdate{cursor:default}
#tcc-tothelp{position:fixed;right:14px;top:96px;z-index:2147482980;width:min(760px,calc(100vw - 28px));max-height:calc(100vh - 120px);display:flex;flex-direction:column;background:#fff;color:#0f172a;border-radius:12px;border:1px solid #cbd5e1;border-left:5px solid var(--tcc-ibs,#F26B00);box-shadow:0 16px 40px rgba(0,0,0,.35);overflow:hidden;font:12.5px "Amazon Ember",Arial,sans-serif;text-align:left}
#tcc-tothelp .thh{display:flex;align-items:center;gap:.5em;padding:.45em .7em;background:#1b202b;color:#fff;user-select:none;cursor:pointer}#tcc-tothelp .tqt{font-weight:800}#tcc-tothelp .tqs{color:#ffb340;font-weight:700}
#tcc-tothelp .thh button{background:#171d29;color:#fff;border:2px solid #2f394b;border-radius:8px;padding:.15em .6em;font-weight:800;cursor:pointer}
#tcc-tothelp .thb{overflow:auto;flex:1}#tcc-tothelp .thf{display:flex;gap:.6em;align-items:center;padding:.45em .6em;position:sticky;top:0;background:#fff;border-bottom:1px solid #e2e8f0}
#tcc-tothelp .thf input{flex:0 0 16em;padding:.35em .5em;border:2px solid #cbd5e1;border-radius:8px}#tcc-tothelp .ths{color:#64748b;font-size:.92em}
#tcc-tothelp table{border-collapse:collapse;width:100%}#tcc-tothelp th{position:sticky;top:2.6em;background:#f1f5f9;text-align:left;padding:.3em .45em;font-size:.85em;color:#475569}
#tcc-tothelp td{padding:.25em .45em;border-bottom:1px solid #eef2f7;white-space:nowrap}#tcc-tothelp tr:hover td{background:#fff7ed}
#tcc-tothelp .tha a,#tcc-tothelp .tha button{display:inline-block;margin-right:.2em;padding:.1em .35em;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;cursor:pointer;text-decoration:none;font-size:1em}
#tcc-tothelp.mini{top:auto;bottom:14px;width:auto}#tcc-tothelp.mini .thb{display:none}
td.tcc-hl-g{background:#dcfce7!important;color:#14532d!important}td.tcc-hl-y{background:#fef3c7!important;color:#713f12!important}td.tcc-hl-r{background:#fee2e2!important;color:#7f1d1d!important}
td.tcc-pc-g{background:#16a34a!important;color:#fff!important;font-weight:800}td.tcc-pc-y{background:#ca8a04!important;color:#fff!important;font-weight:800}td.tcc-pc-r{background:#dc2626!important;color:#fff!important;font-weight:800}
table.ganttChart:not(.tcc-we-on) .tcc-we{display:none}
#tcc-dock .dkpop{position:absolute;top:calc(100% + 6px);left:0;width:min(860px,96vw);max-height:70vh;overflow:auto;z-index:2147482991;background:#11161f;color:#e6ebf3;border:1px solid #2a3242;border-left:5px solid var(--tcc-ob,#1F6FFF);border-radius:12px;padding:.8em 1em;box-shadow:0 18px 40px rgba(0,0,0,.45);font-weight:500}
#tcc-dock.dk-bottom .dkpop{top:auto;bottom:calc(100% + 6px)}
#tcc-dock.th-light .dkpop{background:#fff;color:#0f172a;border-color:#cbd5e1}
#tcc-dock .dkkp{display:inline-flex;gap:.3em;margin-left:.4em}#tcc-dock .dkk{display:inline-flex;align-items:baseline;gap:.35em;padding:.25em .6em;border-radius:8px;background:#171d29;border:2px solid #2f394b;font-family:Consolas,"Cascadia Mono",monospace}
#tcc-dock .dkk i{font-style:normal;font-weight:800;color:#8a95a8}#tcc-dock .dkk.kib{border-color:var(--tcc-ib,#F26B00)}#tcc-dock .dkk.kib i{color:var(--tcc-ib,#F26B00)}#tcc-dock .dkk.kob{border-color:var(--tcc-ob,#1F6FFF)}#tcc-dock .dkk.kob i{color:var(--tcc-ob,#1F6FFF)}
#tcc-dock .k-g{color:#22c55e}#tcc-dock .k-y{color:#eab308}#tcc-dock .k-r{color:#ef4444}#tcc-dock.th-light .dkk{background:#f1f5f9;border-color:#cbd5e1}#tcc-dock.th-light .k-g{color:#15803d}#tcc-dock.th-light .k-y{color:#a16207}#tcc-dock.th-light .k-r{color:#b91c1c}
#tcc-dock button.drop{background:var(--tcc-ob,#1F6FFF);border-color:var(--tcc-ob,#1F6FFF);color:#fff;margin-left:.4em}#tcc-dock button.drop.on{background:#ff9f0a;border-color:#ff9f0a;color:#111}
td.tcc-rg{background:rgba(50,215,75,.28)!important;font-weight:700}td.tcc-ry{background:rgba(255,214,10,.32)!important;font-weight:700}td.tcc-rr{background:rgba(255,69,58,.30)!important;font-weight:700}
.tcc-pagecard{margin:.6em 0;padding:.75em .9em;border-radius:12px;background:#11161f;color:#e6ebf3;border:1px solid #283143;border-left:5px solid var(--tcc-ob,#1F6FFF);box-shadow:none;font:13px/1.35 "Amazon Ember","Segoe UI",Roboto,Arial,sans-serif}
.tcc-pagecard .rvh{color:#5aa0ff;font-weight:800;text-transform:uppercase;letter-spacing:.04em;margin-bottom:.5em}.tcc-pagecard .rvs{color:#8a95a8;font-weight:600;text-transform:none;margin-left:.5em}
.tcc-pagecard .rvg{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.5em,1fr));gap:.45em}.tcc-pagecard .rvk{background:#171d29;border:1px solid #283143;border-radius:9px;padding:.45em .6em}
.tcc-pagecard .rvl{font-size:.78em;color:#8a95a8;text-transform:uppercase;font-weight:700}.tcc-pagecard .rvv{font:700 1.15em Consolas,"Cascadia Mono",monospace}
.tcc-pagecard .rvp{margin-top:.6em}.tcc-pagecard .rvr{display:grid;grid-template-columns:minmax(10em,2fr) 3fr 6em 4.5em;gap:.6em;align-items:center;padding:.28em 0;border-bottom:1px solid #1f2736;font-variant-numeric:tabular-nums}
.tcc-pagecard .rvbar{height:.45em;background:#1f2736;border-radius:4px;overflow:hidden}.tcc-pagecard .rvbar i{display:block;height:100%;background:var(--tcc-ob,#1F6FFF)}
th.tcc-we,td.tcc-we{font-size:11px;padding:2px 5px;white-space:nowrap}tr.tcc-edited td.tcc-we{background:rgba(255,159,10,.14)}
dt.tcc-ei{color:#2563eb}
img.tcc-sq{margin:6px 0 0 22px!important;border-radius:12px!important;width:132px!important;height:132px!important;object-fit:cover!important;border:4px solid var(--tcc-ring,#8a95a8)!important;box-shadow:0 2px 10px rgba(0,0,0,.25)!important;padding:0!important;background:#f1f5f9;transition:transform .2s;display:block;transform-origin:top left}img.tcc-sq:hover{transform:scale(1.45);position:relative;z-index:5}.tcc-sqwrap{border:0!important;border-radius:0!important;box-shadow:none!important;background:none!important;padding:0!important;overflow:visible!important;animation:none!important;width:auto!important;height:auto!important}.tcc-ringlbl{display:block;margin:5px 0 0 22px;width:140px;text-align:center;font:700 11px Arial,sans-serif;color:var(--tcc-ring,#8a95a8)}.tcc-mgrbox{display:flex;align-items:center;gap:8px;margin:16px 0 8px 22px;max-width:210px}img.tcc-mgr{width:52px!important;height:52px!important;flex:none;border-radius:8px!important;object-fit:cover;border:2px solid #cbd5e1!important;background:#f1f5f9;padding:0!important;transition:transform .15s}img.tcc-mgr{transform-origin:top left}img.tcc-mgr:hover{transform:scale(2.4);position:relative;z-index:6;box-shadow:0 8px 24px rgba(0,0,0,.35)}.tcc-mgrbox span{display:flex;flex-direction:column;font:12px Arial,sans-serif;color:#334155;line-height:1.25}.tcc-mgrbox small{color:#64748b;font-size:10px;text-transform:uppercase;letter-spacing:.04em}`;
    (document.head || document.documentElement).appendChild(s);
  }

  /* =====================================================================
   * 14. SETTINGS TAB
   * ===================================================================== */
  const rangesTxt = arr => (arr || []).map(b => b.join('-')).join(', ');
  const parseRanges = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean).map(x => x.split('-').map(y => y.trim())).filter(p => p.length === 2 && /^\d{1,2}:\d{2}$/.test(p[0]) && /^\d{1,2}:\d{2}$/.test(p[1]));
  RENDER.settings = function () {
    const n = (path, v, step) => `<input type="number" ${step ? 'step="' + step + '"' : ''} data-cfg="${path}" value="${esc(v)}" class="tg">`;
    const ta = (path, arr) => `<textarea data-cfg="${path}" data-type="lines" rows="5">${esc((arr || []).join('\n'))}</textarea>`;
    let o = `<fieldset><legend>${t('sec_general')}</legend>
      <label>${t('language')} <select data-cfg="lang"><option value="en"${CFG.lang === 'en' ? ' selected' : ''}>English</option><option value="es"${CFG.lang === 'es' ? ' selected' : ''}>Español</option></select></label>
      <label>${t('site')} <b>${esc(CFG.nodes.join(' / '))}</b> <button data-act="pop" data-v="setup">🏭 ${t('su_title')}</button></label>
      <label>${t('refresh_every')} ${n('refreshMin', CFG.refreshMin)}</label>
      <label>${t('thresholds')}: <span class="c-g">${t('green')}</span> ${n('green', CFG.green)} <span class="c-y">${t('yellow')}</span> ${n('yellow', CFG.yellow)} <span class="c-r">&lt; ${t('yellow')}</span></label>
      <label>${t('zoom')} ${n('zoom', CFG.zoom, '0.1')}</label>
      <label><input type="checkbox" data-cfg="autoFit"${CFG.autoFit ? ' checked' : ''}> ${t('auto_fit')}</label>
      <label>🎨 ${t('theme')} <select data-cfg="theme">${[['vantage', t('theme_vantage')], ['dark', t('theme_dark')], ['light', t('theme_light')], ['auto', t('theme_auto')], ['shift', t('theme_shift')]].map(([v, l]) => `<option value="${v}"${(CFG.theme || 'vantage') === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
      <label><input type="checkbox" data-cfg="glass"${CFG.glass !== false ? ' checked' : ''}> ✨ ${t('glass_on')}</label>
      <button data-act="viewsReset">↺ ${t('views_reset')}</button>
      <label>🔲 ${t('mini_style')} <select data-cfg="miniStyle"><option value="square"${(CFG.miniStyle || 'square') === 'square' ? ' selected' : ''}>${t('mini_square')}</option><option value="bar"${CFG.miniStyle === 'bar' ? ' selected' : ''}>${t('mini_bar')}</option></select></label>
      <label><input type="checkbox" data-cfg="dock.on"${CFG.dock.on !== false ? ' checked' : ''}> 🧰 ${t('dk_set_on')}</label>
      <label><input type="checkbox" data-cfg="dock.colors"${CFG.dock.colors !== false ? ' checked' : ''}> 🎨 ${t('dk_set_colors')}</label>
      <label><input type="checkbox" data-cfg="dock.autoGo"${CFG.dock.autoGo !== false ? ' checked' : ''}> ▶ ${t('dk_set_autogo')}</label>
      <label><input type="checkbox" data-cfg="time12"${CFG.time12 ? ' checked' : ''}> 🕐 ${t('dk_t12')}</label>
      <label>📺 ${t('tv_sec')} ${n('tvSec', CFG.tvSec)}</label>
      <label>🌐 ${t('tr_test')} <button data-act="trTest">${t('tr_test')}</button></label>
      <div class="hint">📺 ${t('tv_screens')}: ${t('tv_order_hint')}</div><div style="max-width:40em">${tvEditor()}</div>
      <label>🔢 ${t('pid_title')} <textarea data-cfg="pids" data-type="json" rows="3">${esc(JSON.stringify(CFG.pids || {}, null, 1))}</textarea></label>
      <div class="hint" style="margin-top:.6em">⬆ ${t('upd_title')} — v${VERSION}</div>
      <label>${t('upd_url')} <input data-cfg="update.url" value="${esc((CFG.update || {}).url || '')}" placeholder="${esc(updateURL() || 'https://…/TLC1_QYY7_ZoneRa.user.js')}" style="flex:1;min-width:24em"></label>
      <div class="chips"><button data-act="updCheck">⟳ ${t('upd_check')}</button><span class="hint" style="margin:0">${t('upd_hint')}</span></div>
      <div class="hint" style="margin-top:.6em">🧭 ${t('panel_pages')}</div><div class="chips">${PANEL_PAGES.map(k => `<label class="chk"><input type="checkbox" data-pp="${k}"${(CFG.panelPages || ['ppr']).includes(k) ? ' checked' : ''}> ${esc(PAGE_NAME[k])}</label>`).join('')}</div>
      <label class="chk"><input type="checkbox" data-cfg="tabsNewTab"${CFG.tabsNewTab !== false ? ' checked' : ''}> ↗ ${t('tabs_newtab')}</label>
      <label class="chk"><input type="checkbox" data-cfg="modern"${CFG.modern !== false ? ' checked' : ''}> ✨ ${t('modern')}</label>
      <label class="chk"><input type="checkbox" data-cfg="tabInfo"${CFG.tabInfo !== false ? ' checked' : ''}> ℹ️ ${t('tab_info')}</label>
      <label class="chk"><input type="checkbox" data-cfg="lineCharts"${CFG.lineCharts !== false ? ' checked' : ''}> 📉 ${t('line_charts')}</label>
      <label class="chk" title="${esc(t('easy_h'))}"><input type="checkbox" data-cfg="easy"${CFG.easy !== false ? ' checked' : ''}> 🧩 ${t('easy_lbl')}</label>
      <label class="chk" title="${esc(t('one_h'))}"><input type="checkbox" data-cfg="oneIcon"${CFG.oneIcon === true ? ' checked' : ''}> 🔳 ${t('one_lbl')}</label>
      <label>🧰 ${t('dk_pos')} <select data-cfg="dock.pos">${['inline', 'float', 'top', 'bottom'].map(v => `<option value="${v}"${dkPos() === v ? ' selected' : ''}>${t('dk_pos_' + v)}</option>`).join('')}</select></label>
      <label>🎯 ${t('hl_mode')} <select data-cfg="dock.hl">${['goal', 'tiers', 'off'].map(v => `<option value="${v}"${(CFG.dock.hl || 'goal') === v ? ' selected' : ''}>${t('hl_' + v)}</option>`).join('')}</select></label>
      <label>↕ ${t('dk_barh')} <input type="number" min="30" max="90" data-cfg="barH" value="${esc(CFG.barH || 62)}" class="tg"> %</label>
      <label>${t('dk_scale')} <input type="number" step="0.1" min="0.8" max="1.8" data-cfg="dock.scale" value="${esc(CFG.dock.scale || 1.1)}" class="tg"></label>
      <div class="hint" style="margin-top:.6em">🕘 ${t('td_tools')}</div><div class="chips">${[['who', '✍ ' + t('td_who') + ' (' + t('auto') + ')'], ['info', '🪪 ' + t('td_info')], ['totBatch', '⚡ ' + t('td_tot') + ' (' + t('auto') + ')'], ['hideOn', '🙈 ' + t('td_hide')]].map(([k, l]) => `<label class="chk"><input type="checkbox" data-cfg="td.${k}"${CFG.td[k] !== false ? ' checked' : ''}> ${l}</label>`).join('')}<label>${t('td_hide')} <input type="number" data-cfg="td.hideMin" value="${esc(CFG.td.hideMin)}" class="tg"> min</label></div></fieldset>
      <fieldset><legend>${t('shifts')}</legend><div class="hint">${t('format_hint')}</div><div class="grid2">` +
      ['day', 'night'].map(k => { const s = CFG.shifts[k]; return `<div class="card"><h3>${t(k)}</h3>
        <label>${t('start')} <input data-cfg="shifts.${k}.start" value="${esc(s.start)}" style="width:5em"> ${t('end')} <input data-cfg="shifts.${k}.end" value="${esc(s.end)}" style="width:5em"></label>
        <label>${t('breaks')} <input data-cfg="shifts.${k}.breaks" data-type="ranges" value="${esc(rangesTxt(s.breaks))}" style="flex:1"></label>
        <label>${t('blocks')} <input data-cfg="shifts.${k}.blocks" data-type="ranges" value="${esc(rangesTxt(s.blocks))}" style="flex:1"></label></div>`; }).join('') + `</div></fieldset>
      <fieldset><legend>${t('sec_ranges')}</legend><label>${t('min_hours')} ${n('topMinHours', CFG.topMinHours, '0.05')}</label><div class="hint">${t('lines_per')}</div><div class="grid2">` +
      CFG.nodes.map(wh => `<div class="card"><h3>🏆 ${t('top_lists')} · ${wh}</h3><div class="grid2"><div><span class="tag ib">IB</span>${ta('top.' + wh + '.ib', (CFG.top[wh] || {}).ib)}</div><div><span class="tag ob">OB</span>${ta('top.' + wh + '.ob', (CFG.top[wh] || {}).ob)}</div></div></div>
        <div class="card"><h3>📈 ${t('tab_rates')} · ${wh}</h3><div class="grid2"><div><span class="tag ib">IB</span>${ta('rates.' + wh + '.ib', (CFG.rates[wh] || {}).ib)}</div><div><span class="tag ob">OB</span>${ta('rates.' + wh + '.ob', (CFG.rates[wh] || {}).ob)}</div></div></div>`).join('') +
      `</div><div class="card"><h3>${t('jph_plans')}</h3>` + CFG.jph.map((j, i) => `<label><span style="min-width:16em">${j.wh} · ${esc(dn(j.name))} (${j.label})</span> ${n('jph.' + i + '.plan', j.plan)}</label>`).join('') + `</div></fieldset>
      <fieldset><legend>${t('sec_other')}</legend><div class="grid2"><div class="card"><h3>${t('cpt_cfg')}</h3>
        <label><input type="checkbox" data-cfg="cpt.on"${CFG.cpt.on ? ' checked' : ''}> ${t('cpt_on')}</label><label><input type="checkbox" data-cfg="cpt.csx"${CFG.cpt.csx ? ' checked' : ''}> ${t('csx_on')}</label>
        <label>⏳ ${t('ready_min')} ${n('cpt.readyMin', CFG.cpt.readyMin)}</label><label>SSD <input data-cfg="cpt.ssd" data-type="list" value="${esc((CFG.cpt.ssd || []).join(','))}" style="width:12em"></label><label><input type="checkbox" data-cfg="cpt.audit"${CFG.cpt.audit !== false ? ' checked' : ''}> 🔎 ${t('aud_title')}</label>
        <label>${t('cpt_window')} ${n('cpt.windowH', CFG.cpt.windowH)}</label><label>${t('csx_per_pit')} ${n('cpt.csxPerPit', CFG.cpt.csxPerPit)}</label>
        <label>${t('units_pallet')} ${n('cpt.unitsPerPallet', CFG.cpt.unitsPerPallet)}</label><label>${t('buffer_h')} ${n('cpt.bufferH', CFG.cpt.bufferH, '0.1')}</label>
        <label>${t('cd_thresholds')}</label><label>${n('cpt.green', CFG.cpt.green)} ${n('cpt.yellow', CFG.cpt.yellow)} ${n('cpt.orange', CFG.cpt.orange)}</label></div>
        <div class="card"><h3>${t('tab_att')} · ${t('ob_stages')}</h3><label>${t('roster_letters')} <input data-cfg="roster.letters" data-type="list" value="${esc(CFG.roster.letters.join(','))}" style="width:10em"></label>
        <label>${t('late_tol')} ${n('roster.lateTol', CFG.roster.lateTol)}</label><label><input type="checkbox" data-cfg="stg.on"${CFG.stg.on ? ' checked' : ''}> ${t('stg_on')}</label>
        ${CFG.nodes.map(n => `<label>STG ${esc(n)} <input data-cfg="stg.${esc(n)}" data-type="list" value="${esc((CFG.stg[n] || []).join(','))}" style="flex:1"></label>`).join('')}</div></div></fieldset>
      <fieldset><legend>🔗 ${t('links_tpl')}</legend><div class="hint">${t('links_tpl_hint')}</div>
        <label>🕒 ${t('tc_link')} <input data-cfg="links.timecard" value="${esc((CFG.links || {}).timecard || '')}" placeholder="https://atoz.amazon.work/timecard/...{id}..." style="flex:1"></label>
        <label>📘 ADAPT <input data-cfg="links.adapt" value="${esc((CFG.links || {}).adapt || '')}" placeholder="https://...adapt.../{login}" style="flex:1"></label>
        <label>👔 ${t('atoz_mgr')} <input data-cfg="links.atozMgr" value="${esc((CFG.links || {}).atozMgr || '')}" placeholder="https://atoz.amazon.work/profile" style="flex:1"></label>
        <label>🅰️ ${t('atoz_tpl')} <input data-cfg="links.atoz" value="${esc((CFG.links || {}).atoz || '')}" placeholder="https://atoz.amazon.work/...{login}..." style="flex:1"></label></fieldset>
      <fieldset><legend>💬 Slack</legend><div class="hint">${t('slack_cfg_hint')}</div>
        <label>${t('slack_chan')} <input data-cfg="slack.channel" value="${esc((CFG.slack || {}).channel || '')}" placeholder="https://amzn-ops.slack.com/archives/C0XXXXXXX" style="flex:1"></label>
        <label>${t('slack_name')} <input data-cfg="slack.name" value="${esc((CFG.slack || {}).name || '')}" placeholder="#your-channel" style="width:14em"></label>
        <label><input type="checkbox" data-cfg="slack.useApp"${(CFG.slack || {}).useApp ? ' checked' : ''}> ${t('slack_use_app')}</label>
        <label>${t('slack_wh')} <input data-cfg="slack.webhook" value="${esc((CFG.slack || {}).webhook || '')}" placeholder="https://hooks.slack.com/..." style="flex:1"></label></fieldset>
      ${colorSettingsHTML()}
      <details class="danger"><summary>⛔ ${t('wp_map')} — <b>${t('dz_short')}</b></summary>
        <div class="dz"><div class="dzh">🛑 STOP — ${t('dz_title')}</div><div class="dzt">${t('dz_text')}</div>
        <label class="dzok"><input type="checkbox" data-inp="mapUnlock"> ${t('dz_ok')}</label>
        <textarea data-cfg="planMap" data-type="json" data-guard="planMap" rows="8" readonly>${esc(JSON.stringify(CFG.planMap, null, 1))}</textarea>
        <div class="chips" style="margin-top:.4em"><button data-act="mapReset">↺ ${t('dz_reset')}</button></div></div></details>
      <div class="chips"><button data-act="saveSettings" class="on">💾 ${t('save_settings')}</button><button data-act="exportCfg">⬇ ${t('export_cfg')}</button><button data-act="resetSettings">↺ ${t('reset')}</button></div>
      <fieldset><legend>${t('import_cfg')}</legend><textarea id="tcc-import" placeholder="{ ... }"></textarea><button data-act="importCfg">⬆ ${t('import_cfg')}</button></fieldset>
      <div class="hint" style="text-align:center">${esc(CFG.nodes.join(' / '))} ${t('title')} v${VERSION} · ${t('created_by')} <b>${AUTHOR}</b></div>`;
    return o;
  };
  function setPath(obj, path, val) { const p = path.split('.'); let o = obj; for (let i = 0; i < p.length - 1; i++) { const k = /^\d+$/.test(p[i]) ? +p[i] : p[i]; if (o[k] == null) o[k] = {}; o = o[k]; } o[p[p.length - 1]] = val; }
  function saveSettings() {
    { const pp = [...root.querySelectorAll('[data-pp]')]; if (pp.length) CFG.panelPages = pp.filter(x => x.checked).map(x => x.getAttribute('data-pp')); }
    root.querySelectorAll('[data-cfg]').forEach(el => {
      const path = el.getAttribute('data-cfg'), ty = el.getAttribute('data-type'); let v;
      if (el.type === 'checkbox') v = el.checked;
      else if (el.type === 'number') { v = parseFloat(el.value); if (isNaN(v)) return; }
      else if (ty === 'ranges') { v = parseRanges(el.value); }
      else if (ty === 'lines') v = el.value.split('\n').map(x => x.trim()).filter(Boolean);
      else if (ty === 'json') {
        if (el.readOnly) return;                                   // locked = not touched
        try { v = JSON.parse(el.value); } catch (e) { toast('⛔ JSON: ' + e.message); return; }
        if (el.getAttribute('data-guard') === 'planMap') {
          const bad = !isObj(v) || !Object.keys(v).length || Object.keys(v).some(k => !isObj(v[k]) || typeof v[k].sec !== 'string' || !Array.isArray(v[k].vol));
          if (bad) { toast('⛔ ' + t('dz_bad')); return; }
        }
      }
      else if (ty === 'list') v = el.value.split(',').map(x => x.trim().toUpperCase()).filter(Boolean);
      else v = el.value.trim();
      if (path === 'site') v = String(v).toUpperCase();
      setPath(CFG, path, v);
    });
    CFG.refreshMin = clamp(CFG.refreshMin, 1, 60); CFG.tvSec = clamp(CFG.tvSec || 20, 5, 300); CFG.zoom = clamp(CFG.zoom, 0.5, 2.5);
    if (CFG.yellow > CFG.green) { const x = CFG.yellow; CFG.yellow = CFG.green; CFG.green = x; }
    if (!CFG.nodes.includes(CFG.site)) CFG.nodes = [CFG.site].concat(CFG.nodes.filter(n => n !== CFG.site));
    afterCfg(); toast(t('settings_saved'));
    try { if (dock) { if (!ONE() && dkIcon) dkIcon.style.display = 'none'; renderDock(); applyGeom(); } buildHead(); render(); } catch (e) {}
  }
  function afterCfg() { saveCfg(); Object.keys(MEM).forEach(k => delete MEM[k]); DATA.ppr = {}; DATA.fr = {}; DATA.top = {}; applyGeom(); buildHead(); render(); STATE.next = Date.now(); }

  /* =====================================================================
   * 15. ACTIONS + EXPORTS
   * ===================================================================== */
  function attFiltered() {
    const m = attModel(curShift()); const words = norm(UI.attQ).split(/[\s,;]+/).filter(Boolean);
    let list = m.list.filter(x => (UI.attDept === 'all' || x.dept === UI.attDept) && (UI.attStatus === 'all' || (UI.attStatus === 'late' ? x.isLate : UI.attStatus === 'new' ? x.isNew : /^t[123]$/.test(UI.attStatus) ? (tenB(x) === UI.attStatus && !!(x.firstIn || x.st === 'in')) : UI.attStatus === 'clocked' ? !!(x.firstIn || x.st === 'in') : UI.attStatus === 'expected' ? !x.other : x.st === UI.attStatus)));
    { const as = attStartEff(curShift(), m.list); if (as && as !== 'all') list = list.filter(x => shStart(x) === as); }
    if (UI.attMgr) list = list.filter(x => (mgrKey(fmtName(x.e.mgr || '').trim()) || '—') === UI.attMgr);
    if (words.length) list = list.filter(x => { const hay = [x.e.name, x.e.login, x.e.id, x.e.badge].map(norm).join(' '); return words.every(w => hay.includes(w)); });
    return list;
  }
  function eosSnap() { const sh = curShift(), idx = store.get('eos_index', []), key = UI.eosKey && idx.includes(UI.eosKey) ? UI.eosKey : sh.key; return store.get('eos_' + key, null); }
  function slackText(s, lang) {
    const L = k => (T[lang] && T[lang][k]) || T.en[k] || k;
    const tg = s.plan.filter(r => r.target), met = tg.filter(r => r.actual >= r.target).length, a = s.att || {}, hc = s.hc || {};
    const out = [`*${CFG.site} — ${L('summary')}*`, `*${L('shift')}:* ${s.type === 'day' ? L('day') : L('night')} ${s.date}`, ''];
    out.push(`*${L('tab_plan')}* (${L('met_count').replace('{a}', met).replace('{b}', tg.length)})`);
    tg.forEach(r => out.push(`• ${r.label} (${r.wh}): ${fmt(r.actual)} / ${fmt(r.target)} — ${fmtPct(r.pct)} — ${r.actual >= r.target ? L('met') : L('not_met')}`));
    out.push('', `*${L('attendance')}*`, `• ${L('clocked_in')}: ${fmt(a.clocked)} (IB ${fmt(a.ib)} / OB ${fmt(a.ob)})`, `• ${L('hc_plan')}: IB ${hc.ib || '—'} / OB ${hc.ob || '—'}`, `• ${L('late')}: ${fmt(a.late)} · ${L('no_checkin')}: ${fmt(a.none)}`);
    Object.keys(s.rates || {}).forEach(wh => {
      const r = s.rates[wh]; out.push('', `*${L('rates')} ${wh}*`);
      if (r.prod && r.prod.DA) out.push(`• ${L('ob')} (DA): ${fmtPct(r.prod.DA.pct)}`);
      if (r.prod && r.prod.THROUGHPUT) out.push(`• ${L('throughput')}: ${fmtPct(r.prod.THROUGHPUT.pct)}`);
      ['ib', 'ob'].forEach(d => r[d].filter(x => x.plan).forEach(x => out.push(`• ${new RegExp('^' + d + '\\b', 'i').test(x.name) ? '' : d.toUpperCase() + ' '}${x.name}: ${fmtPct(x.pct)} (${L('rate')} ${fmt(x.rate, 1)} / ${L('plan')} ${fmt(x.plan, 1)})`)));
    });
    const blocks = Object.keys(s.top || {});
    if (blocks.length) {
      out.push('', `*${L('top3')}*`);
      blocks.forEach(bl => { out.push(`_${bl}_`); s.top[bl].filter(p => p.list.length).forEach(p => out.push(`• ${p.name}: ` + p.list.map((e, i) => `${i + 1}) ${fmtName(e.name) || e.id} (${e.login || e.id}) ${fmt(e.rate, 1)} ${p.metric}`).join(' · '))); });
    }
    if (s.notes) out.push('', `*${L('notes')}:*`, s.notes);
    return out.join('\n');
  }
  function eosCSV(s) {
    const L = [['Section', 'Node', 'Item', 'Target/Plan', 'Actual/Rate', '%', 'Status']];
    s.plan.forEach(r => L.push(['Plan', r.wh, r.label, r.target, r.actual, r.pct != null ? r.pct.toFixed(1) : '', r.target ? (r.actual >= r.target ? 'Met' : 'Not met') : '']));
    const a = s.att || {}; L.push(['Attendance', CFG.site, 'Clocked in', '', a.clocked, '', ''], ['Attendance', CFG.site, 'IB', s.hc && s.hc.ib, a.ib, '', ''], ['Attendance', CFG.site, 'OB', s.hc && s.hc.ob, a.ob, '', ''], ['Attendance', CFG.site, 'Late', '', a.late, '', ''], ['Attendance', CFG.site, 'No check-in', '', a.none, '', '']);
    Object.keys(s.rates || {}).forEach(wh => ['ib', 'ob'].forEach(d => s.rates[wh][d].forEach(x => L.push(['Rates ' + d.toUpperCase(), wh, x.name, x.plan, x.rate, x.pct != null ? Number(x.pct).toFixed(1) : '', '']))));
    Object.keys(s.top || {}).forEach(bl => s.top[bl].forEach(p => p.list.forEach((e, i) => L.push(['Top ' + bl, CFG.site, p.name + ' #' + (i + 1), e.login || e.id, e.rate != null ? e.rate.toFixed(1) : '', e.pct != null ? e.pct.toFixed(1) : '', fmtName(e.name)]))));
    return L.map(r => r.map(csvq).join(',')).join('\r\n');
  }
  const ACT = {
    tab: (v, el) => {   // v1.73: on the FCLM page the panel shows the Overview; every other tab opens in its own browser tab
      if (!IS_FULL && CFG.tabsNewTab !== false && el && el.closest && el.closest('.tcc-tabs') && v !== 'ovw') { window.open(FCLM + '/' + FULL_HASH + '/' + v + (v === 'rates' || v === 'metrics' ? '' : ''), '_blank'); return; }
      if (v === 'metrics') { UI.ratesSub = 'metrics'; v = 'rates'; } else if (v === 'rates' && UI.ratesSub === 'metrics') UI.ratesSub = 'rates';
      goTab(v);
    },
    cptRulesT: () => { UI.cptRules = !UI.cptRules; saveUI(); },
    chgOpen: v => { STATE.chgId = v; STATE.chgProc = ''; STATE.pop = 'chg'; renderPop(curShift()); },
    chgGo: v => { const r = rosterIdx().get(STATE.chgId) || {}, lg = r.login || STATE.chgId, wh = PAGE.wh || CFG.site;
      copyText(lg + (STATE.chgProc ? ' → ' + dn(STATE.chgProc) : ''), t('chg_copied'));
      window.open(v === 'kiosk' ? 'https://fcmenu-iad-regionalized.corp.amazon.com/' + wh + '/laborTrackingKiosk' : FCLM + '/laborTransfer/schedule?&warehouseId=' + wh, '_blank', 'noopener'); },
    miniStyle: v => { CFG.miniStyle = v; saveCfg(); updateHead(); },
    colPreset: v => { const c = Object.assign({}, CFG.colors || {}, { preset: v }); if (COLOR_PRESETS[v]) { c.ib = COLOR_PRESETS[v][0]; c.ob = COLOR_PRESETS[v][1]; } CFG.colors = c; saveCfg(); colRefresh(); toast(t('col_' + v)); },
    colPick: v => { const [d, hex] = String(v).split('|'); const cur = ibobColors(), c = { preset: 'custom', ib: cur.ib, ob: cur.ob }; c[d] = hex; CFG.colors = c; saveCfg(); colRefresh(); },
    colSwap: () => { const cur = ibobColors(); CFG.colors = { preset: 'custom', ib: cur.ob, ob: cur.ib }; saveCfg(); colRefresh(); },
    mapReset: () => { if (!window.confirm(t('dz_reset') + '?')) return; CFG.planMap = JSON.parse(JSON.stringify(DEFAULTS.planMap)); saveCfg(); render(); toast(t('saved')); },
    theme: () => { if (isLight()) CFG.theme = CFG.lastDark || 'vantage'; else { CFG.lastDark = CFG.theme || 'vantage'; CFG.theme = 'light'; } saveCfg(); buildHead(); toast(isLight() ? t('theme_light') : t('theme_' + (CFG.theme === 'dark' ? 'dark' : 'vantage'))); },
    shType: v => { const c = curShift(); if (c.type === v) return; setShift(shiftAt(v === 'night' ? 'night' : 'day', c.date)); buildHead(); },
    ovDir: v => { UI.ovDir = v; saveUI(); render(); },
    openTabTo: v => { window.open(FCLM + '/' + FULL_HASH + '/' + v, '_blank'); },
    ratesDir: v => { UI.ratesDir = v; saveUI(); render(); },
    ratesSub: v => { UI.ratesSub = v; saveUI(); render(); },
    plansSub: v => { UI.plansSub = v; saveUI(); render(); },
    simple: () => { UI.simple = !UI.simple; saveUI(); buildHead(); render(); toast(UI.simple ? t('simple_mode') : t('full_mode')); },
    refresh: () => refreshAll(true, false),
    retest: () => refreshAll(true, true),
    lang: () => { CFG.lang = CFG.lang === 'en' ? 'es' : 'en'; saveCfg(); buildHead(); render(); },
    zoom: v => { CFG.zoom = Math.round(clamp(CFG.zoom + 0.1 * (+v), 0.5, 2.5) * 10) / 10; saveCfg(); applyZoom(); },
    openTab: () => window.open(FCLM + '/' + FULL_HASH, '_blank'),
    openWin: () => window.open(FCLM + '/' + FULL_HASH, 'tlc1_command_center', 'popup=yes,width=' + Math.max(900, screen.availWidth - 40) + ',height=' + Math.max(600, screen.availHeight - 80) + ',left=10,top=10'),
    ppos: v => { UI.pposBy = Object.assign({}, UI.pposBy, { [PAGE.type]: v }); if (v !== 'float') UI.max = false; saveUI(); applyGeom(); buildHead(); toast(t('dk_pos_' + v)); },
    pH: () => { const L = [45, 62, 80, 92]; CFG.barH = L[(L.indexOf(+CFG.barH) + 1) % L.length] || 62; saveCfg(); applyGeom(); },
    max: () => { UI.max = !UI.max; if (ONE()) UI.bigOpen = UI.max; saveUI(); applyGeom(); buildHead(); },
    min: () => { UI.min = true; saveUI(); if (ONE()) { try { document.body.style.paddingTop = ''; document.body.style.paddingBottom = ''; } catch (e) {} } applyGeom(); updateHead(); if (dock) renderDock(); },
    ratesAll: () => { UI.ratesAll = !UI.ratesAll; saveUI(); render(); },
    topNode: v => { UI.topNode = v; saveUI(); render(); },
    topBlock: v => { UI.topBlock = v === 'all' ? 'all' : +v; saveUI(); render(); },
    topN: v => { UI.topN = +v; saveUI(); render(); },
    topDir: v => { UI.topDir = v; saveUI(); render(); },
    topDiag: () => { UI.topDiag = !UI.topDiag; render(); },
    attDept: v => { UI.attDept = v; UI.attMax = 240; saveUI(); render(); },
    attView: v => { UI.attView = v; if (v === 'mgr') UI.attMgr = ''; saveUI(); render(); },
    attMgr: v => { UI.attMgr = v; UI.attStatus = 'all'; UI.attView = 'grid'; UI.attMax = 240; saveUI(); render(); },
    attMgrNone: v => { UI.attMgr = v; UI.attStatus = 'none'; UI.attView = 'grid'; UI.attMax = 240; saveUI(); render(); },
    attMgrClear: () => { UI.attMgr = ''; saveUI(); render(); },
    mgrSort: v => { UI.mgrSort = v; saveUI(); render(); },
    mgrCopy: () => copyText(mgrText(curShift()), t('copied')),
    suCheck: async () => {
      const v = suRead(); if (!/^[A-Z0-9]{3,5}$/.test(v.site)) { toast('⛔ ' + t('su_bad')); return; }
      STATE.suRes = [{ warn: true, txt: t('loading') }]; renderPop(curShift());
      const out = [], sh = curShift();
      for (const n of [v.site].concat(v.sis ? [v.sis] : [])) {
        try { const pl = await loadProcList(n, true), c = Object.keys(pl).filter(k => k !== '__raw').length; out.push({ ok: c > 0, txt: n + ' · FCLM Function Rollup: ' + c + ' ' + t('su_procs') }); }
        catch (e) { out.push({ ok: false, txt: n + ' · FCLM Function Rollup: ' + e.message }); }
        try { const p = await loadPPR(n, sh, true), its = Object.values((p || {}).items || {}); out.push({ ok: its.length > 0, warn: !its.length, txt: n + ' · Process Path Rollup: ' + its.filter(i => i.dir === 'ib').length + ' IB · ' + its.filter(i => i.dir === 'ob').length + ' OB' }); }
        catch (e) { out.push({ ok: false, txt: n + ' · Process Path Rollup: ' + e.message }); }
      }
      if (v.cpt) out.push({ warn: true, txt: 'Rodeo ' + v.cpt + ': ' + t('su_rodeo') });
      STATE.suRes = out; renderPop(curShift());
    },
    suSave: () => { const v = suRead(); if (!/^[A-Z0-9]{3,5}$/.test(v.site)) { toast('⛔ ' + t('su_bad')); return; } applySite(v); toast('✅ ' + t('su_saved') + ' ' + CFG.nodes.join(' / ')); STATE.pop = null; setTimeout(() => location.reload(), 700); },
    suHome: () => { const D = DEFAULTS.shifts, bs = b => b.map(x => x.join('-')).join(', '); STATE.su = { site: 'TLC1', sis: 'QYY7', cpt: 'QYY7', ds: D.day.start, de: D.day.end, db: bs(D.day.breaks), ns: D.night.start, ne: D.night.end, nb: bs(D.night.breaks), lang: CFG.lang, slack: DEFAULTS.slack.channel }; STATE.suRes = null; renderPop(curShift()); },
    siteReload: () => { suRead(); STATE.sites = null; STATE.sitesErr = ''; STATE.sitesBusy = true; renderPop(curShift()); loadSiteList(true).then(d => { STATE.sites = d; }).catch(e => { STATE.sitesErr = e.message; }).then(() => { STATE.sitesBusy = false; renderPop(curShift()); }); },
    simRun: () => { const v = suRead(); STATE.simPf = suVal('simpf'); STATE.simMax = +suVal('simmax') || 80; const ref = [v.site || CFG.site].concat(v.sis ? [v.sis] : []).filter(Boolean); findSimilar(ref).catch(e => { if (STATE.sim) { STATE.sim.run = false; STATE.sim.fail = e.message; } renderPop(curShift()); }); },
    simStop: () => { if (STATE.sim) STATE.sim.run = false; suRead(); renderPop(curShift()); },
    simUse: v => { suRead(); STATE.su.site = v; STATE.su.sis = ''; STATE.su.cpt = ''; STATE.suRes = null; renderPop(curShift()); toast(t('su_site') + ': ' + v); },
    suLater: () => { CFG.setupDone = true; saveCfg(); STATE.pop = null; renderPop(curShift()); },
    pop: v => { if (v === 'setup' && !STATE.su) STATE.su = suDefaults(); STATE.pop = v; STATE.popTop = 1; renderPop(curShift()); },
    zoomCard: v => { STATE.pop = 'zoom:' + v; STATE.popTop = 1; renderPop(curShift()); },
    popNav: v => popNav(+v || 1),
    emp: v => { if (!v) return; STATE.empId = v; STATE.empZoom = false; STATE.pop = 'emp'; renderPop(curShift()); },
    mgrPro: v => { if (!v || v === '—') return; STATE.mgrKey = v; STATE.pop = 'mgr'; renderPop(curShift()); },
    tcGo: v => { copyText(v, t('tc_copied')); window.open(ATOZ_HOME, '_blank', 'noopener'); },
    engAdd: v => { const id = STATE.empId; if (!id) return; const el = root.querySelector('#tcc-engnote'), l = engGet(id); l.push({ ts: Date.now(), type: v, note: el ? el.value.trim() : '', by: CFG.me || '', sh: curShift().key }); engSet(id, l); toast(t('saved')); renderPop(curShift()); },
    engDel: v => { const id = STATE.empId; if (!id) return; const l = engGet(id); l.splice(+v, 1); engSet(id, l); renderPop(curShift()); },
    empZoom: () => { STATE.empZoom = !STATE.empZoom; renderPop(curShift()); },
    cpLogin: v => copyText(v, t('copied') + ': ' + v),
    cpText: v => copyText(v, t('copied')),
    atozGo: v => { copyText(v, t('atoz_copied')); window.open(ATOZ_HOME, '_blank', 'noopener'); },
    empTeam: v => { STATE.pop = null; renderPop(curShift()); UI.tab = 'att'; UI.attView = 'mgr'; UI.attMgr = ''; UI.mgrOpen = v; saveUI(); render(); },
    mgrToggle: v => { UI.mgrOpen = UI.mgrOpen === v ? '' : v; saveUI(); render(); },
    mgrCopyLogins: v => { const ls = attModel(curShift()).list.filter(x => (mgrKey(fmtName(x.e.mgr || '').trim()) || '—') === v).map(x => x.e.login).filter(Boolean); if (!ls.length) return toast(t('no_data')); copyText([...new Set(ls)].join('\n'), ls.length + ' logins — ' + t('copied')); },
    eosSub: v => { UI.eosSub = v; saveUI(); render(); },
    trTest: () => trTest(),
    slackApp: () => { const l = slackLinks(); if (l) { window.location.href = l.app; } else toast(t('slack_nochan')); },
    eosSend: async () => { toast(t('pl_working')); const rv = await reviewAllFull(curShift()); STATE.review = rv; if (Object.keys(rv).length) { STATE.pop = 'eosReview'; renderPop(curShift()); } else eosSendNow(); },
    eosReviewOpen: async () => { toast(t('pl_working')); const rv = await reviewAllFull(curShift()); STATE.review = rv; if (!Object.keys(rv).length) return toast(t('pl_all_ok')); STATE.pop = 'eosReview'; renderPop(curShift()); },
    eosApplyAllSend: () => { const sh = curShift(), r = getEosR(sh), rv = STATE.review || {}; Object.keys(rv).forEach(id => { r[id] = rv[id].text; }); setEosR(sh, r); STATE.sug = {}; render(); eosSendNow(); },
    eosSendAsIs: () => eosSendNow(),
    eosPolish: async v => { const r = getEosR(curShift()); if (!nlines(r[v]).length) return toast(t('pl_empty')); toast(t('pl_working')); const s = await polishTextV2(r[v]); STATE.sug = STATE.sug || {}; STATE.sug[v] = s; render(); },
    eosSugOk: v => { const sh = curShift(), r = getEosR(sh), s = (STATE.sug || {})[v]; if (!s) return; r[v] = s.text; setEosR(sh, r); delete STATE.sug[v]; toast(t('saved')); render(); },
    eosSugNo: v => { if (STATE.sug) delete STATE.sug[v]; render(); },
    eosQuick: () => copyText(quickPrompt(curShift()), t('pl_quick_copied')),
    trkToggle: () => { UI.trkOpen = !UI.trkOpen; saveUI(); },
    eosTrkParse: () => { const el = root.querySelector('#tcc-trkpaste'), list = parseTrucks(el ? el.value : ''); if (!list.length) return toast(t('trk_none')); const r = addTrucks(curShift(), list); toast(t('trk_added', { n: r.added, d: r.dup })); render(); },
    eosTrkIdx: async () => {
      toast(t('loading'));
      try { const r = await http(IDX_URL, { forceGM: true, timeout: 25000 }); const doc = parseHTML(r.text || ''); const txt = (doc.body ? doc.body.innerText || doc.body.textContent : '') + '\n' + [...doc.querySelectorAll('script')].map(s => s.textContent).join('\n');
        const list = parseTrucks(txt); SRC.idx = { label: 'IDX day schedule (loaded trucks)', url: IDX_URL, ok: r.status < 400, ts: Date.now(), ms: 0, err: list.length ? '' : t('trk_idx_none') }; store.set('src', SRC);
        if (!list.length) return toast(t('trk_idx_none')); const a = addTrucks(curShift(), list); toast(t('trk_added', { n: a.added, d: a.dup })); render();
      } catch (e) { toast(t('trk_idx_none') + ' (' + e.message + ')'); }
    },
    imgPick: () => { const f = root.querySelector('#tcc-eosimg'); if (f) f.click(); },
    imgDel: v => { const sh = curShift(), imgs = getImgs(sh); imgs.splice(+v, 1); setImgs(sh, imgs); render(); },
    eosImgCopy: async v => { try { const it = sendImages(curShift())[+v]; await copyBlob(await it.get()); toast(t('img_copied')); } catch (e) { toast(t('copy_img_fail')); } },
    eosImgDl: async () => { const sh = curShift(), imgs = sendImages(sh); for (let i = 0; i < imgs.length; i++) { try { await dlBlob(await imgs[i].get(), `EOS_${sh.key}_${i + 1}_${imgs[i].name.replace(/[^\w-]+/g, '_')}.png`); } catch (e) {} } },
    slackOpen: () => { if (!slackOpen()) toast(t('slack_nochan')); },
    eosWebhook: () => { if (!window.confirm(t('slack_wh_confirm'))) return; webhookPost(eosText(curShift()).text).then(() => toast(t('slack_wh_ok')), e => toast('Webhook: ' + e.message)); },
    eosCopyAll: async () => {
      const sh = curShift();
      if (STATE.eosStep !== sh.key) { const r = eosText(sh); copyText(r.text, '1/2 ✔ ' + t('eos_all_t1')); if (sendImages(sh).length) { STATE.eosStep = sh.key; render(); } return; }
      STATE.eosStep = null; render();
      try { const b = await allImagesBlob(sh); if (!b) return toast(t('no_data')); await copyBlob(b); toast('2/2 ✔ ' + t('eos_all_t2')); } catch (e) { toast(t('copy_img_fail')); }
    },
    dockSt: v => { UI.dockSt = v; saveUI(); render(); },
    dockWin: v => { UI.dockWin = v; saveUI(); render(); },
    dockDiag: () => { UI.dockDiag = !UI.dockDiag; saveUI(); if (UI.dockDiag) Object.keys(MEM).filter(k => /^ssp_/.test(k)).forEach(k => delete MEM[k]); loadSSPAll(curShift(), UI.dockDiag).then(render); render(); },
    sspConnect: () => { sspConnect(true); setTimeout(() => loadSSPAll(curShift(), true).then(render), 20000); },
    depNote: v => { CFG.ssp = Object.assign({}, CFG.ssp); CFG.ssp.notify = Object.assign(depCfg(), { [v]: !depCfg()[v] }); saveCfg();
      if (v === 'slack' && CFG.ssp.notify.slack && !String((CFG.slack || {}).webhook || '').trim()) toast('⚠ ' + t('dep_slack_nowh'));
      if (v === 'desk' && CFG.ssp.notify.desk) { try { GM_notification({ title: 'Command Center', text: t('dep_test'), timeout: 6000 }); } catch (e) {} }
      render(); },
    dockTrack: () => { STATE.pop = 'track'; renderPop(curShift()); },
    trkOpen: v => { window.open(trackURL(v), '_blank', 'noopener'); },
    trkOpenAll: () => { const sh = curShift(), L = []; CFG.nodes.forEach(n => (sspRows(sh, n) || []).filter(r => r.st === 'done' && r.vrid && inShift(r, sh)).forEach(r => L.push(r.vrid)));
      if (!L.length) return toast(t('ssp_none_done')); if (L.length > 8 && !window.confirm(t('trk_many', { n: L.length }))) return; L.forEach((v, i) => setTimeout(() => window.open(trackURL(v), '_blank', 'noopener'), i * 250)); },
    trkCopy: () => { const sh = curShift(), o = []; CFG.nodes.forEach(n => (sspRows(sh, n) || []).filter(r => r.st === 'done' && r.vrid && inShift(r, sh)).forEach(r => o.push((r.route || r.dest) + ' | ' + r.vrid + ' | ' + trackURL(r.vrid)))); copyText(o.join('\n') || t('no_data'), t('copied')); },
    dockRefresh: () => { toast(t('refreshing')); loadSSPAll(curShift(), true).then(render); },
    dockCopy: () => { const sh = curShift(), o = []; CFG.nodes.forEach(n => { const R = (sspRows(sh, n) || []).filter(r => inShift(r, sh)); if (!R.length) return; const S = sspStats(R, sh);
      o.push('*' + n + ' — Cargas del turno: ' + S.n + '* (Salieron ' + S.done + ' · Cargando ' + S.loading + ' · Listas ' + S.ready + ' · Programadas ' + S.sched + (S.late ? ' · Tarde ' + S.late : '') + ')');
      R.forEach(r => o.push('• ' + (r.sdt ? hm(new Date(r.sdt)) : '—') + ' | ' + (r.route || r.dest) + ' | ' + r.vrid + ' | ' + t(SSP_ST[r.st][1]) + (r.door ? ' | ' + r.door : '') + (r.pallets != null ? ' | ' + r.pallets + ' pallets' : ''))); o.push(''); });
      copyText(o.join('\n').trim() || t('no_data'), t('copied')); },
    dockToEos: () => { const sh = curShift(), L = sspEosLines(sh); if (!L.length) return toast(t('ssp_none_done')); const r = getEosR(sh); r.tout = L.join('\n'); setEosR(sh, r); toast('✔ ' + L.length + ' ' + t('ssp_added_eos')); render(); },
    msToggle: v => { if (!v) return; mgrsToggle(curShift(), v); render(); },
    msAdd: () => { const el = root.querySelector('[data-inp="msAdd"]'), v = clean(el && el.value); if (!v) return; const sh = curShift(), S = msGet(sh); v.split(/\s*[,;]\s*/).filter(Boolean).forEach(n => { if (!S.add.some(x => norm(x) === norm(n))) S.add.push(n); S.off = S.off.filter(x => norm(x) !== norm(n)); }); store.set(msKey(sh), S); render(); },
    msReset: () => { store.del(msKey(curShift())); render(); },
    eosMgrsAuto: () => { const sh = curShift(), r = getEosR(sh); r.mgrs = ''; setEosR(sh, r); render(); },
    eosLang: v => { UI.eosLang = v === 'en' ? 'en' : 'es'; saveUI(); STATE.eosStep = null; render(); toast(UI.eosLang === 'en' ? '🇺🇸 EOS in English' : '🇲🇽 EOS en español'); },
    eosImgView: () => { try { const u = eosPNG(curShift()).toDataURL('image/png'); STATE.eosPrev = u; STATE.pop = 'eosImg'; renderPop(curShift()); } catch (e) { toast(e.message); } },
    eosImgAll: async () => { try { const b = await allImagesBlob(curShift()); if (!b) return toast(t('no_data')); await copyBlob(b); toast(t('img_copied')); } catch (e) { toast(t('copy_img_fail')); } },
    eosDlAll: async () => {
      const sh = curShift(), base = `EOS_${CFG.nodes.join('_')}_${sh.key}_${eosLang().toUpperCase()}`;
      download(base + '.txt', eosText(sh).text, 'text/plain;charset=utf-8');
      try { const b = await allImagesBlob(sh); if (b) await dlBlob(b, base + '_imagenes.png'); } catch (e) {}
      toast('⬇ ' + t('eos_dl_done'));
    },
    totLogClear: () => { if (!window.confirm(t('tot_log_clear') + '?')) return; store.del(totLogKey(curShift())); render(); },
    eosCopy: () => { const r = eosText(curShift()); copyText(r.text, t('eos_copied') + (r.warn.length ? ' · ⚠ ' + r.warn.length : '')); },
    eosTxt: () => { const sh = curShift(); download(`EOS_${CFG.nodes.join('_')}_${sh.key}.txt`, eosText(sh).text, 'text/plain;charset=utf-8'); },
    eosReset: () => { if (!window.confirm(t('eos_reset') + '?')) return; store.del('eosr_' + curShift().key); render(); },
    linksPop: () => { STATE.pop = 'links'; renderPop(curShift()); },
    weekSub: v => { UI.weekSub = v; saveUI(); render(); },
    ratesView: v => { UI.ratesView = v; saveUI(); render(); },
    ratesScroll: () => { UI.ratesScroll = !UI.ratesScroll; saveUI(); render(); },
    ratesPNG: () => { const sh = curShift(); ratesPNG(sh).toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `rates_${CFG.nodes.join('_')}_${sh.key}_${hm(new Date()).replace(':', '')}.png`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }, 'image/png'); },
    ratesCopy: () => {
      const CI = (W && W.ClipboardItem) || window.ClipboardItem;
      if (!CI || !navigator.clipboard || !navigator.clipboard.write) return toast(t('copy_img_fail'));
      const cv = ratesPNG(curShift());
      navigator.clipboard.write([new CI({ 'image/png': new Promise(res => cv.toBlob(res, 'image/png')) })]).then(() => toast(t('img_copied')), () => toast(t('copy_img_fail')));
    },
    bdDir: v => { UI.bdDir = v === 'ob' ? 'ob' : v === 'all' ? 'all' : 'ib'; STATE.bdI = 0; saveUI(); render(); },
    bdView: v => { UI.bdView = v; STATE.bdI = 0; saveUI(); render(); },
    bdBlk: v => { UI.bdBlk = v === 'all' ? 'all' : +v; STATE.bdI = 0; saveUI(); render(); },
    bdGray: () => { UI.bdGray = UI.bdGray === false; saveUI(); render(); },
    bdNode: v => { UI.bdNode = v; STATE.bdI = 0; saveUI(); render(); },
    bdNav: v => { STATE.bdI = (STATE.bdI || 0) + (+v || 1); STATE.bdT = Date.now(); render(); },
    bdGo: v => { STATE.bdI = +v || 0; STATE.bdT = Date.now(); render(); },
    bdAuto: () => { STATE.bdAuto = !STATE.bdAuto; STATE.bdT = Date.now(); render(); },
    bdFull: () => { try { if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen(); } catch (e) { toast('⛔ ' + e.message); } },
    tvOpen: () => { STATE.tv = true; STATE.tvT = Date.now(); STATE.pop = null; renderPop(curShift()); if (UI.min) { UI.min = false; saveUI(); applyGeom(); } renderTV(); },
    tvCfg: () => { STATE.tvCfg = !STATE.tvCfg; STATE.tvT = Date.now(); renderTV(); },
    tvTog: v => { const { on } = tvOrder(), i = on.indexOf(v); if (i >= 0) { if (on.length <= 1) return toast(t('tv_min1')); on.splice(i, 1); } else on.push(v); CFG.tvSlides = on; saveCfg(); STATE.tvI = 0; STATE.tv ? renderTV() : render(); },
    tvUp: v => { const { on } = tvOrder(), i = on.indexOf(v); if (i > 0) { [on[i - 1], on[i]] = [on[i], on[i - 1]]; CFG.tvSlides = on; saveCfg(); } STATE.tv ? renderTV() : render(); },
    tvDown: v => { const { on } = tvOrder(), i = on.indexOf(v); if (i >= 0 && i < on.length - 1) { [on[i + 1], on[i]] = [on[i], on[i + 1]]; CFG.tvSlides = on; saveCfg(); } STATE.tv ? renderTV() : render(); },
    tvExit: () => { STATE.tvCfg = false; STATE.tv = false; if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); renderTV(); },
    tvNext: () => { STATE.tvI = (STATE.tvI || 0) + 1; STATE.tvT = Date.now(); renderTV(); },
    tvPrev: () => { STATE.tvI = (STATE.tvI || 0) - 1; STATE.tvT = Date.now(); renderTV(); },
    tvGo: v => { STATE.tvI = +v; STATE.tvT = Date.now(); renderTV(); },
    tvPause: () => { STATE.tvPause = !STATE.tvPause; STATE.tvT = Date.now(); renderTV(); },
    tvFull: () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else if (root.requestFullscreen) root.requestFullscreen().catch(() => toast('Full screen not allowed')); },
    tvWin: () => window.open(FCLM + '/' + TV_HASH, 'tlc1_command_center_tv', 'popup=yes,width=' + Math.max(900, screen.availWidth - 40) + ',height=' + Math.max(600, screen.availHeight - 80) + ',left=10,top=10'),
    popClose: () => { STATE.pop = null; renderPop(curShift()); },
    attStart: v => { UI.attStart = v; UI.attMax = 240; saveUI(); render(); },
    updInstall: () => { if (STATE.upd) { window.open(STATE.upd.url, '_blank'); toast(t('upd_click')); } },
    updCheck: () => checkUpdate(true),
    topMetric: v => { if (!v) return; CFG.metricUser = CFG.metricUser || {}; const L = ['auto', 'UPH', 'CPH', 'JPH', 'PPH'], cur = CFG.metricUser[v] || 'auto'; CFG.metricUser[v] = L[(L.indexOf(cur) + 1) % L.length]; saveCfg(); toast(dn(v) + ': ' + CFG.metricUser[v]); render(); },
    pidPasteT: () => { UI.pidPaste = !UI.pidPaste; saveUI(); },
    pidPaste: async () => {
      const ta = root.querySelector('#tcc-pidpaste'), urls = String((ta && ta.value) || '').match(/https?:\/\/[^\s"'<>]+/g) || []; if (!urls.length) return toast('⛔ ' + t('pl_none'));
      toast(t('pl_reading', { n: urls.length })); const done = [], bad = [];
      for (const u of urls) {
        let q; try { q = new URL(u).searchParams; } catch (e) { bad.push(u.slice(0, 40)); continue; }
        const wh = (q.get('warehouseId') || '').toUpperCase(), pid = (q.get('processId') || '').trim(); if (!wh || !/^\d{5,}$/.test(pid)) { bad.push(u.slice(0, 40)); continue; }
        let name = '';
        try { const doc = parseHTML(await getText(FCLM + '/reports/functionRollup?reportFormat=HTML&warehouseId=' + wh + '&processId=' + pid, 2));
          doc.querySelectorAll('select option').forEach(o => { const v = clean(o.value).replace(/^0+/, ''); if (!name && v && v === pid.replace(/^0+/, '')) name = clean(o.text).replace(/^\d{5,}\s*[-–:]?\s*/, ''); });
          if (!name) { const h = doc.querySelector('h1,h2,.title,#processName'); name = h ? clean(h.textContent) : ''; } } catch (e) {}
        if (!name) name = window.prompt(t('pl_name_q', { wh, pid }), '') || ''; if (!name) { bad.push(wh + ' ' + pid); continue; }
        CFG.pids = CFG.pids || {}; CFG.pids[wh] = Object.assign({}, CFG.pids[wh], { [name]: pid });
        const d = /receiv|stow|transfer in|tsi|decant|case to cage|cage|rsr|ib /i.test(name) && !/transfer out|to /i.test(name) ? 'ib' : (dirOf(name, '') === 'ib' ? 'ib' : 'ob');
        CFG.top[wh] = CFG.top[wh] || { ib: [], ob: [] }; CFG.top[wh][d] = CFG.top[wh][d] || []; if (!CFG.top[wh][d].includes(name)) CFG.top[wh][d].push(name);
        done.push(wh + ' · ' + name + ' = ' + pid);
      }
      saveCfg(); if (ta) ta.value = '';
      Object.keys(MEM).filter(k => /^top[3-9]_/.test(k)).forEach(k => delete MEM[k]); toast('✔ ' + done.length + ' ' + t('pl_ok') + (bad.length ? ' · ⛔ ' + bad.length : ''));
      if (done.length) { const sh = curShift(); Promise.all(CFG.nodes.map(n => loadTopAll(n, sh, true))).then(renderSoft).catch(() => {}); }
      render();
    },
    pidRetry: v => { const sh = curShift(); toast(t('refreshing')); Object.keys(MEM).filter(k => /^(top[3-9]_|proclist_)/.test(k)).forEach(k => delete MEM[k]); (async () => { try { DATA.procList = DATA.procList || {}; DATA.procList[v] = await loadProcList(v, true); } catch (e) {} await loadTopAll(v, sh, true); render(); })(); },
    viewsReset: () => { Object.assign(UI, VIEW_DEFAULTS); saveUI(); toast('↺ ' + t('views_reset')); render(); },
    planReset: () => { const sh = curShift(), p = getPlan(sh); p.targets = {}; p.hc = { ib: '', ob: '' }; setPlan(sh, p); toast(t('saved')); render(); },
    attMore: () => { UI.attMax = 100000; render(); },
    topView: v => { UI.topView = v; saveUI(); render(); },
    topEmpty: () => { UI.topHideEmpty = UI.topHideEmpty === false; saveUI(); render(); },
    topSup: v => { UI.topSupport = v === 'hours' ? 'hours' : 'hide'; saveUI(); render(); },
    topAll: () => { UI.topAll = !UI.topAll; saveUI(); render(); const sh = curShift(); loadTopAll(CFG.site, sh, false).then(() => loadNow(CFG.site, sh, false)).then(d => { DATA.now[CFG.site] = d; renderSoft(); }).catch(() => {}); },
    flowIB: v => { UI.flowIB = v; saveUI(); render(); },
    flowOB: v => { UI.flowOB = v; saveUI(); render(); },
    shStep: v => { const sh = curShift(); setShift(+v < 0 ? prevShiftOf(sh) : nextShiftOf(sh)); },
    shNow: () => { STATE.shiftSel = null; onShiftChange(); try { renderDock(); } catch (e) {} },
    pickShift: v => { const [ty, d] = String(v).split('|'); const a = autoShift(); if (ty === a.type && d === iso(a.date)) STATE.shiftSel = null; else STATE.shiftSel = { type: ty, date: d }; onShiftChange(); },
    wpWeek: v => { UI.wpSel = v; UI.wpErr = ''; saveUI(); render(); },
    attStatus: v => { UI.attStatus = UI.attStatus === v && v !== 'all' ? 'all' : v; UI.attMax = 240; saveUI(); render(); },
    copyLogins: () => { const ls = [...new Set(attFiltered().map(x => x.e.login).filter(Boolean))]; if (!ls.length) return toast(t('no_data')); copyText(ls.join('\n'), ls.length + ' logins — ' + t('copied')); },
    attCSV: () => {
      const L = [['Employee ID', 'Login', 'Name', 'Dept', 'Manager', 'Shift', 'First in', 'Last punch', 'Status', 'Late min', 'Current process']];
      attFiltered().forEach(x => L.push([x.e.id, x.e.login, x.e.name, x.dept, x.e.mgr, x.e.shift, x.firstIn ? hm(new Date(x.firstIn)) : '', x.last ? hm(new Date(x.last)) : '', stLabel[x.st](), x.late == null ? '' : x.late, x.proc ? x.proc.proc : '']));
      download(`attendance_${CFG.site}_${curShift().key}.csv`, L.map(r => r.map(csvq).join(',')).join('\r\n'));
    },
    planAdd: () => {
      const wh = root.querySelector('#tcc-addwh').value, name = root.querySelector('#tcc-addname').value.trim(), tg = root.querySelector('#tcc-addtg').value;
      if (!name) return; const sh = curShift(), p = getPlan(sh); p.custom.push({ wh, name, target: tg }); setPlan(sh, p); render();
    },
    planDel: v => { const sh = curShift(), p = getPlan(sh); p.custom.splice(+v, 1); setPlan(sh, p); render(); },
    copySlack: v => { const s = eosSnap(); if (!s) return toast(t('no_data')); copyText(slackText(s, v), t('copied')); },
    eosCSV: () => { const s = eosSnap(); if (!s) return toast(t('no_data')); download(`end_of_shift_${CFG.site}_${s.key}.csv`, eosCSV(s)); },
    checkLinks: () => checkLinks(curShift()),
    stg: () => loadSTG(true).then(d => { DATA.stg = d; render(); }).catch(() => render()),
    stgCopy: () => { const s = DATA.stg; if (!s) return; copyText(Object.keys(s).map(d => `STG-${d}: ` + CFG.nodes.map(n => `${n} ${s[d][n] == null ? '—' : s[d][n]}`).join(' | ')).join('\n'), t('copied')); },
    wpPick: () => { const f = root.querySelector('#tcc-wpfile'); if (f) f.click(); },
    wpDelete: v => { if (!window.confirm(t('wp_delete') + '?')) return; wpDelete(v); UI.wpSel = ''; render(); },
    wpExport: () => { const idx = wpIndex(); const id = UI.wpSel && idx.some(x => x.id === UI.wpSel) ? UI.wpSel : (idx[0] && idx[0].id); const pl = id && wpLoad(id); if (pl) download((pl.week || 'plan') + '.json', JSON.stringify(pl), 'application/json'); },
    saveSettings: () => saveSettings(),
    resetSettings: () => { if (!window.confirm(t('reset') + '?')) return; const lang = CFG.lang; CFG = JSON.parse(JSON.stringify(DEFAULTS)); CFG.lang = lang; afterCfg(); },
    exportCfg: () => download('tlc1-command-center-settings.json', JSON.stringify(CFG, null, 2), 'application/json'),
    importCfg: () => { try { CFG = deepMerge(JSON.parse(JSON.stringify(DEFAULTS)), JSON.parse(root.querySelector('#tcc-import').value)); afterCfg(); toast(t('settings_saved')); } catch (e) { toast('JSON: ' + e.message); } },
  };
  let qT = null;
  const rerenderIfIdle = () => setTimeout(() => { const a = document.activeElement; if (!(a && root.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) render(); }, 60);
  function setShift(sh) {
    const a = autoShift(); STATE.shiftSel = (sh.key === a.key) ? null : { type: sh.type, date: iso(sh.date) };
    onShiftChange(); try { renderDock(); } catch (e) {}
  }
  // v1.37: load past shifts of the week in the background, so changing the date is instant (past shifts are saved for good)
  async function prefetchShift(sh) {
    if (+sh.start > Date.now()) return;
    await Promise.all(CFG.nodes.map(wh => loadPPR(wh, sh, false).catch(() => null)));
    await loadFRAll(sh, false, () => curShift().key === sh.key).catch(() => null);
  }
  async function prefetchWeek() {
    if (STATE.prefBusy || CFG.prefetch === 0) return; STATE.prefBusy = true;
    try {
      const n = CFG.prefetch == null ? 12 : +CFG.prefetch, cur = autoShift(); let s = cur;
      for (let k = 0; k < n; k++) {
        s = prevShiftOf(s);
        while (STATE.busy) await sleep(1500);
        const done = CFG.nodes.every(wh => { const c = MEM['ppr_' + wh + '_' + s.key] || store.get('c_ppr_' + wh + '_' + s.key, null); return c && c.final; });
        if (done) continue;
        await prefetchShift(s).catch(() => {}); await sleep(400);
      }
    } finally { STATE.prefBusy = false; }
  }
  function onShiftChange() {
    DATA.ppr = {}; DATA.fr = {}; DATA.top = {}; DATA.now = {}; DATA.hr = {}; DATA.att = null; DATA.ssp = {}; DATA.sspErr = {}; UI.eosKey = '';
    try { warmStart(); } catch (e) {}          // show whatever is already saved for that shift right away
    buildHead(); render(); STATE.next = Date.now() + CFG.refreshMin * 60000;
    refreshAll(false, false);                    // start loading at once (no wait)
  }
  function onInput(e) {
    const el = e.target, k = el.getAttribute && el.getAttribute('data-inp'); if (!k) return;
    const sh = curShift();
    if (k === 'totQ') { if (e.type !== 'input') return; STATE.totQ = el.value; clearTimeout(STATE.totT); STATE.totT = setTimeout(() => { const pos = el.selectionStart; renderPop(curShift()); const n2 = root.querySelector('[data-inp="totQ"]'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (x) {} } }, 250); return; }
    if (k === 'chgProc') { if (e.type === 'change') STATE.chgProc = el.value; return; }
    if (k === 'pid') { if (e.type !== 'change') return; const v = (/processId=(\d{5,})/.exec(el.value) || [])[1] || (/\d{6,}/.exec(el.value) || [])[0]; if (!v) { toast('⛔ processId?'); return; } const wh = el.getAttribute('data-wh'), n = el.getAttribute('data-n');
      CFG.pids = CFG.pids || {}; CFG.pids[wh] = Object.assign({}, CFG.pids[wh], { [n]: v }); saveCfg(); toast('✔ ' + dn(n) + ' = ' + v); return; }
    if (k === 'mapUnlock') { if (e.type === 'change') { const ta = el.closest('.dz') && el.closest('.dz').querySelector('textarea'); if (ta) { ta.readOnly = !el.checked; ta.classList.toggle('unl', el.checked); } } return; }
    if (k === 'colIB' || k === 'colOB') { if (e.type !== 'change' && e.type !== 'input') return; const c = Object.assign({}, CFG.colors || {}); const cur = ibobColors();
      c.ib = k === 'colIB' ? el.value : cur.ib; c.ob = k === 'colOB' ? el.value : cur.ob; c.preset = 'custom'; CFG.colors = c; saveCfg(); applyTheme();
      if (e.type === 'change') { root.querySelectorAll('.csw').forEach(b => b.classList.remove('on')); if (STATE.pop === 'colors') renderPop(curShift()); else render(); } return; }
    if (k === 'msAdd') { if (e.type === 'keydown') {} return; }
    if (k === 'eossug') { if (STATE.sug && STATE.sug[el.getAttribute('data-id')]) STATE.sug[el.getAttribute('data-id')].text = el.value; return; }
    if (k === 'eosr' || k === 'eoswip' || k === 'eosinc') {
      if (k === 'eosinc' ? e.type !== 'change' : e.type !== 'input') return;
      const r = getEosR(sh), id = el.getAttribute('data-id');
      if (k === 'eosr') { r[id] = el.value; if (id === 'mgrs' && !blank(el.value)) store.set('eosMgrs', el.value); } else if (k === 'eoswip') r.wip[id] = el.value; else r.inc[id] = el.checked;
      setEosR(sh, r); clearTimeout(STATE.eosT); STATE.eosT = setTimeout(eosPreviewUpdate, 150); return;
    }
    if (k === 'flowProc') { if (e.type === 'change') { UI.flowProc = el.value; saveUI(); render(); } return; }
    if (k === 'wpSel') { if (e.type === 'change') { UI.wpSel = el.value; UI.wpErr = ''; saveUI(); render(); } return; }
    if (k === 'attQ') {
      if (e.type !== 'input') return;
      UI.attQ = el.value; clearTimeout(qT);
      qT = setTimeout(() => { const pos = el.selectionStart; render(); const nEl = root.querySelector('[data-inp="attQ"]'); if (nEl) { nEl.focus(); try { nEl.setSelectionRange(pos, pos); } catch (_) {} } }, 300);
      return;
    }
    if (e.type !== 'change') return;
    if (k === 'shiftPick') { const [ty, d] = String(el.value).split('|'); if (ty && d) setShift(shiftAt(ty, parseISO(d))); return; }
    if (k === 'shiftDate') {
      const v = el.value; if (!/^(19|20)\d\d-\d\d-\d\d$/.test(v)) return;
      clearTimeout(STATE.dateT); STATE.dateT = setTimeout(() => { const cs = curShift(); if (iso(cs.date) !== v) setShift(shiftAt(cs.type, parseISO(v))); }, 350); return;
    }
    const p = getPlan(sh);
    if (k === 'planT') { const id = el.getAttribute('data-id'), w = wpFlow(wpFor(sh), id); if (el.value === '' || (w && w.vol != null && num(el.value) === Math.round(w.vol))) delete p.targets[id]; else p.targets[id] = el.value; }
    else if (k === 'planC') { const i = +el.getAttribute('data-id'); if (p.custom[i]) p.custom[i].target = el.value; }
    else if (k === 'planHC') { const d = el.getAttribute('data-id'), hp = hcPlan(sh), w = d === 'ib' ? hp.ibWp : hp.obWp; p.hc[d] = (w != null && num(el.value) === Math.round(w)) ? '' : el.value; }
    else if (k === 'planNotes') p.notes = el.value;
    else if (k === 'eosKey') { UI.eosKey = el.value === sh.key ? '' : el.value; render(); return; }
    else return;
    setPlan(sh, p); toast(t('saved')); rerenderIfIdle();
  }
  function bindEvents() {
    root.addEventListener('click', e => {
      if (e.target.classList && e.target.classList.contains('tcc-modal')) { STATE.pop = null; renderPop(curShift()); return; }
      const el = e.target.closest('[data-act]'); if (!el || !root.contains(el)) return;
      if (el.getAttribute('data-act') === 'pop' && e.target.closest('select,input,textarea,a,button')) return;
      const fn = ACT[el.getAttribute('data-act')]; if (fn) { e.preventDefault(); if (el.tagName === 'BUTTON') { el.classList.add('press'); setTimeout(() => el.classList.remove('press'), 180); } fn(el.getAttribute('data-v'), el); }
    });
    root.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.getAttribute && e.target.getAttribute('data-inp') === 'msAdd') { e.preventDefault(); ACT.msAdd(); } });
    root.addEventListener('change', e => { if (e.target && e.target.id === 'tcc-eosimg') { eosAddImages(e.target.files); e.target.value = ''; return; } if (e.target && e.target.id === 'tcc-wpfile') { UI.wpErr = ''; wpUpload(e.target.files && e.target.files[0]); e.target.value = ''; return; } onInput(e); });
    ['dragover', 'dragenter'].forEach(ev => root.addEventListener(ev, e => { const d = e.target.closest && e.target.closest('[data-drop]'); if (!d) return; e.preventDefault(); d.classList.add('over'); }));
    root.addEventListener('dragleave', e => { const d = e.target.closest && e.target.closest('[data-drop]'); if (d) d.classList.remove('over'); });
    root.addEventListener('drop', e => { const d = e.target.closest && e.target.closest('[data-drop]'); if (!d) return; e.preventDefault(); d.classList.remove('over'); if (d.getAttribute('data-drop') === 'img') { eosAddImages(e.dataTransfer.files); return; } UI.wpErr = ''; wpUpload(e.dataTransfer.files && e.dataTransfer.files[0]); });
    root.addEventListener('paste', e => { if (UI.tab !== 'eos' || (UI.eosSub || 'report') !== 'report') return; const fs = [...((e.clipboardData && e.clipboardData.files) || [])].filter(f => /^image\//.test(f.type)); if (fs.length) { e.preventDefault(); eosAddImages(fs); } });
    root.addEventListener('input', onInput);
    root.addEventListener('error', e => {  // badge photo failed -> initials
      const el = e.target;
      if (el && el.tagName === 'IMG' && el.classList.contains('av')) { const lg = el.getAttribute('data-lg'); if (lg && !el.getAttribute('data-tried')) { el.setAttribute('data-tried', '1'); el.src = PHOTO2(lg); return; }
        const s = document.createElement('span'); s.className = 'avi' + (el.getAttribute('data-sz') ? ' ' + el.getAttribute('data-sz') : '') + (el.getAttribute('data-v') ? ' clk' : ''); if (el.getAttribute('data-v')) { s.setAttribute('data-act', el.getAttribute('data-act') || 'emp'); s.setAttribute('data-v', el.getAttribute('data-v')); } s.textContent = el.getAttribute('data-ini') || '?'; el.replaceWith(s); }
    }, true);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && STATE.pop) { STATE.pop = null; renderPop(curShift()); return; }
      if (STATE.pop && !STATE.tv && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); popNav(e.key === 'ArrowRight' ? 1 : -1); return; }
      if (!STATE.pop && !STATE.tv && UI.tab === 'board' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === ' ') && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); if (e.key === ' ') ACT.bdAuto(); else ACT.bdNav(e.key === 'ArrowRight' ? 1 : -1); return; }
      if (STATE.tv && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { if (e.key === 'ArrowRight') ACT.tvNext(); else if (e.key === 'ArrowLeft') ACT.tvPrev(); else if (e.key === ' ') { e.preventDefault(); ACT.tvPause(); } else if (e.key === 'Escape' && !document.fullscreenElement) ACT.tvExit(); }
    });
    document.addEventListener('fullscreenchange', () => setTimeout(() => { root.classList.toggle('bdfs', document.fullscreenElement === root); applyZoom(); if (STATE.tv) renderTV(); else if (UI.tab === 'board') render(); }, 150));
    enableDrag();
  }


  /* =====================================================================
   * 15b. v1.42 — SSP OUTBOUND DOCK (loads TLC1 + QYY7)
   *  Source 1: SSP data feed (/ssp/dock/hrz/ob/fetchdata, getOutboundDockView) for the shift window.
   *  Source 2 (fallback): when an SSP Outbound page is open, this script reads it and shares the loads with the dashboard.
   * ===================================================================== */
  const SSP_BASE = 'https://trans-logistics.amazon.com/ssp/dock/hrz/ob';
  const sspCfg = () => Object.assign({ on: true, utcLocal: true, freshMin: 20, aheadH: 12, autoOpen: true }, CFG.ssp || {});
  // Relay tracking for one VRID (where is the truck now)
  const TRACK_DEF = 'https://track.relay.amazon.dev/view/NA:VR:{vrid}?m=trip&r=na&type=vehicleRun&q={vrid}&redirectUrl=https%3A%2F%2Ftrans-logistics.amazon.com%2Ffmc%2Fexecution%2Fsearch%2F{vrid}&preset=today&column=scheduled_end';
  const trackURL = v => String(sspCfg().trackUrl || TRACK_DEF).replace(/\{vrid\}/g, encodeURIComponent(String(v || '').trim()));
  const sspPageURL = n => SSP_BASE + '?nodeId=' + encodeURIComponent(n);
  // SSP takes the site's wall-clock time written as if it were UTC
  const toSspMs = d => sspCfg().utcLocal ? Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()) : +d;
  const fromSspMs = ms => { if (!sspCfg().utcLocal) return ms; const d = new Date(ms); return +new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()); };
  const MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11, ene: 0, abr: 3, ago: 7, dic: 11 };
  function sspTime(v, base) {
    if (v == null || v === '') return null;
    if (typeof v === 'number' || /^\d{10,13}$/.test(String(v))) { let n = +v; if (n < 1e12) n *= 1000; return fromSspMs(n); }
    const s = String(v).trim(); let m;
    if ((m = /(\d{1,2})-([A-Za-z]{3})-(\d{2,4})\s+(\d{1,2}):(\d{2})/.exec(s))) { const y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; return +new Date(y, MON[m[2].toLowerCase()] || 0, +m[1], +m[4], +m[5]); }
    if ((m = /(\d{4})-(\d{2})-(\d{2})[T ](\d{1,2}):(\d{2})/.exec(s))) return +new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
    if ((m = /([A-Za-z]{3})\s+(\d{1,2}),?\s+(\d{1,2}):(\d{2})/.exec(s))) { const b = base ? new Date(base) : new Date(); return +new Date(b.getFullYear(), MON[m[1].toLowerCase()] || 0, +m[2], +m[3], +m[4]); }
    if ((m = /^(\d{1,2}):(\d{2})/.exec(s)) && base) { const b = new Date(base); b.setHours(+m[1], +m[2], 0, 0); return +b; }
    const d = Date.parse(s); return isNaN(d) ? null : d;
  }
  function sspStatus(s) {
    const x = String(s || '').toLowerCase();
    if (/cancel/.test(x)) return 'cancel';
    if (/depart(ed)?$|departed|salió|salio|completed|completado|finaliz|closed/.test(x) && !/ready/.test(x)) return 'done';
    if (/ready.*depart|listo para salir|para irse|readytodepart/.test(x)) return 'ready';
    if (/progress|loading|cargando|en proceso|ready.*load|listo para carg|inprogress/.test(x)) return 'loading';
    if (/sched|agendad|programad|not started|planned/.test(x)) return 'sched';
    return x ? 'other' : 'sched';
  }
  const SSP_ST = { sched: ['📋', 'ssp_sched', 'na'], loading: ['⏳', 'ssp_loading', 'y'], ready: ['🚀', 'ssp_ready', 'o'], done: ['✅', 'ssp_done', 'g'], cancel: ['✖', 'ssp_cancel', 'r'], other: ['❓', 'ssp_other', 'na'] };
  // flatten one JSON record → [{k:'load.vrId', v:'...'}]
  function flat(o, pre, out, depth) { out = out || []; if ((depth || 0) > 6 || o == null) return out; Object.keys(o).forEach(k => { const v = o[k], kk = pre ? pre + '.' + k : k; if (v && typeof v === 'object') { if (Array.isArray(v)) v.slice(0, 8).forEach((x, i) => { if (x && typeof x === 'object') flat(x, kk + '[' + i + ']', out, (depth || 0) + 1); else out.push({ k: kk + '[' + i + ']', v: x }); }); else flat(v, kk, out, (depth || 0) + 1); } else out.push({ k: kk, v }); }); return out; }
  function pickF(F, rxs, test) { for (const rx of rxs) { const f = F.find(x => rx.test(x.k.split('.').pop()) && x.v != null && x.v !== '' && (!test || test(x.v))); if (f) return f.v; } return null; }
  function sspFromJSON(list, node) {
    return (list || []).map(el => {
      const F = flat(el), S = v => String(v);
      let route = pickF(F, [/^route$/i, /^sortRoute$/i, /^routeName$/i, /^lane$/i, /route/i], v => /->|\/|-/.test(S(v)));
      const org = pickF(F, [/^(origin|source)(Node|Facility)?(Id|Code|Name)?$/i]), dst = pickF(F, [/^dest(ination)?(Node|Facility)?(Id|Code|Name)?$/i, /^finalDestination/i]);
      if (!route && (org || dst)) route = (org || node) + '->' + (dst || '?');
      const dest = (/->\s*([A-Z0-9]{3,5})/.exec(S(route || '')) || [])[1] || (dst ? S(dst) : '');
      const sdtRaw = pickF(F, [/^scheduledDepartureTime$/i, /^sdt$/i, /scheduledDeparture/i, /departureTime/i, /^scheduledEnd/i]);
      const cptRaw = pickF(F, [/^criticalPullTime$/i, /^cpt$/i, /criticalPull/i]);
      const okDoor = v => { const x = S(v).trim(); return x && x !== '-' && x.length <= 24 && !/^\d{10,}$/.test(x) && /[A-Z]/i.test(x) && /\d/.test(x); };
      let door = pickF(F, [/^dockDoor(Name|Label|Id|Number|Code)?$/i, /^(door|gate)(Name|Label|Id|Number|Code)?$/i, /^(currentLocation|location|locationName|locationLabel|locationCode|yardLocation|trailerLocation|dockLocation)$/i, /door/i, /gate/i, /location/i], okDoor);
      if (!door) { const f = F.find(x => /door|gate|location|anden|puerta/i.test(x.k) && okDoor(x.v)); if (f) door = f.v; }
      if (!door) { const f = F.find(x => typeof x.v === 'string' && /^\s*(DD|DR)\s?-?\d{1,4}[A-Z]?\s*$/i.test(x.v)); if (f) door = f.v; }
      if (!door) { const f = F.find(x => typeof x.v === 'string' && x.v.length < 60 && /\b(DD|DR)\s?-?\d{2,4}\b/i.test(x.v) && !/->/.test(x.v)); if (f) door = (/\b(DD|DR)\s?-?\d{2,4}\b/i.exec(f.v) || [''])[0]; }
      door = door ? (doorOf(S(door)) || S(door).trim().toUpperCase()) : '';
      const pal = pickF(F, [/^palletCount$/i, /pallet/i, /^containerCount$/i, /^totalContainers?$/i, /^c$/i], v => !isNaN(+v));
      return { node, route: route ? S(route).replace(/\s+/g, '') : '', dest, vrid: S(pickF(F, [/^vrId$/i, /^vrid$/i, /^vr_?id$/i, /vrId/i]) || ''),
        st: sspStatus(pickF(F, [/^status$/i, /^loadStatus$/i, /^dockStatus$/i, /status/i]) || ''), stRaw: S(pickF(F, [/^status$/i, /^loadStatus$/i, /status/i]) || ''),
        sdt: sspTime(sdtRaw), cpt: sspTime(cptRaw), door, pallets: pal != null && pal !== '' ? +pal : null,
        carrier: S(pickF(F, [/^carrierName$/i, /^carrier$/i, /scac/i, /carrier/i]) || '').replace(/\s*\[.*?\]/g, ''), trailer: S(pickF(F, [/^trailerNumber$/i, /^trailerId$/i, /trailer(Number|Id)/i]) || ''), planId: S(pickF(F, [/^planId$/i]) || '') };
    }).filter(r => r.vrid || r.route);
  }
  // read the Outbound table on the SSP page (column names in English or Spanish)
  // the door text inside a cell: "DD128", "DD 128 Since 01:22", "Door 12", "PS-14", "Andén 5", "Gate 3"
  const DOOR_RX = /\b(DD|DR|OB|IB|PS|YD|DOOR|GATE|PUERTA|AND[EÉ]N|ANDEN|DOCK|D)[\s#:-]*(\d{1,4}[A-Z]?)\b/i;
  function doorOf(txt) { const s = clean(txt || '').replace(/Since.*$/i, '').replace(/Desde.*$/i, '').trim(); if (!s || s === '-' || s === '—') return ''; const m = DOOR_RX.exec(s); if (m) return (m[1].toUpperCase() === 'D' ? 'DD' : m[1].toUpperCase().replace('ANDÉN', 'ANDEN')) + m[2].toUpperCase(); return s.length <= 14 && /\d/.test(s) && /[A-Z]/i.test(s) && !/->/.test(s) ? s.toUpperCase() : ''; }
  function sspTable(doc) {   // the loads table = #dashboard, or the table with the most rows that have a route (not the search panel)
    const t0 = doc.querySelector('table#dashboard'); if (t0) return t0;
    let best = null, bn = 0; doc.querySelectorAll('table').forEach(t => { const n = [...t.querySelectorAll('tbody tr')].filter(r => /[A-Z][A-Z0-9]{2,4}->[A-Z0-9]/.test(r.textContent)).length; if (n > bn) { bn = n; best = t; } }); return best;
  }
  function sspFromDOM(doc, node) {
    const tb = sspTable(doc), out = []; if (!tb) { out.heads = []; return out; }
    const hr = [...tb.querySelectorAll('thead tr')].sort((a, b) => b.children.length - a.children.length)[0] || tb.querySelector('tr');
    const H = hr ? [...hr.children].map(c => clean(c.textContent).toLowerCase()) : [];
    const col = (rx) => H.findIndex(h => rx.test(h));
    const I = { st: col(/^(status|estado)$/), route: col(/^(sort\/route|route|ruta|clasificar\/dirigir|clasificar)$/), loc: col(/location|ubicaci|door|puerta|gate|dock door|anden|andén/), vr: col(/^(vr ?id)$/), c: col(/^c$/), car: col(/^(carrier|transportista)$/), sdt: col(/^sdt$/), cpt: col(/^cpt$/), tr: col(/^(trailer|remolque|equipment)/) };
    let day = null;
    tb.querySelectorAll('tr').forEach(tr => {
      const txt = clean(tr.textContent), w = /Departure Window[:\s]*(\d{1,2}-[A-Za-z]{3}-\d{2,4})(?:\s+(\d{1,2}:\d{2}))?/i.exec(txt);
      if (w) { day = sspTime(w[1] + ' ' + (w[2] || '00:00')); return; }
      const td = [...tr.querySelectorAll('td')]; if (td.length < 5) return;
      const off = Math.max(0, td.length - H.length), cell = i => i >= 0 && td[i + off] ? clean(td[i + off].textContent) : '';
      const all = td.map(c => clean(c.textContent));
      const route = (cell(I.route).match(/[A-Z][A-Z0-9]{2,4}->[A-Z0-9]+/) || all.join(' ').match(/[A-Z][A-Z0-9]{2,4}->[A-Z0-9]+/) || [])[0] || '';
      const vrid = (cell(I.vr).match(/\b[0-9A-Z]{7,12}\b/) || [])[0] || (all.find(x => /^\d{2,3}[A-Z0-9]{5,10}$/.test(x)) || '');
      if (!route && !vrid) return;
      const attrTxt = el => [el.getAttribute('title'), el.getAttribute('data-original-title'), el.getAttribute('data-content'), el.value].concat([...el.querySelectorAll('[title],[data-original-title],input,option:checked')].map(x => x.getAttribute('title') || x.getAttribute('data-original-title') || x.value || '')).filter(Boolean).join(' ');
      const locEl = I.loc >= 0 ? td[I.loc + off] : null;
      const doorT = doorOf(cell(I.loc)) || (locEl ? doorOf(attrTxt(locEl)) : '') || doorOf((all.find(x => DOOR_RX.test(x) && x.length <= 30 && !/->/.test(x)) || '')) || doorOf((td.map(attrTxt).find(x => /\b(DD|DR)\s?-?\d{2,4}\b/i.test(x)) || '')), stT = (cell(I.st) || all.find(x => /complet|sched|agend|loading|carg|ready|listo|depart|cancel/i.test(x)) || '').replace(/Since.*$/i, '');
      const cT = cell(I.c);
      out.push({ node, route, dest: (/->([A-Z0-9]+)/.exec(route) || [])[1] || '', vrid, st: sspStatus(stT), stRaw: stT, sdt: sspTime(cell(I.sdt), day), cpt: sspTime(cell(I.cpt), day),
        door: doorT, pallets: /^\d{1,3}$/.test(cT) ? +cT : null, carrier: cell(I.car).replace(/\s*\[.*?\]/g, ''), trailer: cell(I.tr), planId: tr.id || '' });
    });
    out.heads = H; return out;
  }
  // SSP security token: read from the SSP page (hidden input / meta). Needed for POST requests.
  function sspTokenFrom(htmlOrDoc) {
    try {
      if (htmlOrDoc && htmlOrDoc.querySelector) { const el = htmlOrDoc.querySelector("input[name='__token_'],input[name=__token_],meta[name='anti-csrftoken-a2z'],meta[name=csrf-token],input[name=csrfToken]"); if (el) return el.value || el.content || ''; return ''; }
      const s = String(htmlOrDoc || ''), m = /name=['"]__token_['"]\s+value=['"]([^'"]+)/.exec(s) || /value=['"]([^'"]+)['"]\s+name=['"]__token_['"]/.exec(s) || /anti-csrftoken-a2z['"]\s+content=['"]([^'"]+)/.exec(s) || /csrf-?token['"]\s+content=['"]([^'"]+)/i.exec(s);
      return m ? m[1] : '';
    } catch (e) { return ''; }
  }
  let SSP_TOK = { v: '', ts: 0 };
  async function sspToken(viaPage, node) {
    if (viaPage) return sspTokenFrom(document);
    if (SSP_TOK.v && Date.now() - SSP_TOK.ts < 15 * 60000) return SSP_TOK.v;
    const r = await http(sspPageURL(node || CFG.site), { forceGM: true });
    if (/midway-auth|\/SSO\/|federate|signin/i.test(r.url || '') || r.status === 401 || r.status === 403) throw new Error('HTTP ' + (r.status || 401) + ' — ' + t('ssp_login'));
    SSP_TOK = { v: sspTokenFrom(r.text), ts: Date.now() }; return SSP_TOK.v;
  }
  async function sspPost(node, a, b, viaPage) {
    const tok = await sspToken(viaPage, node).catch(e => { if (!viaPage) throw e; return ''; });
    const one = async params => {
      if (tok) params.__token_ = tok;
      const body = new URLSearchParams(params).toString(), headers = { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/json, text/javascript, */*' };
      if (tok) headers['anti-csrftoken-a2z'] = tok;
      const r = viaPage ? await fetch(SSP_BASE + '/fetchdata', { method: 'POST', body, headers, credentials: 'include', cache: 'no-store' }).then(async x => ({ status: x.status, text: await x.text(), url: x.url }))
        : await http(SSP_BASE + '/fetchdata', { method: 'POST', body, headers, forceGM: true });
      if (r.status === 401 || r.status === 403) throw new Error('HTTP ' + r.status + ' — ' + t('ssp_login'));
      if (r.status < 200 || r.status >= 300) throw new Error('HTTP ' + r.status);
      try { return JSON.parse(r.text); } catch (e) { throw new Error(/<html|<!doctype/i.test(r.text) ? t('ssp_login') : 'Not JSON'); }
    };
    const full = { entity: 'getOutboundDockView', nodeId: node, startDate: String(toSspMs(a)), endDate: String(toSspMs(b)),
      loadCategories: 'outboundScheduled,outboundInProgress,outboundReadyToDepart,outboundDeparted,outboundCancelled', shippingPurposeType: 'TRANSSHIPMENT,NON-TRANSSHIPMENT' };
    let j, err;
    try { j = await one(full); } catch (e) { err = e; }
    if (!j || !Array.isArray(sspList(j)) || !sspList(j).length) { try { const k = await one({ entity: 'getDefaultOutboundDockView', nodeId: node }); if (Array.isArray(sspList(k)) && (sspList(k).length || !j)) j = k; } catch (e) { if (!j) throw err || e; } }
    return j;
  }
  const sspList = j => (j && j.ret && (j.ret.aaData || j.ret.data)) || (j && j.aaData) || [];
  const sspWin = sh => [new Date(+sh.start - 2 * 36e5), new Date(+sh.end + sspCfg().aheadH * 36e5)];
  // bridge data is saved per node AND per shift; a past shift is final, the current one must be fresh
  const sspBridge = (node, sh) => { const br = store.get('sspbr_' + node + '_' + sh.key, null); if (!br) return null; const past = Date.now() > +sh.end + 60 * 60000;
    return past && br.ts > +sh.end + 30 * 60000 ? br : (Date.now() - br.ts < sspCfg().freshMin * 60000 ? br : null); };
  function sspAsk(sh) { const [a, b] = sspWin(sh); store.set('sspReq', { key: sh.key, a: +a, b: +b, ts: Date.now(), type: sh.type, date: iso(sh.date) }); }
  async function loadSSP(node, sh, force) {
    const [a, b] = sspWin(sh), key = 'ssp_' + node + '_' + sh.key, br = sspBridge(node, sh);
    if (br && br.src === 'api') { DATA.sspSample = DATA.sspSample || {}; DATA.sspSample[node] = br.sample || []; DATA.sspHead = DATA.sspHead || {}; DATA.sspHead[node] = br.heads || null; return { src: 'tab', ts: br.ts, rows: br.rows || [] }; }
    try {
      return await cached(key, Math.min(maxAge(), 3 * 60000), () => track('ssp_' + node, 'SSP Outbound Dock ' + node, sspPageURL(node), async () => {
        const j = await sspPost(node, a, b, false), L = sspList(j);
        if (!Array.isArray(L)) throw new Error('Unexpected SSP answer');
        DATA.sspSample = DATA.sspSample || {}; DATA.sspSample[node] = L[0] ? flat(L[0]).slice(0, 80) : [];
        return { src: 'api', ts: Date.now(), rows: sspFromJSON(L, node) };
      }), force);
    } catch (e) {   // fallback: loads shared by an open SSP tab
      if (br) { if (SRC['ssp_' + node]) { SRC['ssp_' + node].ok = true; SRC['ssp_' + node].err = ''; } DATA.sspSample = DATA.sspSample || {}; DATA.sspSample[node] = br.sample || []; DATA.sspHead = DATA.sspHead || {}; DATA.sspHead[node] = br.heads || null; return { src: br.src === 'api' ? 'tab' : 'page', ts: br.ts, rows: br.rows || [] }; }
      throw e;
    }
  }
  // open SSP in a background tab once, so it can feed both nodes (only when nothing else works)
  function sspConnect(manual) {
    const last = store.get('sspOpen', 0); if (!manual && (!sspCfg().autoOpen || Date.now() - last < 3 * 36e5)) return false;
    store.set('sspOpen', Date.now());
    try { if (typeof GM_openInTab === 'function') GM_openInTab(sspPageURL(CFG.site), { active: !!manual, insert: true, setParent: true }); else window.open(sspPageURL(CFG.site), '_blank'); } catch (e) { window.open(sspPageURL(CFG.site), '_blank'); }
    toast('🔌 ' + t('ssp_connecting')); return true;
  }
  async function loadSSPAll(sh, force) {
    if (!sspCfg().on) return; DATA.ssp = DATA.ssp || {}; DATA.sspErr = DATA.sspErr || {};
    await Promise.all(CFG.nodes.map(n => loadSSP(n, sh, force).then(d => { DATA.ssp[n] = d; DATA.sspErr[n] = ''; }).catch(e => { DATA.sspErr[n] = e.message; })));
    if (CFG.nodes.some(n => DATA.sspErr[n])) { sspAsk(sh); if (sspConnect(false)) setTimeout(() => loadSSPAll(curShift(), false).then(renderSoft), 25000);
      else if (!STATE.sspWait) { STATE.sspWait = 1; setTimeout(() => { STATE.sspWait = 0; if (curShift().key === sh.key) loadSSPAll(sh, false).then(renderSoft); }, 12000); } }
  }
  // ---------- on the SSP Outbound page itself: share the loads with the dashboard (no panel on top of SSP) ----------
  function sspPageBridge() {
    const pageNode = (new URLSearchParams(location.search).get('nodeId') || (document.querySelector('[name=nodeId],#nodeId') || {}).value || CFG.site).toUpperCase();
    // v1.51: one small square (no panel). Green = sending to the dashboard, red = problem. Click = send now. Hover = details.
    const st = document.createElement('style');
    st.textContent = '#tcc-sspsq{position:fixed;left:10px;bottom:10px;z-index:2147483000;width:38px;height:38px;border-radius:9px;background:#11161f;color:#9fb4d0;border:2px solid #3a4659;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35);transition:transform .12s}'
      + '#tcc-sspsq:hover{transform:scale(1.08)}#tcc-sspsq.ok{border-color:#32d74b;color:#e6ebf3}#tcc-sspsq.bad{border-color:#ff453a;color:#ff8a82}#tcc-sspsq.busy svg{animation:tccsp 0.9s linear infinite}'
      + '#tcc-sspsq b{position:absolute;right:-7px;top:-7px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#1F6FFF;color:#fff;font:800 10px/18px "Segoe UI",Arial;text-align:center}#tcc-sspsq.bad b{background:#ff453a}'
      + '#tcc-sspsq i{position:absolute;left:44px;bottom:2px;white-space:nowrap;background:#11161f;color:#e6ebf3;border:1px solid #3a4659;border-radius:7px;padding:4px 8px;font:600 11px "Segoe UI",Arial;font-style:normal;opacity:0;pointer-events:none;transition:opacity .2s}#tcc-sspsq.flash i,#tcc-sspsq:hover i{opacity:1}'
      + '@keyframes tccsp{0%{opacity:1}50%{opacity:.35}100%{opacity:1}}';
    document.head.appendChild(st);
    const pill = document.createElement('div'); pill.id = 'tcc-sspsq';
    pill.innerHTML = TRAILER_SVG.replace('width="2.2em" height="0.95em"', 'width="26" height="11"') + '<b>…</b><i></i>';
    document.body.appendChild(pill);
    let flashT = 0;
    const say = (m, state, count, flash) => { pill.title = 'Command Center · ' + m + '\n' + t('ssp_sq_h'); pill.querySelector('i').textContent = m; pill.className = state || ''; pill.querySelector('b').textContent = count == null ? '…' : count;
      if (flash) { pill.classList.add('flash'); clearTimeout(flashT); flashT = setTimeout(() => pill.classList.remove('flash'), 3500); } };
    say(t('ssp_reading'));
    let busy = false, lastReq = 0;
    const pull = async (sh, a, b) => {
      const msg = [];
      for (const n of CFG.nodes) {          // one open SSP tab feeds TLC1 AND QYY7
        let rows = [], src = 'page', sample = [], heads = null, err = '';
        try { const j = await sspPost(n, new Date(a), new Date(b), true), L = sspList(j); if (Array.isArray(L) && L.length) { rows = sspFromJSON(L, n); src = 'api'; sample = flat(L[0]).slice(0, 80); } } catch (e) { err = e.message; }
        if (n === pageNode) { const D = sspFromDOM(document, n); heads = D.heads || null;
          if (!rows.length && sh.key === autoShift().key) rows = D;
          else if (rows.length && D.length) { const byV = new Map(D.filter(x => x.vrid && x.door).map(x => [x.vrid, x.door])); rows.forEach(r => { if (!r.door && byV.has(r.vrid)) r.door = byV.get(r.vrid); }); } }
        doorMemo(rows);
        if (rows.length || src === 'api') store.set('sspbr_' + n + '_' + sh.key, { ts: Date.now(), src, rows, sample, heads });
        msg.push(n + (rows.length ? ' ✔ ' + rows.length : err ? ' ⛔ ' + err : ' 0'));
      }
      return msg.join(' · ');
    };
    const cnt = () => CFG.nodes.reduce((s, n) => { const b = store.get('sspbr_' + n + '_' + autoShift().key, null); return s + (b && b.rows ? b.rows.length : 0); }, 0);
    const run = async manual => {
      if (busy) { if (manual) say(t('ssp_busy'), 'busy', null, true); return; } busy = true; pill.classList.add('busy');
      try {
        const cur = autoShift(), [a, b] = sspWin(cur); let m = (shiftLabel(cur)) + ': ' + await pull(cur, +a, +b);
        const q = store.get('sspReq', null);           // the dashboard asked for another date / shift
        if (q && q.key !== cur.key && Date.now() - q.ts < 15 * 60000 && (q.ts > lastReq || manual)) { lastReq = q.ts; const sh = shiftAt(q.type, parseISO(q.date)); m += '  |  ' + shiftLabel(sh) + ': ' + await pull(sh, q.a, q.b); }
        const bad = /⛔/.test(m) && !/✔/.test(m);
        say((manual ? '✔ ' + t('ssp_sent') + ' · ' : '') + m + ' · ' + hm(new Date()), bad ? 'bad' : 'ok', cnt(), manual); store.set('sspPing', Date.now());
      } catch (e) { say('⛔ ' + e.message, 'bad', null, true); } finally { busy = false; pill.classList.remove('busy'); }
    };
    pill.addEventListener('click', () => { say(t('ssp_sending'), 'busy', null, true); run(true); });
    setTimeout(run, 2500); setInterval(run, 60000);
    setInterval(() => { const q = store.get('sspReq', null); if (q && q.ts > lastReq && Date.now() - q.ts < 15 * 60000) run(false); }, 4000);   // answer date requests within seconds
  }
  // ---------- v1.51 DEPARTURES: when a truck changes to Departed → message in the dashboard (+ desktop / Slack if turned on) ----------
  const depCfg = () => Object.assign({ dash: true, desk: true, slack: false }, (sspCfg().notify || {}));
  const depMsg = (r, lang, plain) => { const L = (es, en) => lang === 'en' ? en : es;
    return (plain ? '' : '🚚 ') + L('Salió', 'Departed') + ' ' + (r.route || (r.node + '->' + r.dest)) + ' | VRID ' + r.vrid + (r.door ? ' | ' + r.door : '') + (r.pallets != null ? ' | ' + r.pallets + ' pallets' : '') + (r.carrier ? ' | ' + r.carrier : '') + ' | ' + hm(new Date(r.ts || Date.now())); };
  function sspNotify(r) {
    const N = depCfg(), lg = CFG.lang === 'en' ? 'en' : 'es', txt = depMsg(r, lg);
    if (N.dash) { try { toast(txt); } catch (e) {} STATE.depNew = (STATE.depNew || 0) + 1; }
    if (N.desk) { try { if (typeof GM_notification === 'function') GM_notification({ title: 'Command Center · ' + r.node, text: txt.replace(/^🚚 /, ''), timeout: 20000, onclick: () => { try { window.focus(); goTab('dock'); } catch (e) {} } }); } catch (e) {} }
    if (N.slack && String((CFG.slack || {}).webhook || '').trim()) webhookPost(depMsg(r, 'es', true) + '\n' + trackURL(r.vrid)).catch(e => console.warn('[TLC1 CC] slack', e.message));
  }
  function sspDetect(sh) {
    if (!sh || sh.key !== autoShift().key) return [];
    const notified = new Set(store.get('sspNotified', []) || []), ev = [];
    CFG.nodes.forEach(n => {
      const d = (DATA.ssp || {})[n]; if (!d || !d.rows) return; doorMemo(d.rows);
      const k = 'sspSeen_' + n, prev = store.get(k, null), cur = Object.assign({}, prev || {});
      d.rows.forEach(r => { if (!r.vrid) return;
        if (prev && r.st === 'done') { const p = prev[r.vrid], fresh = !p && r.sdt && Math.abs(Date.now() - r.sdt) < 45 * 60000;
          if ((p && p !== 'done') || fresh) { const id = n + '|' + r.vrid; if (!notified.has(id)) { notified.add(id); ev.push(Object.assign({}, r, { node: n, ts: Date.now() })); } } }
        cur[r.vrid] = r.st; });
      const ks = Object.keys(cur); if (ks.length > 800) ks.slice(0, ks.length - 800).forEach(x => delete cur[x]);
      store.set(k, cur);
    });
    if (!ev.length) return ev;
    store.set('sspNotified', [...notified].slice(-600));
    store.set('sspEvents', (store.get('sspEvents', []) || []).concat(ev.map(r => ({ ts: r.ts, node: r.node, route: r.route, dest: r.dest, vrid: r.vrid, door: r.door, pallets: r.pallets, carrier: r.carrier, sdt: r.sdt }))).slice(-200));
    ev.forEach(sspNotify);
    return ev;
  }
  function depFeedHTML(sh) {
    const N = depCfg(), wh = !!String((CFG.slack || {}).webhook || '').trim(), E = (store.get('sspEvents', []) || []).filter(e => e.ts >= +sh.start - 36e5 && e.ts <= +sh.end + 2 * 36e5).reverse();
    const T = (k, on, l, ttl) => `<button data-act="depNote" data-v="${k}" class="sm ${on ? 'on' : ''}" title="${esc(ttl || '')}">${on ? '✔' : '○'} ${l}</button>`;
    return `<div class="card ob dep-card"><h3><span class="c-ob">🔔 ${t('dep_title')}</span><span class="pill p-${E.length ? 'g' : 'na'}" style="min-width:auto">${E.length}</span><span class="tag mut">${t('dep_every', { s: sspCfg().pollSec || 60 })}</span></h3>
      <div class="chips" style="margin:0 0 .3em"><span class="mut sm">${t('dep_where')}:</span>${T('dash', N.dash, '🖥 ' + t('dep_dash'))}${T('desk', N.desk, '💻 ' + t('dep_desk'), t('dep_desk_h'))}${T('slack', N.slack, '💬 Slack' + (wh ? '' : ' ⚠'), wh ? t('dep_slack_h') : t('dep_slack_nowh'))}</div>
      ${E.length ? `<div class="depl">${E.slice(0, 24).map(e => `<div class="depr"><b>${hm(new Date(e.ts))}</b><span class="tag">${esc(e.node)}</span><span>${esc(e.route || e.dest)}</span><a class="trk on mono" href="${esc(trackURL(e.vrid))}" target="_blank" rel="noopener">${esc(e.vrid)} <span>📍</span></a><span class="mut">${esc(e.door || '')}${e.pallets != null ? ' · ' + e.pallets + ' pal' : ''}${e.carrier ? ' · ' + esc(e.carrier) : ''}</span></div>`).join('')}</div>` : `<div class="hint">${t('dep_none')}</div>`}</div>`;
  }

  // ---------- model for the Dock tab ----------
  function doorMemo(rows) {   // remember VRID → door; fill doors that SSP dropped (departed trucks)
    const M = store.get('sspDoors', {}) || {}; let ch = 0;
    rows.forEach(r => { if (!r.vrid) return; if (r.door) { if (M[r.vrid] !== r.door) { M[r.vrid] = r.door; ch = 1; } } else if (M[r.vrid]) { r.door = M[r.vrid]; r.doorMem = 1; } });
    if (ch) { const k = Object.keys(M); if (k.length > 3000) k.slice(0, k.length - 3000).forEach(x => delete M[x]); store.set('sspDoors', M); }
    return rows;
  }
  function sspRows(sh, node) {
    const d = (DATA.ssp || {})[node]; if (!d) return null;
    if (!d._dm) { doorMemo(d.rows); d._dm = 1; }
    return d.rows.slice().sort((x, y) => (x.sdt || 9e15) - (y.sdt || 9e15));
  }
  const inShift = (r, sh) => r.sdt != null && r.sdt >= +sh.start && r.sdt < +sh.end;
  function sspStats(rows, sh) {
    const S = { n: 0, done: 0, loading: 0, ready: 0, sched: 0, cancel: 0, late: 0, pal: 0, next: 0 }, now = Date.now();
    rows.filter(r => inShift(r, sh)).forEach(r => { S.n++; S[r.st] = (S[r.st] || 0) + 1; if (r.st === 'done') S.pal += r.pallets || 0; if (r.st !== 'done' && r.st !== 'cancel' && r.sdt < now) S.late++; });
    S.next = rows.filter(r => r.sdt >= now && r.sdt < now + 36e5 && r.st !== 'done' && r.st !== 'cancel').length;
    return S;
  }
  // EOS: loads that left in this shift, in the team format "DD128 TLC1->MEX6 VRID:113HGF4Q1 14"
  function sspEosLines(sh) {   // v1.69: one trailer (same VRID) loaded at TLC1 and QYY7 = ONE load "QYY7-TLC1 → GDL1", pallets added up
    const M = new Map(), L = [];
    CFG.nodes.forEach(n => (sspRows(sh, n) || []).filter(r => inShift(r, sh) && r.st === 'done').forEach(r => {
      const k = r.vrid || (n + '|' + r.dest + '|' + r.sdt), x = M.get(k);
      if (!x) M.set(k, { nodes: [n], dest: r.dest, route: r.route, door: r.door, vrid: r.vrid, pal: r.pallets });
      else { if (!x.nodes.includes(n)) x.nodes.push(n); if (r.pallets != null) x.pal = (x.pal || 0) + r.pallets; if (!x.door && r.door) x.door = r.door; }
    }));
    M.forEach(x => { const route = x.nodes.length > 1 ? x.nodes.slice().sort((a, b) => a === CFG.site ? 1 : b === CFG.site ? -1 : 0).join('-') + '->' + x.dest : (x.route || (x.nodes[0] + '->' + x.dest));
      L.push([x.door, route, 'VRID:' + (x.vrid || '—'), x.pal != null ? x.pal : ''].filter(v => v !== '' && v != null).join(' ')); });
    return L;
  }
  RENDER.dock = function (sh) {
    const now = Date.now(), view = UI.dockSt || 'all', win = UI.dockWin || 'shift', B = (act, v, on, l, ttl) => `<button data-act="${act}" data-v="${v}" class="${on ? 'on' : ''}"${ttl ? ` title="${esc(ttl)}"` : ''}>${l}</button>`;
    const tabOpen = Date.now() - (store.get('sspPing', 0) || 0) < 3 * 60000;
    let o = `<div class="chips dk-shift"><button data-act="shStep" data-v="-1" title="${esc(t('sh_prev'))}">◀</button><b>${esc(shiftLabel(sh))}</b><button data-act="shStep" data-v="1" title="${esc(t('sh_next'))}">▶</button>
      <input type="date" data-inp="shiftDate" value="${iso(sh.date)}" title="${esc(t('sh_date'))}">${STATE.shiftSel ? `<button data-act="shNow" class="sm">⟲ ${t('sh_now')}</button>` : ''}
      <span class="tag ${tabOpen ? 'c-g' : 'mut'}" title="${esc(t('ssp_tab_h'))}">${tabOpen ? '🟢 ' + t('ssp_tab_on') : '⚪ ' + t('ssp_tab_off')}</span><span class="hint" style="margin:0">${t('ssp_date_h')}</span></div>
      <div class="chips">${['all', 'sched', 'loading', 'ready', 'done', 'cancel', 'late'].map(k => B('dockSt', k, view === k, k === 'all' ? t('all') : k === 'late' ? '⛔ ' + t('ssp_late') : SSP_ST[k][0] + ' ' + t(SSP_ST[k][1]))).join('')}<span class="mut">|</span>
      ${B('dockWin', 'shift', win === 'shift', t('ssp_w_shift'))}${B('dockWin', 'next', win === 'next', t('ssp_w_next'))}${B('dockWin', 'all', win === 'all', t('ssp_w_all'))}<span class="mut">|</span>
      <button data-act="dockRefresh">⟳ ${t('refresh')}</button><button data-act="dockCopy">📋 ${t('ssp_copy')}</button><button data-act="dockTrack" title="${esc(t('trk_all_h'))}">📍 ${t('trk_all')}</button><button data-act="dockToEos" title="${esc(t('ssp_to_eos_h'))}">➕ ${t('ssp_to_eos')}</button><button data-act="dockDiag" class="${UI.dockDiag ? 'on' : ''}">🔎 ${t('diag')}</button>
      <span style="flex:1"></span>${CFG.nodes.map(n => `<a class="vlink" href="${esc(sspPageURL(n))}" target="_blank" rel="noopener">SSP ${esc(n)} <span class="ext">↗</span></a>`).join('')}</div>`;
    STATE.depNew = 0;
    const anyErr = CFG.nodes.some(n => (DATA.sspErr || {})[n] && !(DATA.ssp || {})[n]);
    if (anyErr) o += `<div class="card" style="border-color:var(--o)"><b>🔌 ${t('ssp_conn_t')}</b><div class="hint" style="margin:.3em 0">${t('ssp_conn_h')}</div><button data-act="sspConnect" class="on">🔌 ${t('ssp_conn_b')}</button></div>`;
    o += `<div class="grid2 dk-grid">`;
    const inWin = (r, w) => w === 'all' ? true : w === 'next' ? (r.sdt >= now - 36e5 && r.sdt < now + 6 * 36e5) : inShift(r, sh);
    const dayTag = ms => { const d = new Date(ms); return iso(d) === iso(sh.start) || iso(d) === iso(sh.end) ? '' : ' <span class="mut sm">' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '</span>'; };
    CFG.nodes.forEach(n => {
      const rows = sspRows(sh, n), err = (DATA.sspErr || {})[n], d = (DATA.ssp || {})[n];
      o += `<div class="card ob"><h3><span class="c-ob">${TRAILER_SVG} ${esc(n)} · ${t('tab_dock')}</span>${d ? `<span class="tag mut">${d.src === 'page' ? '📄 ' + t('ssp_src_page') : d.src === 'tab' ? '🔗 ' + t('ssp_src_tab') : '⚡ ' + t('ssp_src_api')} · ${hm(new Date(d.ts))}</span>` : ''}</h3>`;
      if (!rows) { o += err ? `<div class="err">${esc(err)}</div><div class="hint">${t('ssp_help')} <a href="${esc(sspPageURL(n))}" target="_blank" rel="noopener">SSP ${esc(n)} ↗</a></div>` : loadingOr(false, ''); o += '</div>'; return; }
      const Rw = rows.filter(r => inWin(r, win)), S = sspStats(Rw.map(r => r), { start: new Date(-8.64e15), end: new Date(8.64e15) });
      const K = (f, l, v, c, ttl) => `<div class="dk-k ${c || ''} ${f ? 'clk' : ''} ${f && view === f ? 'sel' : ''}"${f ? ` data-act="dockSt" data-v="${f}"` : ''} title="${esc((ttl ? ttl + ' · ' : '') + (f ? t('dk_click_f') : ''))}"><b>${v}</b><span>${l}</span></div>`;
      o += `<div class="dk-ks">${K('all', t('ssp_loads'), S.n)}${K('done', '✅ ' + t('ssp_done'), S.done, 'g')}${K('loading', '⏳ ' + t('ssp_loading'), S.loading, 'y')}${K('ready', '🚀 ' + t('ssp_ready'), S.ready, 'o')}${K('sched', '📋 ' + t('ssp_sched'), S.sched)}${K('cancel', '✖ ' + t('ssp_cancel'), S.cancel || 0, (S.cancel ? 'r' : ''))}${K('late', '⛔ ' + t('ssp_late'), S.late, S.late ? 'r' : '', t('ssp_late_h'))}${K('', '📦 Pallets', S.pal, '', t('ssp_pal_h'))}</div>`;
      const dests = {}; Rw.forEach(r => { const k = r.dest || '?', x = dests[k] = dests[k] || { n: 0, done: 0, pal: 0 }; x.n++; if (r.st === 'done') { x.done++; x.pal += r.pallets || 0; } });
      const dk = Object.keys(dests).sort((a, b) => dests[b].n - dests[a].n);
      if (dk.length) o += `<div class="chips" style="margin:.3em 0">${dk.map(k => `<span class="tag" title="${dests[k].pal} pallets">${esc(k)} <b>${dests[k].done}/${dests[k].n}</b></span>`).join('')}</div>`;
      let L = Rw.slice();
      if (!Rw.length && rows.length) o += `<div class="hint c-y">⚠ ${t('ssp_out_win', { n: rows.length })}</div>`;
      if (view === 'late') L = L.filter(r => r.st !== 'done' && r.st !== 'cancel' && r.sdt != null && r.sdt < now); else if (view !== 'all') L = L.filter(r => r.st === view);
      if (view !== 'all') o += `<div class="chips" style="margin:.2em 0"><span class="pill p-na sm" style="min-width:auto">${t('dk_filter')}: <b>${view === 'late' ? t('ssp_late') : t(SSP_ST[view][1])}</b> · ${L.length}</span><button data-act="dockSt" data-v="all" class="sm">✕ ${t('all')}</button></div>`;
      o += `<div class="dk-tw"><table class="st dk-tb"><thead><tr><th>SDT</th><th>${t('ssp_route')}</th><th>VRID</th><th>${t('status')}</th><th>${t('ssp_door')}</th><th class="n">Pallets</th><th>${t('ssp_carrier')}</th></tr></thead><tbody>` +
        (L.length ? L.slice(0, 200).map(r => { const left = r.sdt != null ? r.sdt - now : null, late = r.st !== 'done' && r.st !== 'cancel' && left != null && left < 0, soon = !late && r.st !== 'done' && left != null && left < 36e5, s = SSP_ST[r.st] || SSP_ST.other;
          return `<tr class="${late ? 'dk-late' : soon ? 'dk-soon' : ''}"><td><b>${r.sdt ? hm(new Date(r.sdt)) : '—'}</b>${r.sdt ? dayTag(r.sdt) : ''}${r.sdt && r.st !== 'done' && r.st !== 'cancel' ? `<div class="sm ${late ? 'c-r' : soon ? 'c-o' : 'mut'}">${late ? '−' + countdown(-left).slice(0, 5) : countdown(left).slice(0, 5)}</div>` : ''}</td>
            <td>${esc(r.route || r.dest)}</td><td class="mono">${r.vrid ? `<a class="trk ${r.st === 'done' ? 'on' : ''}" href="${esc(trackURL(r.vrid))}" target="_blank" rel="noopener" title="${esc(t('trk_h'))}">${esc(r.vrid)} <span>📍</span></a>` : '—'}</td><td><span class="pill p-${s[2]} sm" title="${esc(r.stRaw)}">${s[0]} ${t(s[1])}</span></td><td>${r.door ? `<b${r.doorMem ? ` class="mut" title="${esc(t('ssp_door_mem'))}"` : ''}>${esc(r.door)}</b>` : `<span class="mut" title="${esc(r.st === 'done' ? t('ssp_door_gone') : t('ssp_door_none'))}">—</span>`}</td><td class="n">${r.pallets == null ? '—' : r.pallets}</td><td class="sm">${esc(r.carrier || '—')}</td></tr>`; }).join('')
          : `<tr><td colspan="7" class="mut">${t('no_data')}</td></tr>`) + '</tbody></table></div>';
      if (UI.dockDiag) { const dl = rows.filter(r => r.door).length; o += `<div class="sm ${dl ? 'c-g' : 'c-r'}" style="margin:.3em 0">🚪 ${t('ssp_door_n', { a: dl, b: rows.length })} · ${t('ssp_door_by_st')}: ${['loading', 'ready', 'sched', 'done'].map(s => t(SSP_ST[s][1]) + ' ' + rows.filter(r => r.st === s && r.door).length + '/' + rows.filter(r => r.st === s).length).join(' · ')}</div>`;
        const hd = ((DATA.sspHead || {})[n] || []), smp = (hd.length ? '<b>' + t('ssp_cols') + ':</b> ' + hd.map(esc).join(' | ') + '<br><br>' : '') + ((DATA.sspSample || {})[n] || []).map(f => { const l = esc(f.k) + ' = ' + esc(String(f.v).slice(0, 40)); return /door|gate|location|anden|puerta/i.test(f.k) ? '<b class="c-o">🚪 ' + l + '</b>' : l; }).join('<br>'); o += `<details class="sm" open><summary>${t('ssp_raw')}</summary><div class="mono sm" style="max-height:16em;overflow:auto">${smp || t('ssp_raw_none')}</div></details>`; }
      o += '</div>';
    });
    return o + '</div>' + depFeedHTML(sh);
  };

  /* =====================================================================
   * 16. REFRESH LOOP + START
   * ===================================================================== */
  async function refreshAll(force, forceRoster) {
    const sh = curShift(), site = CFG.site;
    if (STATE.busy && STATE.busyKey === sh.key) return;          // same shift already loading
    const gen = STATE.gen = (STATE.gen || 0) + 1, ok = () => gen === STATE.gen;   // a newer refresh (date change) cancels this one
    STATE.busy = true; STATE.busyKey = sh.key; updateStatus();
    const rs = () => { if (ok()) renderSoft(); };
    try {
      STATE.stage = 'FCLM';
      // everything starts at the same time; each part shows on screen as soon as it arrives
      const pPPR = Promise.all(CFG.nodes.map(wh => loadPPR(wh, sh, force).then(d => { if (ok()) DATA.ppr[wh] = d; rs(); }).catch(e => console.warn('[TLC1 CC] PPR', wh, e))));
      const pRest = Promise.all([
        loadFRAll(sh, force, ok).then(rs).catch(() => {}),
        loadRoster(site, !!forceRoster).then(d => { if (ok()) DATA.roster = d; rs(); }).catch(() => {}),
        loadAttendance(site, sh, force).then(d => { if (ok()) DATA.att = d; rs(); }).catch(() => {}),
        CFG.stg.on ? loadSTG(force).then(d => { if (ok()) DATA.stg = d; rs(); }).catch(() => {}) : null,
        CFG.cpt.on ? loadCPT(force, wantCsx()).then(d => { if (ok()) DATA.cpt = d; rs(); }).catch(() => {}) : null,
        sspCfg().on ? loadSSPAll(sh, force).then(() => { if (ok()) sspDetect(sh); rs(); }).catch(() => {}) : null,
        SIS() ? loadRoster(SIS(), false).then(d => { if (ok()) DATA.rosterQ = d; }).catch(() => {}) : null,
        Promise.all(CFG.nodes.map(wh => loadCfgTargets(wh, !!forceRoster).then(d => { DATA.cfgT[wh] = d; rs(); }).catch(() => {}))),
      ]);
      const pTop = pPPR.then(() => ok() ? loadTopAll(site, sh, force, ok) : null).then(rs).catch(() => {});
      await Promise.all([pPPR, pRest, pTop]);
      if (!ok()) return;
      STATE.stage = t('tab_top') + ' · ' + t('tab_flow');
      STATE.lazyBusy = false; await loadLazy(force).catch(() => {});
      if (ok()) snapshot(sh);
    } catch (e) { console.error('[TLC1 CC] refresh', e); }
    finally {
      if (ok()) { STATE.busy = false; STATE.busyKey = ''; STATE.stage = ''; STATE.last = Date.now(); store.set('last', STATE.last);
        STATE.next = Date.now() + CFG.refreshMin * 60000; renderSoft();
        if (!STATE.prefDone) { STATE.prefDone = true; setTimeout(() => prefetchWeek().catch(() => {}), 3000); } }
    }
  }
  let lastKey = '';
  function tick() {
    if (!root) return;
    const k = curShift().key; if (lastKey && k !== lastKey) { buildHead(); render(); } lastKey = k;
    updateStatus();
    root.querySelectorAll('[data-cd]').forEach(el => { const ms = +el.getAttribute('data-cd') - Date.now(); el.textContent = countdown(ms); });
    root.querySelectorAll('[data-clock]').forEach(el => { el.textContent = hms(new Date()); });
    if (pill) pill.querySelectorAll('[data-cdp]').forEach(el => { el.textContent = countdown(+el.getAttribute('data-cdp') - Date.now()).slice(0, 5); });
    if (STATE.bdAuto && UI.tab === 'board' && !STATE.pop && Date.now() - (STATE.bdT || 0) >= Math.max(5, CFG.tvSec) * 1000) { STATE.bdT = Date.now(); STATE.bdI = (STATE.bdI || 0) + 1; render(); }
    if (STATE.tv && !STATE.tvPause && !STATE.tvCfg && Date.now() - (STATE.tvT || 0) >= Math.max(5, CFG.tvSec) * 1000) { STATE.tvI = (STATE.tvI || 0) + 1; STATE.tvT = Date.now(); renderTV(); }
    if (!STATE.busy && Date.now() >= STATE.next) refreshAll(false, false);
    // v1.51: dock loads every minute (separate from the 5-min refresh) → departures show within 1–2 min
    if (sspCfg().on && !STATE.sspPoll && Date.now() - (STATE.sspT || 0) > Math.max(30, sspCfg().pollSec || 60) * 1000) {
      STATE.sspT = Date.now(); STATE.sspPoll = 1; const sh = curShift();
      loadSSPAll(sh, true).then(() => { const ev = sspDetect(sh); if (ev.length || ['dock', 'eos', 'now'].includes(UI.tab)) renderSoft(); }).catch(() => {}).finally(() => { STATE.sspPoll = 0; });
    }
  }
  function start() {
    if (!document.body) { setTimeout(start, 150); return; }
    if (document.getElementById('tcc-root')) return;
    if (/^trans-logistics\.amazon\.com$/i.test(HOST)) { if (/\/ssp\/dock\/hrz\/ob/i.test(location.pathname)) { try { sspPageBridge(); } catch (e) { console.warn('[TLC1 CC] ssp', e); } } return; }
    // TOT site: only the 12-hour time option
    if (/^tot\.aft\.amazon\.dev$/i.test(HOST)) {
      if (CFG.time12) { time12Run(); document.addEventListener('click', () => setTimeout(time12Run, 300)); setInterval(time12Run, 5000); }
      return;
    }
    try { pageToolsCSS(); setupDock(); if (CFG.time12 && !IS_FULL) { time12Run(); setTimeout(time12Run, 2000); } } catch (e) { console.warn('[TLC1 CC] page tools', e); }
    if (!IS_FULL && /fclm-portal/i.test(HOST)) { tdWhenReady(); setTimeout(() => tdRun('hide'), 1500); }
    setTimeout(() => { try { checkUpdate(false); } catch (e) {} }, 4000); setInterval(() => { try { checkUpdate(false); } catch (e) {} }, 5 * 60000);
    if (!IS_FULL && /fclm-portal/i.test(HOST) && !panelHere()) return;
    // Rodeo: no dashboard on top of the page. Other FCLM pages only get their own page tools (v1.17)
    if (!IS_FULL && /^rodeo/i.test(HOST)) return;
    try { if (PAGE.type === 'ppr') { const ps = shiftOfPage(), a = autoShift(); if (ps && ps.key !== a.key && +ps.start <= Date.now()) STATE.shiftSel = { type: ps.type, date: iso(ps.date) }; } } catch (e) {}   // v1.37: dashboard opens on the shift the page shows
    bootPanel();
  }
  /* ---------- v1.23 UPDATE CHECK — "Update available" button for everyone using the script ----------
   * Where it looks: Settings → Update link, or (automatic) the link the script was installed from (Tampermonkey remembers it).
   * It reads only the "@version" line of the hosted file. Clicking the button opens the file → Tampermonkey shows its Update screen. */
  const verCmp = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0 ? 1 : -1; } return 0; };
  const UPDATE_HOME = 'https://raw.githubusercontent.com/justicemenyah/TLC1-QYY7-ZoneRa/main/TLC1_QYY7_ZoneRa.user.js';
  function updateURL() {
    const u = String(((CFG.update || {}).url) || '').trim(); if (u) return u;
    try { if (typeof GM_info !== 'undefined' && GM_info.script && (GM_info.script.downloadURL || GM_info.script.updateURL)) return GM_info.script.downloadURL || GM_info.script.updateURL; } catch (e) {}  // eslint-disable-line no-undef
    return UPDATE_HOME;
  }
  function checkUpdate(manual) {
    const url = updateURL();
    if (!url) { if (manual) toast('⛔ ' + t('upd_nourl')); return; }
    const last = store.get('updChk', { ts: 0 });
    if (!manual && Date.now() - (last.ts || 0) < (Math.max(5 / 60, +(CFG.update || {}).every || 5 / 60)) * 36e5) { STATE.upd = last.v && verCmp(last.v, VERSION) > 0 ? { v: last.v, url } : null; paintUpd(); return; }
    GM_xmlhttpRequest({ method: 'GET', url: url + (url.includes('?') ? '&' : '?') + '_t=' + Date.now(), timeout: 15000, headers: { 'Cache-Control': 'no-cache' },
      onload: r => { const m = /@version\s+([\d.]+)/.exec(r.responseText || ''); if (!m) { if (manual) toast('⛔ ' + t('upd_bad')); return; }
        store.set('updChk', { ts: Date.now(), v: m[1] }); STATE.upd = verCmp(m[1], VERSION) > 0 ? { v: m[1], url } : null; paintUpd();
        if (manual) toast(STATE.upd ? '⬆ ' + t('upd_avail') + ' v' + m[1] : '✔ ' + t('upd_latest') + ' (v' + VERSION + ')'); },
      onerror: () => { if (manual) toast('⛔ ' + t('upd_err')); }, ontimeout: () => { if (manual) toast('⛔ ' + t('upd_err')); } });
  }
  // v1.27: small pop-up when a new version is on GitHub — "Update now" or "Later" (X). Later hides it for 4 hours for that version.
  function updPopup() {
    const old = document.getElementById('tcc-updpop');
    if (!STATE.upd) { if (old) old.remove(); return; }
    const sz = store.get('updSnooze', {}); if (sz.v === STATE.upd.v && Date.now() < (sz.until || 0)) { if (old) old.remove(); return; }
    if (old) return;
    const d = document.createElement('div'); d.id = 'tcc-updpop';
    d.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:2147483646;width:330px;max-width:calc(100vw - 36px);background:#11161f;color:#e6ebf3;border:1px solid #2a3242;border-left:6px solid #16a34a;border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.45);padding:12px 14px 12px 14px;font:13px/1.4 "Amazon Ember","Segoe UI",Roboto,Arial,sans-serif;text-align:left';
    d.innerHTML = `<button data-u="x" title="${esc(t('upd_later'))}" style="position:absolute;top:6px;right:8px;background:none;border:0;color:#8a95a8;font-size:18px;line-height:1;cursor:pointer;padding:2px 6px">✕</button>
      <div style="font-weight:800;font-size:14px;margin:0 22px 4px 0">⬆ ${t('upd_pop_t')}</div>
      <div style="color:#aab4c5;margin-bottom:10px">${esc(t('title'))}: <b style="color:#fff">v${esc(STATE.upd.v)}</b> · ${t('upd_pop_have')} v${VERSION}</div>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button data-u="later" style="background:#171d29;color:#e6ebf3;border:2px solid #2f394b;border-radius:8px;padding:6px 12px;font-weight:700;cursor:pointer">${t('upd_later')}</button>
        <button data-u="go" style="background:#16a34a;color:#fff;border:2px solid #16a34a;border-radius:8px;padding:6px 14px;font-weight:800;cursor:pointer">${t('upd_now')}</button></div>
      <div style="color:#8a95a8;font-size:11px;margin-top:8px">${t('upd_pop_h')}</div>`;
    d.addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const a = b.getAttribute('data-u');
      if (a === 'go') { window.open(STATE.upd.url, '_blank'); d.remove(); return; }
      store.set('updSnooze', { v: STATE.upd.v, until: Date.now() + 4 * 36e5 }); d.remove(); toast(t('upd_snoozed')); });
    (document.body || document.documentElement).appendChild(d);
  }
  function paintUpd() {
    const html = STATE.upd ? `<button data-act="updInstall" class="updic new" title="${esc(t('upd_avail') + ' v' + STATE.upd.v + ' — ' + t('upd_click'))}"><span class="uI">⬆</span><small>v${esc(STATE.upd.v)}</small></button>`
      : `<button data-act="updCheck" class="updic" title="${esc(t('upd_check') + ' — ' + t('upd_latest_s') + ' v' + VERSION)}"><span class="uI">⟳</span><small>v${VERSION}</small></button>`;
    const el = root && root.querySelector('#tcc-updb'); if (el) el.innerHTML = html;
    const d = typeof dock !== 'undefined' && dock && dock.querySelector('.dkupd'); if (d) d.innerHTML = html.replace(/data-act="(updInstall|updCheck)"/, 'data-dk="$1"');
    fitRows(); try { updPopup(); } catch (e) {}
  }
  // v1.26: header + FCLM bar always fit the screen width — shrink text, then hide the less important parts
  function fitRow(el, base, min) {
    if (!el || !el.isConnected || !el.offsetWidth) return;
    el.classList.remove('fit1', 'fit2', 'fit3'); el.style.fontSize = base + 'px';
    let fs = base; const over = () => el.scrollWidth > el.clientWidth + 1;
    while (over() && fs > min) { fs -= 0.5; el.style.fontSize = fs + 'px'; }
    for (const c of ['fit1', 'fit2', 'fit3']) { if (!over()) break; el.classList.add(c); }
  }
  function fitRows() {
    try {
      if (root) { const hd = root.querySelector('.tcc-head'); if (hd) fitRow(hd, 13 * (CFG.zoom || 1), 9); }
      if (typeof dock !== 'undefined' && dock && /dk-(top|bottom)/.test(dock.className)) fitRow(dock, 12.5 * clamp(+CFG.dock.scale || 1.1, 0.8, 1.8), 9);
    } catch (e) {}
  }
  let fitT = 0; try { window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fitRows, 120); }); } catch (e) {}
  function bootPanel() {
    if (root) return;
    if (FULL_TAB) { if (FULL_TAB === 'metrics') { UI.tab = 'rates'; UI.ratesSub = 'metrics'; } else { UI.tab = FULL_TAB; if (FULL_TAB === 'rates') UI.ratesSub = 'rates'; } }
    else if (!IS_FULL && EASY() && CFG.tabsNewTab !== false) UI.tab = 'ovw';
    if (IS_FULL) document.title = CFG.nodes.join(' / ') + ' ' + t('title') + (IS_TV ? ' · TV' : '');
    injectCSS();
    root = document.createElement('div'); root.id = 'tcc-root';
    root.innerHTML = '<div class="tcc-head"></div><div class="tcc-tabs"></div><div class="tcc-body"></div><div class="tcc-modal"></div><div class="tcc-tv"></div>';
    pill = document.createElement('div'); pill.id = 'tcc-pill'; pill.title = t('restore');
    document.body.appendChild(root); document.body.appendChild(pill);
    body = root.querySelector('.tcc-body');
    try { warmStart(); } catch (e) { console.warn('[TLC1 CC] warm start', e); }
    applyGeom(); bindEvents(); buildHead(); render();
    const lc = store.get('cleanup', 0); if (Date.now() - lc > 864e5) { cleanupCache(); store.set('cleanup', Date.now()); }
    try { window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (CFG.theme === 'auto') buildHead(); }); } catch (e) {}
    STATE.next = Date.now();
    if (IS_TV) { STATE.tv = true; STATE.tvT = Date.now(); renderTV(); }
    setInterval(tick, 1000);
    if (IS_FULL) window.addEventListener('hashchange', () => { if (location.hash.indexOf(FULL_HASH) !== 0) location.reload(); });
    if (dock) { applyTheme(); renderDock(); applyGeom(); }
    if (!CFG.setupDone && !IS_TV) setTimeout(() => { try { UI.min = false; saveUI(); applyGeom(); render(); ACT.pop('setup'); } catch (e) {} }, 900);   // v1.62: first run → pick your site
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* =====================================================================
 * TLC1/QYY7 ZoneRa  (runs only on zone-ra.amazon.dev/roster/*)
 * Move an AA in one step · rates under each AA · goal per AA by headcount · weekly plan shared with the Command Center
 * ===================================================================== */
(function () {
  const zoneRa = function () {
  'use strict';
  const VER = (() => { try { return GM_info.script.version || '2.1.0'; } catch (e) { return '2.1.0'; } })();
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

  /* ---------- weekly plan (same reader as the Command Center) ---------- */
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
    const w = shiftWin(), wp = wpFor(shiftKey(w)), out = {}; if (!wp) return { wp: null, w, secs: out };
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

  /* ---------- FCLM rates (same reader as the Command Center) ---------- */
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
  function paintFlowBar() {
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
          const b = document.createElement('div'); b.className = 'zqm-mv'; b.textContent = '⇄'; b.title = t('move_this'); b.setAttribute('draggable', 'false');
          ['mousedown', 'pointerdown', 'dragstart'].forEach(ev => b.addEventListener(ev, e => e.stopPropagation()));
          b.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); openPop(login, card, e); });
          card.appendChild(b);
        }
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
.zqm-mv{position:absolute!important;top:2px!important;right:2px!important;width:22px;height:22px;line-height:22px;text-align:center;border-radius:50%;background:#2f80ed;color:#fff;font-size:13px;font-weight:700;cursor:pointer;z-index:5;box-shadow:0 1px 3px rgba(0,0,0,.4)}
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
      <div class="tabs">${['move', 'top', 'plan', 'log', 'set'].map(k => `<button data-tab="${k}" class="${CFG.tab === k ? 'on' : ''}">${{ move: '⇄ ', top: '🏆 ', plan: '📅 ', log: '📜 ', set: '⚙ ' }[k]}${t(k)}</button>`).join('')}</div>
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
    if (CFG.tab === 'plan') return paintPlan(bd);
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
      <div class="chk"><input type="checkbox" id="zqs-flowbar" ${CFG.showFlowBar ? 'checked' : ''}><span>${t('flow_bar')}</span></div>
      <label>${t('shifts')}</label><div class="zqm-row"><div><span class="sm">${t('day')}</span><input type="text" id="zqs-day" value="${esc(CFG.shifts.day.join('-'))}"></div><div><span class="sm">${t('night')}</span><input type="text" id="zqs-night" value="${esc(CFG.shifts.night.join('-'))}"></div></div>
      <label>${t('procs')} — ${esc(PK.toUpperCase())}</label><textarea id="zqs-procs">${esc(procText())}</textarea>
      <label>${t('rate_cfg')} — ${esc(WH)}</label><textarea id="zqs-ratecfg" style="min-height:70px">${esc(rateCfgText())}</textarea>
      <div class="zqm-row" style="margin-top:8px"><button class="mini" data-a="reset">${t('reset')}</button><button class="go" style="margin:0" data-a="saveset">${t('save')}</button></div>
      <div class="sm" style="margin-top:8px">v${VER} · Justice Menyah (jmenyah)</div><div class="out" id="zqm-out"></div>`;
  }
  function saveSet() {
    const g = id => $('#' + id);
    CFG.lang = g('zqs-lang').value; CFG.topN = Math.max(1, Math.min(10, +g('zqs-topn').value || 3)); CFG.minHours = Math.max(0, +g('zqs-minh').value || 0);
    CFG.showBadges = g('zqs-badges').checked; CFG.showSectionTop = g('zqs-sectop').checked; CFG.showFlowBar = g('zqs-flowbar').checked;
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
