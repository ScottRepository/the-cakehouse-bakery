/**
 * The CakeHouse Bakery — Inline Visual Edit Mode (?edit=1)
 *
 * Activates ONLY when the user has a valid Cloudflare Access session
 * (verified by GET /api/admin/cms). All saves go through /api/admin/cms
 * and /api/admin/media, which enforce Cloudflare Access JWT validation.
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
    img_panel_weddings: "Weddings Panel Photo",
    img_panel_box: "Baker's Box Panel Photo",
    img_panel_school: "School Panel Photo",
    img_brookie: "Flash Sales / Brookie Photo",
    img_tammy_portrait: "Tammy Portrait",
    img_box_hero: "Baker's Box Hero Photo",
    img_school_hero: "School Classes Photo",
    img_recipes_hero: "School Recipes Photo",
  };

  function injectStyles() {
    const st = document.createElement("style");
    st.textContent = `
      body.ve-active { padding-top: 56px !important; }
      .ve-bar { position: fixed; top: 0; left: 0; right: 0; z-index: 9999; background: #1a1a1a; color: #fff; padding: 8px 16px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; font: 500 13px/1.3 Montserrat, sans-serif; box-shadow: 0 4px 18px rgba(0,0,0,0.22); }
      .ve-bar-left { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
      .ve-badge { background: #4a5e4d; color: #fff; padding: 3px 9px; font-size: 10px; letter-spacing: .12em; text-transform: uppercase; font-weight: 700; }
      .ve-status { color: #e6d8d7; font-size: 12px; }
      .ve-bar-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .ve-btn { border: 1px solid rgba(255,255,255,0.28); background: transparent; color: #fff; padding: 6px 12px; font: 600 11px/1 Montserrat, sans-serif; letter-spacing: .08em; text-transform: uppercase; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; }
      .ve-btn:hover { background: rgba(255,255,255,0.12); }
      .ve-btn-sage { background: #4a5e4d; border-color: #4a5e4d; }
      .ve-btn-sage:hover { background: #3b4d3e; }
      [data-cms-key].ve-editable { outline: 1.5px dashed rgba(74,94,77,0.65); outline-offset: 3px; cursor: text; border-radius: 2px; transition: outline-color .15s; }
      [data-cms-key].ve-editable:hover, [data-cms-key].ve-editable:focus { outline: 2px solid #4a5e4d; background: rgba(230,216,215,0.14); }
      .ve-img-wrap { position: relative; }
      .ve-img-btn { position: absolute; top: 10px; right: 10px; z-index: 25; background: rgba(26,26,26,0.9); color: #fff; border: 1px solid rgba(255,255,255,0.45); padding: 7px 11px; font: 600 11px/1 Montserrat, sans-serif; letter-spacing: .08em; text-transform: uppercase; cursor: pointer; border-radius: 2px; }
      .ve-img-btn:hover { background: #4a5e4d; }
      .ve-modal-bg { position: fixed; inset: 0; z-index: 10000; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; padding: 16px; }
      .ve-modal { background: #fff; color: #1a1a1a; max-width: 640px; width: 100%; max-height: 88vh; overflow-y: auto; padding: 22px; border: 1px solid #e6e0da; font-family: Montserrat, sans-serif; }
      .ve-media-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 10px; margin-top: 12px; }
      .ve-media-item { border: 1px solid #e6e0da; padding: 4px; cursor: pointer; background: #faf7f5; text-align: left; }
      .ve-media-item:hover { border-color: #4a5e4d; }
      .ve-media-item img { width: 100%; height: 80px; object-fit: cover; display: block; }
      @media (max-width: 700px) {
        body.ve-active { padding-top: 94px !important; }
        .ve-bar { padding: 8px 10px; }
        .ve-btn { padding: 6px 8px; font-size: 10px; }
      }
    `;
    document.head.appendChild(st);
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
    const cmsData = await authRes.json().catch(() => null);
    if (!cmsData?.ok) return;

    injectStyles();
    document.body.classList.add("ve-active");

    const dirty = new Map();
    let latestVersion = (cmsData.versions || [])[0] || null;

    const bar = document.createElement("div");
    bar.className = "ve-bar";
    const exitUrl = new URL(window.location.href);
    exitUrl.searchParams.delete("edit");
    bar.innerHTML = `
      <div class="ve-bar-left">
        <span class="ve-badge">Visual Edit Mode</span>
        <span class="ve-status" id="ve-status">Click any highlighted text or photo to edit</span>
      </div>
      <div class="ve-bar-actions">
        <button type="button" class="ve-btn" id="ve-save-draft">Save Draft</button>
        <button type="button" class="ve-btn ve-btn-sage" id="ve-publish">Publish Live</button>
        <button type="button" class="ve-btn" id="ve-undo"${latestVersion ? "" : " disabled style='opacity:.45;cursor:default;'"}>Undo Last</button>
        <a class="ve-btn" href="/admin">Admin</a>
        <a class="ve-btn" href="${exitUrl.pathname + exitUrl.search}">Exit</a>
      </div>
    `;
    document.body.prepend(bar);

    const statusEl = document.getElementById("ve-status");
    function updateStatus(msg) {
      if (msg) {
        statusEl.textContent = msg;
        return;
      }
      statusEl.textContent = dirty.size
        ? `${dirty.size} unsaved change${dirty.size === 1 ? "" : "s"}`
        : "Click any highlighted text or photo to edit";
    }

    // Wire text elements
    document.querySelectorAll("[data-cms-key]").forEach((el) => {
      const key = el.getAttribute("data-cms-key");
      if (!key) return;
      el.classList.add("ve-editable");
      el.setAttribute("contenteditable", "true");
      el.setAttribute("title", `Click to edit ${FRIENDLY[key] || key}`);
      el.addEventListener("focus", () => {
        statusEl.textContent = `Editing: ${FRIENDLY[key] || key}`;
      });
      el.addEventListener("input", () => {
        const txt = (el.textContent || "").trim();
        if (txt) dirty.set(key, txt);
        updateStatus();
      });
      // Prevent accidental navigation if inside an <a>
      el.addEventListener("click", (e) => e.stopPropagation());
    });

    // Wire image elements
    document.querySelectorAll("[data-cms-img]").forEach((img) => {
      const key = img.getAttribute("data-cms-img");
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
      if (!dirty.size) {
        updateStatus("No changes to save yet.");
        return;
      }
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
        const refreshed = await fetch("/api/admin/cms").then((x) => x.json()).catch(() => null);
        latestVersion = (refreshed?.versions || [])[0] || latestVersion;
        document.getElementById("ve-undo")?.removeAttribute("disabled");
        updateStatus(action === "publish" ? "Published live!" : "Draft saved (only visible in preview/edit).");
      } else {
        updateStatus(`Saved ${saved} of ${dirty.size} changes — please retry.`);
      }
    }

    document.getElementById("ve-save-draft")?.addEventListener("click", () => saveAll("draft"));
    document.getElementById("ve-publish")?.addEventListener("click", () => saveAll("publish"));
    document.getElementById("ve-undo")?.addEventListener("click", async () => {
      if (!latestVersion) return;
      updateStatus("Restoring previous version...");
      const r = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key: latestVersion.content_key, action: "restore", version_id: latestVersion.id }),
      }).then((x) => x.json()).catch(() => null);
      if (r?.ok) {
        window.location.reload();
      } else {
        updateStatus("Could not restore version.");
      }
    });

    async function openPhotoPicker(imgEl, key) {
      const bg = document.createElement("div");
      bg.className = "ve-modal-bg";
      bg.innerHTML = `
        <div class="ve-modal">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
            <strong style="font-size:15px;">Change ${FRIENDLY[key] || "Photo"}</strong>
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
