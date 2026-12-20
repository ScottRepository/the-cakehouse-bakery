export const ADMIN_HTML = `<!DOCTYPE html>
<html lang="en-CA">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CakeHouse Admin | The CakeHouse Bakery</title>
  <meta name="robots" content="noindex, nofollow" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/assets/css/site.css?v=5" />
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="/">
        <img src="/assets/images/logo.jpg" alt="The CakeHouse Bakery logo" />
        <span>
          <span class="brand-name">The CakeHouse</span>
          <span class="brand-sub">Admin Console</span>
        </span>
      </a>
      <div class="header-actions">
        <a href="/" class="btn btn-sm btn-outline">View Site</a>
        <a href="/cdn-cgi/access/logout" class="btn btn-sm">Sign out</a>
      </div>
    </div>
  </header>

  <main>
    <section class="section-tight" style="border-bottom:1px solid var(--border);background:var(--sage-light);">
      <div class="container flex-between">
        <div>
          <div class="eyebrow">CakeHouse Admin • Protected by Cloudflare Access</div>
          <h1 class="mt-1" style="font-size:clamp(2rem,4vw,3rem);">Admin Dashboard</h1>
          <p class="small mt-1">Live CRM inquiries from Cloudflare D1. Connected store and email tools will appear here after setup.</p>
        </div>
        <a href="/cdn-cgi/access/logout" class="btn btn-sm btn-outline">Sign out of Access</a>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="grid grid-3">
          <div class="card"><div class="card-body"><span class="badge badge-blush" style="align-self:flex-start;">Not connected yet</span><h3>New Inquiries (Zoho Mail)</h3><p class="small">Set up after reveal — Zoho Mail inbox &amp; aliases will connect here once email migration is approved.</p></div></div>
          <div class="card"><div class="card-body"><span class="badge badge-blush" style="align-self:flex-start;">Not connected yet</span><h3>Classes &amp; Seats (Shopify)</h3><p class="small">Set up after reveal — dated Shopify class products &amp; seat inventory will link here once Shopify store is chosen.</p></div></div>
          <div class="card"><div class="card-body"><span class="badge badge-blush" style="align-self:flex-start;">Not connected yet</span><h3>Orders &amp; Subscriptions</h3><p class="small">Set up after reveal — Baker’s Boxes and local pickup orders will link here once Shopify is connected.</p></div></div>
          <div class="card"><div class="card-body"><span class="badge badge-blush" style="align-self:flex-start;">Not connected yet</span><h3>Email List (Shopify Messaging)</h3><p class="small">Set up after reveal — monthly campaigns &amp; GOLD segments will connect after Flodesk export and email warm-up.</p></div></div>
          <div class="card"><div class="card-body"><span class="badge badge-blush" style="align-self:flex-start;">Not connected yet</span><h3>Update Website (CMS)</h3><p class="small">Set up after reveal — visual editing for gallery photos, flavours, and prices pending CMS evaluation.</p></div></div>
          <div class="card"><div class="card-body"><span class="badge badge-blush" style="align-self:flex-start;">Not connected yet</span><h3>Shows &amp; QR Codes</h3><p class="small">Set up after reveal — show page &amp; QR generator template pending live launch.</p></div></div>
        </div>

        <div id="gold-rule" class="note mt-4">
          <strong>Proposed GOLD Customer Criteria (for Tam to confirm):</strong> Booked wedding client, <strong>3+ Baker’s Boxes</strong>, <strong>2+ classes</strong>, or <strong>$300+ lifetime spend</strong>. Benefits under consideration: 48h early access to classes &amp; drops, first access to quarterly tasting boxes, anniversary reminder, box #6 surprise, personal win-back, and referral credit.
        </div>

        <div class="mt-4">
          <div class="flex-between">
            <div>
              <h3>Live CRM &amp; Inquiries</h3>
              <p class="tiny">Sorted newest first (<code>created_at DESC, id DESC</code>)</p>
            </div>
            <span id="tam-binding-status" class="badge">Loading...</span>
          </div>
          <div id="tam-metrics" class="grid grid-4 mt-2">
            <div class="pipeline-step"><strong>Total Contacts</strong><span id="m-contacts">0</span></div>
            <div class="pipeline-step"><strong>Wedding Inquiries</strong><span id="m-weddings">0</span></div>
            <div class="pipeline-step"><strong>GOLD Customers</strong><span id="m-gold">0</span></div>
            <div class="pipeline-step"><strong>Marketing Subscribed</strong><span id="m-subs">0</span></div>
          </div>
          <div id="tam-inquiries-wrap" class="table-wrap mt-3">
            <table class="clean">
              <thead>
                <tr><th>Ref</th><th>Who</th><th>Type &amp; Date</th><th>Marketing</th><th>Stage / Status</th></tr>
              </thead>
              <tbody id="tam-inquiries-body">
                <tr><td colspan="5" class="small">Loading inquiries...</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container flex-between">
      <span class="small">The CakeHouse Admin • Cloudflare Access Protected</span>
      <a href="/cdn-cgi/access/logout" class="small">Sign out</a>
    </div>
  </footer>

  <script src="/assets/js/site.js?v=5"></script>
  <script>
    (async function () {
      const badge = document.getElementById("tam-binding-status");
      const tbody = document.getElementById("tam-inquiries-body");
      try {
        const h = await fetch("/api/health").then(r => r.json());
        const parts = [
          "DB: " + (h.bindings?.db ? "connected" : "off"),
          "R2: " + (h.bindings?.uploads ? "connected" : "off"),
          "Email: " + (h.bindings?.email ? "connected" : "off"),
        ];
        badge.textContent = parts.join(" • ");
        if (!h.bindings?.db) {
          badge.classList.add("badge-blush");
          tbody.innerHTML = '<tr><td colspan="5" class="small">Database not connected.</td></tr>';
          return;
        }
        badge.classList.add("badge-sage");
        const data = await fetch("/api/tam/summary").then(r => r.json());
        if (!data.ok) throw new Error(data.error || "Failed to load");
        document.getElementById("m-contacts").textContent = data.counts?.total_contacts ?? 0;
        document.getElementById("m-weddings").textContent = data.counts?.weddingInquiries ?? 0;
        document.getElementById("m-gold").textContent = data.counts?.goldContacts ?? 0;
        document.getElementById("m-subs").textContent = data.counts?.marketing_subscribers ?? 0;

        if (!data.inquiries.length) {
          tbody.innerHTML = '<tr><td colspan="5" class="small">No inquiries yet.</td></tr>';
          return;
        }
        tbody.innerHTML = data.inquiries.map(inq => \`
          <tr>
            <td>#\${inq.id}</td>
            <td><strong>\${inq.first_name || ""} \${inq.last_name || ""}</strong><br><span class="tiny">\${inq.email || ""}</span></td>
            <td><span class="badge">\${inq.inquiry_type}</span><br><span class="tiny">\${inq.event_date || "No date"} \${inq.venue_or_town ? "• " + inq.venue_or_town : ""}</span></td>
            <td>\${inq.email_marketing_consent ? '<span class="badge badge-sage">Subscribed</span>' : '<span class="badge">Service only</span>'}</td>
            <td>
              <select onchange="updateInq(\${inq.id}, this.value)" style="padding:6px;font-size:11px;">
                \${["new", "replied", "follow_up_scheduled", "closed"].map(s => \`<option value="\${s}" \${inq.status === s ? "selected" : ""}>\${s}</option>\`).join("")}
              </select>
            </td>
          </tr>
        \`).join("");
      } catch (e) {
        badge.textContent = "Error loading";
        tbody.innerHTML = '<tr><td colspan="5" class="small">Could not load /api/tam/summary.</td></tr>';
      }
    })();

    async function updateInq(id, status) {
      const res = await fetch("/api/tam/inquiries/" + id, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        alert("Failed to update inquiry #" + id + " (" + res.status + ")");
        return;
      }
      if (window.showToast) window.showToast("Updated inquiry #" + id + " to " + status);
    }
  </script>
</body>
</html>
`;
