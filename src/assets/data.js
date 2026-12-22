/* Mock data — Hệ thống quản lý tiến độ sản xuất cúc áo.
   Mọi số liệu sinh ngẫu nhiên có seed, ổn định giữa các lần tải. */
(function () {
  const TODAY = new Date(2026, 11, 22); // 22/12/2026
  const DAY = 86400000;
  const d = (off) => new Date(TODAY.getTime() + off * DAY);

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const DEPTS = [
    { id: 1, code: "K1", name: "Ép phôi", lead: "Trần Văn Hùng", color: "#B5452B" },
    { id: 2, code: "K2", name: "Tiện & khoan lỗ", lead: "Lê Thị Mai", color: "#C78A2C" },
    { id: 3, code: "K3", name: "Mài bóng", lead: "Phạm Quốc Bảo", color: "#4F7A5A" },
    { id: 4, code: "K4", name: "Khâu 4 (chờ đặt tên)", lead: "Nguyễn Thu Hà", color: "#3D6A8C" },
    { id: 5, code: "K5", name: "Khâu 5 (chờ đặt tên)", lead: "Đỗ Minh Khang", color: "#5B4E7A" },
  ];

  const STATUS = {
    new: { label: "Mới tạo", tone: "ink" },
    estimating: { label: "Chờ ước tính", tone: "brass" },
    confirming: { label: "Chờ chốt", tone: "brass" },
    running: { label: "Đang sản xuất", tone: "teal" },
    risk: { label: "Có nguy cơ trễ", tone: "amber" },
    late: { label: "Trễ hạn", tone: "red" },
    done: { label: "Hoàn thành", tone: "green" },
  };

  const USERS = [
    { username: "admin", password: "admin123", name: "Quản trị hệ thống", role: "admin", dept: null },
    { username: "quanly", password: "123456", name: "Vũ Đức Thành", role: "manager", dept: null },
    { username: "marketing", password: "123456", name: "Hoàng Ngọc Lan", role: "marketing", dept: null },
    ...DEPTS.map((x) => ({ username: "phong" + x.id, password: "123456", name: x.lead, role: "dept", dept: x.id, canView: x.id === 2 ? [1, 3] : [] })),
  ];

  const ROLES = {
    admin: "Quản trị viên",
    manager: "Quản lý sản xuất",
    marketing: "Marketing",
    dept: "Phòng sản xuất",
  };

  const SEED_ORDERS = [
    ["Công ty May Phương Nam", "Cúc nhựa 4 lỗ 18L", "Trắng ngà", 1200000, -16, 9, null, 0.7],
    ["Thời trang Hạ Long", "Cúc sừng giả 2 lỗ 24L", "Nâu cà phê", 600000, -12, 4, null],
    ["Garment Tân Bình", "Cúc polyester 4 lỗ 20L", "Xanh navy", 900000, -20, -1, null, 0.62],
    ["Xưởng Sơ mi An Phú", "Cúc trai giả 18L", "Ngọc trai", 450000, -9, 12, null],
    ["May Việt Tiến Đông", "Cúc nhựa chân 28L", "Đen bóng", 750000, -14, 3, null],
    ["Công ty Đồng Phục Sao Mai", "Cúc 4 lỗ khắc logo 20L", "Xanh rêu", 300000, -24, -6, null],
    ["Thời trang Lụa Hà Đông", "Cúc bọc vải 16L", "Đỏ đô", 200000, -7, 15, null],
    ["Garment Bình Dương 3", "Cúc nhựa 4 lỗ 16L", "Trắng", 1500000, -11, 10, null, 0.72],
    ["Công ty Jean Miền Tây", "Cúc kim loại giả 27L", "Đồng cổ", 500000, -27, -4, null, 0.5],
    ["May Mặc Hòa Bình", "Cúc 2 lỗ 22L", "Xám tro", 350000, -3, 20, null],
    ["Thời trang Trẻ Gen Z", "Cúc nhựa trong 18L", "Trong suốt", 800000, 0, 24, "confirming"],
    ["Đồng phục Học đường Minh Anh", "Cúc 4 lỗ 20L", "Trắng", 650000, 0, 28, "estimating"],
    ["Công ty Áo khoác Bắc Ninh", "Cúc chân 30L", "Đen mờ", 400000, 0, 31, "new"],
    ["Xưởng Vest Hàng Đào", "Cúc sừng 4 lỗ 24L", "Nâu đậm", 250000, -30, -9, null],
  ];

  function buildOrder(row, idx) {
    const [customer, product, color, qty, startOff, dueOff, preState, slow = 1] = row;
    const r = rng(idx * 977 + 13);
    const id = "DH-26" + String(10 + Math.floor(idx / 9)).padStart(2, "0") + "-" + String(idx + 1).padStart(3, "0");
    const created = d(startOff - 3);
    const due = d(dueOff);
    const totalSpan = Math.max(dueOff - startOff, 8);
    const order = { id, customer, product, color, qty, created, due, start: d(startOff), plan: [], daily: {}, note: "", preState };

    // Estimated days per dept (dept estimate) & manager-adjusted days
    DEPTS.forEach((dep, i) => {
      const est = Math.max(3, Math.round(totalSpan * (0.42 + r() * 0.18)));
      const adj = Math.max(3, est + (r() < 0.35 ? -1 : 0));
      const lag = Math.round(i * (1 + r() * 1.4));
      order.plan.push({ dept: dep.id, estimate: est, days: adj, startOff: startOff + lag, perDay: Math.round(qty / adj) });
    });
    if (preState === "new") order.plan.forEach((p) => { p.estimate = null; p.days = null; });
    if (preState === "estimating") order.plan.forEach((p, i) => { if (i > 1) { p.estimate = null; p.days = null; } });
    if (preState) return order;

    // Daily actuals with overlap constraint
    const cum = [0, 0, 0, 0, 0];
    const skill = DEPTS.map(() => (0.8 + r() * 0.28) * slow);
    for (let day = startOff; day <= 0; day++) {
      DEPTS.forEach((dep, i) => {
        const p = order.plan[i];
        if (day < p.startOff) return;
        const avail = (i === 0 ? qty : cum[i - 1]) - cum[i];
        if (avail <= 0 || cum[i] >= qty) return;
        let actual = Math.round(p.perDay * (skill[i] + (r() - 0.5) * 0.22));
        if (day === 0 && r() < 0.35) return; // chưa nhập hôm nay
        actual = Math.max(0, Math.min(actual, avail, qty - cum[i]));
        actual = Math.round(actual / 100) * 100;
        cum[i] += actual;
        (order.daily[dep.id] = order.daily[dep.id] || []).push({
          date: d(day), plan: p.perDay, actual, by: DEPTS[i].lead,
        });
      });
    }
    return order;
  }

  const ORDERS = SEED_ORDERS.map(buildOrder);

  function sum(arr, f) { return arr.reduce((a, x) => a + f(x), 0); }

  // Derived metrics
  function metrics(o) {
    const done = DEPTS.map((dep) => sum(o.daily[dep.id] || [], (x) => x.actual));
    const finished = done[4];
    let stage = 0;
    done.forEach((v, i) => { if (v > 0 && v < o.qty) stage = stage || i + 1; });
    if (!stage) stage = done.findIndex((v) => v < o.qty) + 1 || 5;
    let status;
    const daysLeft = Math.round((o.due - TODAY) / DAY);
    if (o.preState) status = o.preState;
    else if (finished >= o.qty) status = "done";
    else if (daysLeft < 0) status = "late";
    else {
      const k5 = o.daily[5] || [];
      const recent = k5.slice(-3);
      const rate = recent.length ? sum(recent, (x) => x.actual) / recent.length : o.plan[4].perDay * 0.8;
      const need = (o.qty - finished) / Math.max(rate, 1);
      const k5Start = Math.max(0, Math.round((o.plan[4].startOff)));
      status = need + Math.max(0, k5Start) > daysLeft + 0.5 ? "risk" : "running";
    }
    const pct = DEPTS.map((dep) => {
      const rows = o.daily[dep.id] || [];
      const p = sum(rows, (x) => x.plan), a = sum(rows, (x) => x.actual);
      return p ? Math.round((a / p) * 100) : null;
    });
    return { done, finished, stage, status, daysLeft, pct };
  }

  ORDERS.forEach((o) => Object.assign(o, metrics(o)));

  const AUDIT = [
    { at: new Date(2026, 11, 22, 9, 14), who: "Vũ Đức Thành", order: "DH-2610-003", dept: 3, field: "Sản lượng 21/12", from: 96000, to: 104000, reason: "Phòng 3 nhập thiếu 1 ca tối" },
    { at: new Date(2026, 11, 21, 17, 42), who: "Phạm Quốc Bảo", order: "DH-2610-001", dept: 3, field: "Sản lượng 21/12", from: 0, to: 142000, reason: "Nhập cuối ngày" },
    { at: new Date(2026, 11, 21, 17, 30), who: "Lê Thị Mai", order: "DH-2610-005", dept: 2, field: "Sản lượng 21/12", from: 0, to: 61000, reason: "Nhập cuối ngày" },
    { at: new Date(2026, 11, 21, 10, 5), who: "Vũ Đức Thành", order: "DH-2610-008", dept: 1, field: "Số ngày kế hoạch", from: 8, to: 7, reason: "Thêm 1 máy ép từ đơn 006" },
    { at: new Date(2026, 11, 20, 18, 2), who: "Trần Văn Hùng", order: "DH-2610-002", dept: 1, field: "Sản lượng 20/12", from: 58000, to: 52000, reason: "Gõ nhầm số" },
    { at: new Date(2026, 11, 20, 8, 50), who: "Quản trị hệ thống", order: "—", dept: null, field: "Quyền xem", from: "Phòng 2: —", to: "Phòng 2: P1, P3", reason: "Phòng 2 cần theo dõi phôi đầu vào" },
    { at: new Date(2026, 11, 19, 16, 11), who: "Hoàng Ngọc Lan", order: "DH-2610-007", dept: null, field: "Hạn giao", from: "03/01/2027", to: "06/01/2027", reason: "Khách lùi lịch nhận" },
    { at: new Date(2026, 11, 18, 17, 55), who: "Nguyễn Thu Hà", order: "DH-2610-003", dept: 4, field: "Sản lượng 18/12", from: 70000, to: 74000, reason: "Bổ sung lô kiểm lại" },
  ];

  window.DB = { TODAY, DAY, DEPTS, STATUS, USERS, ROLES, ORDERS, AUDIT, metrics };
})();
