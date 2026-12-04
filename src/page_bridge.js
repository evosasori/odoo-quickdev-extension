/**
 * Odoo QuickDev Panel — MAIN World Bridge
 * Runs in the page's MAIN JS world so it can inspect window.odoo / OWL state
 * and call same-origin Odoo JSON-RPC endpoints cleanly.
 */
(() => {
  if (window.__ODOO_QUICKDEV_BRIDGE__) return;
  window.__ODOO_QUICKDEV_BRIDGE__ = true;

  const REQ_EVENT = "odoo-qd:request";
  const RES_EVENT = "odoo-qd:response";
  const CTX_EVENT = "odoo-qd:context-changed";
  const PICK_EVENT = "odoo-qd:element-picked";

  let cachedVersionInfo = null;
  let cachedSessionInfo = null;
  let lastPathHref = window.location.href;
  let emitTimer = null;

  function safeJsonParse(raw) {
    try {
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function getHashParam(key) {
    const hash = window.location.hash || "";
    const query = hash.startsWith("#") ? hash.slice(1) : hash;
    if (!query) return null;
    const params = new URLSearchParams(query);
    return params.get(key);
  }

  function getSessionModule() {
    try {
      const mod = window.odoo?.loader?.modules?.get?.("@web/session");
      if (mod?.session) return mod.session;
      if (mod) return mod;
    } catch (_) {}
    return null;
  }

  function getRoot() {
    return window.odoo?.__WOWL_DEBUG__?.root || null;
  }

  function getActionService(root) {
    return root?.env?.services?.action || root?.actionService || null;
  }

  function getSessionSync() {
    const root = getRoot();
    const svcUser = root?.env?.services?.user || null;
    const modSession = getSessionModule();
    const winSession = window.odoo?.session_info || window.odoo?.info || null;
    const s = modSession || winSession || cachedSessionInfo || {};

    const db = s.db || cachedSessionInfo?.db || "";
    const uid =
      s.uid ??
      s.user_id ??
      svcUser?.userId ??
      cachedSessionInfo?.uid ??
      null;
    const username =
      s.username ||
      s.user_login ||
      svcUser?.login ||
      cachedSessionInfo?.username ||
      "";
    const name = s.name || svcUser?.name || cachedSessionInfo?.name || "";
    const serverVersion =
      s.server_version ||
      cachedVersionInfo?.server_version ||
      cachedSessionInfo?.server_version ||
      "";
    const userContext =
      s.user_context ||
      svcUser?.context ||
      cachedSessionInfo?.user_context ||
      {};

    return { db, uid, username, name, serverVersion, userContext };
  }

  async function ensureSessionAndVersion() {
    const sync = getSessionSync();
    if (!sync.serverVersion && !cachedVersionInfo) {
      try {
        const res = await fetch("/web/webclient/version_info", {
          method: "POST",
          credentials: "same-origin",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ jsonrpc: "2.0", method: "call", id: Date.now(), params: {} }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.result) cachedVersionInfo = data.result;
        }
      } catch (_) {}
    }
    if ((!sync.db || !sync.uid) && !cachedSessionInfo) {
      try {
        const res = await fetch("/web/session/get_session_info", {
          method: "POST",
          credentials: "same-origin",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ jsonrpc: "2.0", method: "call", id: Date.now(), params: {} }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.result) cachedSessionInfo = data.result;
        }
      } catch (_) {}
    }
    return getSessionSync();
  }

  function isNodeInDialog(node, comp) {
    try {
      const el = node?.bdom?.el || node?.el || comp?.el;
      if (el && typeof el.closest === "function" && el.closest(".o_dialog")) {
        return true;
      }
    } catch (_) {}
    return false;
  }

  function collectControllers(root) {
    const found = [];
    if (!root) return found;
    const seen = new Set();

    function walk(node, depth, insideDialogHint) {
      if (!node || depth > 16 || seen.has(node)) return;
      seen.add(node);

      const comp = node.component || node;
      const compName = comp?.constructor?.name || "";
      const inDialog =
        insideDialogHint ||
        compName.includes("Dialog") ||
        isNodeInDialog(node, comp);

      const modelRoot = comp?.model?.root;
      const props = comp?.props;
      const resModel =
        (typeof modelRoot?.resModel === "string" && modelRoot.resModel) ||
        (typeof props?.resModel === "string" && props.resModel) ||
        (typeof props?.subProps?.resModel === "string" && props.subProps.resModel) ||
        null;

      if (resModel) {
        const rawResId =
          modelRoot?.resId ??
          props?.resId ??
          props?.subProps?.resId ??
          null;
        const resId =
          Number.isInteger(Number(rawResId)) && Number(rawResId) > 0
            ? Number(rawResId)
            : null;
        const selectedIds = Array.isArray(modelRoot?.selection)
          ? modelRoot.selection
              .map((r) => Number(r?.resId))
              .filter((id) => Number.isInteger(id) && id > 0)
          : [];
        const viewType =
          comp?.env?.config?.viewType ||
          (compName.toLowerCase().includes("form")
            ? "form"
            : compName.toLowerCase().includes("list")
            ? "list"
            : compName.toLowerCase().includes("kanban")
            ? "kanban"
            : null);

        found.push({
          comp,
          compName,
          inDialog,
          hasModelRoot: Boolean(modelRoot?.resModel),
          resModel,
          resId,
          selectedIds,
          viewType,
          depth,
        });
      }

      const children = node.__owl__?.children || node.children;
      if (children && typeof children === "object") {
        const values =
          children instanceof Map
            ? Array.from(children.values())
            : Array.isArray(children)
            ? children
            : Object.values(children);
        for (const child of values) {
          walk(child, depth + 1, inDialog);
        }
      }
    }

    walk(root.__owl__ || root, 0, false);
    return found;
  }

  function pickBestController(root) {
    const candidates = collectControllers(root);
    if (!candidates.length) return null;
    const hasDialogDom = Boolean(document.querySelector(".o_dialog"));
    candidates.sort((a, b) => {
      if (hasDialogDom && a.inDialog !== b.inDialog) return a.inDialog ? -1 : 1;
      if (a.hasModelRoot !== b.hasModelRoot) return a.hasModelRoot ? -1 : 1;
      return b.depth - a.depth;
    });
    return candidates[0];
  }

  function getDebugMode() {
    const dbg = new URLSearchParams(window.location.search).get("debug");
    if (!dbg || dbg === "0") return "off";
    if (dbg === "assets" || dbg === "assets,tests") return "assets";
    return "1";
  }

  function cleanButtonLabel(btn, name) {
    const strAttr = (btn.getAttribute?.("string") || "").trim();
    if (strAttr) return strAttr;

    const statEl = btn.querySelector?.(".o_stat_text, .o_stat_info .o_stat_text, span:not(.o_stat_value)");
    const statText = (statEl?.textContent || "").replace(/\s+/g, " ").trim();
    if (statText) return statText;

    if (typeof btn.cloneNode === "function") {
      try {
        const clone = btn.cloneNode(true);
        clone.querySelectorAll?.(".o_stat_value, .badge, .fa, i").forEach((n) => n.remove());
        const clonedText = (clone.textContent || "").replace(/\s+/g, " ").trim();
        if (clonedText) return clonedText;
      } catch (_) {}
    }

    const rawText = (btn.textContent || "").replace(/\s+/g, " ").trim();
    return rawText || name;
  }

  function getVisibleFormButtons() {
    const dialogForm = document.querySelector(".o_dialog .o_form_view");
    const scope = dialogForm || document.querySelector(".o_form_view");
    if (!scope) return [];

    const nodes = scope.querySelectorAll(
      'button[name][type="object"], .o_statusbar_buttons button[name][type="object"]'
    );
    const seen = new Set();
    const out = [];
    nodes.forEach((btn) => {
      const name = (btn.getAttribute("name") || "").trim();
      if (!name || seen.has(name)) return;
      seen.add(name);
      const hidden = Boolean(
        btn.classList?.contains("o_invisible_modifier") ||
          btn.classList?.contains("d-none") ||
          btn.style?.display === "none"
      );
      out.push({
        name,
        label: cleanButtonLabel(btn, name),
        hidden,
      });
    });
    return out;
  }

  function looksLikeOdooErrorPage() {
    const p = window.location.pathname || "";
    const title = document.title || "";
    const bodySnippet = (
      document.body?.innerText ||
      document.body?.textContent ||
      ""
    ).slice(0, 600);
    const hasErrCue =
      /internal server error|odoo server error|werkzeug|qweb|\b500\b/i.test(title) ||
      /internal server error|odoo server error|werkzeug|qweb|\b500\b/i.test(bodySnippet);
    if ((p === "/odoo" || p.startsWith("/odoo/") || p === "/web" || p.startsWith("/web/")) && hasErrCue) {
      return true;
    }
    if (/odoo.*internal server error|internal server error.*odoo/i.test(bodySnippet)) {
      return true;
    }
    return false;
  }

  async function probeRecoveryContext(forceResetCache = false) {
    if (forceResetCache) {
      cachedVersionInfo = null;
      cachedSessionInfo = null;
    }
    const session = await ensureSessionAndVersion();
    const rpcAlive = Boolean(session.serverVersion || session.db || session.uid);
    if (!rpcAlive && !looksLikeOdooErrorPage()) {
      return { isOdoo: false };
    }
    return {
      isOdoo: true,
      recoveryMode: true,
      rpcAlive,
      inDialog: false,
      model: getHashParam("model") || "",
      resId: null,
      selectedIds: [],
      viewType: "",
      debugMode: getDebugMode(),
      db: session.db,
      uid: session.uid,
      username: session.username,
      userName: session.name,
      serverVersion: session.serverVersion,
      formButtons: [],
      url: window.location.href,
    };
  }

  function detectOdooFlag() {
    if (typeof window.odoo !== "object" || window.odoo === null) {
      return false;
    }
    if (window.odoo.__WOWL_DEBUG__) return true;
    if (document.querySelector(".o_web_client, .o_action_manager")) return true;
    if (window.odoo.session_info && window.odoo.session_info.uid) return true;
    return false;
  }

  function buildContextSync() {
    const isOdoo = detectOdooFlag();
    if (!isOdoo) {
      return { isOdoo: false };
    }

    const root = getRoot();
    const actionSvc = getActionService(root);
    const active = pickBestController(root);
    const ctrl = actionSvc?.currentController || null;

    let model =
      active?.resModel ||
      ctrl?.props?.resModel ||
      ctrl?.action?.res_model ||
      getHashParam("model") ||
      "";

    let resId = active?.resId || null;
    if (!resId && ctrl?.props?.resId) {
      const n = Number(ctrl.props.resId);
      if (Number.isInteger(n) && n > 0) resId = n;
    }
    if (!resId) {
      const pathMatch = window.location.pathname.match(/\/odoo\/.*\/(\d+)(?:\/)?$/);
      if (pathMatch) {
        const n = Number(pathMatch[1]);
        if (Number.isInteger(n) && n > 0) resId = n;
      }
    }
    if (!resId) {
      const hashId = Number(getHashParam("id"));
      if (Number.isInteger(hashId) && hashId > 0) resId = hashId;
    }

    const selectedIds = active?.selectedIds || [];
    const viewType =
      active?.viewType ||
      ctrl?.view?.type ||
      getHashParam("view_type") ||
      (resId ? "form" : model ? "list" : "");

    const session = getSessionSync();

    return {
      isOdoo: true,
      recoveryMode: false,
      rpcAlive: true,
      inDialog: Boolean(active?.inDialog),
      model,
      resId,
      selectedIds,
      viewType,
      debugMode: getDebugMode(),
      db: session.db,
      uid: session.uid,
      username: session.username,
      userName: session.name,
      serverVersion: session.serverVersion,
      formButtons: getVisibleFormButtons(),
      url: window.location.href,
    };
  }

  async function callKw({ model, method, args = [], kwargs = {}, skipContext = false }) {
    if (!model || !method) {
      return { ok: false, error: "Model dan method wajib diisi." };
    }

    const session = await ensureSessionAndVersion();
    const finalKwargs = { ...kwargs };
    if (!skipContext && !finalKwargs.context && session.userContext && Object.keys(session.userContext).length) {
      finalKwargs.context = { ...session.userContext };
    }

    const url = `/web/dataset/call_kw/${encodeURIComponent(model)}/${encodeURIComponent(method)}`;
    const rpcId = Date.now() + Math.floor(Math.random() * 10000);

    try {
      const res = await fetch(url, {
        method: "POST",
        credentials: "same-origin",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          method: "call",
          id: rpcId,
          params: {
            model,
            method,
            args,
            kwargs: finalKwargs,
          },
        }),
      });

      const text = await res.text();
      const json = safeJsonParse(text);

      if (!res.ok) {
        return {
          ok: false,
          error: json?.error?.data?.message || json?.error?.message || `HTTP ${res.status}`,
          errorName: json?.error?.data?.name || `HTTP_${res.status}`,
          debug: json?.error?.data?.debug || "",
        };
      }

      if (!json) {
        return {
          ok: false,
          error: "Respons server bukan JSON valid (kemungkinan session habis / redirect login).",
        };
      }

      if (json.error) {
        const cleanMsg =
          json.error.data?.message ||
          (Array.isArray(json.error.data?.arguments) && json.error.data.arguments[0]) ||
          json.error.message ||
          "Odoo RPC Error";
        return {
          ok: false,
          error: String(cleanMsg),
          errorName: json.error.data?.name || String(json.error.code || "RPCError"),
          debug: json.error.data?.debug || "",
        };
      }

      return { ok: true, result: json.result };
    } catch (err) {
      return {
        ok: false,
        error: err?.message || "Gagal menghubungi server Odoo.",
      };
    }
  }

  async function softReload() {
    try {
      const root = getRoot();
      const active = pickBestController(root);
      if (active?.comp?.model?.root?.load) {
        await active.comp.model.root.load();
        if (typeof active.comp.model.notify === "function") {
          active.comp.model.notify();
        } else if (typeof active.comp.render === "function") {
          active.comp.render(true);
        }
        return { ok: true, mode: "owl-model-load" };
      }
      const actionSvc = getActionService(root);
      if (actionSvc?.doAction) {
        await actionSvc.doAction({ type: "ir.actions.client", tag: "reload" });
        return { ok: true, mode: "client-reload" };
      }
    } catch (_) {}
    window.location.reload();
    return { ok: true, mode: "hard-reload" };
  }

  async function openRecord({ model, resId }) {
    if (!model || !resId) return { ok: false, error: "Model dan resId wajib ada." };
    const idNum = Number(resId);
    try {
      const root = getRoot();
      const actionSvc = getActionService(root);
      if (actionSvc?.doAction) {
        await actionSvc.doAction({
          type: "ir.actions.act_window",
          res_model: model,
          res_id: idNum,
          views: [[false, "form"]],
          target: "current",
        });
        return { ok: true };
      }
    } catch (_) {}

    const session = getSessionSync();
    const major = parseInt(String(session.serverVersion || "").split(".")[0], 10);
    if (major >= 18 || window.location.pathname.startsWith("/odoo")) {
      window.location.href = `/odoo/${encodeURIComponent(model)}/${idNum}`;
    } else {
      window.location.href = `/web#id=${idNum}&model=${encodeURIComponent(model)}&view_type=form`;
    }
    return { ok: true };
  }

  function setDebug({ mode }) {
    const url = new URL(window.location.href);
    if (!mode || mode === "0" || mode === "off") {
      url.searchParams.delete("debug");
    } else {
      url.searchParams.set("debug", mode);
    }
    window.location.href = url.toString();
    return { ok: true };
  }

  // ==================== VISUAL ELEMENT / FIELD PICKER ====================
  let pickerState = null;

  function resolveOdooElement(targetEl) {
    if (!targetEl || typeof targetEl.closest !== "function") return null;
    if (targetEl.closest("#odoo-quickdev-host, #odoo-qd-picker-overlay, #odoo-qd-picker-tip")) {
      return null;
    }

    const ctx = buildContextSync();
    if (!ctx.isOdoo) return null;
    const active = pickBestController(getRoot());
    const modelRoot = active?.comp?.model?.root || null;

    // 1. Inside one2many / x2many table row cell
    const x2mWrap = targetEl.closest(".o_field_one2many[name], .o_field_x2many[name]");
    if (x2mWrap) {
      const parentField = (x2mWrap.getAttribute("name") || "").trim();
      const row = targetEl.closest("tr.o_data_row");
      const cell = targetEl.closest("td[name], td[data-name], .o_field_widget[name]");
      const cellField =
        (cell?.getAttribute("name") || cell?.getAttribute("data-name") || "").trim();

      if (row && cell && cell !== x2mWrap && cellField && cellField !== parentField) {
        const x2mList = modelRoot?.data?.[parentField] || null;
        const childModel =
          (typeof x2mList?.resModel === "string" && x2mList.resModel) ||
          modelRoot?.fields?.[parentField]?.relation ||
          "";
        const records = Array.isArray(x2mList?.records) ? x2mList.records : [];
        let rec = null;
        const rowDataId = row.dataset?.id;
        if (rowDataId) {
          rec = records.find((r) => r?.id === rowDataId) || null;
        }
        if (!rec && records.length) {
          const tbody = row.closest("tbody");
          const rows = tbody ? Array.from(tbody.querySelectorAll("tr.o_data_row")) : [];
          const idx = rows.indexOf(row);
          if (idx >= 0 && records[idx]) rec = records[idx];
        }
        const childResId = Number(rec?.resId);
        if (childModel && Number.isInteger(childResId) && childResId > 0) {
          return {
            kind: "line_field",
            model: childModel,
            resId: childResId,
            field: cellField,
            parentField,
            el: cell,
          };
        }
      }

      if (parentField && ctx.model) {
        return {
          kind: "field",
          model: ctx.model,
          resId: ctx.resId || null,
          field: parentField,
          el: x2mWrap,
        };
      }
    }

    // 2. Standard Form field widget or label
    let fw = targetEl.closest(".o_field_widget[name]");
    if (!fw) {
      const lbl = targetEl.closest("label.o_form_label, .o_wrap_label");
      const forId = lbl?.getAttribute?.("for");
      if (forId) {
        fw = document.getElementById(forId)?.closest?.(".o_field_widget[name]") || null;
      }
      if (!fw) {
        const wrapField = targetEl.closest(".o_wrap_field");
        fw = wrapField?.querySelector?.(".o_field_widget[name]") || null;
      }
    }
    if (fw && ctx.model) {
      const fieldName = (fw.getAttribute("name") || "").trim();
      if (fieldName) {
        return {
          kind: "field",
          model: ctx.model,
          resId: ctx.resId || null,
          field: fieldName,
          el: fw,
        };
      }
    }

    // 3. Form object button
    const objBtn = targetEl.closest('button[type="object"][name], button[name][type="object"]');
    if (objBtn && ctx.model) {
      const methodName = (objBtn.getAttribute("name") || "").trim();
      if (methodName) {
        return {
          kind: "method",
          model: ctx.model,
          resId: ctx.resId || null,
          method: methodName,
          label: cleanButtonLabel(objBtn, methodName),
          el: objBtn,
        };
      }
    }

    // 4. Main List View row cell
    const listRow = targetEl.closest(".o_list_view tr.o_data_row");
    if (listRow && !listRow.closest(".o_field_one2many, .o_field_x2many") && ctx.model) {
      const cell = targetEl.closest("td[name], td[data-name]");
      const fieldName = (cell?.getAttribute("name") || cell?.getAttribute("data-name") || "").trim();
      if (fieldName) {
        const records = Array.isArray(modelRoot?.records) ? modelRoot.records : [];
        let rec = null;
        const rowDataId = listRow.dataset?.id;
        if (rowDataId) {
          rec = records.find((r) => r?.id === rowDataId) || null;
        }
        if (!rec && records.length) {
          const tbody = listRow.closest("tbody");
          const rows = tbody ? Array.from(tbody.querySelectorAll("tr.o_data_row")) : [];
          const idx = rows.indexOf(listRow);
          if (idx >= 0 && records[idx]) rec = records[idx];
        }
        const rowResId = Number(rec?.resId);
        return {
          kind: "field",
          model: ctx.model,
          resId: Number.isInteger(rowResId) && rowResId > 0 ? rowResId : ctx.resId || null,
          field: fieldName,
          el: cell,
        };
      }
    }

    return null;
  }

  function formatPickerLabel(info) {
    if (!info) return "";
    if (info.kind === "line_field") {
      return `${info.model} #${info.resId} . ${info.field} (via ${info.parentField})`;
    }
    if (info.kind === "method") {
      return `Method: ${info.method} (${info.label})`;
    }
    return info.resId
      ? `${info.model} #${info.resId} . ${info.field}`
      : `${info.model} . ${info.field}`;
  }

  function stopElementPicker(cancelled = false) {
    if (!pickerState) return;
    const st = pickerState;
    pickerState = null;

    document.removeEventListener("mousemove", st.onMove, true);
    document.removeEventListener("mousedown", st.onBlock, true);
    document.removeEventListener("pointerdown", st.onBlock, true);
    document.removeEventListener("click", st.onClick, true);
    document.removeEventListener("keydown", st.onKeyDown, true);

    st.overlay?.remove?.();
    st.tip?.remove?.();
    if (document.documentElement?.style) {
      document.documentElement.style.cursor = "";
    }

    if (cancelled) {
      window.dispatchEvent(new CustomEvent(PICK_EVENT, { detail: { cancelled: true } }));
    }
  }

  function startElementPicker() {
    stopElementPicker(false);

    const overlay = document.createElement("div");
    overlay.id = "odoo-qd-picker-overlay";
    overlay.style.cssText =
      "position:fixed;z-index:2147483638;pointer-events:none;border:2px solid #2563eb;background:rgba(37,99,235,0.10);border-radius:4px;display:none;box-sizing:border-box;";

    const tip = document.createElement("div");
    tip.id = "odoo-qd-picker-tip";
    tip.style.cssText =
      "position:fixed;z-index:2147483639;pointer-events:none;background:#18181b;color:#fafafa;border:1px solid #3f3f46;border-radius:5px;padding:3px 8px;font:600 11.5px/1.35 ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,0.4);display:none;";

    const hostRoot = document.documentElement || document.body;
    hostRoot?.appendChild?.(overlay);
    hostRoot?.appendChild?.(tip);
    if (document.documentElement?.style) {
      document.documentElement.style.cursor = "crosshair";
    }

    let lastResolved = null;

    const updateHighlight = (target) => {
      const info = resolveOdooElement(target);
      lastResolved = info;
      if (!info || !info.el || typeof info.el.getBoundingClientRect !== "function") {
        overlay.style.display = "none";
        tip.style.display = "none";
        return;
      }
      const rect = info.el.getBoundingClientRect();
      overlay.style.display = "block";
      overlay.style.left = `${Math.max(0, rect.left - 2)}px`;
      overlay.style.top = `${Math.max(0, rect.top - 2)}px`;
      overlay.style.width = `${Math.max(4, rect.width + 4)}px`;
      overlay.style.height = `${Math.max(4, rect.height + 4)}px`;

      tip.textContent = formatPickerLabel(info);
      tip.style.display = "block";
      const tipTop = rect.top >= 28 ? rect.top - 26 : Math.min(window.innerHeight - 26, rect.bottom + 6);
      const tipLeft = Math.max(6, Math.min(window.innerWidth - 320, rect.left));
      tip.style.top = `${tipTop}px`;
      tip.style.left = `${tipLeft}px`;
    };

    const isInsidePanel = (t) => Boolean(t?.closest?.("#odoo-quickdev-host"));

    const onMove = (e) => {
      updateHighlight(e.target);
    };

    const onBlock = (e) => {
      if (isInsidePanel(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation?.();
    };

    const onClick = (e) => {
      if (isInsidePanel(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation?.();
      const info = resolveOdooElement(e.target) || lastResolved;
      if (!info) return;
      const { el, ...payload } = info;
      stopElementPicker(false);
      window.dispatchEvent(new CustomEvent(PICK_EVENT, { detail: payload }));
    };

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation?.();
        stopElementPicker(true);
      }
    };

    pickerState = { overlay, tip, onMove, onBlock, onClick, onKeyDown };

    document.addEventListener("mousemove", onMove, true);
    document.addEventListener("mousedown", onBlock, true);
    document.addEventListener("pointerdown", onBlock, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKeyDown, true);
  }

  async function handleRequest(detail) {
    const { action, payload = {} } = detail || {};
    switch (action) {
      case "DETECT_ODOO": {
        const ctx = buildContextSync();
        if (ctx.isOdoo) {
          if (!ctx.db || !ctx.serverVersion) {
            await ensureSessionAndVersion();
            return buildContextSync();
          }
          return ctx;
        }
        if (payload.allowRecovery || looksLikeOdooErrorPage()) {
          return await probeRecoveryContext(Boolean(payload.forceResetCache));
        }
        return { isOdoo: false };
      }
      case "GET_CONTEXT":
        if (detectOdooFlag()) {
          await ensureSessionAndVersion();
          return buildContextSync();
        }
        if (payload.allowRecovery || looksLikeOdooErrorPage()) {
          return await probeRecoveryContext(true);
        }
        return { isOdoo: false };
      case "CALL_KW":
        return await callKw(payload);
      case "SOFT_RELOAD":
        return await softReload();
      case "OPEN_RECORD":
        return await openRecord(payload);
      case "SET_DEBUG":
        return setDebug(payload);
      case "START_PICKER":
        startElementPicker();
        return { ok: true };
      case "STOP_PICKER":
        stopElementPicker(false);
        return { ok: true };
      default:
        return { ok: false, error: `Unknown bridge action: ${action}` };
    }
  }

  window.addEventListener(REQ_EVENT, async (ev) => {
    const detail = ev?.detail || {};
    const { reqId } = detail;
    if (!reqId) return;
    let data;
    try {
      data = await handleRequest(detail);
    } catch (err) {
      data = { ok: false, error: err?.message || String(err) };
    }
    window.dispatchEvent(
      new CustomEvent(RES_EVENT, {
        detail: { reqId, data },
      })
    );
  });

  function scheduleContextEmit() {
    if (emitTimer) clearTimeout(emitTimer);
    emitTimer = setTimeout(() => {
      const ctx = buildContextSync();
      window.dispatchEvent(new CustomEvent(CTX_EVENT, { detail: ctx }));
    }, 180);
  }

  // Watch Odoo SPA navigations, pager clicks, list checkboxes, and statusbar actions
  window.addEventListener("popstate", scheduleContextEmit);
  window.addEventListener("hashchange", scheduleContextEmit);
  document.addEventListener(
    "click",
    (ev) => {
      const t = ev.target;
      if (!t || typeof t.closest !== "function") return;
      if (
        t.closest(
          ".o_pager button, .o_data_row, .o_checkbox input, .o_list_record_selector, .o_form_button_save, .o_statusbar_buttons button, .breadcrumb-item, .o_menu_brand, .o_menu_sections"
        )
      ) {
        scheduleContextEmit();
      }
    },
    true
  );

  // Detect history.pushState / replaceState changes (Odoo 18 router uses History API)
  const origPushState = history.pushState;
  const origReplaceState = history.replaceState;
  history.pushState = function (...args) {
    const ret = origPushState.apply(this, args);
    if (window.location.href !== lastPathHref) {
      lastPathHref = window.location.href;
      scheduleContextEmit();
    }
    return ret;
  };
  history.replaceState = function (...args) {
    const ret = origReplaceState.apply(this, args);
    if (window.location.href !== lastPathHref) {
      lastPathHref = window.location.href;
      scheduleContextEmit();
    }
    return ret;
  };

  // Watch late Odoo OWL boot after hard reload (Ctrl+F5)
  function watchLateOdooBoot() {
    if (detectOdooFlag() || looksLikeOdooErrorPage()) return;
    let observer = null;
    let stopTimer = null;
    let settled = false;

    const cleanup = () => {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (stopTimer) {
        clearTimeout(stopTimer);
        stopTimer = null;
      }
      window.removeEventListener("load", checkBoot);
    };

    const checkBoot = async () => {
      if (settled) return;
      if (detectOdooFlag()) {
        settled = true;
        cleanup();
        await ensureSessionAndVersion();
        window.dispatchEvent(new CustomEvent(CTX_EVENT, { detail: buildContextSync() }));
      } else if (looksLikeOdooErrorPage()) {
        settled = true;
        cleanup();
        const recCtx = await probeRecoveryContext(false);
        if (recCtx?.isOdoo) {
          window.dispatchEvent(new CustomEvent(CTX_EVENT, { detail: recCtx }));
        }
      }
    };

    window.addEventListener("load", checkBoot);
    const target = document.documentElement || document.body;
    if (typeof MutationObserver !== "undefined" && target) {
      observer = new MutationObserver(() => {
        checkBoot();
      });
      observer.observe(target, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class"],
      });
    }
    stopTimer = setTimeout(() => {
      settled = true;
      cleanup();
    }, 20000);
  }

  watchLateOdooBoot();
})();
