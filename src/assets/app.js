/* Khung trang, đăng nhập, hàm dùng chung */
(function () {
  const DB = window.DB;
  const KEY = "sx_user";

  const fmt = (n) => (n == null ? "—" : Number(n).toLocaleString("vi-VN"));
  const qtyU = (n, unit) => `${fmt(n)} ${unit || ""}`.trim();
  // số gọn cho ô bảng: 30 k, 1,2 tr
  const short = (n) => (n == null ? "—" : n >= 1e6 ? (Math.round(n / 1e5) / 10).toLocaleString("vi-VN") + " tr" : n >= 1000 ? Math.round(n / 1000).toLocaleString("vi-VN") + " k" : String(n));
  const title = (o) => o.ma || o.id;
  const p2 = (n) => String(n).padStart(2, "0");
  const date = (x) => `${p2(x.getDate())}/${p2(x.getMonth() + 1)}`;
  const dateY = (x) => `${date(x)}/${x.getFullYear()}`;
  const time = (x) => x.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const qs = (k) => new URLSearchParams(location.hash.split("?")[1] || "").get(k);
  // Line (cỡ) và Màu của lệnh thành hai nhãn riêng; lệnh cũ chỉ có "quy cách" thì hiện nguyên
  const spec = (o) => o.size || o.mau
    ? [o.size && `<span class="tag" title="Line">${esc(o.size)}</span>`, o.mau && `<span class="tag tag-m" title="Màu">${esc(o.mau)}</span>`].filter(Boolean).join("")
    : o.quyCach ? `<span class="tag">${esc(o.quyCach)}</span>` : "";
  const specTxt = (o) => [o.size, o.mau].filter(Boolean).join(" · ") || o.quyCach || "";
  const iso = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;

  function user() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (!s) return null;
      const f = DB.USERS.find((x) => x.username === s.username);
      if (!f) return null;
      const { password, ...safe } = f;
      return safe;
    } catch (e) { return null; }
  }
  function login(u, p) {
    const f = DB.USERS.find((x) => x.username === u.trim().toLowerCase() && x.password === p);
    if (!f) return false;
    localStorage.setItem(KEY, JSON.stringify({ username: f.username }));
    return true;
  }
  function logout() { localStorage.removeItem(KEY); location.href = "index.html"; }
  const home = (u) => (u.role === "dept" ? "input.html" : "orders.html");

  const can = {
    editOrder: (u) => ["admin", "marketing"].includes(u.role),
    estimate: (u) => ["admin", "manager", "dept"].includes(u.role),
    confirm: (u) => ["admin", "manager"].includes(u.role),
    input: (u) => ["admin", "dept", "manager"].includes(u.role),
    users: (u) => u.role === "admin",
    settings: (u) => ["admin", "manager"].includes(u.role),
    audit: (u) => ["admin", "manager"].includes(u.role),
    viewDept: (u, id) => u.role !== "dept" || u.dept === id || (u.canView || []).includes(id),
  };

  const I = {
    dash: '<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>',
    orders: '<path d="M4 4h16v4H4zM4 10h16v4H4zM4 16h10v4H4z"/>',
    plan: '<path d="M8 2v4M16 2v4M3 9h18M5 5h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2zM8 14l2 2 5-5"/>',
    input: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 113 3L7 19l-4 1 1-4z"/>',
    dept: '<path d="M3 21V9l6 4V9l6 4V5h6v16zM7 17h2M13 17h2M17 17h2"/>',
    audit: '<path d="M12 8v4l3 2M3 12a9 9 0 109-9 9 9 0 00-7 3.4M3 4v4h4"/>',
    users: '<path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM22 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8"/>',
    cog: '<path d="M12 15a3 3 0 100-6 3 3 0 000 6z"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
    logo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    out: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    reset: '<path d="M3 12a9 9 0 109-9 9 9 0 00-7 3.4M3 4v4h4"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>',
    tv: '<path d="M3 5h18v12H3zM8 21h8M12 17v4"/>',
    hist: '<path d="M4 4h16v16H4zM4 9h16M9 9v11M13 13h4M13 16h4"/>',
    link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  };
  const icon = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

  // tab: nhãn ngắn trên thanh dưới điện thoại
  const NAV = [
    { href: "orders.html", label: "Toàn cảnh đơn hàng", tab: "Toàn cảnh", ic: "orders", show: () => true, g: "sx" },
    { href: "tv.html", label: "Bảng điều hành", tab: "Điều hành", ic: "tv", show: (u) => u.role !== "dept", g: "sx" },
    { href: "dashboard.html", label: "Hôm nay của xưởng", tab: "Hôm nay", ic: "dash", show: (u) => u.role !== "dept", g: "sx" },
    { href: "history.html", label: "Lịch sử đặt hàng", tab: "Lịch sử ĐH", ic: "hist", show: (u) => u.role !== "dept", g: "sx" },
    { href: "input.html", label: "Nhập sản lượng", tab: "Nhập", ic: "input", show: (u) => can.input(u), first: (u) => u.role === "dept", g: "sx" },
    { href: "plan.html", label: "Lập kế hoạch", tab: "Kế hoạch", ic: "plan", show: (u) => can.estimate(u), g: "sx" },
    { href: "departments.html", label: "Theo công đoạn", tab: "Công đoạn", ic: "dept", show: () => true, g: "sx" },
    { href: "guide.html", label: "Hướng dẫn thử", tab: "Hướng dẫn", ic: "help", show: () => true, g: "ht" },
    { href: "settings.html", label: "Cài đặt", tab: "Cài đặt", ic: "cog", show: (u) => can.settings(u), g: "ht" },
    { href: "users.html", label: "Tài khoản", tab: "Tài khoản", ic: "users", show: (u) => can.users(u), g: "ht" },
    { href: "audit.html", label: "Lịch sử sửa", tab: "Lịch sử", ic: "audit", show: (u) => can.audit(u), g: "ht" },
    { href: "logos.html", label: "Mẫu logo", tab: "Logo", ic: "logo", show: (u) => u.role === "admin", g: "ht" },
  ];

  const MARK = `<svg viewBox="0 0 32 32" class="mark" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#2B59FF"/><path d="M8 20.5h4.5l3-9h3.5l2.5 5H24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><circle cx="8" cy="20.5" r="2.2" fill="#fff"/><circle cx="15.5" cy="11.5" r="2.2" fill="#fff"/><circle cx="24" cy="16.5" r="2.6" fill="#fff"/></svg>`;
  const BRAND = "Sổ Tiến Độ";

  function pendingFor(u) {
    // số việc đang chờ người này — hiện chấm đỏ trên menu
    const pend = {};
    if (u.role === "dept") {
      pend["input.html"] = DB.ORDERS.filter((o) => needsEntry(o, u.dept)).length;
      pend["plan.html"] = DB.ORDERS.filter((o) => o.preState && o.route.includes(u.dept) && o.plan[o.route.indexOf(u.dept)].estimate == null).length;
    }
    if (can.confirm(u)) pend["plan.html"] = DB.ORDERS.filter((o) => o.preState === "confirming").length;
    return pend;
  }


  // Ô ngày kiểu Việt Nam: gõ ngày/tháng/năm, ô gốc (yyyy-mm-dd) vẫn giữ giá trị cho code dùng
  const VD = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  function vnDate(root) {
    (root || document).querySelectorAll('input[type="date"]:not([data-vn])').forEach((el) => {
      el.dataset.vn = "1";
      const w = document.createElement("span"); w.className = "dvn";
      el.parentNode.insertBefore(w, el);
      const t = document.createElement("input");
      t.type = "text"; t.inputMode = "numeric"; t.placeholder = "dd/mm/yyyy"; t.autocomplete = "off"; t.maxLength = 10; t.className = "dvn-t";
      t.setAttribute("aria-label", ((el.closest("label") && el.closest("label").firstChild.textContent) || "Ngày").replace("*", "").trim() + " (ngày/tháng/năm)");
      const b = document.createElement("button"); b.type = "button"; b.className = "dvn-cal"; b.title = "Chọn trên lịch"; b.setAttribute("aria-label", "Chọn ngày trên lịch");
      b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
      w.append(t, el, b);
      const show = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ""); return m ? `${m[3]}/${m[2]}/${m[1]}` : ""; };
      Object.defineProperty(el, "value", { configurable: true, get() { return VD.get.call(el); }, set(v) { VD.set.call(el, v); t.value = show(v); t.classList.remove("dvn-bad"); } });
      t.value = show(VD.get.call(el));
      let own = false;
      const fire = () => { own = true; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); own = false; };
      const sync = () => { if (!own) { t.value = show(VD.get.call(el)); t.classList.remove("dvn-bad"); } };
      el.addEventListener("input", sync); el.addEventListener("change", sync);
      el.addEventListener("focus", () => t.focus());
      t.addEventListener("input", () => {
        const d = t.value.replace(/\D/g, "").slice(0, 8);
        t.value = d.length > 4 ? `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
        let iso = "";
        if (d.length === 8) {
          const dd = +d.slice(0, 2), mm = +d.slice(2, 4), yy = +d.slice(4), x = new Date(yy, mm - 1, dd);
          if (yy > 1900 && x.getFullYear() === yy && x.getMonth() === mm - 1 && x.getDate() === dd) iso = `${yy}-${d.slice(2, 4)}-${d.slice(0, 2)}`;
        }
        t.classList.toggle("dvn-bad", d.length === 8 && !iso);
        if (iso !== VD.get.call(el)) { VD.set.call(el, iso); fire(); }
      });
      b.onclick = () => { try { el.showPicker(); } catch (e) { t.focus(); } };
      const dis = () => { t.disabled = b.disabled = el.disabled; };
      new MutationObserver(dis).observe(el, { attributes: true, attributeFilter: ["disabled"] }); dis();
    });
  }


  // Bản demo: một người phải đóng nhiều vai. Thanh này chỉ ra ai làm gì tiếp theo, bấm là đổi đúng vai, mở đúng trang.
  function nextStep() {
    const userOf = (f) => DB.USERS.find(f);
    const focus = qs("id") || qs("edit");
    const live = DB.ORDERS.filter((o) => o.status !== "done");
    const ord = [...live].sort((a, b) => (b.id === focus) - (a.id === focus) || a.seq - b.seq);
    for (const o of ord) {
      if (o.preState === "new" || o.preState === "estimating") {
        const i = o.plan.findIndex((p) => p.estimate == null); if (i < 0) continue;
        const d = DB.dept(o.route[i]), left = o.plan.filter((p) => p.estimate == null).length;
        return { step: "Bước 2 · Các công đoạn ước tính", who: userOf((x) => x.role === "dept" && x.dept === d.id), href: "plan.html?id=" + o.id,
          text: `<b>${esc(d.code + " " + d.name)}</b> ghi số ngày cần làm cho lệnh <b>${esc(title(o))}</b>${left > 1 ? ` (còn ${left} công đoạn chưa ghi)` : ""}` };
      }
      if (o.preState === "confirming") return { step: "Bước 3 · Quản lý chốt kế hoạch", who: userOf((x) => x.role === "manager"), href: "plan.html?id=" + o.id,
        text: `Đủ số ngày của các công đoạn. <b>Quản lý</b> xem lại rồi bấm Chốt kế hoạch cho lệnh <b>${esc(title(o))}</b>` };
    }
    for (const o of ord) {
      if (o.preState) continue;
      const d = o.route.find((id) => needsEntry(o, id));
      if (d) { const dd = DB.dept(d); return { step: "Bước 4 · Nhập sản lượng cuối ngày", who: userOf((x) => x.role === "dept" && x.dept === d), href: "input.html",
        text: `<b>${esc(dd.code + " " + dd.name)}</b> nhập số làm được hôm nay cho lệnh <b>${esc(title(o))}</b>` }; }
    }
    if (live.length) return { step: "Hết việc hôm nay", next: true, text: "Các công đoạn đã nhập xong hôm nay. Bấm <b>Sang ngày mai</b> để xưởng làm tiếp." };
    return { step: "Bước 1 · Marketing tạo lệnh", who: userOf((x) => x.role === "marketing"), href: "order-new.html",
      text: DB.ORDERS.length ? "Các lệnh đã xong. <b>Marketing</b> tạo lệnh mới để thử tiếp." : "<b>Marketing</b> tạo lệnh sản xuất đầu tiên." };
  }
  function nextBar(u) {
    const s = nextStep(); if (!s) return "";
    const roleName = (x) => x.role === "dept" ? DB.dept(x.dept).code + " " + DB.dept(x.dept).name : DB.ROLES[x.role];
    const base = (h) => String(h).replace(/^#/, "").replace(/\.html.*$|\?.*$/, "");
    const here = base(location.hash.slice(1)) || "index", hid = qs("id");
    let act = "";
    if (s.next) act = `<button type="button" class="btn thread nb-go" data-nb="day">Sang ngày mai →</button>`;
    else if (s.who && s.who.username !== u.username) act = `<button type="button" class="btn thread nb-go" data-nb="as" data-u="${s.who.username}" data-h="${s.href}">Đổi sang vai ${esc(roleName(s.who))} và làm →</button>`;
    else if (here !== base(s.href) || (/\?id=/.test(s.href) && s.href.split("?id=")[1] !== hid)) act = `<a class="btn thread nb-go" href="${s.href}">Làm bước này →</a>`;
    else act = `<span class="nb-here">Anh/chị đang ở đúng chỗ, làm ngay bên dưới</span>`;
    return `<div class="nextbar" role="status"><div class="nb-txt"><span class="nb-k">Bước tiếp theo · ${esc(s.step)}</span><span class="nb-t">${s.text}${s.who ? ` <small>(${esc(s.who.name)})</small>` : ""}</span></div>${act}</div>`;
  }

  function shell(opts) {
    const u = user();
    if (!u) { location.href = "index.html"; return null; }
    const switched = sessionStorage.getItem("sx_sw"); sessionStorage.removeItem("sx_sw");
    const navHere = NAV.find((n) => n.href.replace(/^#|\.html$/g, "") === (location.hash.slice(1).split("?")[0] || "index"));
    if (switched && ((opts.allow && !opts.allow(u)) || (navHere && !navHere.show(u)))) { location.href = home(u); return null; }
    if (opts.allow && !opts.allow(u)) {
      document.body.innerHTML = `<div class="denied">${MARK}<h1>Không có quyền truy cập</h1><p>Vai trò <b>${DB.ROLES[u.role]}</b> không mở được trang này.</p><a class="btn" href="${home(u)}">Về trang chính</a></div>`;
      return null;
    }
    const page = "#" + (location.hash.slice(1).split("?")[0] || "index");
    let items = NAV.filter((n) => n.show(u));
    if (u.role === "dept") items = [...items.filter((n) => n.first), ...items.filter((n) => !n.first)];
    const pend = pendingFor(u);
    const dot = (h) => (pend[h] ? `<em class="pend" title="${pend[h]} việc đang chờ">${pend[h]}</em>` : "");
    const deptLabel = u.dept ? ` · ${DB.dept(u.dept).code} ${DB.dept(u.dept).name}` : "";
    const link = (n) => `<a href="${n.href}" class="${page === n.href ? "on" : ""}">${icon(n.ic)}<span>${n.label}</span>${dot(n.href)}</a>`;
    const navHtml = [["sx", "Sản xuất"], ["ht", "Hệ thống"]].map(([g, t]) => {
      const its = items.filter((n) => n.g === g);
      return its.length ? `<div class="nav-g">${t}</div>${its.map(link).join("")}` : "";
    }).join("");
    document.body.classList.toggle("tv", !!opts.tv);
    const root = document.getElementById("app");
    const content = root.innerHTML;
    root.innerHTML = `
      <aside class="side" id="side">
        <a class="brand" href="${home(u)}">${MARK}<span><b>${BRAND}</b><small>Tiến độ sản xuất</small></span></a>
        <nav class="nav">${navHtml}</nav>
        <div class="demo-box">
          <div class="db-h">Bản demo</div>
          <label>Xem với vai<select id="asRole">${DB.USERS.map((x) => `<option value="${x.username}" ${x.username === u.username ? "selected" : ""}>${x.role === "dept" ? DB.dept(x.dept).code + " · " + esc(DB.dept(x.dept).name) : esc(DB.ROLES[x.role])}</option>`).join("")}</select></label>
          <div class="db-day"><span>Hôm nay trong demo: <b style="color:var(--ink)">${dateY(DB.TODAY)}</b></span><button type="button" id="nextDay" title="Cho xưởng chạy sang ngày hôm sau để nhập tiếp">Sang ngày mai →</button></div>
          <button class="reset" id="reset" type="button">${icon("reset")}<span>Xoá hết, làm lại từ đầu</span></button>
        </div>
        <div class="me">
          <div class="avatar">${esc(u.name.split(" ").pop()[0].toUpperCase())}</div>
          <div><b>${esc(u.name)}</b><small>${DB.ROLES[u.role]}${esc(deptLabel)}</small></div>
          <button class="icon-btn" id="logout" aria-label="Đăng xuất" title="Đăng xuất">${icon("out")}</button>
        </div>
      </aside>
      <div class="scrim" id="scrim"></div>
      <main class="main">
        <header class="top">
          <button class="icon-btn only-m" id="menu" aria-label="Mở menu">${icon("menu")}</button>
          <div class="crumbs"><small>Hôm nay ${dateY(DB.TODAY)}</small><h1>${opts.title}</h1></div>
          <div class="top-act">${opts.actions || ""}</div>
        </header>
        <div class="page">${opts.tv ? "" : nextBar(u)}${content}</div>
      </main>
      <nav class="tabbar">${items.slice(0, 5).map((n) => `<a href="${n.href}" class="${page === n.href ? "on" : ""}">${icon(n.ic)}<span>${n.tab}</span>${dot(n.href)}</a>`).join("")}</nav>`;
    document.getElementById("logout").onclick = logout;
    document.getElementById("asRole").onchange = (e) => {
      localStorage.setItem(KEY, JSON.stringify({ username: e.target.value }));
      // trang đang xem vai mới không được mở thì shell tự đưa về trang chính của vai đó
      sessionStorage.setItem("sx_sw", "1");
      location.reload();
    };
    document.getElementById("nextDay").onclick = () => {
      if (!confirm(`Chuyển sang ngày ${dateY(new Date(DB.TODAY.getTime() + DB.DAY))}? Các công đoạn sẽ nhập sản lượng cho ngày mới.`)) return;
      DB.nextDay(); location.reload();
    };
    document.getElementById("reset").onclick = () => {
      if (!confirm("Xoá hết các lệnh và số đã nhập, ngày demo về hôm nay?")) return;
      DB.reset(); location.href = home(u); location.reload();
    };
    const bindBar = () => document.querySelectorAll("[data-nb]").forEach((b) => (b.onclick = () => {
      if (b.dataset.nb === "day") return document.getElementById("nextDay").click();
      localStorage.setItem(KEY, JSON.stringify({ username: b.dataset.u }));
      location.href = b.dataset.h; location.reload();
    }));
    bindBar();
    // lưu xong thì thanh "Bước tiếp theo" vẽ lại theo dữ liệu mới
    if (!opts.tv && !DB._barHook) {
      DB._barHook = true; const save0 = DB.save;
      DB.save = function () { const r = save0.apply(this, arguments); setTimeout(() => { const el = document.querySelector(".nextbar"), cu = user(); if (el && cu) { el.outerHTML = nextBar(cu); bindBar(); } }, 0); return r; };
    }
    const side = document.getElementById("side"), scrim = document.getElementById("scrim");
    document.getElementById("menu").onclick = () => { side.classList.add("open"); scrim.classList.add("on"); };
    scrim.onclick = () => { side.classList.remove("open"); scrim.classList.remove("on"); };
    document.title = opts.title + " · " + BRAND;
    vnDate(root);
    return u;
  }

  const badge = (st) => `<span class="badge t-${DB.STATUS[st].tone}">${DB.STATUS[st].label}</span>`;

  // Chấm tiến độ: mỗi chấm là một công đoạn trong quy trình của lệnh
  function holes(o) {
    return `<span class="holes" title="${o.route.map((id, i) => DB.dept(id).code + " " + Math.round(Math.min(o.done[i] / o.qty, 1) * 100) + "%").join(" · ")}">${o.route.map((id, i) => {
      const v = o.done[i] / o.qty;
      const cls = v >= 1 ? "full" : v > 0 ? "part" : "";
      return `<i class="${cls}" style="--p:${Math.min(v, 1) * 100}%"></i>`;
    }).join("")}</span>`;
  }

  // Câu một dòng: lệnh đang ở đâu — để Marketing đọc là hiểu
  function where(o) {
    if (o.status === "done") return "Đã xong tất cả các công đoạn";
    if (o.preState === "new" || o.preState === "estimating") return "Đang chờ các công đoạn ước tính số ngày";
    if (o.preState === "confirming") return "Đang chờ quản lý chốt kế hoạch";
    return `Đang ở ${DB.dept(o.curDept).name} · cả lệnh ${o.overall}%`;
  }

  // Lệnh cần phòng này nhập sản lượng hôm nay (đã nhận hàng, chưa làm xong, hôm nay chưa nhập)
  function needsEntry(o, deptId) {
    const i = o.route.indexOf(deptId);
    if (i < 0 || o.preState || o.status === "done") return false;
    const recv = i === 0 ? o.qty : o.done[i - 1];
    if (o.done[i] >= o.qty || recv <= o.done[i]) return false;
    if (o.start > DB.TODAY) return false;
    return !(o.daily[deptId] || []).some((x) => DB.same(x.date, DB.TODAY));
  }

  const pctCls = (p) => (p == null ? "" : p >= 100 ? "ok" : p >= 90 ? "warn" : "bad");

  function toast(msg, tone) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.className = "toast on " + (tone || "");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2800);
  }

  window.APP = { nextStep, vnDate, spec, specTxt, fmt, qtyU, short, title, date, dateY, time, esc, qs, iso, user, login, logout, home, can, icon, shell, badge, holes, where, needsEntry, pctCls, toast, MARK, BRAND };
})();
