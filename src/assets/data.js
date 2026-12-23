/* Dữ liệu mẫu + lưu trong trình duyệt — Sổ tiến độ sản xuất.
   Xưởng làm nhiều dòng hàng; mỗi dòng hàng đi qua một chuỗi khâu riêng (quy trình).
   Mọi thao tác (tạo đơn, ước tính, chốt, nhập sản lượng, cài đặt) ghi vào localStorage. */
(function () {
  // Ngày của bản demo = ngày thật hôm nay; bấm "Sang ngày mai" để cho xưởng chạy thêm một ngày.
  // Ngày bắt đầu ghi lại lúc mở lần đầu, nên dữ liệu đã nhập không trôi khi qua ngày thật.
  const DAY_KEY = "sx_day", BASE_KEY = "sx_base", SAMPLE_KEY = "sx_mau";
  // ?mau=1 trên link: nạp lệnh mẫu (để FwdLab tự demo); mặc định khách bắt đầu trống
  if (/[?&]mau=1\b/.test(location.search + location.hash)) localStorage.setItem(SAMPLE_KEY, "1");
  const SAMPLE = localStorage.getItem(SAMPLE_KEY) === "1";
  // lần đầu mở bản này: bỏ ngày lệch + dữ liệu của bản demo cũ còn sót trên máy
  if (!localStorage.getItem(BASE_KEY)) ["sx_day", "sx_db_v6"].forEach((k) => localStorage.removeItem(k));
  if (!localStorage.getItem(BASE_KEY)) { const n = new Date(); localStorage.setItem(BASE_KEY, `${n.getFullYear()}-${n.getMonth() + 1}-${n.getDate()}`); }
  const [by, bm, bd] = localStorage.getItem(BASE_KEY).split("-").map(Number);
  const OFF = Math.max(0, parseInt(localStorage.getItem(DAY_KEY) || "0", 10) || 0);
  const TODAY = new Date(by, bm - 1, bd + OFF);
  const DAY = 86400000;
  const KEY = "sx_db_v7";
  // lệnh mẫu dựng quanh ngày bắt đầu, không trôi theo ngày demo
  const BASE = new Date(by, bm - 1, bd);
  const d = (off) => new Date(BASE.getTime() + off * DAY);
  const sum = (arr, f) => arr.reduce((a, x) => a + f(x), 0);
  const same = (a, b) => a.toDateString() === b.toDateString();

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const COLORS = ["#2B59FF", "#0E9F6E", "#D97706", "#7C3AED", "#DB2777", "#0891B2", "#65A30D", "#475569"];

  // 5 khâu theo cách xưởng đang theo dõi: tạo phôi → định hình → lựa → laser → xuất hàng
  const SEED_DEPTS = [
    { id: 1, code: "K1", name: "Tạo phôi", lead: "Trần Văn Hùng", cap: 150000 },
    { id: 2, code: "K2", name: "Định hình", lead: "Lê Thị Mai", cap: 120000 },
    { id: 3, code: "K3", name: "Lựa hàng", lead: "Phạm Quốc Bảo", cap: 180000 },
    { id: 4, code: "K4", name: "Laser", lead: "Nguyễn Thu Hà", cap: 60000 },
    { id: 5, code: "K5", name: "Xuất hàng", lead: "Đỗ Minh Khang", cap: 300000 },
  ].map((x, i) => ({ ...x, color: COLORS[i], active: true }));

  // Dòng hàng: tên, đơn vị tính, quy trình (các khâu theo thứ tự). Hàng không khắc thì bỏ qua Laser.
  const SEED_PRODUCTS = [
    { id: "P1", name: "Cúc nhựa trơn", unit: "con", route: [1, 2, 3, 5] },
    { id: "P2", name: "Cúc khắc laser", unit: "con", route: [1, 2, 3, 4, 5] },
    { id: "P3", name: "Cúc kim loại", unit: "con", route: [1, 2, 3, 5] },
    { id: "P4", name: "Khuy bấm, đinh tán", unit: "bộ", route: [1, 2, 3, 5] },
    { id: "P5", name: "Nhãn cao su in logo", unit: "cái", route: [1, 4, 3, 5] },
  ];

  const STATUS = {
    new: { label: "Mới tạo", tone: "ink" },
    estimating: { label: "Chờ ước tính", tone: "brass" },
    confirming: { label: "Chờ chốt", tone: "brass" },
    running: { label: "Kịp hạn", tone: "teal" },
    risk: { label: "Nguy cơ trễ", tone: "amber" },
    late: { label: "Đã trễ hạn", tone: "red" },
    done: { label: "Xong", tone: "green" },
    cancelled: { label: "Đã huỷ", tone: "ink" },
  };

  const ROLES = { admin: "Quản trị viên", manager: "Quản lý sản xuất", marketing: "Marketing", dept: "Trưởng công đoạn" };

  const SEED_ORDERS = [
    // khách, dòng hàng, mã đơn, quy cách, tên hàng, số lượng, bắt đầu (ngày so với hôm nay), hạn, trạng thái chờ, tốc độ
    ["Phương Nam", "P2", "PNEPS-024V", "BK 18L", "Cúc nhựa khắc logo 18L, đen", 30000, -12, -5, null, 0.55],
    ["Phương Nam", "P2", "PNEPS-024V", "WT 18L", "Cúc nhựa khắc logo 18L, trắng", 30000, -12, -5, null, 0.55],
    ["Sao Mai Garment", "P2", "SMLPS-052V", "IV 16L", "Cúc khắc logo 16L, ngà", 800000, -14, -4, null, 0.6],
    ["Sao Mai Garment", "P2", "SMLPS-052V", "WT 16L", "Cúc khắc logo 16L, trắng", 600000, -14, -4, null, 0.45],
    ["Sao Mai Garment", "P1", "SMLPS-015V", "BK 20L", "Cúc nhựa 4 lỗ 20L, đen", 900000, -10, 6, null, 0.85],
    ["Sao Mai Garment", "P1", "SMLPS-015V", "NV 20L", "Cúc nhựa 4 lỗ 20L, xanh navy", 700000, -10, 6, null],
    ["Hạ Long Fashion", "P3", "HLMTL-008", "AB 20L", "Cúc kim loại 20L, đồng cổ", 300000, -12, 4, null],
    ["Hạ Long Fashion", "P4", "HLSNP-011", "SV 17mm", "Khuy bấm jean 17mm, bạc", 250000, -9, 3, null, 0.7],
    ["Tân Bình Jeans", "P1", "TBEPS-031V", "BK 24L", "Cúc nhựa 2 lỗ 24L, đen", 1200000, -16, 9, null, 0.6],
    ["Tân Bình Jeans", "P5", "TBLBL-004", "BK 4cm", "Nhãn cao su in logo 4cm", 120000, -3, 20, null],
    ["Minh Anh Uniform", "P1", "MAEPS-002V", "WT 18L", "Cúc nhựa 4 lỗ 18L, trắng", 400000, -30, -9, null, 1.5],
    ["Minh Anh Uniform", "P2", "MAEPS-003V", "WT 20L", "Cúc khắc tên trường 20L", 650000, 0, 28, "estimating"],
    ["Gen Z Studio", "P1", "GZEPS-001V", "CL 18L", "Cúc nhựa trong 18L", 800000, 0, 24, "confirming"],
    ["Gen Z Studio", "P4", "GZSNP-002", "BK 15mm", "Khuy bấm 15mm, đen mờ", 150000, 0, 31, "new"],
    // lệnh cũ đã xong — để xem lịch sử đặt hàng theo khách
    ["Sao Mai Garment", "P2", "SMLPS-040V", "WT 16L", "Cúc khắc logo 16L, trắng", 500000, -72, -50, null, 1.4],
    ["Phương Nam", "P1", "PNEPS-011V", "BK 18L", "Cúc nhựa 4 lỗ 18L, đen", 200000, -60, -45, null, 1.4],
    ["Hạ Long Fashion", "P3", "HLMTL-005", "AB 18L", "Cúc kim loại 18L, đồng cổ", 150000, -50, -35, null, 1.4],
    ["Tân Bình Jeans", "P4", "TBSNP-007", "SV 17mm", "Khuy bấm jean 17mm, bạc", 300000, -45, -28, null, 1.4],
  ];

  const MAU_CODE = { WT: "Trắng", BK: "Đen", IV: "Ngà", NV: "Xanh navy", AB: "Đồng cổ", SV: "Bạc", CL: "Trong" };
  const pad = (n, w) => String(n).padStart(w, "0");
  const makeId = (created, seq) => `DH-${pad(created.getFullYear() % 100, 2)}${pad(created.getMonth() + 1, 2)}-${pad(seq, 3)}`;

  function buildOrder(row, idx, depts, products) {
    const [customer, line, ma, quyCach, item, qty, startOff, dueOff, preState, slow = 1] = row;
    // quy cách mẫu dạng "WT 16L" = mã màu + line (cỡ)
    const [mc, size = ""] = quyCach.split(/\s+/);
    const mau = MAU_CODE[mc] || mc;
    const color = mau;
    const r = rng(idx * 977 + 13);
    const prod = products.find((p) => p.id === line);
    const route = prod.route.slice();
    const created = d(startOff - 3);
    const totalSpan = Math.max(dueOff - startOff, 8);
    const order = { id: makeId(created, idx + 1), seq: idx + 1, customer, line, ma, size, mau, quyCach: `${mau} ${size}`.trim(), chiThi: `${created.getFullYear()}${pad(created.getMonth() + 1, 2)}${pad(created.getDate(), 2)}${pad((idx % 9) + 1, 2)}`, item, color, qty, unit: prod.unit, route,
      created, due: d(dueOff), start: d(startOff), plan: [], daily: {}, note: "", preState, lockedBy: null };

    route.forEach((dep, i) => {
      const est = Math.max(3, Math.round(totalSpan * (0.42 + r() * 0.18)));
      const adj = Math.max(3, est + (r() < 0.35 ? -1 : 0));
      order.plan.push({ dept: dep, estimate: est, days: adj, lag: Math.round(i * (1 + r() * 1.4)), perDay: Math.round(qty / adj / 100) * 100 });
    });
    if (preState === "new") order.plan.forEach((p) => { p.estimate = null; p.days = null; });
    if (preState === "estimating") order.plan.forEach((p, i) => { if (i > 1) p.estimate = null; p.days = null; });
    if (preState === "confirming") order.plan.forEach((p, i) => { p.days = null; p.lag = i * 2; });
    if (preState) return order;

    const lead = (id) => depts.find((x) => x.id === id).lead;
    const cum = route.map(() => 0);
    const skill = route.map(() => (0.8 + r() * 0.28) * slow);
    for (let day = startOff; day <= 0; day++) {
      if (d(day).getDay() === 0) continue; // Chủ nhật xưởng nghỉ
      route.forEach((dep, i) => {
        const p = order.plan[i];
        if (day < startOff + p.lag) return;
        const avail = (i === 0 ? qty : cum[i - 1]) - cum[i];
        if (avail <= 0 || cum[i] >= qty) return;
        if (day === 0 && r() < 0.4) return; // hôm nay chưa nhập
        let actual = Math.round(Math.min(p.perDay, avail) * (skill[i] + (r() - 0.5) * 0.22));
        actual = Math.round(Math.max(0, Math.min(actual, avail, qty - cum[i])) / 100) * 100;
        // khâu trước đã xong hết mà phần lẻ còn lại nhỏ thì làm nốt trong ngày
        if ((i === 0 || cum[i - 1] >= qty) && avail - actual < p.perDay * 0.4) actual = avail;
        cum[i] += actual;
        // kế hoạch ngày không vượt số khâu trước đã giao
        const planDay = Math.max(100, Math.min(p.perDay, Math.round(avail / 100) * 100));
        (order.daily[dep] = order.daily[dep] || []).push({ date: d(day), plan: planDay, actual, by: lead(dep) });
      });
    }
    return order;
  }

  function seed() {
    const depts = SEED_DEPTS.map((x) => ({ ...x }));
    const products = SEED_PRODUCTS.map((x) => ({ ...x, route: x.route.slice() }));
    const orders = SAMPLE ? SEED_ORDERS.map((row, i) => buildOrder(row, i, depts, products)) : [];
    // cùng mã đơn thì chung một số chỉ thị
    const ct = {};
    orders.forEach((o) => { if (!ct[o.ma]) { const c = o.created; ct[o.ma] = `${c.getFullYear()}${pad(c.getMonth() + 1, 2)}${pad(c.getDate(), 2)}${pad(Object.keys(ct).length + 1, 2)}`; } o.chiThi = ct[o.ma]; });
    const A = (y, m, dd, h, mi, who, order, dept, field, from, to, reason) => ({ at: new Date(y, m, dd, h, mi), who, order, dept, field, from, to, reason });
    const o = (i) => orders[i].id;
    const audit = !SAMPLE ? [] : [
      A(2026, 11, 22, 9, 14, "Vũ Đức Thành", o(2), 5, "Sản lượng 21/12", 96000, 104000, "Phòng nhập thiếu 1 ca tối"),
      A(2026, 11, 21, 17, 42, "Đỗ Minh Khang", o(0), 5, "Sản lượng 21/12", 0, 142000, "Nhập cuối ngày"),
      A(2026, 11, 21, 17, 30, "Lê Thị Mai", o(4), 2, "Sản lượng 21/12", 0, 61000, "Nhập cuối ngày"),
      A(2026, 11, 21, 10, 5, "Vũ Đức Thành", o(6), 1, "Số ngày kế hoạch", 8, 7, "Thêm 1 máy ép từ đơn khác"),
      A(2026, 11, 20, 18, 2, "Trần Văn Hùng", o(1), 1, "Sản lượng 20/12", 58000, 52000, "Gõ nhầm số"),
      A(2026, 11, 20, 8, 50, "Quản trị hệ thống", "—", null, "Quyền xem", "Phòng K2: —", "Phòng K2: K1, K3", "K2 cần theo dõi phôi đầu vào"),
      A(2026, 11, 19, 16, 11, "Hoàng Ngọc Lan", o(5), null, "Hạn giao", "03/01/2027", "06/01/2027", "Khách lùi lịch nhận"),
    ];
    const users = [
      { username: "admin", password: "admin123", name: "Quản trị hệ thống", role: "admin", dept: null },
      { username: "quanly", password: "123456", name: "Vũ Đức Thành", role: "manager", dept: null },
      { username: "marketing", password: "123456", name: "Hoàng Ngọc Lan", role: "marketing", dept: null },
      ...depts.map((x) => ({ username: "phong" + x.id, password: "123456", name: x.lead, role: "dept", dept: x.id, canView: x.id === 2 ? [1, 3] : [] })),
    ];
    return { depts, products, orders, audit, users, cancelled: [], holidays: [], unlocks: [] };
  }

  // ---- lưu / đọc ----
  const DATE_KEYS = ["created", "due", "start", "date", "at"];
  function revive(k, v) { return DATE_KEYS.includes(k) && typeof v === "string" ? new Date(v) : v; }
  function load() {
    try { const s = localStorage.getItem(KEY); if (s) { const x = JSON.parse(s, revive); if (x && x.v === 7) { x.cancelled ||= []; x.holidays ||= []; x.unlocks ||= []; return x; } } } catch (e) {}
    return null;
  }
  const state = load() || seed();
  const DB = {
    TODAY, DAY, STATUS, ROLES, same, sum,
    DEPTS: state.depts, PRODUCTS: state.products, ORDERS: state.orders, AUDIT: state.audit, USERS: state.users,
    CANCELLED: state.cancelled, HOLIDAYS: state.holidays, UNLOCKS: state.unlocks,
  };

  DB.dept = (id) => DB.DEPTS.find((x) => x.id === +id) || { id, code: "K?", name: "Khâu đã xoá", lead: "—", color: "#999" };
  DB.product = (id) => DB.PRODUCTS.find((x) => x.id === id) || { id, name: "—", unit: "cái", route: [] };
  DB.order = (id) => DB.ORDERS.find((x) => x.id === id) || DB.CANCELLED.find((x) => x.id === id);
  // huỷ lệnh: chuyển sang danh sách đã huỷ, giữ nguyên số đã nhập để tra lại
  DB.cancel = (o, reason, who) => {
    const i = DB.ORDERS.indexOf(o); if (i < 0) return;
    DB.ORDERS.splice(i, 1);
    o.cancelled = { at: new Date(), by: who, reason };
    DB.CANCELLED.unshift(o);
  };
  // số đã nhập quá 3 ngày bị khoá; quản trị mở cho từng lệnh, từng công đoạn, từng ngày
  DB.EDIT_DAYS = 3;
  DB.lockedDay = (dd) => Math.round((TODAY - dd) / DAY) >= DB.EDIT_DAYS;
  DB.unlockKey = (id, dep, dd) => `${id}|${dep}|${isoD(dd)}`;

  // ---- số liệu suy ra ----
  // ---- ngày làm việc: nghỉ Chủ nhật + các ngày quản trị khai báo ----
  const isoD = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  const isOff = (x) => x.getDay() === 0 || (DB.HOLIDAYS || []).includes(isoD(x));
  // ngày làm việc thứ k (đếm từ 0) tính từ ngày a (a nghỉ thì nhảy tới ngày làm việc kế)
  function workDate(a, k) {
    const x = new Date(a.getFullYear(), a.getMonth(), a.getDate());
    while (isOff(x)) x.setDate(x.getDate() + 1);
    for (let i = 0; i < k; ) { x.setDate(x.getDate() + 1); if (!isOff(x)) i++; }
    return x;
  }
  // số ngày làm việc trong [a, b)
  function workBetween(a, b) {
    let n = 0; const x = new Date(a.getFullYear(), a.getMonth(), a.getDate());
    while (x < b) { if (!isOff(x)) n++; x.setDate(x.getDate() + 1); }
    return n;
  }

  function metrics(o) {
    const n = o.route.length;
    const done = o.route.map((dep) => sum(o.daily[dep] || [], (x) => x.actual));
    const finished = done[n - 1];
    // khâu chậm nhất = khâu đầu tiên chưa làm xong (các khâu chạy gối đầu nên đây là khâu đang giữ cả đơn)
    const stage = done.findIndex((v) => v < o.qty) + 1 || n;
    const daysLeft = Math.round((o.due - TODAY) / DAY);
    let status, eta = null, doneAt = null;
    const last = o.daily[o.route[n - 1]] || [];
    if (o.cancelled) status = "cancelled";
    else if (o.preState) status = o.preState;
    else if (finished >= o.qty) { status = "done"; doneAt = eta = last.filter((x) => x.actual > 0).slice(-1)[0]?.date || TODAY; }
    else {
      // dự kiến xong: mỗi công đoạn lấy tốc độ trung bình 7 ngày nhập gần nhất (chưa nhập thì theo kế hoạch),
      // công đoạn cần nhiều ngày làm việc nhất (công đoạn chậm nhất) quyết định ngày xong
      let need = 0;
      o.route.forEach((dep, i) => {
        const rem = o.qty - done[i]; if (rem <= 0) return;
        const rows = (o.daily[dep] || []).slice(-7), p = o.plan[i];
        const rate = rows.length ? sum(rows, (x) => x.actual) / rows.length : (p.perDay || 1) * 0.85;
        const begin = workDate(o.start, p.lag || 0);
        const wait = rows.length || begin <= TODAY ? 0 : workBetween(TODAY, begin);
        need = Math.max(need, wait + Math.ceil(rem / Math.max(rate, 1)));
      });
      eta = workDate(TODAY, Math.max(0, need - 1));
      status = daysLeft < 0 ? "late" : eta > o.due ? "risk" : "running";
    }
    const pct = o.route.map((dep) => {
      const rows = o.daily[dep] || [];
      const p = sum(rows, (x) => x.plan), a = sum(rows, (x) => x.actual);
      return p ? Math.round((a / p) * 100) : null;
    });
    // ngày dự kiến xong theo kế hoạch đã chốt
    const planEnd = o.preState ? null : workDate(o.start, Math.max(1, ...o.plan.map((p) => (p.lag || 0) + (p.days || 0))) - 1);
    const overall = Math.round(done.reduce((a, v) => a + Math.min(v / o.qty, 1), 0) / n * 100);
    return { done, finished, stage, curDept: o.route[stage - 1], status, daysLeft, pct, planEnd, overall, eta, doneAt };
  }
  DB.metrics = metrics;
  DB.isOff = isOff; DB.workDate = workDate; DB.workBetween = workBetween; DB.isoD = isoD;
  DB.refresh = (o) => Object.assign(o, metrics(o));
  DB.ORDERS.forEach(DB.refresh); DB.CANCELLED.forEach(DB.refresh);

  DB.save = function () {
    const strip = (o) => { const { done, finished, stage, curDept, status, daysLeft, pct, planEnd, overall, eta, doneAt, ...rest } = o; return rest; };
    localStorage.setItem(KEY, JSON.stringify({ v: 7, depts: DB.DEPTS, products: DB.PRODUCTS, orders: DB.ORDERS.map(strip), cancelled: DB.CANCELLED.map(strip), holidays: DB.HOLIDAYS, unlocks: DB.UNLOCKS, audit: DB.AUDIT, users: DB.USERS }));
  };
  // xoá hết lệnh đã nhập, ngày demo về hôm nay thật
  DB.reset = function () { [KEY, DAY_KEY, BASE_KEY, "sx_hnote"].forEach((k) => localStorage.removeItem(k)); };
  DB.SAMPLE = SAMPLE;
  DB.dayOffset = OFF;
  DB.nextDay = function () { DB.save(); localStorage.setItem(DAY_KEY, String(OFF + 1)); };
  DB.log = function (entry) { DB.AUDIT.unshift({ at: new Date(), ...entry }); };
  DB.nextId = function () {
    const seq = Math.max(0, ...DB.ORDERS.map((o) => o.seq || 0), ...DB.CANCELLED.map((o) => o.seq || 0)) + 1;
    return { seq, id: makeId(TODAY, seq) };
  };

  window.DB = DB;
})();
