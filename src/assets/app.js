/* Shell, auth & helpers */
(function () {
  const { DEPTS, STATUS, ROLES, USERS } = window.DB;
  const KEY = "cuc_user";

  const fmt = (n) => (n == null ? "—" : Number(n).toLocaleString("vi-VN"));
  const short = (n) => (n >= 1e6 ? (n / 1e6).toLocaleString("vi-VN", { maximumFractionDigits: 2 }) + " tr" : n >= 1e3 ? Math.round(n / 1e3) + "k" : String(n));
  const date = (x) => x.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
  const dateY = (x) => x.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
  const time = (x) => x.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const qs = (k) => new URLSearchParams(location.hash.split("?")[1] || "").get(k);

  function user() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function login(u, p) {
    const f = USERS.find((x) => x.username === u.trim().toLowerCase() && x.password === p);
    if (!f) return false;
    const { password, ...safe } = f;
    localStorage.setItem(KEY, JSON.stringify(safe));
    return true;
  }
  function logout() { localStorage.removeItem(KEY); location.href = "index.html"; }

  const can = {
    editOrder: (u) => ["admin", "marketing"].includes(u.role),
    estimate: (u) => ["admin", "manager", "dept"].includes(u.role),
    confirm: (u) => ["admin", "manager"].includes(u.role),
    input: (u) => ["admin", "dept", "manager"].includes(u.role),
    users: (u) => u.role === "admin",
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
    logo: '<circle cx="12" cy="12" r="9"/><circle cx="9.5" cy="9.5" r="1"/><circle cx="14.5" cy="9.5" r="1"/><circle cx="9.5" cy="14.5" r="1"/><circle cx="14.5" cy="14.5" r="1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    out: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  };
  const icon = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

  const NAV = [
    { href: "dashboard.html", label: "Tổng quan", ic: "dash", show: (u) => u.role !== "dept" },
    { href: "orders.html", label: "Đơn hàng", ic: "orders", show: () => true },
    { href: "plan.html", label: "Ước tính & chốt", ic: "plan", show: (u) => can.estimate(u) },
    { href: "input.html", label: "Nhập sản lượng", ic: "input", show: (u) => can.input(u) },
    { href: "departments.html", label: "Theo phòng", ic: "dept", show: () => true },
    { href: "audit.html", label: "Lịch sử sửa", ic: "audit", show: (u) => ["admin", "manager"].includes(u.role) },
    { href: "users.html", label: "Tài khoản", ic: "users", show: (u) => can.users(u) },
  ];

  const MARK = `<svg viewBox="0 0 40 40" class="mark" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="20" cy="20" r="11" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 3"/><circle cx="16.5" cy="16.5" r="2" fill="currentColor"/><circle cx="23.5" cy="16.5" r="2" fill="currentColor"/><circle cx="16.5" cy="23.5" r="2" fill="currentColor"/><circle cx="23.5" cy="23.5" r="2" fill="var(--thread)"/></svg>`;

  function shell(opts) {
    const u = user();
    if (!u) { location.href = "index.html"; return null; }
    if (opts.allow && !opts.allow(u)) {
      document.body.innerHTML = `<div class="denied">${MARK}<h1>Không có quyền truy cập</h1><p>Vai trò <b>${ROLES[u.role]}</b> không mở được trang này.</p><a class="btn" href="orders.html">Về danh sách đơn</a></div>`;
      return null;
    }
    const page = "#" + (location.hash.slice(1).split("?")[0] || "index");
    const items = NAV.filter((n) => n.show(u));
    const deptLabel = u.dept ? ` · ${DEPTS[u.dept - 1].code}` : "";
    const navHtml = items.map((n) => `<a href="${n.href}" class="${page === n.href ? "on" : ""}">${icon(n.ic)}<span>${n.label}</span></a>`).join("");
    const root = document.getElementById("app");
    const content = root.innerHTML;
    root.innerHTML = `
      <aside class="side" id="side">
        <a class="brand" href="${u.role === "dept" ? "input.html" : "dashboard.html"}">${MARK}<span><b>Xưởng Cúc</b><small>Sổ tiến độ</small></span></a>
        <nav class="nav">${navHtml}<a href="logos.html" class="${page === "logos.html" ? "on" : ""}">${icon("logo")}<span>Mẫu logo</span></a></nav>
        <div class="me">
          <div class="avatar">${esc(u.name.split(" ").pop()[0])}</div>
          <div><b>${esc(u.name)}</b><small>${ROLES[u.role]}${deptLabel}</small></div>
          <button class="icon-btn" id="logout" aria-label="Đăng xuất">${icon("out")}</button>
        </div>
      </aside>
      <div class="scrim" id="scrim"></div>
      <main class="main">
        <header class="top">
          <button class="icon-btn only-m" id="menu" aria-label="Mở menu">${icon("menu")}</button>
          <div class="crumbs"><small>${dateY(window.DB.TODAY)} · Ca ngày</small><h1>${opts.title}</h1></div>
          <div class="top-act">${opts.actions || ""}</div>
        </header>
        <div class="page">${content}</div>
      </main>
      <nav class="tabbar">${items.slice(0, 5).map((n) => `<a href="${n.href}" class="${page === n.href ? "on" : ""}">${icon(n.ic)}<span>${n.label.split(" ")[0] === "Ước" ? "Kế hoạch" : n.label.replace("Nhập sản lượng", "Nhập").replace("Theo phòng", "Phòng")}</span></a>`).join("")}</nav>`;
    document.getElementById("logout").onclick = logout;
    const side = document.getElementById("side"), scrim = document.getElementById("scrim");
    document.getElementById("menu").onclick = () => { side.classList.add("open"); scrim.classList.add("on"); };
    scrim.onclick = () => { side.classList.remove("open"); scrim.classList.remove("on"); };
    return u;
  }

  const badge = (st) => `<span class="badge t-${STATUS[st].tone}">${STATUS[st].label}</span>`;

  // 5 lỗ cúc = 5 khâu
  function holes(o) {
    return `<span class="holes" title="Đang ở Khâu ${o.stage}">${DEPTS.map((dep, i) => {
      const v = o.done[i] / o.qty;
      const cls = v >= 1 ? "full" : v > 0 ? "part" : "";
      return `<i class="${cls}" style="--p:${Math.min(v, 1) * 100}%"></i>`;
    }).join("")}</span>`;
  }

  const pctCls = (p) => (p == null ? "" : p >= 100 ? "ok" : p >= 90 ? "warn" : "bad");

  function toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("on");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2600);
  }

  window.APP = { fmt, short, date, dateY, time, esc, qs, user, login, logout, can, icon, shell, badge, holes, pctCls, toast, MARK };
})();
