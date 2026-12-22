/* Khung trang, đăng nhập, hàm dùng chung */
(function () {
  const DB = window.DB;
  const KEY = "sx_user";

  const fmt = (n) => (n == null ? "—" : Number(n).toLocaleString("vi-VN"));
  const qtyU = (n, unit) => `${fmt(n)} ${unit || ""}`.trim();
  const p2 = (n) => String(n).padStart(2, "0");
  const date = (x) => `${p2(x.getDate())}/${p2(x.getMonth() + 1)}`;
  const dateY = (x) => `${date(x)}/${x.getFullYear()}`;
  const time = (x) => x.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const qs = (k) => new URLSearchParams(location.hash.split("?")[1] || "").get(k);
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
  const home = (u) => (u.role === "dept" ? "input.html" : "dashboard.html");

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
  };
  const icon = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

  // tab: nhãn ngắn trên thanh dưới điện thoại
  const NAV = [
    { href: "dashboard.html", label: "Tổng quan", tab: "Tổng quan", ic: "dash", show: (u) => u.role !== "dept" },
    { href: "input.html", label: "Nhập sản lượng", tab: "Nhập", ic: "input", show: (u) => can.input(u), first: (u) => u.role === "dept" },
    { href: "orders.html", label: "Đơn hàng", tab: "Đơn hàng", ic: "orders", show: () => true },
    { href: "plan.html", label: "Lập kế hoạch", tab: "Kế hoạch", ic: "plan", show: (u) => can.estimate(u) },
    { href: "departments.html", label: "Theo khâu", tab: "Khâu", ic: "dept", show: () => true },
    { href: "audit.html", label: "Lịch sử sửa", tab: "Lịch sử", ic: "audit", show: (u) => can.audit(u) },
    { href: "settings.html", label: "Cài đặt xưởng", tab: "Cài đặt", ic: "cog", show: (u) => can.settings(u) },
    { href: "users.html", label: "Tài khoản", tab: "Tài khoản", ic: "users", show: (u) => can.users(u) },
    { href: "logos.html", label: "Mẫu logo", tab: "Logo", ic: "logo", show: (u) => u.role === "admin" },
  ];

  const MARK = `<svg viewBox="0 0 40 40" class="mark" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" stroke-width="3"/><path d="M9 26 L16 15 L24 22 L31 12" fill="none" stroke="var(--thread)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="3 2.4"/><circle cx="9" cy="26" r="2.6" fill="currentColor"/><circle cx="16" cy="15" r="2.6" fill="currentColor"/><circle cx="24" cy="22" r="2.6" fill="currentColor"/><circle cx="31" cy="12" r="2.6" fill="currentColor"/></svg>`;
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

  function shell(opts) {
    const u = user();
    if (!u) { location.href = "index.html"; return null; }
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
    const navHtml = items.map((n) => `<a href="${n.href}" class="${page === n.href ? "on" : ""}">${icon(n.ic)}<span>${n.label}</span>${dot(n.href)}</a>`).join("");
    const root = document.getElementById("app");
    const content = root.innerHTML;
    root.innerHTML = `
      <aside class="side" id="side">
        <a class="brand" href="${home(u)}">${MARK}<span><b>${BRAND}</b><small>Quản lý đơn qua từng khâu</small></span></a>
        <nav class="nav">${navHtml}</nav>
        <button class="reset" id="reset" type="button">${icon("reset")}<span>Làm lại dữ liệu mẫu</span></button>
        <div class="me">
          <div class="avatar">${esc(u.name.split(" ").pop()[0])}</div>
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
        <div class="page">${content}</div>
      </main>
      <nav class="tabbar">${items.slice(0, 5).map((n) => `<a href="${n.href}" class="${page === n.href ? "on" : ""}">${icon(n.ic)}<span>${n.tab}</span>${dot(n.href)}</a>`).join("")}</nav>`;
    document.getElementById("logout").onclick = logout;
    document.getElementById("reset").onclick = () => {
      if (!confirm("Xoá mọi thứ đã nhập thử và đưa về dữ liệu mẫu ban đầu?")) return;
      DB.reset(); location.href = home(u); location.reload();
    };
    const side = document.getElementById("side"), scrim = document.getElementById("scrim");
    document.getElementById("menu").onclick = () => { side.classList.add("open"); scrim.classList.add("on"); };
    scrim.onclick = () => { side.classList.remove("open"); scrim.classList.remove("on"); };
    document.title = opts.title + " · " + BRAND;
    return u;
  }

  const badge = (st) => `<span class="badge t-${DB.STATUS[st].tone}">${DB.STATUS[st].label}</span>`;

  // Chấm tiến độ: mỗi chấm là một khâu trong quy trình của đơn
  function holes(o) {
    return `<span class="holes" title="${o.route.map((id, i) => DB.dept(id).code + " " + Math.round(Math.min(o.done[i] / o.qty, 1) * 100) + "%").join(" · ")}">${o.route.map((id, i) => {
      const v = o.done[i] / o.qty;
      const cls = v >= 1 ? "full" : v > 0 ? "part" : "";
      return `<i class="${cls}" style="--p:${Math.min(v, 1) * 100}%"></i>`;
    }).join("")}</span>`;
  }

  // Câu một dòng: đơn đang ở đâu — để Marketing đọc là hiểu
  function where(o) {
    if (o.status === "done") return "Đã xong tất cả các khâu";
    if (o.preState === "new" || o.preState === "estimating") return "Đang chờ các khâu ước tính số ngày";
    if (o.preState === "confirming") return "Đang chờ quản lý chốt kế hoạch";
    const d = DB.dept(o.curDept), i = o.stage - 1;
    const started = o.done.filter((v) => v > 0).length;
    return `Khâu chậm nhất: ${d.code} ${d.name}, xong ${Math.round((o.done[i] / o.qty) * 100)}%${started > i + 1 ? ` · các khâu sau đang làm gối đầu` : ""}`;
  }

  // Đơn cần phòng này nhập sản lượng hôm nay (đã nhận hàng, chưa làm xong, hôm nay chưa nhập)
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

  window.APP = { fmt, qtyU, date, dateY, time, esc, qs, iso, user, login, logout, home, can, icon, shell, badge, holes, where, needsEntry, pctCls, toast, MARK, BRAND };
})();
