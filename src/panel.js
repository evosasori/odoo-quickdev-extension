/**
 * Odoo QuickDev Panel — ISOLATED World Shadow DOM UI
 * Dock-Right & Resizable Float modes, Dark/Light theme, zero icons,
 * strict single-scroll layout, and full model method discovery.
 */
(() => {
  if (window.__ODOO_QUICKDEV_UI__) return;
  window.__ODOO_QUICKDEV_UI__ = true;

  const REQ_EVENT = "odoo-qd:request";
  const RES_EVENT = "odoo-qd:response";
  const CTX_EVENT = "odoo-qd:context-changed";
  const PICK_EVENT = "odoo-qd:element-picked";

  const STORAGE_KEYS = {
    FAVORITES: "qd_favorites",
    HISTORY: "qd_history",
    FAB_POS: "qd_fab_pos",
    PANEL_PREFS: "qd_panel_prefs",
  };

  const DEFAULT_FAVORITES = [
    {
      id: "def_state_draft",
      label: "state -> draft",
      kind: "write",
      payload: { state: "draft" },
    },
    {
      id: "def_btn_draft",
      label: "button_draft()",
      kind: "method",
      method: "button_draft",
    },
    {
      id: "def_act_cancel",
      label: "action_cancel()",
      kind: "method",
      method: "action_cancel",
    },
  ];

  const COMMON_FIELD_RECOMMENDATIONS = [
    "state",
    "stage_id",
    "active",
    "payment_state",
    "user_id",
    "company_id",
    "partner_id",
    "date_order",
    "scheduled_date",
    "invoice_date",
    "move_type",
  ];

  const ORM_SENSITIVE_FIELDS = new Set(["state", "payment_state", "move_type"]);

  const IGNORED_CODE_METHODS = new Set([
    "search",
    "search_read",
    "search_count",
    "read",
    "write",
    "create",
    "browse",
    "filtered",
    "mapped",
    "sorted",
    "ensure_one",
    "sudo",
    "with_context",
    "with_user",
    "with_company",
    "with_env",
    "exists",
    "ids",
    "env",
    "fields_get",
    "default_get",
    "name_get",
    "name_search",
    "copy_data",
    "flush",
    "flush_recordset",
    "invalidate_recordset",
    "append",
    "extend",
    "strip",
    "lstrip",
    "rstrip",
    "split",
    "join",
    "replace",
    "lower",
    "upper",
    "format",
    "items",
    "keys",
    "values",
    "get",
    "update",
    "pop",
    "setdefault",
    "strftime",
    "strptime",
    "now",
    "today",
    "isoformat",
  ]);

  const ICONS = {
    picker: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3H3v2M9 3h2M15 3h2M21 3h-2M21 9v2M3 9v2M3 15v2M5 21H3v-2M9 21h2"/><path d="m12 12 9 3.5-3.8 1.7-1.7 3.8L12 12Z"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
    bug: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8 2 1.88 1.88M14.12 3.88 16 2M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9M6.53 9C4.6 8.8 3 7.1 3 5M6 13H2M3 21c0-2.1 1.7-3.9 3.8-4M20.97 5c0 2.1-1.6 3.8-3.5 4M22 13h-4M17.2 17c2.1.1 3.8 1.9 3.8 4"/></svg>`,
    bookmark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>`,
    dock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M15 3v18"/></svg>`,
    float: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="7" y="3" rx="2"/><path d="M3 9v10a2 2 0 0 0 2 2h10"/></svg>`,
    refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>`,
    minimize: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
  };

  const pendingBridge = new Map();
  const fieldsCache = new Map();
  const methodsCache = new Map();

  window.addEventListener(RES_EVENT, (ev) => {
    const { reqId, data } = ev?.detail || {};
    if (!reqId || !pendingBridge.has(reqId)) return;
    const { resolve, timer } = pendingBridge.get(reqId);
    clearTimeout(timer);
    pendingBridge.delete(reqId);
    resolve(data);
  });

  function sendBridge(action, payload = {}, timeoutMs = 25000) {
    return new Promise((resolve) => {
      const reqId = `qd_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      const timer = setTimeout(() => {
        pendingBridge.delete(reqId);
        resolve({ ok: false, error: "Bridge timeout saat menunggu halaman Odoo." });
      }, timeoutMs);
      pendingBridge.set(reqId, { resolve, timer });
      window.dispatchEvent(
        new CustomEvent(REQ_EVENT, {
          detail: { reqId, action, payload },
        })
      );
    });
  }

  function storageGet(keys) {
    return new Promise((resolve) => {
      try {
        chrome.storage.local.get(keys, (res) => resolve(res || {}));
      } catch (_) {
        resolve({});
      }
    });
  }

  function storageSet(obj) {
    return new Promise((resolve) => {
      try {
        chrome.storage.local.set(obj, () => resolve());
      } catch (_) {
        resolve();
      }
    });
  }

  function localDatetimeToOdooUtc(localStr) {
    if (!localStr || typeof localStr !== "string") return false;
    const d = new Date(localStr);
    if (Number.isNaN(d.getTime())) return false;
    const pad = (n) => String(n).padStart(2, "0");
    return (
      `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ` +
      `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`
    );
  }

  function formatNowLocalInput() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return (
      `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T` +
      `${pad(d.getHours())}:${pad(d.getMinutes())}`
    );
  }

  function formatTodayDate() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatShortVersion(raw) {
    if (!raw) return "";
    const short = String(raw).split(/[-+~]/)[0];
    return `v${short}`;
  }

  function getTypeBadgeClass(type) {
    switch (type) {
      case "many2one":
      case "one2many":
      case "many2many":
      case "reference":
        return "qd-badge-rel";
      case "boolean":
        return "qd-badge-bool";
      case "selection":
        return "qd-badge-sel";
      case "integer":
      case "float":
      case "monetary":
        return "qd-badge-num";
      case "date":
      case "datetime":
        return "qd-badge-date";
      default:
        return "qd-badge-text";
    }
  }

  function getMethodSourceBadgeClass(source) {
    if (source === "view") return "qd-src-view";
    if (source === "server") return "qd-src-server";
    return "qd-src-orm";
  }

  function formatFieldValue(val, fieldMeta) {
    if (val === false || val === null || val === undefined) return "False / Empty";
    if (Array.isArray(val)) {
      if (
        fieldMeta?.type === "many2one" &&
        val.length === 2 &&
        typeof val[0] === "number"
      ) {
        return `[${val[0]}] ${val[1]}`;
      }
      return JSON.stringify(val);
    }
    if (typeof val === "object") {
      if (val.id && val.display_name) return `[${val.id}] ${val.display_name}`;
      return JSON.stringify(val);
    }
    if (fieldMeta?.type === "selection" && Array.isArray(fieldMeta.selection)) {
      const hit = fieldMeta.selection.find(([k]) => String(k) === String(val));
      if (hit) return `${hit[0]} (${hit[1]})`;
    }
    return String(val);
  }

  function parseIdsInput(raw) {
    return String(raw || "")
      .split(/[\s,;]+/)
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => Number.isInteger(n) && n > 0);
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function extractObjectButtonsFromArch(archStr) {
    if (!archStr || typeof archStr !== "string") return [];
    const results = [];
    const seen = new Set();

    if (typeof DOMParser !== "undefined") {
      try {
        const doc = new DOMParser().parseFromString(archStr, "text/xml");
        if (!doc.querySelector("parsererror")) {
          const btns = doc.querySelectorAll('button[type="object"][name], button[name][type="object"]');
          btns.forEach((b) => {
            const name = (b.getAttribute("name") || "").trim();
            if (!name || seen.has(name)) return;
            seen.add(name);
            const label = (b.getAttribute("string") || "").replace(/\s+/g, " ").trim() || name;
            results.push({ name, label });
          });
          if (results.length > 0) return results;
        }
      } catch (_) {}
    }

    const btnTagRe = /<button\b([^>]*)>/gi;
    let m;
    while ((m = btnTagRe.exec(archStr)) !== null) {
      const attrs = m[1];
      const typeM = attrs.match(/\btype\s*=\s*["']([^"']+)["']/i);
      if (!typeM || typeM[1].toLowerCase() !== "object") continue;
      const nameM = attrs.match(/\bname\s*=\s*["']([^"']+)["']/i);
      if (!nameM) continue;
      const name = nameM[1].trim();
      if (!name || seen.has(name)) continue;
      seen.add(name);
      const strM = attrs.match(/\bstring\s*=\s*["']([^"']*)["']/i);
      const label = (strM?.[1] || "").replace(/\s+/g, " ").trim() || name;
      results.push({ name, label });
    }
    return results;
  }

  function extractMethodsFromPythonCode(codeStr) {
    if (!codeStr || typeof codeStr !== "string") return [];
    const re = /\.([a-z][a-z0-9_]*)\s*\(/g;
    const out = [];
    const seen = new Set();
    let m;
    while ((m = re.exec(codeStr)) !== null) {
      const name = m[1];
      if (!name || name.startsWith("_") || IGNORED_CODE_METHODS.has(name) || seen.has(name)) {
        continue;
      }
      seen.add(name);
      out.push(name);
    }
    return out;
  }

  const state = {
    mounted: false,
    open: false,
    fabHidden: false,
    activeTab: "write",
    openPopover: null, // null | 'debug' | 'macros'
    copiedFlash: false,
    editingCtx: false,
    showRpcPreview: false,
    pickerActive: false,
    theme: "dark", // 'dark' | 'light'
    panelMode: "dock", // 'dock' | 'float'
    panelWidth: 440,
    panelHeight: 680,
    panelLeft: null,
    panelTop: null,
    ctx: {
      isOdoo: false,
      model: "",
      resId: null,
      selectedIds: [],
      viewType: "",
      debugMode: "off",
      db: "",
      uid: null,
      username: "",
      serverVersion: "",
      formButtons: [],
    },
    overrideModel: "",
    overrideIds: null,
    targetStack: [],
    favorites: [],
    history: [],
    status: null,

    write: {
      loadingFields: false,
      fieldQuery: "",
      selectedField: "",
      currentValueLoaded: false,
      currentValue: null,
      pendingValue: undefined,
      dtLocalRaw: "",
      m2oSearch: "",
      m2oOptions: [],
      x2mLoading: false,
      x2mItems: [],
      x2mDraftIds: [],
      x2mDeletedIds: [],
      x2mSearch: "",
      x2mOptions: [],
      x2mRawMode: false,
      o2mCreateOpen: false,
      o2mCreateLoading: false,
      o2mCreateFields: [],
      o2mCreateVals: {},
      o2mCreateDtRaw: {},
      o2mCreateSearch: "",
      o2mCreateM2o: {},
      o2mQueuedCreates: [],
      queue: [],
      busy: false,
    },

    method: {
      loading: false,
      query: "",
      filter: "all", // all | view | server | orm
      customName: "",
      extraArgs: "[]",
      kwargs: "{}",
      confirmUnlink: false,
      busy: false,
    },

    inspect: {
      loading: false,
      record: null,
      loadedKey: "",
      query: "",
      filter: "all",
    },

    search: {
      model: "",
      modelSuggestions: [],
      filters: [{ field: "name", op: "ilike", value: "" }],
      page: 1,
      pageSize: 20,
      total: 0,
      selectedIds: [],
      confirmBatchDelete: false,
      batchBusy: false,
      loading: false,
      results: [],
      error: "",
    },

    modules: {
      query: "",
      filterMode: "all",
      page: 1,
      pageSize: 20,
      total: 0,
      loading: false,
      items: [],
      busyModule: "",
    },
  };

  let hostEl = null;
  let shadow = null;
  let rootEl = null;
  let fabEl = null;
  let panelEl = null;
  let m2oTimer = null;
  let x2mTimer = null;
  let o2mM2oTimer = null;
  let modelSearchTimer = null;
  let copiedTimer = null;

  function buildOne2ManyDeleteCommands(deletedIds) {
    if (!Array.isArray(deletedIds) || !deletedIds.length) return undefined;
    return deletedIds.map((id) => [2, Number(id), 0]);
  }

  function buildOne2ManyCommands(deletedIds, queuedCreates, currentCreateVals) {
    const cmds = [];
    if (Array.isArray(deletedIds)) {
      for (const id of deletedIds) {
        const n = Number(id);
        if (Number.isInteger(n) && n > 0) cmds.push([2, n, 0]);
      }
    }
    if (Array.isArray(queuedCreates)) {
      for (const vals of queuedCreates) {
        if (vals && typeof vals === "object" && Object.keys(vals).length > 0) {
          cmds.push([0, 0, { ...vals }]);
        }
      }
    }
    if (currentCreateVals && typeof currentCreateVals === "object") {
      const clean = {};
      for (const [k, v] of Object.entries(currentCreateVals)) {
        if (v !== undefined) clean[k] = v;
      }
      if (Object.keys(clean).length > 0) {
        cmds.push([0, 0, clean]);
      }
    }
    return cmds.length ? cmds : undefined;
  }

  function buildMany2ManyReplaceCommand(draftIds) {
    const clean = Array.isArray(draftIds) ? draftIds.map(Number).filter((n) => n > 0) : [];
    return clean.length ? [[6, 0, clean]] : [[5, 0, 0]];
  }

  function getTargetModel() {
    return (state.overrideModel || state.ctx.model || "").trim();
  }

  function getTargetIds() {
    if (Array.isArray(state.overrideIds)) return state.overrideIds;
    if (state.ctx.selectedIds && state.ctx.selectedIds.length > 0) {
      return state.ctx.selectedIds;
    }
    if (state.ctx.resId) return [state.ctx.resId];
    return [];
  }

  function ensureDockStylesheet() {
    if (document.getElementById("odoo-quickdev-dock-style")) return;
    const style = document.createElement("style");
    style.id = "odoo-quickdev-dock-style";
    style.textContent = `
      html.qd-docked-right body.o_web_client,
      html.qd-docked-right .o_web_client {
        width: calc(100vw - var(--qd-dock-width, 440px)) !important;
        max-width: calc(100vw - var(--qd-dock-width, 440px)) !important;
        box-sizing: border-box !important;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function syncDockPush() {
    ensureDockStylesheet();
    const docEl = document.documentElement;
    if (state.open && state.panelMode === "dock") {
      docEl.style.setProperty("--qd-dock-width", `${state.panelWidth}px`);
      docEl.classList.add("qd-docked-right");
    } else {
      docEl.classList.remove("qd-docked-right");
      docEl.style.removeProperty("--qd-dock-width");
    }
  }

  function applyTheme() {
    if (!rootEl) return;
    if (state.theme === "light") {
      rootEl.setAttribute("data-theme", "light");
    } else {
      rootEl.removeAttribute("data-theme");
    }
  }

  async function savePanelPrefs() {
    await storageSet({
      [STORAGE_KEYS.PANEL_PREFS]: {
        mode: state.panelMode,
        width: state.panelWidth,
        height: state.panelHeight,
        left: state.panelLeft,
        top: state.panelTop,
        theme: state.theme,
      },
    });
  }

  function applyPanelGeometry() {
    if (!panelEl) return;
    const isDock = state.panelMode === "dock";
    panelEl.classList.toggle("mode-dock", isDock);
    panelEl.classList.toggle("mode-float", !isDock);

    const w = clamp(state.panelWidth || 440, 340, Math.max(360, window.innerWidth - 40));
    state.panelWidth = w;
    panelEl.style.setProperty("--qd-panel-w", `${w}px`);

    if (isDock) {
      panelEl.style.left = "auto";
      panelEl.style.top = "0";
      panelEl.style.right = "0";
      panelEl.style.bottom = "0";
      panelEl.style.removeProperty("--qd-panel-h");
    } else {
      const h = clamp(state.panelHeight || 680, 380, Math.max(400, window.innerHeight - 24));
      state.panelHeight = h;
      panelEl.style.setProperty("--qd-panel-h", `${h}px`);
      if (Number.isFinite(state.panelLeft) && Number.isFinite(state.panelTop)) {
        const left = clamp(state.panelLeft, 8, Math.max(8, window.innerWidth - w - 8));
        const top = clamp(state.panelTop, 8, Math.max(8, window.innerHeight - 120));
        panelEl.style.left = `${left}px`;
        panelEl.style.top = `${top}px`;
        panelEl.style.right = "auto";
        panelEl.style.bottom = "auto";
      } else {
        panelEl.style.right = "20px";
        panelEl.style.bottom = "20px";
        panelEl.style.left = "auto";
        panelEl.style.top = "auto";
      }
    }
    syncDockPush();
  }

  async function loadFields(model, force = false, silent = false) {
    if (!model) return null;
    if (!force && fieldsCache.has(model)) return fieldsCache.get(model);
    if (!silent) {
      state.write.loadingFields = true;
      renderWriteBody();
    }
    const res = await sendBridge("CALL_KW", {
      model,
      method: "fields_get",
      args: [],
      kwargs: {
        attributes: ["string", "type", "selection", "relation", "relation_field", "readonly", "required", "store"],
      },
    });
    if (!silent) state.write.loadingFields = false;
    if (res?.ok && res.result && typeof res.result === "object") {
      fieldsCache.set(model, res.result);
      return res.result;
    }
    setStatus("err", res?.error || `Gagal memuat schema field untuk ${model}`, res?.debug);
    return null;
  }

  async function loadModelMethods(model, force = false) {
    if (!model) return [];
    if (!force && methodsCache.has(model)) return methodsCache.get(model);

    state.method.loading = true;
    renderMethodListOnly();

    const prio = { view: 3, server: 2, orm: 1 };
    const collected = new Map();

    function upsertMethod(name, label, source, detail = "") {
      const cleanName = (name || "").trim();
      if (!cleanName) return;
      const cleanLabel = (label || cleanName).trim();
      const existing = collected.get(cleanName);
      if (!existing) {
        collected.set(cleanName, { name: cleanName, label: cleanLabel, source, detail });
        return;
      }
      const nextSource = prio[source] > prio[existing.source] ? source : existing.source;
      const nextLabel =
        existing.label === existing.name && cleanLabel !== cleanName ? cleanLabel : existing.label;
      collected.set(cleanName, {
        name: cleanName,
        label: nextLabel,
        source: nextSource,
        detail: existing.detail || detail,
      });
    }

    // 1. Live DOM buttons (including hidden ones)
    if (model === state.ctx.model && Array.isArray(state.ctx.formButtons)) {
      for (const b of state.ctx.formButtons) {
        upsertMethod(b.name, b.label, "view", b.hidden ? "Hidden in current state" : "");
      }
    }

    // 2. Parallel Odoo server discovery
    const [gvRes, viewRes, srvRes, cronRes] = await Promise.allSettled([
      sendBridge("CALL_KW", {
        model,
        method: "get_views",
        args: [],
        kwargs: { views: [[false, "form"], [false, "list"]] },
      }),
      sendBridge("CALL_KW", {
        model: "ir.ui.view",
        method: "search_read",
        args: [],
        kwargs: {
          domain: [
            ["model", "=", model],
            ["type", "in", ["form", "list", "tree", "kanban"]],
          ],
          fields: ["name", "arch_db"],
          limit: 50,
        },
      }),
      sendBridge("CALL_KW", {
        model: "ir.actions.server",
        method: "search_read",
        args: [],
        kwargs: {
          domain: [["model_id.model", "=", model]],
          fields: ["name", "state", "code"],
          limit: 50,
        },
      }),
      sendBridge("CALL_KW", {
        model: "ir.cron",
        method: "search_read",
        args: [],
        kwargs: {
          domain: [["model_id.model", "=", model]],
          fields: ["name", "code"],
          limit: 30,
        },
      }),
    ]);

    // Process get_views (fallback to fields_view_get for Odoo 14-15)
    let gvOk = false;
    if (gvRes.status === "fulfilled" && gvRes.value?.ok && gvRes.value.result?.views) {
      gvOk = true;
      for (const vObj of Object.values(gvRes.value.result.views)) {
        if (vObj?.arch) {
          for (const b of extractObjectButtonsFromArch(vObj.arch)) {
            upsertMethod(b.name, b.label, "view");
          }
        }
      }
    }
    if (!gvOk) {
      const fvg = await sendBridge("CALL_KW", {
        model,
        method: "fields_view_get",
        args: [],
        kwargs: { view_type: "form" },
      });
      if (fvg?.ok && fvg.result?.arch) {
        for (const b of extractObjectButtonsFromArch(fvg.result.arch)) {
          upsertMethod(b.name, b.label, "view");
        }
      }
    }

    // Process raw ir.ui.view arches
    if (viewRes.status === "fulfilled" && viewRes.value?.ok && Array.isArray(viewRes.value.result)) {
      for (const v of viewRes.value.result) {
        for (const b of extractObjectButtonsFromArch(v.arch_db)) {
          upsertMethod(b.name, b.label, "view", v.name || "");
        }
      }
    }

    // Process ir.actions.server
    if (srvRes.status === "fulfilled" && srvRes.value?.ok && Array.isArray(srvRes.value.result)) {
      for (const act of srvRes.value.result) {
        for (const mName of extractMethodsFromPythonCode(act.code)) {
          upsertMethod(mName, act.name || mName, "server", "Server Action");
        }
      }
    }

    // Process ir.cron
    if (cronRes.status === "fulfilled" && cronRes.value?.ok && Array.isArray(cronRes.value.result)) {
      for (const cron of cronRes.value.result) {
        for (const mName of extractMethodsFromPythonCode(cron.code)) {
          upsertMethod(mName, cron.name || mName, "server", "Scheduled Action");
        }
      }
    }

    // Guaranteed ORM public methods
    const fieldsMeta = fieldsCache.get(model) || (await loadFields(model));
    upsertMethod("copy", "Duplicate Record(s)", "orm");
    if (fieldsMeta?.active) {
      upsertMethod("action_archive", "Archive Record(s)", "orm");
      upsertMethod("action_unarchive", "Unarchive Record(s)", "orm");
      upsertMethod("toggle_active", "Toggle Active", "orm");
    }
    upsertMethod("unlink", "Delete Record(s)", "orm");

    const list = Array.from(collected.values()).sort((a, b) => {
      if (prio[a.source] !== prio[b.source]) return prio[b.source] - prio[a.source];
      return a.name.localeCompare(b.name);
    });

    methodsCache.set(model, list);
    state.method.loading = false;
    return list;
  }

  function setStatus(type, text, debug = "") {
    state.status = text ? { type, text, debug } : null;
    renderStickyStatus();
  }

  async function addHistoryEntry(entry) {
    const item = {
      id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    state.history = [item, ...state.history].slice(0, 30);
    await storageSet({ [STORAGE_KEYS.HISTORY]: state.history });
    if (state.open && state.activeTab === "history") renderTabBody();
  }

  async function addFavorite(fav) {
    const exists = state.favorites.some((f) => f.label === fav.label && f.kind === fav.kind);
    if (exists) {
      setStatus("info", `Macro "${fav.label}" sudah tersimpan.`);
      return;
    }
    const item = {
      id: `fav_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ...fav,
    };
    state.favorites = [...state.favorites, item];
    await storageSet({ [STORAGE_KEYS.FAVORITES]: state.favorites });
    renderHeaderControls();
    if (state.openPopover === "macros") renderPopover();
    setStatus("ok", `Disimpan ke Macros: ${fav.label}`);
  }

  async function removeFavorite(id) {
    state.favorites = state.favorites.filter((f) => f.id !== id);
    await storageSet({ [STORAGE_KEYS.FAVORITES]: state.favorites });
    renderHeaderControls();
    if (state.openPopover === "macros") renderPopover();
  }

  async function loadPersistentData() {
    const res = await storageGet([
      STORAGE_KEYS.FAVORITES,
      STORAGE_KEYS.HISTORY,
      STORAGE_KEYS.FAB_POS,
      STORAGE_KEYS.PANEL_PREFS,
    ]);
    if (res[STORAGE_KEYS.FAVORITES] === undefined) {
      state.favorites = [...DEFAULT_FAVORITES];
      await storageSet({ [STORAGE_KEYS.FAVORITES]: state.favorites });
    } else if (Array.isArray(res[STORAGE_KEYS.FAVORITES])) {
      let migrated = false;
      const cleanMap = new Map(DEFAULT_FAVORITES.map((d) => [d.id, d.label]));
      state.favorites = res[STORAGE_KEYS.FAVORITES].map((f) => {
        if (cleanMap.has(f.id) && f.label !== cleanMap.get(f.id)) {
          migrated = true;
          return { ...f, label: cleanMap.get(f.id) };
        }
        return f;
      });
      if (migrated) await storageSet({ [STORAGE_KEYS.FAVORITES]: state.favorites });
    } else {
      state.favorites = [];
    }
    state.history = Array.isArray(res[STORAGE_KEYS.HISTORY]) ? res[STORAGE_KEYS.HISTORY] : [];

    const prefs = res[STORAGE_KEYS.PANEL_PREFS];
    if (prefs && typeof prefs === "object") {
      state.panelMode = prefs.mode === "float" ? "float" : "dock";
      state.theme = prefs.theme === "light" ? "light" : "dark";
      if (Number.isFinite(prefs.width)) state.panelWidth = prefs.width;
      if (Number.isFinite(prefs.height)) state.panelHeight = prefs.height;
      if (Number.isFinite(prefs.left)) state.panelLeft = prefs.left;
      if (Number.isFinite(prefs.top)) state.panelTop = prefs.top;
    } else {
      state.panelMode = window.innerWidth >= 1024 ? "dock" : "float";
      state.theme = "dark";
    }

    return { fabPos: res[STORAGE_KEYS.FAB_POS] || null };
  }

  async function executeRpcAndRecord({ model, method, args, kwargs = {}, summary }) {
    const res = await sendBridge("CALL_KW", { model, method, args, kwargs });
    await addHistoryEntry({
      model,
      method,
      ids: Array.isArray(args?.[0]) ? args[0] : [],
      args,
      kwargs,
      ok: Boolean(res?.ok),
      summary: summary || `${model}.${method}`,
      error: res?.ok ? "" : res?.error || "Error",
    });
    return res;
  }

  async function runFavorite(fav) {
    state.openPopover = null;
    renderHeaderControls();
    renderPopover();
    const model = getTargetModel();
    const ids = getTargetIds();
    if (!model) return setStatus("err", "Model aktif belum terdeteksi.");
    if (!ids.length) return setStatus("err", "Tidak ada Record ID aktif / terpilih.");

    setStatus("info", `Menjalankan ${fav.label} pada ${model} [${ids.join(", ")}]...`);
    let res;
    if (fav.kind === "write") {
      res = await executeRpcAndRecord({
        model,
        method: "write",
        args: [ids, fav.payload],
        summary: `write ${JSON.stringify(fav.payload)}`,
      });
    } else if (fav.kind === "method") {
      const extraArgs = Array.isArray(fav.extraArgs) ? fav.extraArgs : [];
      res = await executeRpcAndRecord({
        model,
        method: fav.method,
        args: [ids, ...extraArgs],
        kwargs: fav.kwargs || {},
        summary: `${fav.method}()`,
      });
    }

    if (res?.ok) {
      setStatus("ok", `Berhasil: ${fav.label} (${ids.length} record).`);
      await sendBridge("SOFT_RELOAD");
      await refreshContext();
    } else {
      setStatus("err", res?.error || "Gagal menjalankan macro.", res?.debug);
    }
  }

  async function refreshContext(autoLoadActiveTab = false) {
    const ctx = await sendBridge("GET_CONTEXT", {
      allowRecovery: Boolean(state.ctx.recoveryMode),
    });
    if (ctx && ctx.isOdoo) {
      const prevModel = getTargetModel();
      state.ctx = ctx;
      if (!state.search.model) state.search.model = ctx.model || "";
      renderHeaderControls();
      renderContextStrip();
      renderFabLabel();
      if (autoLoadActiveTab && state.open) {
        const curModel = getTargetModel();
        if (state.activeTab === "write" && curModel && curModel !== prevModel) {
          state.write.selectedField = "";
          state.write.pendingValue = undefined;
          await loadFields(curModel);
        }
        if (state.activeTab === "method" && curModel) {
          await loadModelMethods(curModel, curModel === prevModel);
        }
        renderTabBody();
      }
    }
  }

  // ==================== MOUNT & CHROME ====================
  async function mountUI(initialCtx) {
    if (state.mounted) return;
    state.mounted = true;
    state.ctx = initialCtx;
    state.search.model = initialCtx.model || "";
    if (initialCtx.recoveryMode) {
      state.activeTab = "modules";
      state.status = initialCtx.rpcAlive
        ? {
            type: "info",
            text: "Recovery Mode: JSON-RPC aktif. Gunakan tab Modules / Search / Write untuk perbaikan.",
            debug: "",
          }
        : {
            type: "err",
            text: "Recovery Mode: JSON-RPC tidak merespons (HTTP 500). Registry/server Odoo kemungkinan crash - cek docker logs.",
            debug: "",
          };
    }

    const { fabPos } = await loadPersistentData();

    hostEl = document.createElement("div");
    hostEl.id = "odoo-quickdev-host";
    shadow = hostEl.attachShadow({ mode: "open" });

    const linkEl = document.createElement("link");
    linkEl.rel = "stylesheet";
    linkEl.href = chrome.runtime.getURL("src/panel.css");
    shadow.appendChild(linkEl);

    rootEl = document.createElement("div");
    rootEl.id = "qd-root";
    applyTheme();

    // Event isolation + panel-local shortcuts
    ["keydown", "keyup", "keypress"].forEach((evtName) => {
      rootEl.addEventListener(evtName, (e) => {
        e.stopPropagation();
        if (evtName !== "keydown" || !state.open) return;

        const activeTag = shadow.activeElement?.tagName;
        const inInput = ["INPUT", "TEXTAREA", "SELECT"].includes(activeTag);

        if (e.key === "Escape") {
          e.preventDefault();
          if (state.openPopover) {
            state.openPopover = null;
            renderHeaderControls();
            renderPopover();
          } else if (state.editingCtx) {
            state.editingCtx = false;
            renderContextStrip();
          } else {
            togglePanel(false, { hideFab: false });
          }
          return;
        }

        if (e.key === "/" && !inInput && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          focusActiveSearchInput();
          return;
        }

        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
          e.preventDefault();
          triggerPrimaryShortcutAction();
        }
      });
    });

    rootEl.innerHTML = `
      <button id="qd-fab" class="qd-fab" title="Buka Odoo QuickDev Panel (Alt+Shift+Q)">
        <span>QuickDev</span>
        <span id="qd-fab-model" class="qd-fab-model qd-hidden"></span>
      </button>

      <div id="qd-panel" class="qd-panel mode-dock qd-hidden" role="dialog" aria-label="Odoo QuickDev Panel">
        <div id="qd-resize-left" class="qd-resize-left" title="Drag untuk ubah lebar panel"></div>
        <div id="qd-resize-corner" class="qd-resize-corner" title="Drag untuk ubah ukuran panel"></div>

        <div id="qd-header" class="qd-header">
          <div class="qd-title-group">
            <span class="qd-title">QuickDev</span>
            <span id="qd-version-text" class="qd-version-text"></span>
          </div>
          <div id="qd-header-actions" class="qd-header-actions"></div>
          <div id="qd-popover" class="qd-popover qd-hidden"></div>
        </div>

        <div id="qd-context-strip" class="qd-context-strip"></div>

        <div id="qd-tabs" class="qd-tabs">
          <button class="qd-tab active" data-tab="write">Write</button>
          <button class="qd-tab" data-tab="method">Method</button>
          <button class="qd-tab" data-tab="inspect">Inspect</button>
          <button class="qd-tab" data-tab="search">Search</button>
          <button class="qd-tab" data-tab="modules">Modules</button>
          <button class="qd-tab" data-tab="history">History</button>
        </div>

        <div id="qd-body" class="qd-body"></div>
      </div>
    `;

    shadow.appendChild(rootEl);
    document.documentElement.appendChild(hostEl);

    fabEl = shadow.getElementById("qd-fab");
    panelEl = shadow.getElementById("qd-panel");

    applyFabPosition(fabPos);
    applyPanelGeometry();
    bindStaticEvents();

    renderFabLabel();
    renderHeaderControls();
    renderContextStrip();
  }

  function applyFabPosition(pos) {
    if (!fabEl) return;
    const right = pos && Number.isFinite(pos.right) ? clamp(pos.right, 8, window.innerWidth - 90) : 20;
    const bottom = pos && Number.isFinite(pos.bottom) ? clamp(pos.bottom, 8, window.innerHeight - 48) : 20;
    fabEl.style.right = `${right}px`;
    fabEl.style.bottom = `${bottom}px`;
  }

  function focusActiveSearchInput() {
    const map = {
      write: "#qd-write-field-search",
      method: "#qd-method-search",
      inspect: "#qd-inspect-search",
      modules: "#qd-mod-search",
      search: "#qd-search-model",
    };
    const sel = map[state.activeTab];
    const inp = sel ? shadow.querySelector(sel) : null;
    if (inp) {
      inp.focus();
      inp.select?.();
    }
  }

  function triggerPrimaryShortcutAction() {
    if (state.activeTab === "write") {
      shadow.getElementById("qd-write-exec")?.click();
    } else if (state.activeTab === "method") {
      shadow.getElementById("qd-method-run")?.click();
    } else if (state.activeTab === "search") {
      shadow.getElementById("qd-search-run")?.click();
    } else if (state.activeTab === "modules") {
      shadow.getElementById("qd-mod-btn")?.click();
    }
  }

  function bindStaticEvents() {
    let fabDrag = null;
    fabEl.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      const rect = fabEl.getBoundingClientRect();
      fabDrag = {
        startX: e.clientX,
        startY: e.clientY,
        origRight: window.innerWidth - rect.right,
        origBottom: window.innerHeight - rect.bottom,
        moved: false,
      };
      fabEl.setPointerCapture(e.pointerId);
    });

    fabEl.addEventListener("pointermove", (e) => {
      if (!fabDrag) return;
      const dx = e.clientX - fabDrag.startX;
      const dy = e.clientY - fabDrag.startY;
      if (!fabDrag.moved && Math.hypot(dx, dy) > 5) fabDrag.moved = true;
      if (fabDrag.moved) {
        const right = clamp(fabDrag.origRight - dx, 8, window.innerWidth - fabEl.offsetWidth - 8);
        const bottom = clamp(fabDrag.origBottom - dy, 8, window.innerHeight - fabEl.offsetHeight - 8);
        fabEl.style.right = `${right}px`;
        fabEl.style.bottom = `${bottom}px`;
      }
    });

    fabEl.addEventListener("pointerup", async (e) => {
      if (!fabDrag) return;
      const moved = fabDrag.moved;
      fabDrag = null;
      try {
        fabEl.releasePointerCapture(e.pointerId);
      } catch (_) {}
      if (moved) {
        const right = parseFloat(fabEl.style.right) || 20;
        const bottom = parseFloat(fabEl.style.bottom) || 20;
        await storageSet({ [STORAGE_KEYS.FAB_POS]: { right, bottom } });
      } else {
        togglePanel(true);
      }
    });

    const headerEl = shadow.getElementById("qd-header");
    let panelDrag = null;
    headerEl.addEventListener("pointerdown", (e) => {
      if (state.panelMode !== "float") return;
      if (e.target.closest("button, .qd-popover")) return;
      const rect = panelEl.getBoundingClientRect();
      panelDrag = {
        startX: e.clientX,
        startY: e.clientY,
        origLeft: rect.left,
        origTop: rect.top,
        moved: false,
      };
      headerEl.setPointerCapture(e.pointerId);
    });

    headerEl.addEventListener("pointermove", (e) => {
      if (!panelDrag) return;
      const dx = e.clientX - panelDrag.startX;
      const dy = e.clientY - panelDrag.startY;
      if (!panelDrag.moved && Math.hypot(dx, dy) > 4) panelDrag.moved = true;
      if (panelDrag.moved) {
        const left = clamp(panelDrag.origLeft + dx, 8, Math.max(8, window.innerWidth - panelEl.offsetWidth - 8));
        const top = clamp(panelDrag.origTop + dy, 8, Math.max(8, window.innerHeight - 100));
        state.panelLeft = left;
        state.panelTop = top;
        panelEl.style.left = `${left}px`;
        panelEl.style.top = `${top}px`;
        panelEl.style.right = "auto";
        panelEl.style.bottom = "auto";
      }
    });

    headerEl.addEventListener("pointerup", async (e) => {
      if (!panelDrag) return;
      const moved = panelDrag.moved;
      panelDrag = null;
      try {
        headerEl.releasePointerCapture(e.pointerId);
      } catch (_) {}
      if (moved) await savePanelPrefs();
    });

    const leftHandle = shadow.getElementById("qd-resize-left");
    let leftResize = null;
    leftHandle.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const rect = panelEl.getBoundingClientRect();
      leftResize = {
        startX: e.clientX,
        origWidth: rect.width,
        origLeft: rect.left,
      };
      leftHandle.classList.add("active");
      leftHandle.setPointerCapture(e.pointerId);
    });

    leftHandle.addEventListener("pointermove", (e) => {
      if (!leftResize) return;
      const dx = leftResize.startX - e.clientX;
      const maxW = Math.min(760, window.innerWidth - 40);
      const newW = clamp(Math.round(leftResize.origWidth + dx), 340, maxW);
      state.panelWidth = newW;
      panelEl.style.setProperty("--qd-panel-w", `${newW}px`);
      if (state.panelMode === "dock") {
        document.documentElement.style.setProperty("--qd-dock-width", `${newW}px`);
      } else if (Number.isFinite(state.panelLeft)) {
        const newLeft = clamp(leftResize.origLeft - (newW - leftResize.origWidth), 8, window.innerWidth - newW - 8);
        state.panelLeft = newLeft;
        panelEl.style.left = `${newLeft}px`;
      }
    });

    leftHandle.addEventListener("pointerup", async (e) => {
      if (!leftResize) return;
      leftResize = null;
      leftHandle.classList.remove("active");
      try {
        leftHandle.releasePointerCapture(e.pointerId);
      } catch (_) {}
      await savePanelPrefs();
    });

    const cornerHandle = shadow.getElementById("qd-resize-corner");
    let cornerResize = null;
    cornerHandle.addEventListener("pointerdown", (e) => {
      if (state.panelMode !== "float") return;
      e.preventDefault();
      const rect = panelEl.getBoundingClientRect();
      state.panelLeft = rect.left;
      state.panelTop = rect.top;
      panelEl.style.left = `${rect.left}px`;
      panelEl.style.top = `${rect.top}px`;
      panelEl.style.right = "auto";
      panelEl.style.bottom = "auto";
      cornerResize = {
        startX: e.clientX,
        startY: e.clientY,
        origW: rect.width,
        origH: rect.height,
      };
      cornerHandle.setPointerCapture(e.pointerId);
    });

    cornerHandle.addEventListener("pointermove", (e) => {
      if (!cornerResize) return;
      const dx = e.clientX - cornerResize.startX;
      const dy = e.clientY - cornerResize.startY;
      const maxW = Math.min(820, window.innerWidth - (state.panelLeft || 16) - 8);
      const maxH = window.innerHeight - (state.panelTop || 16) - 8;
      state.panelWidth = clamp(Math.round(cornerResize.origW + dx), 340, Math.max(360, maxW));
      state.panelHeight = clamp(Math.round(cornerResize.origH + dy), 380, Math.max(400, maxH));
      panelEl.style.setProperty("--qd-panel-w", `${state.panelWidth}px`);
      panelEl.style.setProperty("--qd-panel-h", `${state.panelHeight}px`);
    });

    cornerHandle.addEventListener("pointerup", async (e) => {
      if (!cornerResize) return;
      cornerResize = null;
      try {
        cornerHandle.releasePointerCapture(e.pointerId);
      } catch (_) {}
      await savePanelPrefs();
    });

    panelEl.addEventListener("pointerdown", (e) => {
      if (!state.openPopover) return;
      if (!e.target.closest("#qd-popover, [data-pop-btn]")) {
        state.openPopover = null;
        renderHeaderControls();
        renderPopover();
      }
    });

    shadow.getElementById("qd-tabs").addEventListener("click", (e) => {
      const btn = e.target.closest(".qd-tab");
      if (!btn) return;
      switchTab(btn.dataset.tab);
    });

    rootEl.addEventListener("click", (e) => {
      const rpcBtn = e.target.closest("[data-toggle-rpc]");
      if (!rpcBtn) return;
      state.showRpcPreview = !state.showRpcPreview;
      shadow.querySelectorAll("[data-toggle-rpc]").forEach((el) => {
        el.textContent = state.showRpcPreview ? "Hide RPC" : "RPC";
      });
      if (state.activeTab === "write") renderWriteStickyFooter();
      else if (state.activeTab === "method") renderMethodFooter();
    });
  }

  async function togglePanel(forceState, opts = {}) {
    if (!state.mounted) return;
    state.open = typeof forceState === "boolean" ? forceState : !state.open;
    state.openPopover = null;
    renderPopover();

    if (state.open) {
      state.fabHidden = false;
      fabEl.classList.add("qd-hidden");
      panelEl.classList.remove("qd-hidden");
      applyPanelGeometry();
      await refreshContext(false);
      await switchTab(state.activeTab, true);
    } else {
      if (state.pickerActive) {
        state.pickerActive = false;
        renderHeaderControls();
        sendBridge("STOP_PICKER");
      }
      panelEl.classList.add("qd-hidden");
      syncDockPush();
      if (opts.hideFab) {
        state.fabHidden = true;
        fabEl.classList.add("qd-hidden");
      } else {
        state.fabHidden = false;
        fabEl.classList.remove("qd-hidden");
      }
    }
  }

  async function switchTab(tab, forceRender = false) {
    if (!tab) return;
    state.activeTab = tab;
    shadow.querySelectorAll(".qd-tab").forEach((el) => {
      el.classList.toggle("active", el.dataset.tab === tab);
    });

    const model = getTargetModel();
    if ((tab === "write" || tab === "search") && model && !fieldsCache.has(model)) {
      loadFields(model).then(() => {
        if (state.activeTab === tab) renderTabBody();
      });
    }
    if (tab === "method" && model && (!methodsCache.has(model) || forceRender)) {
      loadModelMethods(model, false).then(() => {
        if (state.activeTab === "method") renderMethodListOnly();
      });
    }
    if (tab === "inspect") {
      await fetchInspectRecord(forceRender);
    }
    if (tab === "modules" && state.modules.items.length === 0) {
      loadModules();
    }
    renderTabBody();
  }

  function renderFabLabel() {
    if (!shadow) return;
    const badge = shadow.getElementById("qd-fab-model");
    const m = getTargetModel();
    if (m) {
      badge.textContent = m;
      badge.classList.remove("qd-hidden");
    } else if (state.ctx.recoveryMode) {
      badge.textContent = "Recovery";
      badge.classList.remove("qd-hidden");
    } else {
      badge.classList.add("qd-hidden");
    }
  }

  function renderHeaderControls() {
    if (!shadow) return;
    const verEl = shadow.getElementById("qd-version-text");
    verEl.textContent = formatShortVersion(state.ctx.serverVersion);
    verEl.title = state.ctx.serverVersion || "";

    const actions = shadow.getElementById("qd-header-actions");
    const dbgMode = state.ctx.debugMode || "off";
    const isDock = state.panelMode === "dock";
    const nextThemeLabel = state.theme === "dark" ? "Light" : "Dark";
    const themeIcon = state.theme === "dark" ? ICONS.sun : ICONS.moon;
    const modeIcon = isDock ? ICONS.float : ICONS.dock;
    const modeTitle = isDock ? "Ubah ke Floating Window" : "Dock di Kanan";
    const favCount = state.favorites.length;

    actions.innerHTML = `
      <button id="qd-picker-toggle" class="qd-hdr-btn ${state.pickerActive ? "active" : ""}" title="Pilih field langsung dari halaman Odoo (Esc untuk batal)" aria-label="Pilih field dari halaman">${ICONS.picker}</button>
      <button id="qd-theme-toggle" class="qd-hdr-btn" title="Tema: ${nextThemeLabel}" aria-label="Ganti tema ke ${nextThemeLabel}">${themeIcon}</button>
      <button class="qd-hdr-btn ${state.openPopover === "debug" || dbgMode !== "off" ? "active" : ""}" data-pop-btn="debug" title="Debug Mode (${escapeHtml(dbgMode)})" aria-label="Debug Mode">
        ${ICONS.bug}${dbgMode !== "off" ? `<span class="qd-hdr-dot"></span>` : ""}
      </button>
      <button class="qd-hdr-btn ${favCount ? "has-badge " : ""}${state.openPopover === "macros" ? "active" : ""}" data-pop-btn="macros" title="Saved Macros (${favCount})" aria-label="Saved Macros">
        ${ICONS.bookmark}${favCount ? `<span class="qd-hdr-count">${favCount}</span>` : ""}
      </button>
      <button id="qd-mode-toggle" class="qd-hdr-btn" title="${modeTitle}" aria-label="${modeTitle}">
        ${modeIcon}
      </button>
      <button id="qd-btn-refresh" class="qd-hdr-btn" title="Refresh Konteks Odoo" aria-label="Refresh Konteks Odoo">
        ${ICONS.refresh}
      </button>
      <span class="qd-header-divider"></span>
      <button id="qd-btn-close" class="qd-hdr-btn" title="Minimize ke Pill (Esc)" aria-label="Minimize ke Pill">${ICONS.close}</button>
    `;

    actions.querySelector("#qd-picker-toggle").addEventListener("click", async () => {
      state.pickerActive = !state.pickerActive;
      renderHeaderControls();
      if (state.pickerActive) {
        await sendBridge("START_PICKER");
        setStatus("info", "Picker aktif: arahkan ke field/kolom di form lalu klik (Esc untuk batal).");
      } else {
        await sendBridge("STOP_PICKER");
        setStatus("info", "Picker dibatalkan.");
      }
    });

    actions.querySelector("#qd-theme-toggle").addEventListener("click", async () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      applyTheme();
      renderHeaderControls();
      await savePanelPrefs();
    });

    actions.querySelectorAll("[data-pop-btn]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const which = btn.dataset.popBtn;
        state.openPopover = state.openPopover === which ? null : which;
        renderHeaderControls();
        renderPopover();
      });
    });

    actions.querySelector("#qd-mode-toggle").addEventListener("click", async () => {
      state.panelMode = state.panelMode === "dock" ? "float" : "dock";
      applyPanelGeometry();
      renderHeaderControls();
      await savePanelPrefs();
    });

    actions.querySelector("#qd-btn-refresh").addEventListener("click", async () => {
      setStatus("info", "Merefresh konteks Odoo...");
      await refreshContext(true);
      setStatus("ok", "Konteks diperbarui.");
    });

    actions.querySelector("#qd-btn-close").addEventListener("click", () => {
      togglePanel(false, { hideFab: false });
    });
  }

  function renderPopover() {
    const pop = shadow?.getElementById("qd-popover");
    if (!pop) return;
    if (!state.openPopover) {
      pop.classList.add("qd-hidden");
      pop.innerHTML = "";
      return;
    }

    pop.classList.remove("qd-hidden");
    if (state.openPopover === "debug") {
      const cur = state.ctx.debugMode || "off";
      pop.innerHTML = `
        <div class="qd-popover-title"><span>Odoo Debug Mode</span></div>
        <button class="qd-pop-item ${cur === "off" ? "active" : ""}" data-dbg="off"><span>Normal (Off)</span><span>${cur === "off" ? "Active" : ""}</span></button>
        <button class="qd-pop-item ${cur === "1" ? "active" : ""}" data-dbg="1"><span>Debug (?debug=1)</span><span>${cur === "1" ? "Active" : ""}</span></button>
        <button class="qd-pop-item ${cur === "assets" ? "active" : ""}" data-dbg="assets"><span>Assets (?debug=assets)</span><span>${cur === "assets" ? "Active" : ""}</span></button>
      `;
      pop.querySelectorAll("[data-dbg]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.openPopover = null;
          renderHeaderControls();
          renderPopover();
          sendBridge("SET_DEBUG", { mode: btn.dataset.dbg });
        });
      });
      return;
    }

    if (state.openPopover === "macros") {
      const listHtml = state.favorites.length
        ? state.favorites
            .map(
              (f) => `
              <div class="qd-pop-item" data-fav-id="${escapeHtml(f.id)}" title="Klik untuk eksekusi pada target aktif">
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(f.label)}</span>
                <button class="qd-pop-del" data-del-id="${escapeHtml(f.id)}" title="Hapus">x</button>
              </div>`
            )
            .join("")
        : `<div class="qd-empty" style="padding:10px">Belum ada macro. Simpan lewat tombol Pin di tab Write / Method.</div>`;

      pop.innerHTML = `
        <div class="qd-popover-title"><span>Quick Macros</span><span>${state.favorites.length}</span></div>
        ${listHtml}
      `;

      pop.querySelectorAll("[data-fav-id]").forEach((item) => {
        item.addEventListener("click", (e) => {
          const del = e.target.closest("[data-del-id]");
          if (del) {
            e.stopPropagation();
            removeFavorite(del.dataset.delId);
            return;
          }
          const fav = state.favorites.find((f) => f.id === item.dataset.favId);
          if (fav) runFavorite(fav);
        });
      });
    }
  }

  function renderContextStrip() {
    if (!shadow) return;
    const strip = shadow.getElementById("qd-context-strip");
    const model = getTargetModel();
    const ids = getTargetIds();
    const isOv = Boolean(state.overrideModel) || Array.isArray(state.overrideIds);

    let idText = "No ID";
    if (ids.length === 1) idText = `#${ids[0]}`;
    else if (ids.length > 1) idText = `${ids.length} IDs (${ids.slice(0, 3).join(",")}${ids.length > 3 ? "..." : ""})`;

    const copyText = `${model || "No Model"} ${ids.length ? `[${ids.join(",")}]` : ""}`.trim();
    const dbPart = state.ctx.db ? `<span class="qd-ctx-db">| ${escapeHtml(state.ctx.db)}</span>` : "";
    const copiedBadge = state.copiedFlash ? `<span class="qd-ctx-copied">Copied</span>` : "";

    let editorHtml = "";
    if (state.editingCtx) {
      editorHtml = `
        <div class="qd-ctx-editor">
          <input id="qd-edit-model-inp" class="qd-input qd-mono" placeholder="Model (sale.order)" value="${escapeHtml(model)}" style="flex:1.2" />
          <input id="qd-edit-ids-inp" class="qd-input qd-mono" placeholder="ID (5129)" value="${escapeHtml(ids.join(", "))}" style="flex:0.8" />
          <button id="qd-edit-ctx-save" class="qd-btn qd-btn-primary qd-btn-sm" style="min-height:32px">Set</button>
          <button id="qd-edit-ctx-reset" class="qd-btn qd-btn-sm" style="min-height:32px" title="Reset ke halaman aktif">Auto</button>
        </div>
      `;
    }

    const parent = state.targetStack.length
      ? state.targetStack[state.targetStack.length - 1]
      : null;
    const breadcrumbHtml = parent
      ? `
        <div class="qd-breadcrumb-bar">
          <button id="qd-ctx-back-btn" class="qd-btn qd-btn-sm" title="Kembali ke parent record">
            <- Back to ${escapeHtml(parent.model)} ${parent.ids.length === 1 ? `#${parent.ids[0]}` : `(${parent.ids.length})`}
          </button>
          <span class="qd-mono" style="font-size:11px;color:var(--qd-text-muted)">via ${escapeHtml(parent.field)}</span>
        </div>
      `
      : "";

    strip.innerHTML = `
      <div class="qd-ctx-line">
        <button id="qd-ctx-copy-btn" class="qd-ctx-copy" title="Klik untuk copy: ${escapeHtml(copyText)}">
          <span class="qd-ctx-model qd-mono">${escapeHtml(model || (state.ctx.recoveryMode ? "Recovery Mode" : "No Model"))}</span>
          <span class="qd-ctx-id qd-mono">${escapeHtml(idText)}</span>
          ${dbPart}
          ${copiedBadge}
        </button>
        <button id="qd-ctx-edit-toggle" class="qd-ctx-edit-btn ${isOv ? "override" : ""}" title="Edit target model / ID secara manual">
          ${isOv ? "Target: Custom" : "Target"}
        </button>
      </div>
      ${breadcrumbHtml}
      ${editorHtml}
    `;

    strip.querySelector("#qd-ctx-back-btn")?.addEventListener("click", popTargetStack);

    strip.querySelector("#qd-ctx-copy-btn").addEventListener("click", () => {
      navigator.clipboard?.writeText(copyText);
      state.copiedFlash = true;
      renderContextStrip();
      if (copiedTimer) clearTimeout(copiedTimer);
      copiedTimer = setTimeout(() => {
        state.copiedFlash = false;
        renderContextStrip();
      }, 1300);
    });

    strip.querySelector("#qd-ctx-edit-toggle").addEventListener("click", () => {
      state.editingCtx = !state.editingCtx;
      renderContextStrip();
      if (state.editingCtx) strip.querySelector("#qd-edit-model-inp")?.focus();
    });

    if (state.editingCtx) {
      const saveBoth = async () => {
        const mVal = strip.querySelector("#qd-edit-model-inp").value.trim();
        const rawIds = strip.querySelector("#qd-edit-ids-inp").value.trim();
        state.overrideModel = mVal === state.ctx.model ? "" : mVal;
        state.overrideIds = rawIds ? parseIdsInput(rawIds) : null;
        state.editingCtx = false;
        state.write.selectedField = "";
        state.write.pendingValue = undefined;
        renderContextStrip();
        renderFabLabel();
        const tm = getTargetModel();
        if (tm) {
          await loadFields(tm);
          if (state.activeTab === "method") await loadModelMethods(tm);
        }
        renderTabBody();
      };
      strip.querySelector("#qd-edit-ctx-save").addEventListener("click", saveBoth);
      strip.querySelector("#qd-edit-model-inp").addEventListener("keydown", (e) => {
        if (e.key === "Enter") saveBoth();
      });
      strip.querySelector("#qd-edit-ids-inp").addEventListener("keydown", (e) => {
        if (e.key === "Enter") saveBoth();
      });
      strip.querySelector("#qd-edit-ctx-reset").addEventListener("click", async () => {
        state.overrideModel = "";
        state.overrideIds = null;
        state.targetStack = [];
        state.editingCtx = false;
        renderContextStrip();
        renderFabLabel();
        const tm = getTargetModel();
        if (tm) {
          await loadFields(tm);
          if (state.activeTab === "method") await loadModelMethods(tm);
        }
        renderTabBody();
      });
    }
  }

  function renderStickyStatus(targetEl) {
    const box = targetEl || shadow?.getElementById("qd-sticky-status");
    if (!box) return;
    if (!state.status) {
      box.innerHTML = "";
      box.classList.add("qd-hidden");
      return;
    }
    box.classList.remove("qd-hidden");
    const cls =
      state.status.type === "ok"
        ? "qd-banner-ok"
        : state.status.type === "err"
        ? "qd-banner-err"
        : "qd-banner-info";
    const traceHtml = state.status.debug
      ? `<details class="qd-trace"><summary>Traceback Server</summary><pre>${escapeHtml(state.status.debug)}</pre></details>`
      : "";
    box.innerHTML = `
      <div class="qd-banner ${cls}">
        <div class="qd-row" style="justify-content:space-between;width:100%">
          <span>${escapeHtml(state.status.text)}</span>
          <button id="qd-status-close" class="qd-pop-del" title="Tutup">x</button>
        </div>
        ${traceHtml}
      </div>
    `;
    box.querySelector("#qd-status-close")?.addEventListener("click", () => setStatus(null, ""));
  }

  function shortcutLegendHtml(extra = "", withRpcToggle = false) {
    const rpcBtn = withRpcToggle
      ? `<button type="button" class="qd-btn qd-btn-sm qd-btn-ghost" data-toggle-rpc="1" style="margin-left:auto;min-height:20px;padding:1px 6px;font-size:11px">${state.showRpcPreview ? "Hide RPC" : "RPC"}</button>`
      : "";
    return `
      <div class="qd-shortcut-bar">
        <span class="qd-shortcut-item"><kbd class="qd-kbd">/</kbd> Search</span>
        ${extra}
        <span class="qd-shortcut-item"><kbd class="qd-kbd">Esc</kbd> Minimize</span>
        ${rpcBtn}
      </div>
    `;
  }

  function renderTabBody() {
    if (!shadow) return;
    switch (state.activeTab) {
      case "write":
        renderWriteTab();
        break;
      case "method":
        renderMethodTab();
        break;
      case "inspect":
        renderInspectTab();
        break;
      case "search":
        renderSearchTab();
        break;
      case "modules":
        renderModulesTab();
        break;
      case "history":
        renderHistoryTab();
        break;
    }
  }

  // ==================== TAB 1: WRITE ====================
  async function drillDownToRelated(relModel, targetIds, viaField = "") {
    const cleanIds = (targetIds || []).map(Number).filter((n) => Number.isInteger(n) && n > 0);
    if (!relModel || !cleanIds.length) return;
    state.targetStack.push({
      model: getTargetModel(),
      ids: getTargetIds(),
      prevOverrideModel: state.overrideModel,
      prevOverrideIds: state.overrideIds,
      field: viaField || state.write.selectedField || "",
    });
    state.overrideModel = relModel === state.ctx.model ? "" : relModel;
    state.overrideIds = cleanIds;
    state.write.selectedField = "";
    state.write.pendingValue = undefined;
    state.write.fieldQuery = "";
    renderContextStrip();
    renderFabLabel();
    await loadFields(relModel);
    await switchTab("write");
    setStatus("ok", `Mengedit ${relModel} [${cleanIds.join(", ")}].`);
  }

  async function popTargetStack() {
    if (!state.targetStack.length) return;
    const prev = state.targetStack.pop();
    state.overrideModel = prev.prevOverrideModel;
    state.overrideIds = prev.prevOverrideIds;
    state.write.selectedField = "";
    state.write.pendingValue = undefined;
    state.write.fieldQuery = "";
    renderContextStrip();
    renderFabLabel();
    const tm = getTargetModel();
    if (tm) await loadFields(tm);
    renderTabBody();
    setStatus("ok", `Kembali ke ${prev.model || getTargetModel()}.`);
  }

  async function loadX2ManyRelated(fmeta, rawVal, expectedFieldName) {
    if (!fmeta || !["one2many", "many2many"].includes(fmeta.type)) return;
    const ids = Array.isArray(rawVal)
      ? rawVal.map(Number).filter((n) => Number.isInteger(n) && n > 0)
      : [];
    state.write.x2mDraftIds = [...ids];
    state.write.x2mDeletedIds = [];
    state.write.x2mItems = ids.map((id) => ({ id, display_name: `#${id}` }));
    if (!ids.length || !fmeta.relation) {
      state.write.x2mLoading = false;
      renderWriteEditorCard();
      return;
    }

    state.write.x2mLoading = true;
    renderWriteEditorCard();
    const res = await sendBridge("CALL_KW", {
      model: fmeta.relation,
      method: "read",
      args: [ids.slice(0, 50), ["id", "display_name"]],
    });
    if (state.write.selectedField !== expectedFieldName) return;
    state.write.x2mLoading = false;
    if (res?.ok && Array.isArray(res.result)) {
      const map = new Map(res.result.map((r) => [Number(r.id), r.display_name || `#${r.id}`]));
      state.write.x2mItems = ids.map((id) => ({
        id,
        display_name: map.get(id) || `#${id}`,
      }));
    }
    renderWriteEditorCard();
  }

  async function loadCurrentFieldValue(model, resId, fieldName) {
    state.write.currentValueLoaded = false;
    state.write.currentValue = null;
    if (!model || !resId || !fieldName) return;
    const res = await sendBridge("CALL_KW", {
      model,
      method: "read",
      args: [[resId], [fieldName]],
    });
    if (state.write.selectedField !== fieldName) return;
    if (res?.ok && Array.isArray(res.result) && res.result[0]) {
      const val = res.result[0][fieldName];
      state.write.currentValue = val;
      state.write.currentValueLoaded = true;
      renderWriteEditorCard();
      const fmeta = fieldsCache.get(model)?.[fieldName];
      if (fmeta && ["one2many", "many2many"].includes(fmeta.type)) {
        await loadX2ManyRelated(fmeta, val, fieldName);
      }
    }
  }

  function buildWritePayload() {
    const payload = {};
    for (const q of state.write.queue) {
      payload[q.field] = q.value;
    }
    if (state.write.selectedField && state.write.pendingValue !== undefined) {
      payload[state.write.selectedField] = state.write.pendingValue;
    }
    return payload;
  }

  function renderWriteTab() {
    const body = shadow.getElementById("qd-body");
    const model = getTargetModel();
    if (!model) {
      body.innerHTML = `<div class="qd-tab-pane"><div class="qd-scroll-area"><div class="qd-empty">Buka Form/List view Odoo atau klik tombol <b>Target</b> di atas untuk memilih model.</div></div></div>`;
      return;
    }

    const totalCount = fieldsCache.get(model) ? Object.keys(fieldsCache.get(model)).length : "...";
    body.innerHTML = `
      <div class="qd-tab-pane">
        <div class="qd-pane-top">
          <div class="qd-search-wrap">
            <div class="qd-search-box">
              <input id="qd-write-field-search" class="qd-input" placeholder="Cari ${escapeHtml(totalCount)} field di ${escapeHtml(model)}..." value="${escapeHtml(state.write.fieldQuery)}" />
              <kbd class="qd-kbd qd-search-kbd">/</kbd>
            </div>
            <button id="qd-reload-fields" class="qd-btn qd-btn-sm" style="min-height:34px" title="Reload metadata fields_get">Reload</button>
          </div>
          <div id="qd-write-recs" class="qd-wrap"></div>
          <div id="qd-write-editor-slot"></div>
        </div>

        <div id="qd-write-field-list" class="qd-scroll-area"></div>

        <div class="qd-sticky-footer">
          <div id="qd-sticky-status" class="${state.status ? "" : "qd-hidden"}"></div>
          <div id="qd-write-footer-slot"></div>
          ${shortcutLegendHtml(`<span class="qd-shortcut-item"><kbd class="qd-kbd">Ctrl+Enter</kbd> Execute</span>`, true)}
        </div>
      </div>
    `;

    const searchInp = body.querySelector("#qd-write-field-search");
    searchInp.addEventListener("input", (e) => {
      state.write.fieldQuery = e.target.value;
      renderWriteFieldList();
    });

    body.querySelector("#qd-reload-fields").addEventListener("click", async () => {
      await loadFields(model, true);
      renderWriteTab();
    });

    renderWriteBody();
    renderStickyStatus();
  }

  function renderWriteBody() {
    renderWriteRecommendations();
    renderWriteEditorCard();
    renderWriteFieldList();
    renderWriteStickyFooter();
  }

  function renderWriteRecommendations() {
    const box = shadow.getElementById("qd-write-recs");
    if (!box) return;
    const model = getTargetModel();
    const fields = fieldsCache.get(model);
    if (!fields) {
      box.innerHTML = state.write.loadingFields
        ? `<span style="font-size:12px;color:var(--qd-text-muted)">Memuat daftar field ${escapeHtml(model)}...</span>`
        : "";
      return;
    }
    const recs = COMMON_FIELD_RECOMMENDATIONS.filter((f) => Boolean(fields[f])).slice(0, 7);
    box.innerHTML = recs
      .map(
        (f) =>
          `<button class="qd-chip ${state.write.selectedField === f ? "selected" : ""}" data-rec="${escapeHtml(f)}">${escapeHtml(f)}</button>`
      )
      .join("");
    box.querySelectorAll("[data-rec]").forEach((btn) => {
      btn.addEventListener("click", () => selectWriteField(btn.dataset.rec));
    });
  }

  function renderWriteFieldList() {
    const box = shadow.getElementById("qd-write-field-list");
    if (!box) return;
    const model = getTargetModel();
    const fields = fieldsCache.get(model);
    if (!fields) {
      box.innerHTML = `<div class="qd-empty">${state.write.loadingFields ? "Memuat metadata field..." : "Metadata belum tersedia."}</div>`;
      return;
    }

    const q = state.write.fieldQuery.trim().toLowerCase();
    const entries = Object.entries(fields)
      .filter(([name, meta]) => {
        if (!q) return true;
        return name.toLowerCase().includes(q) || (meta.string || "").toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const aExact = a[0].toLowerCase() === q ? -1 : 0;
        const bExact = b[0].toLowerCase() === q ? -1 : 0;
        if (aExact !== bExact) return aExact - bExact;
        return a[0].localeCompare(b[0]);
      })
      .slice(0, 120);

    if (!entries.length) {
      box.innerHTML = `<div class="qd-empty">Tidak ada field cocok dengan "${escapeHtml(q)}"</div>`;
      return;
    }

    box.innerHTML = entries
      .map(([name, meta]) => {
        const isSel = state.write.selectedField === name;
        const badgeCls = getTypeBadgeClass(meta.type);
        return `
          <button class="qd-field-row ${isSel ? "selected" : ""}" data-field="${escapeHtml(name)}">
            <div class="qd-field-main">
              <span class="qd-field-tech">${escapeHtml(name)}</span>
              <span class="qd-field-label">${escapeHtml(meta.string || "")}</span>
            </div>
            <span class="qd-type-badge ${badgeCls}">${escapeHtml(meta.type || "?")}</span>
          </button>`;
      })
      .join("");

    box.querySelectorAll("[data-field]").forEach((btn) => {
      btn.addEventListener("click", () => selectWriteField(btn.dataset.field));
    });
  }

  async function openO2MCreateBuilder(fmeta) {
    const rel = fmeta?.relation;
    if (!rel) return;
    const expectedField = state.write.selectedField;
    state.write.o2mCreateOpen = true;
    state.write.o2mCreateLoading = true;
    state.write.o2mCreateSearch = "";
    renderWriteEditorCard();

    const childFields = await loadFields(rel, false, true);
    if (state.write.selectedField !== expectedField) return;
    state.write.o2mCreateLoading = false;

    if (!childFields) {
      renderWriteEditorCard();
      return;
    }

    if (state.write.o2mCreateFields.length === 0) {
      const writable = Object.entries(childFields).filter(([name, meta]) => {
        if (!meta || meta.readonly || name === fmeta.relation_field) return false;
        if (meta.store === false) return false;
        if (["one2many", "many2many", "binary"].includes(meta.type)) return false;
        return true;
      });
      const reqNames = writable.filter(([, meta]) => meta.required).map(([name]) => name);
      let defaults = {};
      if (reqNames.length) {
        const dgRes = await sendBridge("CALL_KW", {
          model: rel,
          method: "default_get",
          args: [reqNames],
          kwargs: {},
        });
        if (dgRes?.ok && dgRes.result && typeof dgRes.result === "object") {
          defaults = dgRes.result;
        }
      }
      if (state.write.selectedField !== expectedField) return;

      const picked = [];
      const addPick = (name) => {
        if (name && childFields[name] && !picked.includes(name)) picked.push(name);
      };
      // Required fields without defaults first
      for (const name of reqNames) {
        if (defaults[name] === undefined) addPick(name);
      }
      // Common useful line fields next
      for (const common of [
        "name",
        "product_id",
        "quantity",
        "product_uom_qty",
        "price_unit",
        "partner_id",
        "rating",
        "feedback",
        "description",
      ]) {
        if (picked.length >= 4) break;
        if (writable.some(([n]) => n === common)) addPick(common);
      }
      // Fallback if still empty
      for (const [name] of writable) {
        if (picked.length >= 3) break;
        addPick(name);
      }
      state.write.o2mCreateFields = picked;
    }
    renderWriteEditorCard();
  }

  async function selectWriteField(fieldName) {
    state.write.selectedField = fieldName;
    state.write.pendingValue = undefined;
    state.write.dtLocalRaw = "";
    state.write.m2oSearch = "";
    state.write.m2oOptions = [];
    state.write.x2mLoading = false;
    state.write.x2mItems = [];
    state.write.x2mDraftIds = [];
    state.write.x2mDeletedIds = [];
    state.write.x2mSearch = "";
    state.write.x2mOptions = [];
    state.write.x2mRawMode = false;
    state.write.o2mCreateOpen = false;
    state.write.o2mCreateLoading = false;
    state.write.o2mCreateFields = [];
    state.write.o2mCreateVals = {};
    state.write.o2mCreateDtRaw = {};
    state.write.o2mCreateSearch = "";
    state.write.o2mCreateM2o = {};
    state.write.o2mQueuedCreates = [];
    renderWriteRecommendations();
    renderWriteFieldList();
    renderWriteEditorCard();
    renderWriteStickyFooter();

    const model = getTargetModel();
    const ids = getTargetIds();
    if (ids.length === 1) {
      await loadCurrentFieldValue(model, ids[0], fieldName);
    }
  }

  function renderWriteEditorCard() {
    const slot = shadow.getElementById("qd-write-editor-slot");
    if (!slot) return;
    const model = getTargetModel();
    const fields = fieldsCache.get(model);
    const fname = state.write.selectedField;
    const fmeta = fields && fname ? fields[fname] : null;
    const ids = getTargetIds();

    let html = "";

    if (state.write.queue.length > 0) {
      html += `
        <div class="qd-wrap">
          ${state.write.queue
            .map(
              (q, idx) => `
              <span class="qd-chip selected">
                <span class="qd-mono">${escapeHtml(q.field)} = ${escapeHtml(JSON.stringify(q.value))}</span>
                <button class="qd-pop-del" style="width:16px;height:16px;color:#fff" data-qidx="${idx}">x</button>
              </span>`
            )
            .join("")}
        </div>
      `;
    }

    if (fmeta) {
      const badgeCls = getTypeBadgeClass(fmeta.type);
      const curText =
        ids.length === 1 && state.write.currentValueLoaded
          ? `Saat ini: <code>${escapeHtml(formatFieldValue(state.write.currentValue, fmeta))}</code>`
          : ids.length > 1
          ? `Target: <b>${ids.length} record terpilih</b>`
          : "";

      const bypassWarn = ORM_SENSITIVE_FIELDS.has(fname)
        ? `<div class="qd-banner qd-banner-warn">
            <span>Warning: Bypass ORM pada <code>${escapeHtml(fname)}</code></span>
            <button id="qd-jump-method" class="qd-btn qd-btn-sm">Open Method</button>
          </div>`
        : "";

      html += `
        <div class="qd-active-editor">
          <div class="qd-editor-head">
            <div class="qd-row" style="min-width:0;flex:1">
              <span class="qd-field-tech" style="color:var(--qd-text-accent)">${escapeHtml(fname)}</span>
              <span class="qd-type-badge ${badgeCls}">${escapeHtml(fmeta.type)}</span>
              ${fmeta.readonly ? `<span class="qd-type-badge qd-badge-sel">readonly</span>` : ""}
            </div>
            <div class="qd-row">
              ${
                state.write.pendingValue !== undefined
                  ? `<button id="qd-write-queue-add" class="qd-btn qd-btn-sm" title="Tambahkan ke multi-field write">+ Queue</button>`
                  : ""
              }
              <button id="qd-deselect-field" class="qd-pop-del" title="Tutup editor field">x</button>
            </div>
          </div>
          ${curText ? `<div class="qd-editor-cur">${curText}</div>` : ""}
          ${bypassWarn}
          <div id="qd-smart-input-wrap">${renderSmartInputHtml(fmeta)}</div>
        </div>
      `;
    }

    slot.innerHTML = html;

    slot.querySelectorAll("[data-qidx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.write.queue.splice(Number(btn.dataset.qidx), 1);
        renderWriteEditorCard();
        renderWriteStickyFooter();
      });
    });

    slot.querySelector("#qd-jump-method")?.addEventListener("click", () => switchTab("method"));

    slot.querySelector("#qd-deselect-field")?.addEventListener("click", () => {
      state.write.selectedField = "";
      state.write.pendingValue = undefined;
      renderWriteRecommendations();
      renderWriteFieldList();
      renderWriteEditorCard();
      renderWriteStickyFooter();
    });

    slot.querySelector("#qd-write-queue-add")?.addEventListener("click", () => {
      const idx = state.write.queue.findIndex((q) => q.field === fname);
      const entry = { field: fname, value: state.write.pendingValue, label: fmeta.string || fname };
      if (idx >= 0) state.write.queue[idx] = entry;
      else state.write.queue.push(entry);
      state.write.selectedField = "";
      state.write.pendingValue = undefined;
      renderWriteBody();
    });

    if (fmeta) bindSmartInputEvents(slot, fmeta);
  }

  function renderWriteStickyFooter() {
    const footerSlot = shadow.getElementById("qd-write-footer-slot");
    if (!footerSlot) return;
    const model = getTargetModel();
    const ids = getTargetIds();
    const payload = buildWritePayload();
    const hasPayload = Object.keys(payload).length > 0;
    const previewStr = `${model}.write(${JSON.stringify(ids)}, ${JSON.stringify(payload)})`;

    const previewHtml = state.showRpcPreview
      ? `<div class="qd-preview">
          <code id="qd-write-preview-code" title="${escapeHtml(previewStr)}">${escapeHtml(previewStr)}</code>
          <button id="qd-copy-write-preview" class="qd-btn qd-btn-sm qd-btn-ghost" title="Copy preview">Copy</button>
        </div>`
      : "";

    footerSlot.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:7px">
        ${previewHtml}
        <div class="qd-row">
          <button id="qd-write-exec" class="qd-btn qd-btn-primary" style="flex:1" ${!hasPayload || state.write.busy ? "disabled" : ""}>
            <span>${state.write.busy ? "Saving..." : "Execute Write"}</span>
            <kbd class="qd-kbd" style="background:rgba(15,23,42,0.35);border-color:rgba(255,255,255,0.28);color:#fff">Ctrl+Enter</kbd>
          </button>
          <button id="qd-write-pin" class="qd-btn" style="min-height:36px" ${!hasPayload ? "disabled" : ""} title="Simpan aksi ini ke Macros">
            Pin
          </button>
        </div>
      </div>
    `;

    footerSlot.querySelector("#qd-copy-write-preview")?.addEventListener("click", () => {
      navigator.clipboard?.writeText(previewStr);
      setStatus("ok", "Preview RPC disalin ke clipboard.");
    });

    footerSlot.querySelector("#qd-write-pin")?.addEventListener("click", () => {
      const p = buildWritePayload();
      const keys = Object.keys(p);
      const shortLabel =
        keys.length === 1
          ? `${keys[0]} -> ${String(p[keys[0]])}`
          : `write (${keys.join(", ")})`;
      addFavorite({ label: shortLabel, kind: "write", payload: p });
    });

    footerSlot.querySelector("#qd-write-exec")?.addEventListener("click", async () => {
      const targetIds = getTargetIds();
      const p = buildWritePayload();
      if (!targetIds.length) return setStatus("err", "Target Record ID masih kosong.");
      if (!Object.keys(p).length) return;
      state.write.busy = true;
      renderWriteStickyFooter();
      const res = await executeRpcAndRecord({
        model,
        method: "write",
        args: [targetIds, p],
        summary: `write ${JSON.stringify(p)}`,
      });
      state.write.busy = false;
      if (res?.ok) {
        state.write.queue = [];
        state.write.o2mCreateOpen = false;
        state.write.o2mCreateVals = {};
        state.write.o2mCreateDtRaw = {};
        state.write.o2mCreateM2o = {};
        state.write.o2mQueuedCreates = [];
        state.write.x2mDeletedIds = [];
        state.write.pendingValue = undefined;
        setStatus("ok", `Write berhasil pada ${model} [${targetIds.join(", ")}].`);
        await sendBridge("SOFT_RELOAD");
        await refreshContext();
        if (targetIds.length === 1 && state.write.selectedField) {
          await loadCurrentFieldValue(model, targetIds[0], state.write.selectedField);
        }
        renderWriteEditorCard();
      } else {
        setStatus("err", res?.error || "Write gagal.", res?.debug);
      }
      renderWriteStickyFooter();
    });
  }

  function updateWritePreviewOnly() {
    const model = getTargetModel();
    const ids = getTargetIds();
    const payload = buildWritePayload();
    const hasPayload = Object.keys(payload).length > 0;
    const codeEl = shadow.getElementById("qd-write-preview-code");
    if (codeEl) {
      const str = `${model}.write(${JSON.stringify(ids)}, ${JSON.stringify(payload)})`;
      codeEl.textContent = str;
      codeEl.title = str;
    }
    const execBtn = shadow.getElementById("qd-write-exec");
    if (execBtn) execBtn.disabled = !hasPayload || state.write.busy;
    const pinBtn = shadow.getElementById("qd-write-pin");
    if (pinBtn) pinBtn.disabled = !hasPayload;
  }

  function renderSmartInputHtml(fmeta) {
    const val = state.write.pendingValue;
    switch (fmeta.type) {
      case "selection": {
        const opts = Array.isArray(fmeta.selection) ? fmeta.selection : [];
        const pills = opts
          .map(([k, lbl]) => {
            const active = val !== undefined && String(val) === String(k);
            return `<button class="qd-chip ${active ? "selected" : ""}" data-sel-val="${escapeHtml(k)}"><span class="qd-mono">${escapeHtml(k)}</span> <span style="opacity:.8">(${escapeHtml(lbl)})</span></button>`;
          })
          .join("");
        const clearPill = !fmeta.required
          ? `<button class="qd-chip ${val === false ? "selected" : ""}" data-sel-false="1">False</button>`
          : "";
        return `<div class="qd-wrap">${pills}${clearPill}</div>`;
      }
      case "boolean": {
        return `
          <div class="qd-wrap">
            <button class="qd-chip ${val === true ? "selected" : ""}" data-bool="true">True</button>
            <button class="qd-chip ${val === false ? "selected" : ""}" data-bool="false">False</button>
          </div>
        `;
      }
      case "many2one": {
        const selectedLabel =
          val === false
            ? "False (Empty)"
            : typeof val === "number"
            ? `Selected: ID #${val}`
            : "";
        const optHtml = state.write.m2oOptions.length
          ? `<div class="qd-dropdown">${state.write.m2oOptions
              .map(
                ([id, name]) =>
                  `<button class="qd-field-row" data-m2o-id="${id}"><span class="qd-mono">[${id}]</span><span style="flex:1;margin-left:6px">${escapeHtml(name)}</span></button>`
              )
              .join("")}</div>`
          : "";
        return `
          <div style="display:flex;flex-direction:column;gap:6px">
            <div class="qd-row">
              <input id="qd-m2o-inp" class="qd-input" placeholder="Cari ${escapeHtml(fmeta.relation || "record")} atau ketik ID..." value="${escapeHtml(state.write.m2oSearch)}" />
              <button class="qd-btn qd-btn-sm ${val === false ? "qd-btn-primary" : ""}" style="min-height:34px" data-m2o-false="1">False</button>
            </div>
            ${selectedLabel ? `<div style="font-size:12px;color:var(--qd-text-accent)">${escapeHtml(selectedLabel)}</div>` : ""}
            ${optHtml}
          </div>
        `;
      }
      case "integer":
      case "float":
      case "monetary": {
        const step = fmeta.type === "integer" ? "1" : "any";
        return `
          <div class="qd-row">
            <input id="qd-num-inp" type="number" step="${step}" class="qd-input qd-mono" placeholder="Masukkan angka..." value="${val !== undefined && val !== false ? escapeHtml(val) : ""}" />
            <button class="qd-btn qd-btn-sm" style="min-height:34px" data-num-zero="1">0</button>
          </div>
        `;
      }
      case "date": {
        return `
          <div class="qd-row">
            <input id="qd-date-inp" type="date" class="qd-input qd-mono" value="${typeof val === "string" ? escapeHtml(val) : ""}" style="flex:1" />
            <button class="qd-chip" data-date-today="1">Today</button>
            <button class="qd-chip ${val === false ? "selected" : ""}" data-date-false="1">False</button>
          </div>
        `;
      }
      case "datetime": {
        return `
          <div style="display:flex;flex-direction:column;gap:5px">
            <div class="qd-row">
              <input id="qd-dt-inp" type="datetime-local" class="qd-input qd-mono" value="${escapeHtml(state.write.dtLocalRaw || "")}" style="flex:1" />
              <button class="qd-chip" data-dt-now="1">Now</button>
              <button class="qd-chip ${val === false ? "selected" : ""}" data-dt-false="1">False</button>
            </div>
            <div style="font-size:11px;color:var(--qd-text-muted)">Konversi otomatis ke UTC${typeof val === "string" ? `: <code class="qd-mono">${escapeHtml(val)}</code>` : ""}</div>
          </div>
        `;
      }
      case "many2many":
      case "one2many": {
        const isO2M = fmeta.type === "one2many";
        const rawMode = state.write.x2mRawMode;
        const rel = fmeta.relation || "";
        const draftIds = state.write.x2mDraftIds || [];
        const deletedSet = new Set(state.write.x2mDeletedIds || []);
        const items = state.write.x2mItems || [];
        const createOpen = isO2M && state.write.o2mCreateOpen;

        const topBar = `
          <div class="qd-row" style="justify-content:space-between;flex-wrap:wrap">
            <span class="qd-mono" style="font-size:11px;color:var(--qd-text-muted)">${escapeHtml(rel)}</span>
            <div class="qd-row">
              ${
                isO2M && rel && !rawMode
                  ? `<button class="qd-btn qd-btn-sm ${createOpen ? "qd-btn-primary" : ""}" style="min-height:24px" data-o2m-toggle-create="1">${createOpen ? "Close Create" : "+ Create"}</button>`
                  : ""
              }
              ${
                draftIds.length > 0 && rel
                  ? `<button class="qd-btn qd-btn-sm qd-btn-primary" style="min-height:24px" data-x2m-edit-all="1">Edit ${draftIds.length > 1 ? `All (${draftIds.length})` : `#${draftIds[0]}`}</button>`
                  : ""
              }
              <button class="qd-btn qd-btn-sm" style="min-height:24px" data-cmd-tpl="[[5, 0, 0]]">Clear All</button>
              <button class="qd-btn qd-btn-sm ${rawMode ? "qd-btn-primary" : ""}" style="min-height:24px" data-x2m-raw="1">Raw JSON</button>
            </div>
          </div>
        `;

        if (rawMode) {
          return `
            <div style="display:flex;flex-direction:column;gap:6px">
              ${topBar}
              <textarea id="qd-json-inp" class="qd-textarea" placeholder="Command JSON, mis: [[6, 0, [1, 2]]]">${val !== undefined ? escapeHtml(JSON.stringify(val)) : ""}</textarea>
              <div class="qd-wrap">
                <button class="qd-chip" data-cmd-tpl="[[6, 0, []]]">[6,0,[ids]]</button>
                <button class="qd-chip" data-cmd-tpl="[[5, 0, 0]]">[5,0,0] Clear</button>
              </div>
            </div>
          `;
        }

        if (isO2M) {
          let createBoxHtml = "";
          if (createOpen) {
            if (state.write.o2mCreateLoading) {
              createBoxHtml = `<div class="qd-o2m-create-box"><span style="font-size:12px;color:var(--qd-text-muted)">Memuat schema ${escapeHtml(rel)}...</span></div>`;
            } else {
              const childFields = fieldsCache.get(rel) || {};
              const activeFields = state.write.o2mCreateFields || [];
              const createVals = state.write.o2mCreateVals || {};
              const queued = state.write.o2mQueuedCreates || [];

              const queuedHtml = queued.length
                ? `<div class="qd-wrap">${queued
                    .map(
                      (qv, idx) =>
                        `<span class="qd-chip selected"><span class="qd-mono">New #${idx + 1} (${Object.keys(qv).length} fields)</span><button class="qd-pop-del" style="width:16px;height:16px;color:#fff" data-o2m-qdel="${idx}">x</button></span>`
                    )
                    .join("")}</div>`
                : "";

              const fieldsHtml = activeFields
                .map((cf) => {
                  const cm = childFields[cf];
                  if (!cm) return "";
                  const cv = createVals[cf];
                  let ctrlHtml = "";
                  if (cm.type === "selection") {
                    const opts = Array.isArray(cm.selection) ? cm.selection : [];
                    ctrlHtml = `<select class="qd-select qd-mono" data-o2m-sel="${escapeHtml(cf)}">
                      <option value="">-- pilih ${escapeHtml(cf)} --</option>
                      ${opts
                        .map(
                          ([k, lbl]) =>
                            `<option value="${escapeHtml(k)}" ${cv !== undefined && String(cv) === String(k) ? "selected" : ""}>${escapeHtml(k)} (${escapeHtml(lbl)})</option>`
                        )
                        .join("")}
                    </select>`;
                  } else if (cm.type === "boolean") {
                    ctrlHtml = `<div class="qd-wrap">
                      <button class="qd-chip ${cv === true ? "selected" : ""}" data-o2m-bool="${escapeHtml(cf)}:true">True</button>
                      <button class="qd-chip ${cv === false ? "selected" : ""}" data-o2m-bool="${escapeHtml(cf)}:false">False</button>
                    </div>`;
                  } else if (cm.type === "many2one") {
                    const m2oSt = state.write.o2mCreateM2o[cf] || { query: "", options: [] };
                    const optsHtml = m2oSt.options?.length
                      ? `<div class="qd-dropdown">${m2oSt.options
                          .map(
                            ([id, name]) =>
                              `<button class="qd-field-row" data-o2m-m2o-pick="${escapeHtml(cf)}:${id}" data-o2m-m2o-name="${escapeHtml(name)}"><span class="qd-mono">[${id}]</span><span style="flex:1;margin-left:6px">${escapeHtml(name)}</span></button>`
                          )
                          .join("")}</div>`
                      : "";
                    ctrlHtml = `
                      <input class="qd-input" data-o2m-m2o="${escapeHtml(cf)}" placeholder="Cari ${escapeHtml(cm.relation || "record")} atau ketik ID..." value="${escapeHtml(m2oSt.query || "")}" />
                      ${typeof cv === "number" ? `<div style="font-size:11px;color:var(--qd-text-accent)">Selected ID: #${cv}</div>` : ""}
                      ${optsHtml}
                    `;
                  } else if (["integer", "float", "monetary"].includes(cm.type)) {
                    const step = cm.type === "integer" ? "1" : "any";
                    ctrlHtml = `<input type="number" step="${step}" class="qd-input qd-mono" data-o2m-num="${escapeHtml(cf)}" data-o2m-ntype="${cm.type}" placeholder="0" value="${cv !== undefined && cv !== false ? escapeHtml(cv) : ""}" />`;
                  } else if (cm.type === "date") {
                    ctrlHtml = `<input type="date" class="qd-input qd-mono" data-o2m-date="${escapeHtml(cf)}" value="${typeof cv === "string" ? escapeHtml(cv) : ""}" />`;
                  } else if (cm.type === "datetime") {
                    const rawDt = state.write.o2mCreateDtRaw[cf] || "";
                    ctrlHtml = `<input type="datetime-local" class="qd-input qd-mono" data-o2m-dt="${escapeHtml(cf)}" value="${escapeHtml(rawDt)}" />`;
                  } else {
                    ctrlHtml = `<input class="qd-input" data-o2m-txt="${escapeHtml(cf)}" placeholder="${escapeHtml(cm.string || cf)}..." value="${typeof cv === "string" ? escapeHtml(cv) : ""}" />`;
                  }

                  return `
                    <div class="qd-o2m-create-field">
                      <div class="qd-o2m-create-head">
                        <div class="qd-row">
                          <span class="qd-mono" style="font-weight:600;color:var(--qd-text)">${escapeHtml(cf)}</span>
                          <span class="qd-type-badge">${escapeHtml(cm.type)}</span>
                          ${cm.required ? `<span class="qd-type-badge">req</span>` : ""}
                        </div>
                        <button class="qd-pop-del" data-o2m-rm-field="${escapeHtml(cf)}" title="Hapus field ini">x</button>
                      </div>
                      ${ctrlHtml}
                    </div>
                  `;
                })
                .join("");

              const addQuery = (state.write.o2mCreateSearch || "").trim().toLowerCase();
              const addable = Object.entries(childFields)
                .filter(([name, meta]) => {
                  if (!meta || meta.readonly || name === fmeta.relation_field) return false;
                  if (meta.store === false || ["one2many", "many2many", "binary"].includes(meta.type)) return false;
                  if (activeFields.includes(name)) return false;
                  if (!addQuery) return false;
                  return name.toLowerCase().includes(addQuery) || (meta.string || "").toLowerCase().includes(addQuery);
                })
                .slice(0, 12);
              const addDropdown = addable.length
                ? `<div class="qd-dropdown">${addable
                    .map(
                      ([name, meta]) =>
                        `<button class="qd-field-row" data-o2m-add-field="${escapeHtml(name)}"><span class="qd-mono">${escapeHtml(name)}</span><span class="qd-type-badge">${escapeHtml(meta.type)}</span></button>`
                    )
                    .join("")}</div>`
                : "";

              const hasCurVals = Object.values(createVals).some((v) => v !== undefined);
              createBoxHtml = `
                <div class="qd-o2m-create-box">
                  <div class="qd-row" style="justify-content:space-between">
                    <span class="qd-section-label"><span>New ${escapeHtml(rel)}</span></span>
                    ${hasCurVals ? `<button class="qd-btn qd-btn-sm" style="min-height:24px" data-o2m-queue-line="1">+ Queue Line</button>` : ""}
                  </div>
                  ${queuedHtml}
                  <div class="qd-o2m-create-list">${fieldsHtml || `<div style="font-size:12px;color:var(--qd-text-muted)">Tambahkan field line di bawah.</div>`}</div>
                  <input id="qd-o2m-add-field-inp" class="qd-input" placeholder="+ Tambah field ${escapeHtml(rel)} (mis: product_id, quantity)..." value="${escapeHtml(state.write.o2mCreateSearch)}" />
                  ${addDropdown}
                </div>
              `;
            }
          }

          let listHtml = "";
          if (state.write.x2mLoading) {
            listHtml = `<div style="font-size:12px;color:var(--qd-text-muted);padding:6px 0">Memuat line ${escapeHtml(rel)}...</div>`;
          } else if (!items.length && !createOpen) {
            listHtml = `
              <div class="qd-row" style="justify-content:space-between;padding:4px 0">
                <span style="font-size:12px;color:var(--qd-text-muted)">Belum ada line pada record ini.</span>
                ${rel ? `<button class="qd-btn qd-btn-sm qd-btn-primary" style="min-height:26px" data-o2m-toggle-create="1">+ Create Line</button>` : ""}
              </div>
            `;
          } else if (items.length) {
            listHtml = `<div class="qd-x2m-list">${items
              .map((item) => {
                const isDel = deletedSet.has(item.id);
                return `
                  <div class="qd-x2m-row ${isDel ? "marked-del" : ""}">
                    <div class="qd-x2m-title">
                      <span class="qd-mono" style="color:var(--qd-text-accent);font-weight:600">#${item.id}</span>
                      <span class="qd-x2m-name" title="${escapeHtml(item.display_name)}">${escapeHtml(item.display_name)}</span>
                    </div>
                    <div class="qd-row" style="gap:4px">
                      <button class="qd-btn qd-btn-sm" data-x2m-edit="${item.id}" title="Edit field pada line #${item.id}">Edit</button>
                      <button class="qd-btn qd-btn-sm ${isDel ? "" : "qd-btn-danger"}" data-x2m-del="${item.id}">${isDel ? "Undo" : "Remove"}</button>
                    </div>
                  </div>
                `;
              })
              .join("")}</div>`;
          }
          return `<div style="display:flex;flex-direction:column;gap:6px">${topBar}${createBoxHtml}${listHtml}</div>`;
        }

        // many2many visual chips + live name_search
        const itemMap = new Map(items.map((it) => [Number(it.id), it.display_name]));
        const chipsHtml = draftIds.length
          ? `<div class="qd-wrap">${draftIds
              .map((id) => {
                const label = itemMap.get(Number(id)) || `#${id}`;
                return `
                  <span class="qd-chip">
                    <span data-x2m-edit="${id}" style="cursor:pointer" title="Klik untuk edit #${id}">#${id} ${escapeHtml(label)}</span>
                    <button class="qd-pop-del" style="width:16px;height:16px" data-m2m-rem="${id}" title="Hapus dari daftar">x</button>
                  </span>
                `;
              })
              .join("")}</div>`
          : `<div style="font-size:12px;color:var(--qd-text-muted)">Belum ada relasi dipilih.</div>`;

        const optHtml = state.write.x2mOptions.length
          ? `<div class="qd-dropdown">${state.write.x2mOptions
              .map(
                ([id, name]) =>
                  `<button class="qd-field-row" data-m2m-add="${id}" data-m2m-name="${escapeHtml(name)}"><span class="qd-mono">[${id}]</span><span style="flex:1;margin-left:6px">${escapeHtml(name)}</span></button>`
              )
              .join("")}</div>`
          : "";

        return `
          <div style="display:flex;flex-direction:column;gap:6px">
            ${topBar}
            ${chipsHtml}
            <input id="qd-x2m-search" class="qd-input" placeholder="Cari & tambah ${escapeHtml(rel)}..." value="${escapeHtml(state.write.x2mSearch)}" />
            ${optHtml}
          </div>
        `;
      }
      default: {
        const isLong = fmeta.type === "text" || fmeta.type === "html";
        const inp = isLong
          ? `<textarea id="qd-text-inp" class="qd-textarea" placeholder="Ketik nilai teks...">${typeof val === "string" ? escapeHtml(val) : ""}</textarea>`
          : `<input id="qd-text-inp" class="qd-input" placeholder="Ketik nilai..." value="${typeof val === "string" ? escapeHtml(val) : ""}" />`;
        return `
          <div class="qd-row">
            <div style="flex:1">${inp}</div>
            <button class="qd-chip ${val === false ? "selected" : ""}" data-text-false="1">False</button>
          </div>
        `;
      }
    }
  }

  function bindSmartInputEvents(container, fmeta) {
    if (fmeta.type === "selection") {
      container.querySelectorAll("[data-sel-val]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const rawKey = btn.dataset.selVal;
          const match = (fmeta.selection || []).find(([k]) => String(k) === rawKey);
          state.write.pendingValue = match ? match[0] : rawKey;
          renderWriteEditorCard();
          renderWriteStickyFooter();
        });
      });
      container.querySelector("[data-sel-false]")?.addEventListener("click", () => {
        state.write.pendingValue = false;
        renderWriteEditorCard();
        renderWriteStickyFooter();
      });
    } else if (fmeta.type === "boolean") {
      container.querySelectorAll("[data-bool]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.write.pendingValue = btn.dataset.bool === "true";
          renderWriteEditorCard();
          renderWriteStickyFooter();
        });
      });
    } else if (fmeta.type === "many2one") {
      const inp = container.querySelector("#qd-m2o-inp");
      inp?.addEventListener("input", (e) => {
        const q = e.target.value;
        state.write.m2oSearch = q;
        if (/^\d+$/.test(q.trim())) {
          state.write.pendingValue = parseInt(q.trim(), 10);
          updateWritePreviewOnly();
        }
        if (m2oTimer) clearTimeout(m2oTimer);
        m2oTimer = setTimeout(async () => {
          if (!fmeta.relation) return;
          const res = await sendBridge("CALL_KW", {
            model: fmeta.relation,
            method: "name_search",
            args: [],
            kwargs: { name: q.trim(), args: [], operator: "ilike", limit: 12 },
          });
          if (res?.ok && Array.isArray(res.result)) {
            state.write.m2oOptions = res.result;
            renderWriteEditorCard();
            const newInp = shadow.getElementById("qd-m2o-inp");
            if (newInp) {
              newInp.focus();
              newInp.setSelectionRange(q.length, q.length);
            }
          }
        }, 220);
      });
      container.querySelectorAll("[data-m2o-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.write.pendingValue = Number(btn.dataset.m2oId);
          state.write.m2oSearch = btn.textContent.trim();
          state.write.m2oOptions = [];
          renderWriteEditorCard();
          renderWriteStickyFooter();
        });
      });
      container.querySelector("[data-m2o-false]")?.addEventListener("click", () => {
        state.write.pendingValue = false;
        state.write.m2oSearch = "";
        state.write.m2oOptions = [];
        renderWriteEditorCard();
        renderWriteStickyFooter();
      });
    } else if (["integer", "float", "monetary"].includes(fmeta.type)) {
      container.querySelector("#qd-num-inp")?.addEventListener("input", (e) => {
        const raw = e.target.value.trim();
        state.write.pendingValue =
          raw === ""
            ? undefined
            : fmeta.type === "integer"
            ? parseInt(raw, 10)
            : parseFloat(raw);
        updateWritePreviewOnly();
      });
      container.querySelector("[data-num-zero]")?.addEventListener("click", () => {
        state.write.pendingValue = 0;
        renderWriteEditorCard();
        renderWriteStickyFooter();
      });
    } else if (fmeta.type === "date") {
      container.querySelector("#qd-date-inp")?.addEventListener("change", (e) => {
        state.write.pendingValue = e.target.value || false;
        renderWriteEditorCard();
        renderWriteStickyFooter();
      });
      container.querySelector("[data-date-today]")?.addEventListener("click", () => {
        state.write.pendingValue = formatTodayDate();
        renderWriteEditorCard();
        renderWriteStickyFooter();
      });
      container.querySelector("[data-date-false]")?.addEventListener("click", () => {
        state.write.pendingValue = false;
        renderWriteEditorCard();
        renderWriteStickyFooter();
      });
    } else if (fmeta.type === "datetime") {
      container.querySelector("#qd-dt-inp")?.addEventListener("change", (e) => {
        state.write.dtLocalRaw = e.target.value;
        state.write.pendingValue = localDatetimeToOdooUtc(e.target.value);
        renderWriteEditorCard();
        renderWriteStickyFooter();
      });
      container.querySelector("[data-dt-now]")?.addEventListener("click", () => {
        const localNow = formatNowLocalInput();
        state.write.dtLocalRaw = localNow;
        state.write.pendingValue = localDatetimeToOdooUtc(localNow);
        renderWriteEditorCard();
        renderWriteStickyFooter();
      });
      container.querySelector("[data-dt-false]")?.addEventListener("click", () => {
        state.write.dtLocalRaw = "";
        state.write.pendingValue = false;
        renderWriteEditorCard();
        renderWriteStickyFooter();
      });
    } else if (fmeta.type === "many2many" || fmeta.type === "one2many") {
      container.querySelector("[data-x2m-raw]")?.addEventListener("click", () => {
        state.write.x2mRawMode = !state.write.x2mRawMode;
        renderWriteEditorCard();
      });

      container.querySelector("[data-x2m-edit-all]")?.addEventListener("click", () => {
        if (fmeta.relation && state.write.x2mDraftIds.length) {
          drillDownToRelated(fmeta.relation, state.write.x2mDraftIds);
        }
      });

      container.querySelectorAll("[data-x2m-edit]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.dataset.x2mEdit);
          if (fmeta.relation && id) {
            drillDownToRelated(fmeta.relation, [id]);
          }
        });
      });

      container.querySelectorAll("[data-o2m-toggle-create]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (state.write.o2mCreateOpen) {
            state.write.o2mCreateOpen = false;
            renderWriteEditorCard();
          } else {
            openO2MCreateBuilder(fmeta);
          }
        });
      });

      const syncO2MPending = (reRenderCard = false) => {
        state.write.pendingValue = buildOne2ManyCommands(
          state.write.x2mDeletedIds,
          state.write.o2mQueuedCreates,
          state.write.o2mCreateVals
        );
        if (reRenderCard) {
          renderWriteEditorCard();
          renderWriteStickyFooter();
        } else {
          updateWritePreviewOnly();
        }
      };

      container.querySelector("[data-o2m-queue-line]")?.addEventListener("click", () => {
        const clean = {};
        for (const [k, v] of Object.entries(state.write.o2mCreateVals || {})) {
          if (v !== undefined) clean[k] = v;
        }
        if (Object.keys(clean).length) {
          state.write.o2mQueuedCreates.push(clean);
          state.write.o2mCreateVals = {};
          state.write.o2mCreateDtRaw = {};
          state.write.o2mCreateM2o = {};
          syncO2MPending(true);
        }
      });

      container.querySelectorAll("[data-o2m-qdel]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.write.o2mQueuedCreates.splice(Number(btn.dataset.o2mQdel), 1);
          syncO2MPending(true);
        });
      });

      container.querySelectorAll("[data-o2m-rm-field]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cf = btn.dataset.o2mRmField;
          state.write.o2mCreateFields = state.write.o2mCreateFields.filter((x) => x !== cf);
          delete state.write.o2mCreateVals[cf];
          syncO2MPending(true);
        });
      });

      container.querySelectorAll("[data-o2m-sel]").forEach((sel) => {
        sel.addEventListener("change", (e) => {
          const cf = sel.dataset.o2mSel;
          const v = e.target.value;
          if (v === "") delete state.write.o2mCreateVals[cf];
          else state.write.o2mCreateVals[cf] = v;
          syncO2MPending(false);
        });
      });

      container.querySelectorAll("[data-o2m-bool]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const [cf, bStr] = btn.dataset.o2mBool.split(":");
          state.write.o2mCreateVals[cf] = bStr === "true";
          syncO2MPending(true);
        });
      });

      container.querySelectorAll("[data-o2m-num]").forEach((inp) => {
        inp.addEventListener("input", (e) => {
          const cf = inp.dataset.o2mNum;
          const ntype = inp.dataset.o2mNtype;
          const raw = e.target.value.trim();
          if (raw === "") delete state.write.o2mCreateVals[cf];
          else state.write.o2mCreateVals[cf] = ntype === "integer" ? parseInt(raw, 10) : parseFloat(raw);
          syncO2MPending(false);
        });
      });

      container.querySelectorAll("[data-o2m-date]").forEach((inp) => {
        inp.addEventListener("change", (e) => {
          const cf = inp.dataset.o2mDate;
          if (!e.target.value) delete state.write.o2mCreateVals[cf];
          else state.write.o2mCreateVals[cf] = e.target.value;
          syncO2MPending(false);
        });
      });

      container.querySelectorAll("[data-o2m-dt]").forEach((inp) => {
        inp.addEventListener("change", (e) => {
          const cf = inp.dataset.o2mDt;
          state.write.o2mCreateDtRaw[cf] = e.target.value;
          const utc = localDatetimeToOdooUtc(e.target.value);
          if (!utc) delete state.write.o2mCreateVals[cf];
          else state.write.o2mCreateVals[cf] = utc;
          syncO2MPending(false);
        });
      });

      container.querySelectorAll("[data-o2m-txt]").forEach((inp) => {
        inp.addEventListener("input", (e) => {
          const cf = inp.dataset.o2mTxt;
          if (e.target.value === "") delete state.write.o2mCreateVals[cf];
          else state.write.o2mCreateVals[cf] = e.target.value;
          syncO2MPending(false);
        });
      });

      container.querySelectorAll("[data-o2m-m2o]").forEach((inp) => {
        inp.addEventListener("input", (e) => {
          const cf = inp.dataset.o2mM2o;
          const q = e.target.value;
          const curSt = state.write.o2mCreateM2o[cf] || { query: "", options: [] };
          curSt.query = q;
          state.write.o2mCreateM2o[cf] = curSt;
          if (/^\d+$/.test(q.trim())) {
            state.write.o2mCreateVals[cf] = parseInt(q.trim(), 10);
            syncO2MPending(false);
          } else if (q.trim() === "") {
            delete state.write.o2mCreateVals[cf];
            syncO2MPending(false);
          }
          const childRel = fieldsCache.get(fmeta.relation)?.[cf]?.relation;
          if (!childRel) return;
          if (o2mM2oTimer) clearTimeout(o2mM2oTimer);
          o2mM2oTimer = setTimeout(async () => {
            const res = await sendBridge("CALL_KW", {
              model: childRel,
              method: "name_search",
              args: [],
              kwargs: { name: q.trim(), args: [], operator: "ilike", limit: 10 },
            });
            if (res?.ok && Array.isArray(res.result)) {
              state.write.o2mCreateM2o[cf] = { query: q, options: res.result };
              renderWriteEditorCard();
              const newInp = shadow.querySelector(`[data-o2m-m2o="${CSS.escape(cf)}"]`);
              if (newInp) {
                newInp.focus();
                newInp.setSelectionRange(q.length, q.length);
              }
            }
          }, 220);
        });
      });

      container.querySelectorAll("[data-o2m-m2o-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const [cf, idStr] = btn.dataset.o2mM2oPick.split(":");
          const id = Number(idStr);
          const name = btn.dataset.o2mM2oName || `#${id}`;
          state.write.o2mCreateVals[cf] = id;
          state.write.o2mCreateM2o[cf] = { query: `[${id}] ${name}`, options: [] };
          syncO2MPending(true);
        });
      });

      const addFldInp = container.querySelector("#qd-o2m-add-field-inp");
      addFldInp?.addEventListener("input", (e) => {
        const q = e.target.value;
        state.write.o2mCreateSearch = q;
        renderWriteEditorCard();
        const newInp = shadow.getElementById("qd-o2m-add-field-inp");
        if (newInp) {
          newInp.focus();
          newInp.setSelectionRange(q.length, q.length);
        }
      });

      container.querySelectorAll("[data-o2m-add-field]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cf = btn.dataset.o2mAddField;
          if (cf && !state.write.o2mCreateFields.includes(cf)) {
            state.write.o2mCreateFields = [...state.write.o2mCreateFields, cf];
          }
          state.write.o2mCreateSearch = "";
          renderWriteEditorCard();
        });
      });

      container.querySelectorAll("[data-x2m-del]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.dataset.x2mDel);
          const idx = state.write.x2mDeletedIds.indexOf(id);
          if (idx >= 0) state.write.x2mDeletedIds.splice(idx, 1);
          else state.write.x2mDeletedIds.push(id);
          state.write.pendingValue = buildOne2ManyCommands(
            state.write.x2mDeletedIds,
            state.write.o2mQueuedCreates,
            state.write.o2mCreateVals
          );
          renderWriteEditorCard();
          renderWriteStickyFooter();
        });
      });

      container.querySelectorAll("[data-m2m-rem]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const id = Number(btn.dataset.m2mRem);
          state.write.x2mDraftIds = state.write.x2mDraftIds.filter((x) => Number(x) !== id);
          state.write.pendingValue = buildMany2ManyReplaceCommand(state.write.x2mDraftIds);
          renderWriteEditorCard();
          renderWriteStickyFooter();
        });
      });

      const x2mInp = container.querySelector("#qd-x2m-search");
      x2mInp?.addEventListener("input", (e) => {
        const q = e.target.value;
        state.write.x2mSearch = q;
        if (x2mTimer) clearTimeout(x2mTimer);
        x2mTimer = setTimeout(async () => {
          if (!fmeta.relation) return;
          const res = await sendBridge("CALL_KW", {
            model: fmeta.relation,
            method: "name_search",
            args: [],
            kwargs: { name: q.trim(), args: [], operator: "ilike", limit: 12 },
          });
          if (res?.ok && Array.isArray(res.result)) {
            state.write.x2mOptions = res.result;
            renderWriteEditorCard();
            const newInp = shadow.getElementById("qd-x2m-search");
            if (newInp) {
              newInp.focus();
              newInp.setSelectionRange(q.length, q.length);
            }
          }
        }, 220);
      });

      container.querySelectorAll("[data-m2m-add]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.dataset.m2mAdd);
          const name = btn.dataset.m2mName || `#${id}`;
          if (!state.write.x2mDraftIds.includes(id)) {
            state.write.x2mDraftIds = [...state.write.x2mDraftIds, id];
          }
          if (!state.write.x2mItems.some((it) => Number(it.id) === id)) {
            state.write.x2mItems = [...state.write.x2mItems, { id, display_name: name }];
          }
          state.write.x2mSearch = "";
          state.write.x2mOptions = [];
          state.write.pendingValue = buildMany2ManyReplaceCommand(state.write.x2mDraftIds);
          renderWriteEditorCard();
          renderWriteStickyFooter();
        });
      });

      container.querySelector("#qd-json-inp")?.addEventListener("input", (e) => {
        try {
          state.write.pendingValue = JSON.parse(e.target.value);
        } catch (_) {
          state.write.pendingValue = undefined;
        }
        updateWritePreviewOnly();
      });

      container.querySelectorAll("[data-cmd-tpl]").forEach((btn) => {
        btn.addEventListener("click", () => {
          try {
            state.write.pendingValue = JSON.parse(btn.dataset.cmdTpl);
            renderWriteEditorCard();
            renderWriteStickyFooter();
          } catch (_) {}
        });
      });
    } else {
      container.querySelector("#qd-text-inp")?.addEventListener("input", (e) => {
        state.write.pendingValue = e.target.value;
        updateWritePreviewOnly();
      });
      container.querySelector("[data-text-false]")?.addEventListener("click", () => {
        state.write.pendingValue = false;
        renderWriteEditorCard();
        renderWriteStickyFooter();
      });
    }
  }

  // ==================== TAB 2: METHOD (FULL DISCOVERY) ====================
  async function executeBatchCopySequential(model, ids, onProgress) {
    const createdIds = [];
    const errors = [];
    for (let i = 0; i < ids.length; i += 1) {
      const srcId = ids[i];
      if (typeof onProgress === "function") onProgress(i + 1, ids.length, srcId);
      const res = await sendBridge("CALL_KW", {
        model,
        method: "copy",
        args: [[srcId]],
        kwargs: {},
      });
      if (res?.ok) {
        const newId = Array.isArray(res.result) ? res.result[0] : res.result;
        createdIds.push(newId ?? srcId);
      } else {
        errors.push(`#${srcId}: ${res?.error || "Failed"}`);
      }
    }
    await addHistoryEntry({
      model,
      method: "copy",
      ids,
      args: [ids],
      kwargs: {},
      ok: errors.length === 0,
      summary: `batch copy ${createdIds.length}/${ids.length} (new: ${createdIds.join(", ")})`,
      error: errors.join("; "),
    });
    return { createdIds, errors };
  }

  async function invokeModelMethod(methodName, extraArgs = [], kwargs = {}) {
    const model = getTargetModel();
    const ids = getTargetIds();
    if (!model || !ids.length) {
      setStatus("err", "Pastikan Model dan minimal 1 Target ID tersedia.");
      return;
    }
    state.method.busy = true;
    renderMethodFooter();

    if (methodName === "copy" && ids.length > 1) {
      const { createdIds, errors } = await executeBatchCopySequential(model, ids, (idx, total) => {
        setStatus("info", `Duplicating ${idx}/${total}...`);
      });
      state.method.busy = false;
      if (errors.length === 0) {
        setStatus("ok", `Duplicated ${createdIds.length}/${ids.length} records (new IDs: ${createdIds.join(", ")}).`);
      } else {
        setStatus("err", `Duplicated ${createdIds.length}/${ids.length}; gagal: ${errors[0]}`);
      }
      await sendBridge("SOFT_RELOAD");
      await refreshContext();
      renderMethodFooter();
      return;
    }

    const res = await executeRpcAndRecord({
      model,
      method: methodName,
      args: [ids, ...extraArgs],
      kwargs,
      summary: `${methodName}()`,
    });

    state.method.busy = false;
    if (res?.ok) {
      const retStr =
        res.result === undefined || res.result === true
          ? "True / Done"
          : JSON.stringify(res.result);
      setStatus("ok", `${methodName}() sukses -> ${retStr.slice(0, 140)}`);
      await sendBridge("SOFT_RELOAD");
      await refreshContext();
    } else {
      setStatus("err", res?.error || `Gagal memanggil ${methodName}()`, res?.debug);
    }
    renderMethodFooter();
  }

  function renderMethodTab() {
    const body = shadow.getElementById("qd-body");
    const model = getTargetModel();
    const ids = getTargetIds();

    if (!model) {
      body.innerHTML = `<div class="qd-tab-pane"><div class="qd-scroll-area"><div class="qd-empty">Model aktif belum terdeteksi.</div></div></div>`;
      return;
    }

    const totalMethods = methodsCache.get(model) ? methodsCache.get(model).length : "...";
    const unlinkBanner = state.method.confirmUnlink
      ? `
        <div class="qd-banner qd-banner-err">
          <span>Yakin hapus permanen <b>${ids.length} record</b> di <code>${escapeHtml(model)}</code>?</span>
          <div class="qd-row" style="margin-top:4px">
            <button id="qd-unlink-confirm" class="qd-btn qd-btn-danger qd-btn-sm">Confirm Delete</button>
            <button id="qd-unlink-cancel" class="qd-btn qd-btn-sm">Cancel</button>
          </div>
        </div>
      `
      : "";

    body.innerHTML = `
      <div class="qd-tab-pane">
        <div class="qd-pane-top">
          <div class="qd-search-wrap">
            <div class="qd-search-box">
              <input id="qd-method-search" class="qd-input" placeholder="Cari ${escapeHtml(totalMethods)} method di ${escapeHtml(model)}..." value="${escapeHtml(state.method.query)}" />
              <kbd class="qd-kbd qd-search-kbd">/</kbd>
            </div>
            <button id="qd-method-reload" class="qd-btn qd-btn-sm" style="min-height:34px" title="Scan ulang semua view, server action, dan cron">Reload</button>
          </div>

          <div class="qd-wrap">
            <button class="qd-chip ${state.method.filter === "all" ? "selected" : ""}" data-mthflt="all">All</button>
            <button class="qd-chip ${state.method.filter === "view" ? "selected" : ""}" data-mthflt="view">View</button>
            <button class="qd-chip ${state.method.filter === "server" ? "selected" : ""}" data-mthflt="server">Server/Cron</button>
            <button class="qd-chip ${state.method.filter === "orm" ? "selected" : ""}" data-mthflt="orm">ORM</button>
          </div>

          <div class="qd-row">
            <input id="qd-method-name" class="qd-input qd-mono" placeholder="Custom method name..." value="${escapeHtml(state.method.customName)}" style="flex:1.4" />
            <input id="qd-method-args" class="qd-input qd-mono" placeholder="Args []" value="${escapeHtml(state.method.extraArgs)}" style="flex:0.7" />
            <input id="qd-method-kwargs" class="qd-input qd-mono" placeholder="Kwargs {}" value="${escapeHtml(state.method.kwargs)}" style="flex:0.7" />
          </div>

          ${unlinkBanner}
        </div>

        <div id="qd-method-list" class="qd-scroll-area"></div>

        <div class="qd-sticky-footer">
          <div id="qd-sticky-status" class="${state.status ? "" : "qd-hidden"}"></div>
          <div id="qd-method-footer-slot"></div>
          ${shortcutLegendHtml(`<span class="qd-shortcut-item"><kbd class="qd-kbd">Ctrl+Enter</kbd> Run</span>`, true)}
        </div>
      </div>
    `;

    body.querySelector("#qd-method-search").addEventListener("input", (e) => {
      state.method.query = e.target.value;
      renderMethodListOnly();
    });

    body.querySelector("#qd-method-reload").addEventListener("click", async () => {
      await loadModelMethods(model, true);
      renderMethodTab();
    });

    body.querySelectorAll("[data-mthflt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.method.filter = btn.dataset.mthflt;
        renderMethodTab();
      });
    });

    body.querySelector("#qd-method-name").addEventListener("input", (e) => {
      state.method.customName = e.target.value;
      renderMethodFooter();
    });
    body.querySelector("#qd-method-args").addEventListener("input", (e) => {
      state.method.extraArgs = e.target.value;
    });
    body.querySelector("#qd-method-kwargs").addEventListener("input", (e) => {
      state.method.kwargs = e.target.value;
    });

    body.querySelector("#qd-unlink-cancel")?.addEventListener("click", () => {
      state.method.confirmUnlink = false;
      renderMethodTab();
    });
    body.querySelector("#qd-unlink-confirm")?.addEventListener("click", async () => {
      state.method.confirmUnlink = false;
      renderMethodTab();
      await invokeModelMethod("unlink");
    });

    renderMethodListOnly();
    renderMethodFooter();
    renderStickyStatus();
  }

  function renderMethodListOnly() {
    const box = shadow.getElementById("qd-method-list");
    if (!box) return;
    const model = getTargetModel();
    const list = methodsCache.get(model);

    if (state.method.loading && !list) {
      box.innerHTML = `<div class="qd-empty">Memindai method model ${escapeHtml(model)} (views, actions, cron)...</div>`;
      return;
    }

    if (!list || !list.length) {
      box.innerHTML = `<div class="qd-empty">Belum ada daftar method. Klik Reload untuk memindai.</div>`;
      return;
    }

    const q = state.method.query.trim().toLowerCase();
    const flt = state.method.filter;
    const filtered = list.filter((m) => {
      if (flt !== "all" && m.source !== flt) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        (m.label || "").toLowerCase().includes(q) ||
        (m.detail || "").toLowerCase().includes(q)
      );
    });

    if (!filtered.length) {
      box.innerHTML = `<div class="qd-empty">Tidak ada method cocok dengan "${escapeHtml(q)}".</div>`;
      return;
    }

    box.innerHTML = filtered
      .map((m) => {
        const isSel = state.method.customName.trim() === m.name;
        const srcCls = getMethodSourceBadgeClass(m.source);
        const subText = m.label && m.label !== m.name ? m.label : m.detail || "";
        return `
          <div class="qd-method-row ${isSel ? "selected" : ""}" data-sel-method="${escapeHtml(m.name)}">
            <div class="qd-field-main">
              <span class="qd-field-tech">${escapeHtml(m.name)}</span>
              ${subText ? `<span class="qd-field-label">${escapeHtml(subText)}</span>` : ""}
            </div>
            <div class="qd-row" style="gap:5px">
              <span class="qd-type-badge ${srcCls}">${escapeHtml(m.source)}</span>
              <button class="qd-btn qd-btn-sm ${m.name === "unlink" ? "qd-btn-danger" : ""}" data-run-method="${escapeHtml(m.name)}">Run</button>
            </div>
          </div>
        `;
      })
      .join("");

    box.querySelectorAll("[data-sel-method]").forEach((row) => {
      row.addEventListener("click", (e) => {
        if (e.target.closest("[data-run-method]")) return;
        const mName = row.dataset.selMethod;
        state.method.customName = mName;
        const inp = shadow.getElementById("qd-method-name");
        if (inp) inp.value = mName;
        renderMethodListOnly();
        renderMethodFooter();
      });
    });

    box.querySelectorAll("[data-run-method]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const mName = btn.dataset.runMethod;
        if (mName === "unlink") {
          state.method.confirmUnlink = true;
          renderMethodTab();
          return;
        }
        state.method.customName = mName;
        const inp = shadow.getElementById("qd-method-name");
        if (inp) inp.value = mName;
        invokeModelMethod(mName);
      });
    });
  }

  function renderMethodFooter() {
    const slot = shadow.getElementById("qd-method-footer-slot");
    if (!slot) return;
    const model = getTargetModel();
    const ids = getTargetIds();
    const mName = state.method.customName.trim();
    const previewStr = `${model}.${mName || "<method>"}(${JSON.stringify(ids)})`;

    const previewHtml = state.showRpcPreview
      ? `<div class="qd-preview">
          <code title="${escapeHtml(previewStr)}">${escapeHtml(previewStr)}</code>
          <button id="qd-copy-method-preview" class="qd-btn qd-btn-sm qd-btn-ghost">Copy</button>
        </div>`
      : "";

    slot.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:7px">
        ${previewHtml}
        <div class="qd-row">
          <button id="qd-method-run" class="qd-btn qd-btn-primary" style="flex:1" ${!mName || state.method.busy ? "disabled" : ""}>
            <span>${state.method.busy ? "Running..." : "Run Method"}</span>
            <kbd class="qd-kbd" style="background:rgba(15,23,42,0.35);border-color:rgba(255,255,255,0.28);color:#fff">Ctrl+Enter</kbd>
          </button>
          <button id="qd-method-pin" class="qd-btn" style="min-height:36px" ${!mName ? "disabled" : ""}>Pin</button>
          <button id="qd-unlink-ask" class="qd-btn qd-btn-danger" style="min-height:36px" ${!ids.length ? "disabled" : ""}>Delete</button>
        </div>
      </div>
    `;

    slot.querySelector("#qd-copy-method-preview")?.addEventListener("click", () => {
      navigator.clipboard?.writeText(previewStr);
      setStatus("ok", "Preview RPC disalin ke clipboard.");
    });

    slot.querySelector("#qd-method-run")?.addEventListener("click", () => {
      const m = state.method.customName.trim();
      if (!m) return setStatus("err", "Pilih atau isi nama method terlebih dahulu.");
      if (m === "unlink") {
        state.method.confirmUnlink = true;
        renderMethodTab();
        return;
      }
      let extraArgs = [];
      let kwargs = {};
      try {
        extraArgs = state.method.extraArgs.trim() ? JSON.parse(state.method.extraArgs) : [];
        if (!Array.isArray(extraArgs)) throw new Error("Extra args harus JSON array");
        kwargs = state.method.kwargs.trim() ? JSON.parse(state.method.kwargs) : {};
      } catch (err) {
        return setStatus("err", `JSON argumen tidak valid: ${err.message}`);
      }
      invokeModelMethod(m, extraArgs, kwargs);
    });

    slot.querySelector("#qd-method-pin")?.addEventListener("click", () => {
      const m = state.method.customName.trim();
      if (!m) return;
      addFavorite({ label: `${m}()`, kind: "method", method: m });
    });

    slot.querySelector("#qd-unlink-ask")?.addEventListener("click", () => {
      state.method.confirmUnlink = true;
      renderMethodTab();
    });
  }

  // ==================== TAB 3: INSPECT ====================
  async function fetchInspectRecord(force = false) {
    const model = getTargetModel();
    const ids = getTargetIds();
    const id = ids[0];
    if (!model || !id) {
      state.inspect.record = null;
      return;
    }
    const key = `${model}:${id}`;
    if (!force && state.inspect.loadedKey === key && state.inspect.record) return;

    state.inspect.loading = true;
    if (state.activeTab === "inspect") renderInspectTab();

    await loadFields(model);
    // IMPORTANT: pass [[id]] (single arg) so Odoo returns ALL fields, NOT [[id], []]!
    const res = await sendBridge("CALL_KW", {
      model,
      method: "read",
      args: [[id]],
    });
    state.inspect.loading = false;
    if (res?.ok && Array.isArray(res.result) && res.result[0]) {
      state.inspect.record = res.result[0];
      state.inspect.loadedKey = key;
    } else {
      setStatus("err", res?.error || "Gagal membaca field record.", res?.debug);
    }
    if (state.activeTab === "inspect") renderInspectTab();
  }

  function renderInspectTab() {
    const body = shadow.getElementById("qd-body");
    const model = getTargetModel();
    const ids = getTargetIds();
    if (!model || !ids.length) {
      body.innerHTML = `<div class="qd-tab-pane"><div class="qd-scroll-area"><div class="qd-empty">Buka satu record Form View (atau pilih ID target) untuk inspect seluruh field.</div></div></div>`;
      return;
    }

    body.innerHTML = `
      <div class="qd-tab-pane">
        <div class="qd-pane-top">
          <div class="qd-search-wrap">
            <div class="qd-search-box">
              <input id="qd-inspect-search" class="qd-input" placeholder="Cari field, label, atau nilai..." value="${escapeHtml(state.inspect.query)}" />
              <kbd class="qd-kbd qd-search-kbd">/</kbd>
            </div>
            <button id="qd-inspect-reload" class="qd-btn qd-btn-sm" style="min-height:34px" title="Baca ulang record">Reload</button>
          </div>
          <div class="qd-wrap">
            <button class="qd-chip ${state.inspect.filter === "all" ? "selected" : ""}" data-iflt="all">All</button>
            <button class="qd-chip ${state.inspect.filter === "filled" ? "selected" : ""}" data-iflt="filled">Filled</button>
            <button class="qd-chip ${state.inspect.filter === "relation" ? "selected" : ""}" data-iflt="relation">Relations</button>
            <button class="qd-chip ${state.inspect.filter === "state" ? "selected" : ""}" data-iflt="state">State/Selection</button>
          </div>
        </div>

        <div id="qd-inspect-list" class="qd-scroll-area"></div>

        <div class="qd-sticky-footer">
          <div id="qd-sticky-status" class="${state.status ? "" : "qd-hidden"}"></div>
          ${shortcutLegendHtml()}
        </div>
      </div>
    `;

    body.querySelector("#qd-inspect-search").addEventListener("input", (e) => {
      state.inspect.query = e.target.value;
      renderInspectList();
    });
    body.querySelector("#qd-inspect-reload").addEventListener("click", () => fetchInspectRecord(true));
    body.querySelectorAll("[data-iflt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.inspect.filter = btn.dataset.iflt;
        renderInspectTab();
      });
    });

    renderInspectList();
    renderStickyStatus();
  }

  function renderInspectList() {
    const box = shadow.getElementById("qd-inspect-list");
    if (!box) return;
    if (state.inspect.loading) {
      box.innerHTML = `<div class="qd-empty">Membaca seluruh field record...</div>`;
      return;
    }
    const rec = state.inspect.record;
    if (!rec) {
      box.innerHTML = `<div class="qd-empty">Belum ada data record. Klik Reload untuk membaca.</div>`;
      return;
    }

    const fields = fieldsCache.get(getTargetModel()) || {};
    const q = state.inspect.query.trim().toLowerCase();
    const flt = state.inspect.filter;

    const rows = Object.entries(rec).filter(([fname, val]) => {
      const meta = fields[fname] || {};
      if (flt === "filled" && (val === false || val === null || val === "" || (Array.isArray(val) && !val.length))) {
        return false;
      }
      if (flt === "relation" && !["many2one", "one2many", "many2many"].includes(meta.type)) {
        return false;
      }
      if (flt === "state" && meta.type !== "selection" && !fname.includes("state")) {
        return false;
      }
      if (!q) return true;
      const formatted = formatFieldValue(val, meta).toLowerCase();
      return (
        fname.toLowerCase().includes(q) ||
        (meta.string || "").toLowerCase().includes(q) ||
        formatted.includes(q)
      );
    });

    if (!rows.length) {
      box.innerHTML = `<div class="qd-empty">Tidak ada field yang cocok.</div>`;
      return;
    }

    box.innerHTML = rows
      .slice(0, 150)
      .map(([fname, val]) => {
        const meta = fields[fname] || {};
        const displayVal = formatFieldValue(val, meta);
        const ftype = meta.type || typeof val;
        const badgeCls = getTypeBadgeClass(ftype);
        return `
          <div class="qd-card">
            <div class="qd-card-top">
              <div class="qd-field-main">
                <span class="qd-field-tech">${escapeHtml(fname)}</span>
                <span class="qd-field-label">${escapeHtml(meta.string || "")}</span>
              </div>
              <div class="qd-row" style="gap:4px">
                <span class="qd-type-badge ${badgeCls}">${escapeHtml(ftype)}</span>
                <button class="qd-btn qd-btn-sm" data-copy-field="${escapeHtml(fname)}" title="Salin nilai">Copy</button>
                <button class="qd-btn qd-btn-sm" data-edit-field="${escapeHtml(fname)}" title="Edit di tab Write">Edit</button>
              </div>
            </div>
            <div class="qd-card-val">${escapeHtml(displayVal)}</div>
          </div>
        `;
      })
      .join("");

    box.querySelectorAll("[data-copy-field]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const raw = rec[btn.dataset.copyField];
        const txt = typeof raw === "object" ? JSON.stringify(raw) : String(raw);
        navigator.clipboard?.writeText(txt);
        setStatus("ok", `Nilai ${btn.dataset.copyField} disalin.`);
      });
    });

    box.querySelectorAll("[data-edit-field]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const fname = btn.dataset.editField;
        await switchTab("write");
        await selectWriteField(fname);
      });
    });
  }

  // ==================== TAB 4: SEARCH ====================
  function buildDomainFromFilters(filters, fieldsMeta) {
    const domain = [];
    for (const f of filters) {
      if (!f.field) continue;
      if (f.op === "is_set") {
        domain.push([f.field, "!=", false]);
        continue;
      }
      if (f.op === "not_set") {
        domain.push([f.field, "=", false]);
        continue;
      }
      const raw = String(f.value ?? "").trim();
      if (raw === "" && (f.op === "ilike" || f.op === "not ilike")) continue;

      let typedVal = raw;
      const ftype = fieldsMeta?.[f.field]?.type;
      if (raw.toLowerCase() === "true") typedVal = true;
      else if (raw.toLowerCase() === "false") typedVal = false;
      else if (["integer", "many2one"].includes(ftype) && /^-?\d+$/.test(raw) && !f.op.includes("like")) {
        typedVal = parseInt(raw, 10);
      } else if (["float", "monetary"].includes(ftype) && /^-?\d+(\.\d+)?$/.test(raw)) {
        typedVal = parseFloat(raw);
      }
      domain.push([f.field, f.op, typedVal]);
    }
    return domain;
  }

  function toggleSearchIdSelection(selectedIds, id, checked) {
    const numId = Number(id);
    const set = new Set(selectedIds);
    if (checked) set.add(numId);
    else set.delete(numId);
    return Array.from(set);
  }

  function toggleSearchPageSelection(selectedIds, pageResults, selectAll) {
    const set = new Set(selectedIds);
    for (const r of pageResults) {
      const numId = Number(r.id);
      if (selectAll) set.add(numId);
      else set.delete(numId);
    }
    return Array.from(set);
  }

  async function runSearchQuery(resetPage = true) {
    const model = state.search.model.trim() || getTargetModel();
    if (!model) return setStatus("err", "Isi target model untuk mencari.");
    if (resetPage) state.search.page = 1;
    state.search.loading = true;
    state.search.error = "";
    state.search.confirmBatchDelete = false;
    renderSearchSelectionBar();
    renderSearchResultsOnly();
    renderSearchPagination();

    const meta = await loadFields(model);
    const hasState = Boolean(meta?.state);
    const domain = buildDomainFromFilters(state.search.filters, meta);
    const fields = hasState ? ["id", "display_name", "state"] : ["id", "display_name"];
    const pageSize = Number(state.search.pageSize) || 20;
    const offset = Math.max(0, (state.search.page - 1) * pageSize);

    const [countRes, readRes] = await Promise.all([
      sendBridge("CALL_KW", {
        model,
        method: "search_count",
        args: [domain],
        kwargs: {},
      }),
      executeRpcAndRecord({
        model,
        method: "search_read",
        args: [],
        kwargs: { domain, fields, limit: pageSize, offset, order: "id desc" },
        summary: `search_read ${JSON.stringify(domain)}`,
      }),
    ]);

    state.search.loading = false;
    if (countRes?.ok) {
      state.search.total = Number(countRes.result) || 0;
      const totalPages = Math.max(1, Math.ceil(state.search.total / pageSize));
      if (state.search.page > totalPages) {
        state.search.page = totalPages;
        return runSearchQuery(false);
      }
    }

    if (readRes?.ok && Array.isArray(readRes.result)) {
      state.search.results = readRes.result;
      if (!countRes?.ok) {
        state.search.total = offset + readRes.result.length;
      }
    } else {
      state.search.error = readRes?.error || "Search gagal.";
      state.search.results = [];
    }

    const box = shadow?.getElementById("qd-search-results");
    if (box) box.scrollTop = 0;
    renderSearchSelectionBar();
    renderSearchResultsOnly();
    renderSearchBatchBar();
    renderSearchPagination();
  }

  async function applyBatchSelectionToTab(targetTab) {
    const model = state.search.model.trim() || getTargetModel();
    const ids = [...state.search.selectedIds];
    if (!model || !ids.length) return;
    state.overrideModel = model === state.ctx.model ? "" : model;
    state.overrideIds = ids;
    renderContextStrip();
    renderFabLabel();
    await switchTab(targetTab);
    setStatus("ok", `Target diatur ke ${model} (${ids.length} record).`);
  }

  async function runBatchDuplicate() {
    const model = state.search.model.trim() || getTargetModel();
    const ids = [...state.search.selectedIds];
    if (!model || !ids.length) return;
    state.search.batchBusy = true;
    renderSearchBatchBar();
    const { createdIds, errors } = await executeBatchCopySequential(model, ids, (idx, total) => {
      setStatus("info", `Duplicating ${idx}/${total}...`);
    });
    state.search.batchBusy = false;
    if (errors.length === 0) {
      setStatus("ok", `Duplicated ${createdIds.length}/${ids.length} records (new IDs: ${createdIds.join(", ")}).`);
    } else {
      setStatus("err", `Duplicated ${createdIds.length}/${ids.length}; gagal: ${errors[0]}`);
    }
    await sendBridge("SOFT_RELOAD");
    await runSearchQuery(false);
  }

  async function runBatchDelete() {
    const model = state.search.model.trim() || getTargetModel();
    const ids = [...state.search.selectedIds];
    if (!model || !ids.length) return;
    state.search.batchBusy = true;
    state.search.confirmBatchDelete = false;
    renderSearchBatchBar();
    setStatus("info", `Menghapus ${ids.length} record di ${model}...`);
    const res = await executeRpcAndRecord({
      model,
      method: "unlink",
      args: [ids],
      summary: `batch unlink (${ids.length} records)`,
    });
    state.search.batchBusy = false;
    if (res?.ok) {
      const deletedSet = new Set(ids);
      state.search.selectedIds = state.search.selectedIds.filter((id) => !deletedSet.has(id));
      setStatus("ok", `Berhasil menghapus ${ids.length} record di ${model}.`);
      await sendBridge("SOFT_RELOAD");
      await runSearchQuery(false);
    } else {
      setStatus("err", res?.error || "Gagal batch delete.", res?.debug);
      renderSearchBatchBar();
    }
  }

  function renderSearchTab() {
    const body = shadow.getElementById("qd-body");
    const searchModel = state.search.model || getTargetModel();
    const fieldsMeta = fieldsCache.get(searchModel) || {};
    const fieldNames = Object.keys(fieldsMeta).sort();

    body.innerHTML = `
      <div class="qd-tab-pane">
        <div class="qd-pane-top">
          <div class="qd-search-box">
            <input id="qd-search-model" class="qd-input qd-mono" placeholder="Target model (sale.order)..." value="${escapeHtml(searchModel)}" />
            <kbd class="qd-kbd qd-search-kbd">/</kbd>
          </div>
          <div id="qd-search-model-dd"></div>
          <div class="qd-section-label">
            <span>Filter Conditions</span>
            <button id="qd-add-filter" class="qd-btn qd-btn-sm">+ Filter</button>
          </div>
          <div id="qd-search-filters" style="display:flex;flex-direction:column;gap:5px"></div>
          <button id="qd-search-run" class="qd-btn qd-btn-primary" style="width:100%">
            <span>Run Search</span>
            <kbd class="qd-kbd" style="background:rgba(15,23,42,0.35);border-color:rgba(255,255,255,0.28);color:#fff">Ctrl+Enter</kbd>
          </button>
          <div id="qd-search-selbar"></div>
        </div>

        <div id="qd-search-results" class="qd-scroll-area"></div>

        <div class="qd-sticky-footer">
          <div id="qd-sticky-status" class="${state.status ? "" : "qd-hidden"}"></div>
          <div id="qd-search-batch-bar"></div>
          <div id="qd-search-pagination"></div>
          ${shortcutLegendHtml(`<span class="qd-shortcut-item"><kbd class="qd-kbd">Ctrl+Enter</kbd> Search</span>`)}
        </div>
      </div>
    `;

    const modelInp = body.querySelector("#qd-search-model");
    modelInp.addEventListener("input", (e) => {
      const q = e.target.value.trim();
      if (q !== state.search.model) {
        state.search.selectedIds = [];
        state.search.confirmBatchDelete = false;
        state.search.results = [];
        state.search.total = 0;
        renderSearchSelectionBar();
        renderSearchBatchBar();
        renderSearchPagination();
      }
      state.search.model = q;
      if (modelSearchTimer) clearTimeout(modelSearchTimer);
      modelSearchTimer = setTimeout(async () => {
        if (q.length < 2) {
          state.search.modelSuggestions = [];
          renderModelSuggestions();
          return;
        }
        const res = await sendBridge("CALL_KW", {
          model: "ir.model",
          method: "search_read",
          args: [],
          kwargs: {
            domain: ["|", ["model", "ilike", q], ["name", "ilike", q]],
            fields: ["model", "name"],
            limit: 8,
          },
        });
        if (res?.ok && Array.isArray(res.result)) {
          state.search.modelSuggestions = res.result;
          renderModelSuggestions();
        }
      }, 240);
    });

    body.querySelector("#qd-add-filter").addEventListener("click", () => {
      state.search.filters.push({ field: "id", op: "=", value: "" });
      renderSearchFilters(fieldNames);
    });
    body.querySelector("#qd-search-run").addEventListener("click", () => runSearchQuery(true));

    renderModelSuggestions();
    renderSearchFilters(fieldNames);
    renderSearchSelectionBar();
    renderSearchResultsOnly();
    renderSearchBatchBar();
    renderSearchPagination();
    renderStickyStatus();
  }

  function renderModelSuggestions() {
    const dd = shadow.getElementById("qd-search-model-dd");
    if (!dd) return;
    if (!state.search.modelSuggestions.length) {
      dd.innerHTML = "";
      return;
    }
    dd.innerHTML = `<div class="qd-dropdown">${state.search.modelSuggestions
      .map(
        (m) =>
          `<button class="qd-field-row" data-pick-model="${escapeHtml(m.model)}"><span class="qd-mono">${escapeHtml(m.model)}</span><span style="font-size:11px;color:var(--qd-text-muted)">${escapeHtml(m.name)}</span></button>`
      )
      .join("")}</div>`;
    dd.querySelectorAll("[data-pick-model]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        state.search.model = btn.dataset.pickModel;
        state.search.modelSuggestions = [];
        state.search.selectedIds = [];
        state.search.confirmBatchDelete = false;
        state.search.results = [];
        state.search.total = 0;
        await loadFields(state.search.model);
        renderSearchTab();
      });
    });
  }

  function renderSearchFilters(fieldNames) {
    const box = shadow.getElementById("qd-search-filters");
    if (!box) return;
    const ops = ["ilike", "=", "!=", "not ilike", ">", "<", ">=", "<=", "is_set", "not_set"];
    box.innerHTML = state.search.filters
      .map((flt, idx) => {
        const opts = fieldNames.length
          ? fieldNames
              .map((fn) => `<option value="${escapeHtml(fn)}" ${fn === flt.field ? "selected" : ""}>${escapeHtml(fn)}</option>`)
              .join("")
          : `<option value="${escapeHtml(flt.field)}">${escapeHtml(flt.field)}</option>`;
        const opOpts = ops
          .map((op) => `<option value="${op}" ${op === flt.op ? "selected" : ""}>${op}</option>`)
          .join("");
        const hideVal = flt.op === "is_set" || flt.op === "not_set";
        return `
          <div class="qd-row" data-flt-row="${idx}">
            <select class="qd-select qd-mono" data-flt-field="${idx}" style="flex:1.2">${opts}</select>
            <select class="qd-select qd-mono" data-flt-op="${idx}" style="width:92px">${opOpts}</select>
            ${
              hideVal
                ? ""
                : `<input class="qd-input" data-flt-val="${idx}" placeholder="Nilai..." value="${escapeHtml(flt.value)}" style="flex:1" />`
            }
            <button class="qd-btn qd-btn-sm" data-flt-del="${idx}" title="Hapus filter" style="min-height:34px">x</button>
          </div>
        `;
      })
      .join("");

    box.querySelectorAll("[data-flt-field]").forEach((el) =>
      el.addEventListener("change", (e) => {
        state.search.filters[Number(el.dataset.fltField)].field = e.target.value;
      })
    );
    box.querySelectorAll("[data-flt-op]").forEach((el) =>
      el.addEventListener("change", (e) => {
        state.search.filters[Number(el.dataset.fltOp)].op = e.target.value;
        renderSearchFilters(fieldNames);
      })
    );
    box.querySelectorAll("[data-flt-val]").forEach((el) =>
      el.addEventListener("input", (e) => {
        state.search.filters[Number(el.dataset.fltVal)].value = e.target.value;
      })
    );
    box.querySelectorAll("[data-flt-del]").forEach((el) =>
      el.addEventListener("click", () => {
        state.search.filters.splice(Number(el.dataset.fltDel), 1);
        renderSearchFilters(fieldNames);
      })
    );
  }

  function renderSearchSelectionBar() {
    const slot = shadow?.getElementById("qd-search-selbar");
    if (!slot) return;
    const results = state.search.results;
    if (!results.length) {
      slot.innerHTML = "";
      return;
    }
    const selSet = new Set(state.search.selectedIds);
    const allPageSelected = results.every((r) => selSet.has(Number(r.id)));
    const selCount = state.search.selectedIds.length;
    slot.innerHTML = `
      <div class="qd-search-selbar">
        <div class="qd-row">
          <button id="qd-sel-page-btn" class="qd-btn qd-btn-sm">${allPageSelected ? "Unselect Page" : "Select Page"}</button>
          ${selCount ? `<button id="qd-sel-clear-btn" class="qd-btn qd-btn-sm">Clear (${selCount})</button>` : ""}
        </div>
        <span class="qd-mono">${selCount} selected</span>
      </div>
    `;
    slot.querySelector("#qd-sel-page-btn").addEventListener("click", () => {
      state.search.selectedIds = toggleSearchPageSelection(
        state.search.selectedIds,
        state.search.results,
        !allPageSelected
      );
      state.search.confirmBatchDelete = false;
      renderSearchSelectionBar();
      renderSearchResultsOnly();
      renderSearchBatchBar();
    });
    slot.querySelector("#qd-sel-clear-btn")?.addEventListener("click", () => {
      state.search.selectedIds = [];
      state.search.confirmBatchDelete = false;
      renderSearchSelectionBar();
      renderSearchResultsOnly();
      renderSearchBatchBar();
    });
  }

  function renderSearchResultsOnly() {
    const box = shadow.getElementById("qd-search-results");
    if (!box) return;
    if (state.search.loading) {
      box.innerHTML = `<div class="qd-empty">Mencari record...</div>`;
      return;
    }
    if (state.search.error) {
      box.innerHTML = `<div class="qd-banner qd-banner-err">${escapeHtml(state.search.error)}</div>`;
      return;
    }
    if (!state.search.results.length) {
      box.innerHTML = `<div class="qd-empty">Belum ada hasil - klik Run Search.</div>`;
      return;
    }

    const model = state.search.model.trim() || getTargetModel();
    const selSet = new Set(state.search.selectedIds);
    box.innerHTML = state.search.results
      .map((r) => {
        const checked = selSet.has(Number(r.id));
        return `
        <div class="qd-card ${checked ? "selected" : ""}" data-card-id="${r.id}">
          <div class="qd-card-top">
            <label class="qd-row" style="min-width:0;flex:1;cursor:pointer">
              <input type="checkbox" class="qd-chk" data-chk-id="${r.id}" ${checked ? "checked" : ""} />
              <span class="qd-mono" style="color:var(--qd-text-accent);font-weight:700">#${r.id}</span>
              <span style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(r.display_name || "(no name)")}</span>
            </label>
            ${r.state ? `<span class="qd-state-badge">${escapeHtml(r.state)}</span>` : ""}
          </div>
          <div class="qd-row">
            <button class="qd-btn qd-btn-sm" data-open-id="${r.id}">Open Form</button>
            <button class="qd-btn qd-btn-sm" data-pick-id="${r.id}">Use Target</button>
          </div>
        </div>`;
      })
      .join("");

    box.querySelectorAll("[data-chk-id]").forEach((chk) => {
      chk.addEventListener("change", (e) => {
        const id = Number(chk.dataset.chkId);
        state.search.selectedIds = toggleSearchIdSelection(
          state.search.selectedIds,
          id,
          e.target.checked
        );
        state.search.confirmBatchDelete = false;
        const card = chk.closest(".qd-card");
        if (card) card.classList.toggle("selected", e.target.checked);
        renderSearchSelectionBar();
        renderSearchBatchBar();
      });
    });

    box.querySelectorAll("[data-open-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        sendBridge("OPEN_RECORD", { model, resId: Number(btn.dataset.openId) });
      });
    });

    box.querySelectorAll("[data-pick-id]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const pickedId = Number(btn.dataset.pickId);
        state.overrideModel = model === state.ctx.model ? "" : model;
        state.overrideIds = [pickedId];
        renderContextStrip();
        renderFabLabel();
        await switchTab("write");
        setStatus("ok", `Target diatur ke ${model} #${pickedId}`);
      });
    });
  }

  function renderSearchBatchBar() {
    const slot = shadow?.getElementById("qd-search-batch-bar");
    if (!slot) return;
    const count = state.search.selectedIds.length;
    if (!count) {
      slot.innerHTML = "";
      return;
    }
    const model = state.search.model.trim() || getTargetModel();
    const busy = state.search.batchBusy;

    if (state.search.confirmBatchDelete) {
      slot.innerHTML = `
        <div class="qd-banner qd-banner-err">
          <span>Confirm Delete <b>${count} records</b> in <code>${escapeHtml(model)}</code>?</span>
          <div class="qd-row" style="margin-top:4px">
            <button id="qd-batch-del-confirm" class="qd-btn qd-btn-danger qd-btn-sm" ${busy ? "disabled" : ""}>Confirm Delete</button>
            <button id="qd-batch-del-cancel" class="qd-btn qd-btn-sm" ${busy ? "disabled" : ""}>Cancel</button>
          </div>
        </div>
      `;
      slot.querySelector("#qd-batch-del-confirm").addEventListener("click", runBatchDelete);
      slot.querySelector("#qd-batch-del-cancel").addEventListener("click", () => {
        state.search.confirmBatchDelete = false;
        renderSearchBatchBar();
      });
      return;
    }

    slot.innerHTML = `
      <div class="qd-batch-bar">
        <span class="qd-batch-count">${count} selected</span>
        <div class="qd-wrap">
          <button id="qd-batch-write" class="qd-btn qd-btn-primary qd-btn-sm" style="min-height:28px" ${busy ? "disabled" : ""}>Write</button>
          <button id="qd-batch-method" class="qd-btn qd-btn-sm" style="min-height:28px" ${busy ? "disabled" : ""}>Method</button>
          <button id="qd-batch-dup" class="qd-btn qd-btn-sm" style="min-height:28px" ${busy ? "disabled" : ""}>Duplicate</button>
          <button id="qd-batch-del" class="qd-btn qd-btn-danger qd-btn-sm" style="min-height:28px" ${busy ? "disabled" : ""}>Delete</button>
        </div>
      </div>
    `;
    slot.querySelector("#qd-batch-write").addEventListener("click", () => applyBatchSelectionToTab("write"));
    slot.querySelector("#qd-batch-method").addEventListener("click", () => applyBatchSelectionToTab("method"));
    slot.querySelector("#qd-batch-dup").addEventListener("click", runBatchDuplicate);
    slot.querySelector("#qd-batch-del").addEventListener("click", () => {
      state.search.confirmBatchDelete = true;
      renderSearchBatchBar();
    });
  }

  function renderSearchPagination() {
    const slot = shadow?.getElementById("qd-search-pagination");
    if (!slot) return;
    const total = Number(state.search.total) || 0;
    const pageSize = Number(state.search.pageSize) || 20;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = clamp(state.search.page || 1, 1, totalPages);
    const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
    const end = Math.min(total, page * pageSize);
    const busy = state.search.loading || state.search.batchBusy;

    slot.innerHTML = `
      <div class="qd-pager-bar">
        <span class="qd-pager-info qd-mono">${start}-${end} of ${total}</span>
        <div class="qd-pager-controls">
          <select id="qd-search-pagesize" class="qd-pager-select" title="Items per page" ${busy ? "disabled" : ""}>
            <option value="20" ${pageSize === 20 ? "selected" : ""}>20 / pg</option>
            <option value="50" ${pageSize === 50 ? "selected" : ""}>50 / pg</option>
            <option value="100" ${pageSize === 100 ? "selected" : ""}>100 / pg</option>
          </select>
          <button id="qd-search-prev" class="qd-btn qd-btn-sm" ${busy || page <= 1 ? "disabled" : ""}>Prev</button>
          <span class="qd-pager-page qd-mono">${page} / ${totalPages}</span>
          <button id="qd-search-next" class="qd-btn qd-btn-sm" ${busy || page >= totalPages ? "disabled" : ""}>Next</button>
        </div>
      </div>
    `;

    slot.querySelector("#qd-search-pagesize").addEventListener("change", (e) => {
      state.search.pageSize = Number(e.target.value) || 20;
      runSearchQuery(true);
    });
    slot.querySelector("#qd-search-prev").addEventListener("click", () => {
      if (state.search.page > 1) {
        state.search.page -= 1;
        runSearchQuery(false);
      }
    });
    slot.querySelector("#qd-search-next").addEventListener("click", () => {
      if (state.search.page < totalPages) {
        state.search.page += 1;
        runSearchQuery(false);
      }
    });
  }

  // ==================== TAB 5: MODULES ====================
  function buildModulesDomain(query, filterMode) {
    const domain = [];
    if (filterMode === "installed") {
      domain.push(["state", "=", "installed"]);
    } else if (filterMode === "cdn") {
      domain.push(["name", "ilike", "cdn_"]);
    }
    const q = (query || "").trim();
    if (q) {
      domain.push("|", ["name", "ilike", q], ["shortdesc", "ilike", q]);
    }
    return domain;
  }

  async function loadModules(resetPage = false) {
    if (resetPage) state.modules.page = 1;
    state.modules.loading = true;
    renderModulesListOnly();
    renderModulesPagination();

    const domain = buildModulesDomain(state.modules.query, state.modules.filterMode);
    const pageSize = Number(state.modules.pageSize) || 20;
    const offset = Math.max(0, (state.modules.page - 1) * pageSize);

    const [countRes, readRes] = await Promise.all([
      sendBridge("CALL_KW", {
        model: "ir.module.module",
        method: "search_count",
        args: [domain],
        kwargs: {},
      }),
      sendBridge("CALL_KW", {
        model: "ir.module.module",
        method: "search_read",
        args: [],
        kwargs: {
          domain,
          fields: ["name", "shortdesc", "state", "installed_version"],
          limit: pageSize,
          offset,
          order: "state asc, name asc",
        },
      }),
    ]);

    state.modules.loading = false;
    if (countRes?.ok) {
      state.modules.total = Number(countRes.result) || 0;
      const totalPages = Math.max(1, Math.ceil(state.modules.total / pageSize));
      if (state.modules.page > totalPages) {
        state.modules.page = totalPages;
        return loadModules(false);
      }
    }

    if (readRes?.ok && Array.isArray(readRes.result)) {
      state.modules.items = readRes.result;
      if (!countRes?.ok) {
        state.modules.total = offset + readRes.result.length;
      }
    } else {
      setStatus("err", readRes?.error || "Gagal memuat daftar modul.", readRes?.debug);
    }

    const listEl = shadow?.getElementById("qd-mod-list");
    if (listEl) listEl.scrollTop = 0;
    renderModulesListOnly();
    renderModulesPagination();
  }

  async function triggerModuleAction(modId, modName, methodName) {
    state.modules.busyModule = modName;
    renderModulesListOnly();
    setStatus("info", `Menjalankan ${methodName} untuk modul ${modName}...`);

    const res = await executeRpcAndRecord({
      model: "ir.module.module",
      method: methodName,
      args: [[modId]],
      summary: `${methodName} (${modName})`,
    });

    state.modules.busyModule = "";
    if (res?.ok) {
      setStatus("ok", `Modul ${modName} selesai diproses. Merefresh halaman...`);
      setTimeout(() => window.location.reload(), 650);
    } else {
      setStatus("err", res?.error || `Gagal ${methodName} modul ${modName}`, res?.debug);
      renderModulesListOnly();
    }
  }

  function renderModulesTab() {
    const body = shadow.getElementById("qd-body");
    body.innerHTML = `
      <div class="qd-tab-pane">
        <div class="qd-pane-top">
          <div class="qd-row">
            <div class="qd-search-box">
              <input id="qd-mod-search" class="qd-input" placeholder="Cari modul (mis: cdn_ atau sale)..." value="${escapeHtml(state.modules.query)}" />
              <kbd class="qd-kbd qd-search-kbd">/</kbd>
            </div>
            <button id="qd-mod-btn" class="qd-btn qd-btn-primary" style="min-height:34px">Search</button>
          </div>
          <div class="qd-wrap">
            <button class="qd-chip ${state.modules.filterMode === "all" ? "selected" : ""}" data-mflt="all">All</button>
            <button class="qd-chip ${state.modules.filterMode === "installed" ? "selected" : ""}" data-mflt="installed">Installed</button>
            <button class="qd-chip ${state.modules.filterMode === "cdn" ? "selected" : ""}" data-mflt="cdn">cdn_*</button>
          </div>
        </div>

        <div id="qd-mod-list" class="qd-scroll-area"></div>

        <div class="qd-sticky-footer">
          <div id="qd-sticky-status" class="${state.status ? "" : "qd-hidden"}"></div>
          <div id="qd-mod-pagination"></div>
          ${shortcutLegendHtml(`<span class="qd-shortcut-item"><kbd class="qd-kbd">Ctrl+Enter</kbd> Search</span>`)}
        </div>
      </div>
    `;

    const inp = body.querySelector("#qd-mod-search");
    inp.addEventListener("input", (e) => (state.modules.query = e.target.value));
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") loadModules(true);
    });
    body.querySelector("#qd-mod-btn").addEventListener("click", () => loadModules(true));
    body.querySelectorAll("[data-mflt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.modules.filterMode = btn.dataset.mflt;
        renderModulesTab();
        loadModules(true);
      });
    });

    renderModulesListOnly();
    renderModulesPagination();
    renderStickyStatus();
  }

  function renderModulesPagination() {
    const slot = shadow?.getElementById("qd-mod-pagination");
    if (!slot) return;
    const total = Number(state.modules.total) || 0;
    const pageSize = Number(state.modules.pageSize) || 20;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = clamp(state.modules.page || 1, 1, totalPages);
    const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
    const end = Math.min(total, page * pageSize);
    const busy = state.modules.loading;

    slot.innerHTML = `
      <div class="qd-pager-bar">
        <span class="qd-pager-info qd-mono">${start}-${end} of ${total}</span>
        <div class="qd-pager-controls">
          <select id="qd-mod-pagesize" class="qd-pager-select" title="Items per page" ${busy ? "disabled" : ""}>
            <option value="20" ${pageSize === 20 ? "selected" : ""}>20 / pg</option>
            <option value="50" ${pageSize === 50 ? "selected" : ""}>50 / pg</option>
            <option value="100" ${pageSize === 100 ? "selected" : ""}>100 / pg</option>
          </select>
          <button id="qd-mod-prev" class="qd-btn qd-btn-sm" ${busy || page <= 1 ? "disabled" : ""}>Prev</button>
          <span class="qd-pager-page qd-mono">${page} / ${totalPages}</span>
          <button id="qd-mod-next" class="qd-btn qd-btn-sm" ${busy || page >= totalPages ? "disabled" : ""}>Next</button>
        </div>
      </div>
    `;

    slot.querySelector("#qd-mod-pagesize").addEventListener("change", (e) => {
      state.modules.pageSize = Number(e.target.value) || 20;
      loadModules(true);
    });
    slot.querySelector("#qd-mod-prev").addEventListener("click", () => {
      if (state.modules.page > 1) {
        state.modules.page -= 1;
        loadModules(false);
      }
    });
    slot.querySelector("#qd-mod-next").addEventListener("click", () => {
      if (state.modules.page < totalPages) {
        state.modules.page += 1;
        loadModules(false);
      }
    });
  }

  function renderModulesListOnly() {
    const box = shadow.getElementById("qd-mod-list");
    if (!box) return;
    if (state.modules.loading) {
      box.innerHTML = `<div class="qd-empty">Memuat daftar modul...</div>`;
      return;
    }
    if (!state.modules.items.length) {
      box.innerHTML = `<div class="qd-empty">Tidak ada modul ditemukan.</div>`;
      return;
    }

    box.innerHTML = state.modules.items
      .map((m) => {
        const isInstalled = m.state === "installed" || m.state === "to upgrade";
        const isBusy = state.modules.busyModule === m.name;
        const actionBtn = isInstalled
          ? `<button class="qd-btn qd-btn-primary qd-btn-sm" style="min-height:28px" data-mod-act="button_immediate_upgrade" data-mod-id="${m.id}" data-mod-name="${escapeHtml(m.name)}" ${isBusy ? "disabled" : ""}>${isBusy ? "Upgrading..." : "Upgrade"}</button>`
          : `<button class="qd-btn qd-btn-primary qd-btn-sm" style="min-height:28px" data-mod-act="button_immediate_install" data-mod-id="${m.id}" data-mod-name="${escapeHtml(m.name)}" ${isBusy ? "disabled" : ""}>${isBusy ? "Installing..." : "Install"}</button>`;
        return `
          <div class="qd-card">
            <div class="qd-card-top">
              <div class="qd-field-main">
                <span class="qd-field-tech">${escapeHtml(m.name)}</span>
                <span class="qd-field-label">${escapeHtml(m.shortdesc || "")}</span>
              </div>
              <span class="qd-state-badge ${isInstalled ? "installed" : "uninstalled"}">${escapeHtml(m.state)}</span>
            </div>
            <div class="qd-card-top">
              <span style="font-size:11px;color:var(--qd-text-muted)">${escapeHtml(m.installed_version || "")}</span>
              ${actionBtn}
            </div>
          </div>
        `;
      })
      .join("");

    box.querySelectorAll("[data-mod-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        triggerModuleAction(
          Number(btn.dataset.modId),
          btn.dataset.modName,
          btn.dataset.modAct
        );
      });
    });
  }

  // ==================== TAB 6: HISTORY ====================
  function renderHistoryTab() {
    const body = shadow.getElementById("qd-body");
    const cards = state.history.length
      ? state.history
          .map((h) => {
            const timeStr = new Date(h.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            });
            const canPin = h.method === "write" || (h.ids && h.ids.length > 0 && h.method !== "unlink");
            return `
              <div class="qd-card">
                <div class="qd-card-top">
                  <span class="qd-mono" style="color:var(--qd-text-accent);font-weight:600">${escapeHtml(h.model)}.${escapeHtml(h.method)}</span>
                  <span class="qd-state-badge ${h.ok ? "installed" : "err"}">${h.ok ? "OK" : "ERR"} | ${timeStr}</span>
                </div>
                <div class="qd-card-val">${escapeHtml(h.summary || JSON.stringify(h.args))}</div>
                ${h.error ? `<div style="font-size:12px;color:var(--qd-err-fg)">${escapeHtml(h.error)}</div>` : ""}
                <div class="qd-wrap">
                  <button class="qd-btn qd-btn-sm qd-btn-primary" style="min-height:28px" data-hist-run="${escapeHtml(h.id)}">Run Again</button>
                  ${canPin ? `<button class="qd-btn qd-btn-sm" data-hist-pin="${escapeHtml(h.id)}">Pin</button>` : ""}
                  <button class="qd-btn qd-btn-sm" data-hist-copy="${escapeHtml(h.id)}">Copy JSON</button>
                </div>
              </div>
            `;
          })
          .join("")
      : `<div class="qd-empty">Belum ada riwayat aksi RPC.</div>`;

    body.innerHTML = `
      <div class="qd-tab-pane">
        <div class="qd-pane-top">
          <div class="qd-section-label">
            <span>Last 30 Actions</span>
            <button id="qd-hist-clear" class="qd-btn qd-btn-sm" ${state.history.length ? "" : "disabled"}>Clear</button>
          </div>
        </div>

        <div class="qd-scroll-area">${cards}</div>

        <div class="qd-sticky-footer">
          <div id="qd-sticky-status" class="${state.status ? "" : "qd-hidden"}"></div>
          ${shortcutLegendHtml()}
        </div>
      </div>
    `;

    body.querySelector("#qd-hist-clear")?.addEventListener("click", async () => {
      state.history = [];
      await storageSet({ [STORAGE_KEYS.HISTORY]: [] });
      renderHistoryTab();
    });

    body.querySelectorAll("[data-hist-run]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const h = state.history.find((x) => x.id === btn.dataset.histRun);
        if (!h) return;
        const res = await executeRpcAndRecord({
          model: h.model,
          method: h.method,
          args: h.args || [],
          kwargs: h.kwargs || {},
          summary: h.summary,
        });
        if (res?.ok) {
          setStatus("ok", `Berhasil menjalankan ulang ${h.model}.${h.method}`);
          await sendBridge("SOFT_RELOAD");
        } else {
          setStatus("err", res?.error || "Gagal menjalankan ulang", res?.debug);
        }
      });
    });

    body.querySelectorAll("[data-hist-pin]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const h = state.history.find((x) => x.id === btn.dataset.histPin);
        if (!h) return;
        if (h.method === "write" && h.args?.[1]) {
          const keys = Object.keys(h.args[1]);
          const lbl = keys.length === 1 ? `${keys[0]} -> ${String(h.args[1][keys[0]])}` : h.summary;
          addFavorite({ label: lbl, kind: "write", payload: h.args[1] });
        } else {
          addFavorite({ label: `${h.method}()`, kind: "method", method: h.method });
        }
      });
    });

    body.querySelectorAll("[data-hist-copy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const h = state.history.find((x) => x.id === btn.dataset.histCopy);
        if (!h) return;
        navigator.clipboard?.writeText(
          JSON.stringify({ model: h.model, method: h.method, args: h.args, kwargs: h.kwargs }, null, 2)
        );
        setStatus("ok", "Payload RPC JSON disalin ke clipboard.");
      });
    });

    renderStickyStatus();
  }

  // ==================== BOOTSTRAP & LISTENERS ====================
  let detectInFlight = false;
  let mountPromise = null;

  async function ensureMounted(ctx) {
    if (state.mounted) return true;
    if (!mountPromise) {
      mountPromise = mountUI(ctx).finally(() => {
        mountPromise = null;
      });
    }
    await mountPromise;
    return state.mounted;
  }

  async function tryDetectAndMount(allowRecovery = false) {
    if (state.mounted) return true;
    if (detectInFlight && !allowRecovery) return false;
    detectInFlight = true;
    try {
      const ctx = await sendBridge("DETECT_ODOO", { allowRecovery });
      if (ctx && ctx.isOdoo) {
        return await ensureMounted(ctx);
      }
      return false;
    } finally {
      detectInFlight = false;
    }
  }

  window.addEventListener(PICK_EVENT, async (ev) => {
    const detail = ev?.detail;
    if (!detail || !state.mounted) return;
    state.pickerActive = false;
    renderHeaderControls();

    if (detail.cancelled) {
      setStatus("info", "Picker dibatalkan.");
      return;
    }

    if (!state.open) {
      await togglePanel(true);
    }

    if (detail.kind === "line_field") {
      await drillDownToRelated(detail.model, [detail.resId], detail.parentField || "");
      await selectWriteField(detail.field);
      setStatus("ok", `Dipilih dari form: ${detail.model} #${detail.resId}.${detail.field}`);
      return;
    }

    if (detail.kind === "field") {
      const matchesRoot =
        detail.model === state.ctx.model &&
        (!detail.resId || detail.resId === state.ctx.resId);
      if (matchesRoot) {
        state.overrideModel = "";
        state.overrideIds = null;
        state.targetStack = [];
      } else {
        state.overrideModel = detail.model === state.ctx.model ? "" : detail.model;
        state.overrideIds = detail.resId ? [detail.resId] : null;
        state.targetStack = [];
      }
      renderContextStrip();
      renderFabLabel();
      await loadFields(detail.model);
      await switchTab("write");
      await selectWriteField(detail.field);
      setStatus("ok", `Dipilih dari halaman: ${detail.model}.${detail.field}`);
      return;
    }

    if (detail.kind === "method") {
      state.method.customName = detail.method || "";
      await switchTab("method");
      setStatus("ok", `Method dipilih: ${detail.method}()`);
    }
  });

  window.addEventListener(CTX_EVENT, async (ev) => {
    const ctx = ev?.detail;
    if (!ctx || !ctx.isOdoo) return;
    if (!state.mounted) {
      await ensureMounted(ctx);
      return;
    }
    const prevModel = getTargetModel();
    state.ctx = ctx;
    renderFabLabel();
    if (state.open) {
      renderHeaderControls();
      renderContextStrip();
      const curModel = getTargetModel();
      if (state.activeTab === "write" && curModel !== prevModel) {
        state.write.selectedField = "";
        state.write.pendingValue = undefined;
        await loadFields(curModel);
        renderWriteTab();
      } else if (state.activeTab === "method") {
        await loadModelMethods(curModel, curModel !== prevModel);
        renderMethodTab();
      }
    }
  });

  try {
    chrome.runtime.onMessage.addListener((msg) => {
      if (msg?.type === "ODOO_QD_TOGGLE_PANEL") {
        if (!state.mounted) {
          tryDetectAndMount(true).then((ok) => {
            if (ok) togglePanel(true);
          });
        } else {
          togglePanel();
        }
      }
    });
  } catch (_) {}

  window.addEventListener("load", () => {
    if (!state.mounted) tryDetectAndMount(false);
  });

  const bootRetryDelays = [400, 1200, 2500, 4500, 8000, 12000];
  function scheduleBootRetries(idx = 0) {
    if (state.mounted || idx >= bootRetryDelays.length) return;
    setTimeout(async () => {
      if (state.mounted) return;
      const ok = await tryDetectAndMount(false);
      if (!ok && !state.mounted) {
        scheduleBootRetries(idx + 1);
      }
    }, bootRetryDelays[idx]);
  }

  tryDetectAndMount(false).then((ok) => {
    if (!ok && !state.mounted) {
      scheduleBootRetries(0);
    }
  });
})();
