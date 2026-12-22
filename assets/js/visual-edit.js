/**
 * The CakeHouse Bakery — Full-Site Visual Edit Mode (?edit=1)
 *
 * Activates ONLY when the user has a valid Cloudflare Access session
 * (verified by GET /api/admin/cms). Supports:
 *  - Inline editing for EVERY text block, heading, button, caption & photo
 *  - Font family & font size controls per element
 *  - Full Version History modal with one-click Restore & Reset to Original
 */
(() => {
  const params = new URLSearchParams(window.location.search);
  if (params.get("edit") !== "1") return;

  const FRIENDLY = {
    hero_headline: "Hero Headline",
    hero_subhead: "Hero Subhead",
    weddings_desc: "Weddings Description",
    weddings_price: "Weddings Price",
    box_desc: "Baker's Box Description",
    box_price: "Baker's Box Price",
    school_desc: "School Description",
    school_price: "School Price",
    flash_sales_title: "Flash Sales Headline",
    flash_sales_copy: "Flash Sales Copy",
    about_headline: "About Headline",
    about_intro: "About Intro",
    about_ch1: "Chapter 1: It all started…",
    about_ch2: "Chapter 2: The leap",
    about_ch3: "Chapter 3: Home in Norwood",
    about_quote_1: "Pull-Quote 1",
    about_quote_2: "Pull-Quote 2",
    about_facts: "Facts Bar",
  };

  function friendlyLabel(key, el) {
    if (FRIENDLY[key]) return FRIENDLY[key];
    if (key.startsWith("style:")) return "Font/Size: " + friendlyLabel(key.slice(6));
    if (key.startsWith("autoimg:") || key.startsWith("img_")) return "Photo";
    if (el) {
      const txt = (el.textContent || "").trim().slice(0, 28);
      return txt ? `${el.tagName.toLowerCase()}: "${txt}…"` : key;
    }
    return key;
  }

  function injectStyles() {
    const st = document.createElement("style");
    st.textContent = `
      body.ve-active { padding-top: 64px !important; }
      .ve-bar { position: fixed; top: 0; left: 0; right: 0; z-index: 9999; background: #1a1a1a; color: #fff; padding: 8px 14px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; font: 500 12.5px/1.3 Montserrat, sans-serif; box-shadow: 0 4px 18px rgba(0,0,0,0.25); }
      .ve-bar-left, .ve-bar-tools, .ve-bar-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
      .ve-badge { background: #4a5e4d; color: #fff; padding: 4px 8px; font-size: 10px; letter-spacing: .12em; text-transform: uppercase; font-weight: 700; }
      .ve-status { color: #e6d8d7; font-size: 11.5px; max-width: 240px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .ve-select { background: #2c2c2c; color: #fff; border: 1px solid rgba(255,255,255,0.25); padding: 5px 7px; font: 500 11px/1.2 Montserrat, sans-serif; border-radius: 2px; }
      .ve-btn { border: 1px solid rgba(255,255,255,0.28); background: transparent; color: #fff; padding: 6px 10px; font: 600 10.5px/1 Montserrat, sans-serif; letter-spacing: .07em; text-transform: uppercase; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; }
      .ve-btn:hover { background: rgba(255,255,255,0.12); }
      .ve-btn-sage { background: #4a5e4d; border-color: #4a5e4d; }
      .ve-btn-sage:hover { background: #3b4d3e; }
      .ve-editable { outline: 1px dashed rgba(74,94,77,0.5); outline-offset: 2px; cursor: text; border-radius: 2px; transition: outline-color .15s; }
      .ve-editable:hover, .ve-editable:focus { outline: 2px solid #4a5e4d; background: rgba(230,216,215,0.14); }
      .ve-img-wrap { position: relative; }
      .ve-img-btn { position: absolute; top: 10px; right: 10px; z-index: 25; background: rgba(26,26,26,0.9); color: #fff; border: 1px solid rgba(255,255,255,0.45); padding: 7px 10px; font: 600 10.5px/1 Montserrat, sans-serif; letter-spacing: .08em; text-transform: uppercase; cursor: pointer; border-radius: 2px; }
      .ve-img-btn:hover { background: #4a5e4d; }
      .ve-modal-bg { position: fixed; inset: 0; z-index: 10000; background: rgba(0,0,0,0.62); display: flex; align-items: center; justify-content: center; padding: 16px; }
      .ve-modal { background: #fff; color: #1a1a1a; max-width: 720px; width: 100%; max-height: 88vh; overflow-y: auto; padding: 22px; border: 1px solid #e6e0da; font-family: Montserrat, sans-serif; }
      .ve-media-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 10px; margin-top: 12px; }
      .ve-media-item { border: 1px solid #e6e0da; padding: 4px; cursor: pointer; background: #faf7f5; text-align: left; }
      .ve-media-item:hover { border-color: #4a5e4d; }
      .ve-media-item img { width: 100%; height: 80px; object-fit: cover; display: block; }
      .ve-ver-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #ece7e3; font-size: 12px; }
      @media (max-width: 900px) {
        body.ve-active { padding-top: 118px !important; }
        .ve-bar { padding: 8px 10px; }
      }
    `;
    document.head.appendChild(st);

    const gf = document.createElement("link");
    gf.rel = "stylesheet";
    gf.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Lora:ital,wght@0,400;0,600;1,400&family=Playfair+Display:ital,wght@0,400;0,600;1,400&display=swap";
    document.head.appendChild(gf);
  }

  function compressImage(file, maxW = 1400) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Compression failed"))), "image/jpeg", 0.84);
      };
      img.onerror = () => reject(new Error("Invalid image"));
      img.src = url;
    });
  }

  async function init() {
    const authRes = await fetch("/api/admin/cms").catch(() => null);
    if (!authRes || !authRes.ok) {
      window.showToast?.("Sign in at /admin first to use Visual Edit Mode.");
      return;
    }
    let cmsData = await authRes.json().catch(() => null);
    if (!cmsData?.ok) return;

    injectStyles();
    document.body.classList.add("ve-active");

    const dirty = new Map();
    const styleState = new Map();
    (cmsData.items || []).forEach((it) => {
      if (it.key?.startsWith("style:")) {
        try { styleState.set(it.key.slice(6), JSON.parse(it.draft_value || it.value || "{}")); } catch {}
      }
    });

    let activeEl = null;
    let activeKey = null;

    const bar = document.createElement("div");
    bar.className = "ve-bar";
    const exitUrl = new URL(window.location.href);
    exitUrl.searchParams.delete("edit");
    const pages = [
      ["/", "Home"],
      ["/weddings/", "Weddings"],
      ["/shop/", "The Bakery / Shop"],
      ["/bakers-box/", "Baker's Box"],
      ["/custom-cakes/", "Custom Cakes"],
      ["/classes/", "School & Recipes"],
      ["/shows/", "Shows & Events"],
      ["/about-tam/", "About Tammy"],
      ["/contact/", "Contact"],
      ["/links/", "Instagram Links"],
    ];
    const curPath = window.location.pathname.endsWith("/") ? window.location.pathname : window.location.pathname + "/";
    const pageOpts = pages
      .map(([p, lbl]) => `<option value="${p}"${curPath === p ? " selected" : ""}>${lbl}</option>`)
      .join("");
    bar.innerHTML = `
      <div class="ve-bar-left">
        <span class="ve-badge">Visual Edit Mode</span>
        <select id="ve-page-nav" class="ve-select" title="Switch page in Visual Edit Mode">${pageOpts}</select>
        <span class="ve-status" id="ve-status">Click any text or photo on the page to edit</span>
      </div>
      <div class="ve-bar-tools">
        <select id="ve-font" class="ve-select" title="Font family for selected text" disabled>
          <option value="">Font: Default</option>
          <option value="Cormorant Garamond">Cormorant Garamond (Serif)</option>
          <option value="Playfair Display">Playfair Display (Classic)</option>
          <option value="Lora">Lora (Warm Serif)</option>
          <option value="Montserrat">Montserrat (Sans)</option>
          <option value="Inter">Inter (Modern)</option>
        </select>
        <select id="ve-size" class="ve-select" title="Font size for selected text" disabled>
          <option value="">Size: Default</option>
          <option value="12px">12px</option>
          <option value="14px">14px</option>
          <option value="16px">16px</option>
          <option value="18px">18px</option>
          <option value="20px">20px</option>
          <option value="24px">24px</option>
          <option value="28px">28px</option>
          <option value="34px">34px</option>
          <option value="42px">42px</option>
          <option value="52px">52px</option>
          <option value="64px">64px</option>
        </select>
      </div>
      <div class="ve-bar-actions">
        <button type="button" class="ve-btn" id="ve-save-draft">Save Draft</button>
        <button type="button" class="ve-btn ve-btn-sage" id="ve-publish">Publish Live</button>
        <button type="button" class="ve-btn" id="ve-history">History (${(cmsData.versions || []).length})</button>
        <a class="ve-btn" href="/admin">Admin</a>
        <a class="ve-btn" href="${exitUrl.pathname + exitUrl.search}">Exit</a>
      </div>
    `;
    document.body.prepend(bar);

    const statusEl = document.getElementById("ve-status");
    const pageNavSel = document.getElementById("ve-page-nav");
    const fontSel = document.getElementById("ve-font");
    const sizeSel = document.getElementById("ve-size");
    const historyBtn = document.getElementById("ve-history");

    function navigateEdit(targetPath) {
      if (dirty.size && !confirm("You have unsaved changes on this page. Switch pages without saving?")) {
        if (pageNavSel) pageNavSel.value = curPath;
        return;
      }
      const u = new URL(targetPath, window.location.origin);
      u.searchParams.set("edit", "1");
      window.location.href = u.pathname + u.search + u.hash;
    }

    pageNavSel?.addEventListener("change", () => navigateEdit(pageNavSel.value));

    // Keep ?edit=1 when clicking top nav / mobile nav links
    document.querySelectorAll("header nav a[href^='/'], #mobile-nav a[href^='/']").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        navigateEdit(a.getAttribute("href"));
      });
    });

    function updateStatus(msg) {
      if (msg) { statusEl.textContent = msg; return; }
      statusEl.textContent = dirty.size
        ? `${dirty.size} unsaved change${dirty.size === 1 ? "" : "s"}`
        : "Click any text or photo on the page to edit";
    }

    function selectElement(el, key) {
      activeEl = el;
      activeKey = key;
      fontSel.disabled = false;
      sizeSel.disabled = false;
      const cur = styleState.get(key) || {};
      fontSel.value = cur.fontFamily || "";
      sizeSel.value = cur.fontSize || "";
      statusEl.textContent = `Editing: ${friendlyLabel(key, el)}`;
    }

    function applyTypography() {
      if (!activeEl || !activeKey) return;
      const ff = fontSel.value;
      const fs = sizeSel.value;
      activeEl.style.fontFamily = ff ? `'${ff}', sans-serif` : "";
      activeEl.style.fontSize = fs || "";
      const payload = { fontFamily: ff, fontSize: fs };
      styleState.set(activeKey, payload);
      dirty.set(`style:${activeKey}`, JSON.stringify(payload));
      updateStatus();
    }
    fontSel.addEventListener("change", applyTypography);
    sizeSel.addEventListener("change", applyTypography);

    // Wire ALL text elements (explicit + auto-discovered)
    document.querySelectorAll("[data-cms-key], [data-cms-auto]").forEach((el) => {
      const key = el.getAttribute("data-cms-key") || el.getAttribute("data-cms-auto");
      if (!key) return;
      el.classList.add("ve-editable");
      el.setAttribute("contenteditable", "true");
      el.setAttribute("title", `Click to edit ${friendlyLabel(key, el)}`);
      el.addEventListener("focus", () => selectElement(el, key));
      el.addEventListener("click", (e) => {
        if (el.tagName === "A" || el.tagName === "BUTTON" || el.closest("a, button")) {
          e.preventDefault();
        }
        e.stopPropagation();
        selectElement(el, key);
      });
      el.addEventListener("input", () => {
        const txt = (el.textContent || "").trim();
        if (txt) dirty.set(key, txt);
        updateStatus();
      });
    });

    // Wire ALL content images (explicit + auto-discovered)
    document.querySelectorAll("[data-cms-img], [data-cms-auto-img]").forEach((img) => {
      const key = img.getAttribute("data-cms-img") || img.getAttribute("data-cms-auto-img");
      if (!key) return;
      const parent = img.parentElement;
      if (parent && getComputedStyle(parent).position === "static") {
        parent.classList.add("ve-img-wrap");
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ve-img-btn";
      btn.textContent = "Change Photo";
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openPhotoPicker(img, key);
      });
      (parent || img).appendChild(btn);
    });

    async function saveAll(action) {
      if (!dirty.size) { updateStatus("No changes to save yet."); return; }
      updateStatus(action === "publish" ? "Publishing changes..." : "Saving draft...");
      let saved = 0;
      for (const [key, value] of dirty.entries()) {
        const r = await fetch("/api/admin/cms", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ key, value, action }),
        }).then((x) => x.json()).catch(() => null);
        if (r?.ok) saved++;
      }
      if (saved === dirty.size) {
        dirty.clear();
        cmsData = await fetch("/api/admin/cms").then((x) => x.json()).catch(() => cmsData);
        historyBtn.textContent = `History (${(cmsData?.versions || []).length})`;
        updateStatus(action === "publish" ? "Published live! Version saved." : "Draft saved to version history.");
      } else {
        updateStatus(`Saved ${saved} of ${dirty.size} changes — please retry.`);
      }
    }

    document.getElementById("ve-save-draft")?.addEventListener("click", () => saveAll("draft"));
    document.getElementById("ve-publish")?.addEventListener("click", () => saveAll("publish"));
    historyBtn?.addEventListener("click", openHistoryModal);

    async function openHistoryModal() {
      cmsData = await fetch("/api/admin/cms").then((x) => x.json()).catch(() => cmsData);
      const versions = cmsData?.versions || [];
      const bg = document.createElement("div");
      bg.className = "ve-modal-bg";
      const rowsHtml = versions.length
        ? versions.map((v) => `
            <div class="ve-ver-row">
              <div style="min-width:0;flex:1;">
                <div><strong>${friendlyLabel(v.content_key)}</strong> <span style="font-size:10px;padding:2px 6px;background:#f0ece8;text-transform:uppercase;">${v.status}</span></div>
                <div style="color:#666;font-size:11px;margin-top:2px;">${v.created_at} • ${v.edited_by || ""}</div>
                <div style="color:#333;font-size:11.5px;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${String(v.value).replace(/</g, "&lt;").slice(0, 120)}</div>
              </div>
              <button type="button" class="ve-btn ve-btn-sage" data-restore-id="${v.id}" data-restore-key="${v.content_key}">Restore</button>
            </div>
          `).join("")
        : `<p style="font-size:13px;color:#666;margin-top:12px;">No saved versions yet. Every Save Draft or Publish Live creates a restore point here.</p>`;

      bg.innerHTML = `
        <div class="ve-modal">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid #ece7e3;padding-bottom:10px;">
            <div>
              <strong style="font-size:16px;">Version History &amp; Restore</strong>
              <div style="font-size:11.5px;color:#666;">Restore any previous draft or published version, or reset the selected element to its original default.</div>
            </div>
            <button type="button" id="ve-h-close" style="border:1px solid #ccc;background:#fff;padding:5px 10px;cursor:pointer;">Close</button>
          </div>
          ${activeKey ? `<div style="margin-top:12px;padding:10px;background:#faf7f5;border:1px solid #e6e0da;display:flex;justify-content:space-between;align-items:center;gap:10px;"><span style="font-size:12px;">Selected: <strong>${friendlyLabel(activeKey, activeEl)}</strong></span><button type="button" id="ve-reset-sel" class="ve-btn" style="color:#1a1a1a;border-color:#999;">Reset Selected to Original</button></div>` : ""}
          <div style="margin-top:10px;">${rowsHtml}</div>
        </div>
      `;
      document.body.appendChild(bg);
      bg.querySelector("#ve-h-close").addEventListener("click", () => bg.remove());
      bg.addEventListener("click", (e) => { if (e.target === bg) bg.remove(); });

      bg.querySelector("#ve-reset-sel")?.addEventListener("click", async () => {
        await fetch("/api/admin/cms", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: activeKey, action: "reset" }) });
        await fetch("/api/admin/cms", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: `style:${activeKey}`, action: "reset" }) });
        window.location.reload();
      });

      bg.querySelectorAll("[data-restore-id]").forEach((b) => {
        b.addEventListener("click", async () => {
          b.disabled = true;
          b.textContent = "Restoring...";
          const r = await fetch("/api/admin/cms", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ key: b.getAttribute("data-restore-key"), action: "restore", version_id: Number(b.getAttribute("data-restore-id")) }),
          }).then((x) => x.json()).catch(() => null);
          if (r?.ok) window.location.reload();
          else { b.disabled = false; b.textContent = "Restore"; }
        });
      });
    }

    async function openPhotoPicker(imgEl, key) {
      const bg = document.createElement("div");
      bg.className = "ve-modal-bg";
      bg.innerHTML = `
        <div class="ve-modal">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
            <strong style="font-size:15px;">Change ${friendlyLabel(key)}</strong>
            <button type="button" id="ve-m-close" style="border:1px solid #ccc;background:#fff;padding:4px 10px;cursor:pointer;">Close</button>
          </div>
          <div style="margin-top:14px;padding:12px;border:1px solid #e6e0da;background:#faf7f5;">
            <label style="display:block;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;margin-bottom:6px;">Upload from Phone or Computer</label>
            <input type="file" id="ve-m-file" accept="image/jpeg,image/png,image/webp" style="width:100%;" />
            <input type="text" id="ve-m-alt" placeholder="Short description (alt text)" value="${(imgEl.alt || "").replace(/"/g, "&quot;")}" style="width:100%;margin-top:8px;padding:8px;border:1px solid #d5cec7;" />
            <button type="button" id="ve-m-upload" class="ve-btn ve-btn-sage" style="margin-top:8px;">Upload &amp; Use Photo</button>
            <span id="ve-m-msg" style="font-size:12px;margin-left:8px;color:#4a5e4d;"></span>
          </div>
          <div style="margin-top:16px;">
            <strong style="font-size:11px;text-transform:uppercase;letter-spacing:.08em;">Or Pick from Uploaded Library</strong>
            <div id="ve-m-grid" class="ve-media-grid"><span style="font-size:12px;color:#666;">Loading photos...</span></div>
          </div>
        </div>
      `;
      document.body.appendChild(bg);
      bg.querySelector("#ve-m-close").addEventListener("click", () => bg.remove());
      bg.addEventListener("click", (e) => { if (e.target === bg) bg.remove(); });

      const applyUrl = (url) => {
        imgEl.src = url;
        dirty.set(key, url);
        updateStatus();
        bg.remove();
      };

      bg.querySelector("#ve-m-upload").addEventListener("click", async () => {
        const file = bg.querySelector("#ve-m-file").files?.[0];
        const alt = bg.querySelector("#ve-m-alt").value.trim() || "The CakeHouse Bakery photo";
        const msg = bg.querySelector("#ve-m-msg");
        if (!file) { msg.textContent = "Choose a photo first."; return; }
        msg.textContent = "Compressing & uploading...";
        try {
          const blob = await compressImage(file);
          const fd = new FormData();
          fd.append("file", blob, (file.name || "photo").replace(/\.[^.]+$/, "") + ".jpg");
          fd.append("alt_text", alt);
          const r = await fetch("/api/admin/media", { method: "POST", body: fd }).then((x) => x.json());
          if (!r?.ok) { msg.textContent = r?.error || "Upload failed"; return; }
          applyUrl(r.url);
        } catch (err) {
          msg.textContent = err?.message || "Upload error";
        }
      });

      const grid = bg.querySelector("#ve-m-grid");
      const mRes = await fetch("/api/admin/media").then((x) => x.json()).catch(() => null);
      const items = mRes?.items || [];
      if (!items.length) {
        grid.innerHTML = '<span style="font-size:12px;color:#666;">No uploaded photos in library yet.</span>';
      } else {
        grid.innerHTML = items.map((m) => `<button type="button" class="ve-media-item" data-url="${m.url}"><img src="${m.url}" alt="" /><div style="font-size:10px;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${m.alt_text || m.filename}</div></button>`).join("");
        grid.querySelectorAll("[data-url]").forEach((b) => {
          b.addEventListener("click", () => applyUrl(b.getAttribute("data-url")));
        });
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
