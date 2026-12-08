/* ================================================================
   TITAN GASES – Dashboard Logic
   ================================================================ */

const DASH_MENU = [
  {
    group: 'عام', items: [
      { id: 'overview', label: 'نظرة عامة', icon: 'home' },
      { id: 'daily', label: 'التشغيل اليومي', icon: 'log' }
    ]
  },
  {
    group: 'المخزون', items: [
      { id: 'tanks', label: 'التنكات', icon: 'tank' },
      { id: 'cylinders', label: 'الأسطوانات', icon: 'cyl' },
      { id: 'filling', label: 'التعبئة', icon: 'fuel' }
    ]
  },
  {
    group: 'التجارة', items: [
      { id: 'sales', label: 'المبيعات', icon: 'cart' },
      { id: 'purchases', label: 'المشتريات', icon: 'bag' },
      { id: 'customers', label: 'العملاء', icon: 'users' },
      { id: 'suppliers', label: 'الموردون', icon: 'truck' }
    ]
  },
  {
    group: 'المالية', items: [
      { id: 'expenses', label: 'المصروفات', icon: 'wallet' },
      { id: 'finance', label: 'الأرباح', icon: 'chart' },
      { id: 'reports', label: 'التقارير', icon: 'doc' }
    ]
  },
  {
    group: 'النظام', items: [
      { id: 'messages', label: 'رسائل العملاء', icon: 'bell' },
      { id: 'audit', label: 'سجل العمليات', icon: 'history' },
      { id: 'settings', label: 'الإعدادات', icon: 'settings' }
    ]
  }
];

let currentDashPage = 'overview';

/**
 * Init dashboard (called after login)
 */
function initDashboard() {
  populateIcons();
  $('loginLogo').innerHTML = icon('gas', 22);
  renderSidebar();
  showDashPage('overview');
}

/**
 * Render sidebar menu
 */
function renderSidebar() {
  const sidebar = $('sidebar');
  if (!sidebar) return;
  sidebar.innerHTML = `
    <div class="logo">
      <span class="logo-icon">${icon('gas', 22)}</span>
      <span>TITAN GASES</span>
    </div>
    ${DASH_MENU.map(g => `
      <h4>${g.group}</h4>
      ${g.items.map(it => `
        <button data-page="${it.id}" class="${it.id === currentDashPage ? 'on' : ''}" onclick="showDashPage('${it.id}')">
          ${icon(it.icon)} ${it.label}
        </button>
      `).join('')}
    `).join('')}
  `;
}

/**
 * Show a specific dashboard page
 */
function showDashPage(pageId) {
  currentDashPage = pageId;
  document.querySelectorAll('#sidebar button').forEach(b => {
    b.classList.toggle('on', b.dataset.page === pageId);
  });

  const renderer = DASH_RENDERERS[pageId];
  if (!renderer) return;

  const main = $('mainContent');
  main.innerHTML = `
    <div class="page-header">
      <h1>${getDashTitle(pageId)}</h1>
      <button class="btn secondary sm" onclick="logout()">
        ${icon('lock', 15)} خروج
      </button>
    </div>
    <div class="dash-page active">${renderer()}</div>
  `;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function getDashTitle(id) {
  for (const g of DASH_MENU) {
    const found = g.items.find(i => i.id === id);
    if (found) return found.label;
  }
  return 'لوحة الإدارة';
}

// ===== Renderers =====

function renderOverview() {
  const pnl = computePnL(
    s => s.date === today(),
    e => e.date === today(),
    j => j.date === today()
  );
  const totalReceivable = sumBy(approvedSales(), s => s.total - s.paid);
  const totalPayable = sumBy(approvedPurchases(), p => p.total - p.paid);

  const weekData = [];
  for (let i = 6; i >= 0; i--) {
    const d = daysAgo(i);
    const v = sumBy(approvedSales().filter(s => s.date === d), 'total') +
      sumBy(completedJobs().filter(j => j.date === d), 'total');
    weekData.push([d.slice(5), v]);
  }

  const alerts = [];
  DB.tanks.forEach(t => {
    if (t.quantity <= t.minLevel) {
      alerts.push(`<div class="alert-item"><i class="alert-dot" style="background:var(--er)"></i>${esc(t.name)} (${gasName(t.gas)}) أقل من الحد الأدنى: ${fmt(t.quantity)} كجم</div>`);
    }
  });
  DB.cylinders.forEach(c => {
    if (c.full < 10) {
      alerts.push(`<div class="alert-item"><i class="alert-dot" style="background:var(--wr)"></i>أسطوانات ${gasName(c.gas)} ${c.size} كجم الممتلئة: ${c.full} فقط</div>`);
    }
  });
  if (!alerts.length) {
    alerts.push(`<div class="alert-item"><i class="alert-dot" style="background:var(--ok)"></i>لا توجد تنبيهات حالية.</div>`);
  }

  return `
    <div class="kpi-grid">
      ${kpiCard('مبيعات اليوم', fmt(pnl.revenue) + ' ج', 'up', 'اليوم')}
      ${kpiCard('مشتريات اليوم', fmt(sumBy(todayPurchases(), 'total')) + ' ج', 'down', 'اليوم')}
      ${kpiCard('صافي ربح اليوم', fmt(pnl.net) + ' ج', pnl.net >= 0 ? 'up' : 'down', pnl.net >= 0 ? 'ربح' : 'خسارة')}
      ${kpiCard('مستحقات العملاء', fmt(totalReceivable) + ' ج', 'up', 'لنا')}
      ${kpiCard('مستحقات الموردين', fmt(totalPayable) + ' ج', 'down', 'علينا')}
    </div>

    <div class="chart-grid">
      <div class="card">
        <h3>المبيعات آخر 7 أيام (ج)</h3>
        ${areaChart(weekData)}
      </div>
      <div class="card">
        <h3>توزيع المخزون</h3>
        ${donutChart()}
      </div>
    </div>

    <div class="chart-grid" style="grid-template-columns:2fr 1fr">
      <div class="card">
        <h3>التنبيهات</h3>
        ${alerts.join('')}
      </div>
      <div class="card">
        <h3>إجراءات سريعة</h3>
        <p class="mt-2 flex flex-wrap gap-2">
          <button class="btn sm" onclick="showDashPage('filling')">${icon('fuel', 15)} تعبئة جديدة</button>
          <button class="btn secondary sm" onclick="showDashPage('sales')">${icon('cart', 15)} فاتورة بيع</button>
          <button class="btn secondary sm" onclick="showDashPage('purchases')">${icon('bag', 15)} فاتورة شراء</button>
        </p>
      </div>
    </div>
  `;
}

function kpiCard(label, value, trend, note) {
  return `
    <div class="card kpi">
      <div class="kpi-label">${label}<span class="trend ${trend}">${note || ''}</span></div>
      <div class="kpi-value">${value}</div>
    </div>
  `;
}

// ===== Filling Jobs (core business) =====
function renderFilling() {
  const jobs = DB.fillingJobs.slice().sort((a, b) => b.id - a.id);
  const rows = jobs.map(j => [
    j.no,
    esc(findById(DB.customers, j.customerId)?.name || '-'),
    gasName(j.gas),
    fmt(j.kg) + ' كجم',
    j.cylinderOwnership === 'customer' ? 'أسطوانة العميل' : 'أسطوانة المصنع',
    fmt(j.total) + ' ج',
    fmt(j.total - j.paid) + ' ج',
    statusPill(j.status),
    j.status === 'pending'
      ? `<button class="btn sm" onclick="completeJob(${j.id})">${icon('check', 13)} إتمام</button>`
      : '—'
  ]);

  return `
    <div class="card">
      <h3>طلب تعبئة جديد</h3>
      <p class="text-muted text-sm mb-2">البيع بالكيلوجرام — العميل يحضر أسطوانته ونقوم بتعبئتها.</p>
      <div class="form-row mt-2">
        <div class="form-group">
          <label>العميل</label>
          <select id="jobCustomer">
            ${DB.customers.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>الغاز</label>
          <select id="jobGas" onchange="updateJobPrice()">
            ${Object.keys(DB.gases).map(g => `<option value="${g}">${gasName(g)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>نوع الأسطوانة</label>
          <select id="jobCyl">
            <option value="customer">أسطوانة العميل</option>
            <option value="factory">أسطوانة المصنع</option>
          </select>
        </div>
        <div class="form-group">
          <label>حجم الأسطوانة (كجم)</label>
          <input id="jobSize" type="number" value="10" min="1">
        </div>
        <div class="form-group">
          <label>الكمية المطلوبة (كجم)</label>
          <input id="jobKg" type="number" value="10" min="1" oninput="updateJobPrice()">
        </div>
        <div class="form-group">
          <label>سعر الكجم (ج)</label>
          <input id="jobPrice" type="number" value="30" min="0" oninput="updateJobPrice()">
        </div>
        <div class="form-group">
          <label>المدفوع (ج)</label>
          <input id="jobPaid" type="number" value="0" min="0">
        </div>
      </div>
      <div id="jobCalc" class="mt-2" style="background:var(--bg);padding:12px 16px;border-radius:12px;font-weight:700;font-size:14px"></div>
      <button class="btn mt-2" onclick="createJob()">${icon('plus', 16)} حفظ الطلب</button>
    </div>

    <h3 class="mt-3 mb-2">طلبات التعبئة (${jobs.length})</h3>
    ${tableHTML(['رقم', 'العميل', 'الغاز', 'الكمية', 'الأسطوانة', 'الإجمالي', 'المتبقي', 'الحالة', 'إجراء'], rows)}
  `;

  setTimeout(updateJobPrice, 0);
}

function updateJobPrice() {
  const gas = $('jobGas')?.value;
  const priceInput = $('jobPrice');
  if (!gas || !priceInput) return;
  if (!priceInput.dataset.touched) {
    priceInput.value = DB.gases[gas]?.pricePerKg || 30;
  }
  const calc = $('jobCalc');
  if (!calc) return;
  const kg = +$('jobKg').value || 0;
  const price = +$('jobPrice').value || 0;
  const paid = +$('jobPaid').value || 0;
  const total = kg * price;
  const remaining = total - paid;
  calc.innerHTML = `الإجمالي: ${fmt(total)} ج · المدفوع: ${fmt(paid)} ج · المتبقي: <span class="${remaining > 0 ? 'text-er' : 'text-ok'}">${fmt(remaining)} ج</span>`;
}

function createJob() {
  if (!guardLocked()) return;
  const customerId = +$('jobCustomer').value;
  const gas = $('jobGas').value;
  const cylinderOwnership = $('jobCyl').value;
  const cylinderSize = +$('jobSize').value;
  const kg = +$('jobKg').value;
  const pricePerKg = +$('jobPrice').value;
  const paid = +$('jobPaid').value;

  if (!(kg > 0) || !(pricePerKg >= 0)) return toast('أدخل بيانات صحيحة');
  const total = kg * pricePerKg;
  if (paid < 0 || paid > total) return toast('المدفوع غير صحيح');

  DB.seq.job++;
  const job = {
    id: DB.seq.job,
    no: 'F-' + DB.seq.job,
    customerId, gas, kg,
    cylinderSize, cylinderOwnership,
    pricePerKg, total, paid,
    date: today(),
    status: 'pending'
  };
  DB.fillingJobs.push(job);
  logAction('طلب تعبئة جديد ' + job.no);
  saveData(DB);
  toast('تم حفظ الطلب. اضغط إتمام لتحديث المخزون.');
  showDashPage('filling');
}

function completeJob(id) {
  if (!guardLocked()) return;
  const job = findById(DB.fillingJobs, id);
  if (!job || job.status !== 'pending') return;

  // Deduct from cylinders stock (customer brings cylinder, we fill it — gas comes from tanks)
  const tank = DB.tanks.find(t => t.gas === job.gas);
  if (!tank) return toast('لا يوجد تنك لهذا الغاز');
  if (tank.quantity < job.kg) return toast(`مرفوض: الرصيد في ${tank.name} غير كافٍ`);

  tank.quantity -= job.kg;
  job.status = 'completed';
  logAction('إتمام تعبئة ' + job.no);
  saveData(DB);
  toast('تم إتمام التعبئة وتحديث المخزون');
  showDashPage('filling');
}

// ===== Other renderers (tanks, cylinders, sales, purchases, etc.) =====
// (Same as previous version — omitted here for brevity, but they follow the same pattern)

function renderTanks() {
  const tanks = DB.tanks;
  return `
    <div class="grid">
      ${tanks.map(t => {
    const pct = Math.round((t.quantity / t.capacity) * 100);
    const low = t.quantity <= t.minLevel;
    return `
          <div class="card">
            <h3>${esc(t.name)} · ${gasName(t.gas)} ${low ? '<span class="pill red">منخفض</span>' : '<span class="pill green">نشط</span>'}</h3>
            <div class="progress-bar ${low ? 'low' : ''}">
              <span class="fill" style="width:${pct}%"></span>
            </div>
            <p>${fmt(t.quantity)} / ${fmt(t.capacity)} كجم · ${pct}%</p>
            <p class="text-muted text-sm mt-1">الموقع: ${esc(t.location)} · حد أدنى: ${fmt(t.minLevel)} كجم</p>
          </div>
        `;
  }).join('')}
    </div>

    <h3 class="mt-3 mb-2">تسجيل حركة تنك</h3>
    <div class="card">
      <div class="form-row">
        <div class="form-group">
          <label>التنك</label>
          <select id="tankSelect">
            ${tanks.map(t => `<option value="${t.id}">${esc(t.name)} – ${gasName(t.gas)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>نوع الحركة</label>
          <select id="tankMoveType">
            <option value="in">وارد من مورد</option>
            <option value="out">سحب للبيع</option>
            <option value="adjust">تسوية: قراءة فعلية جديدة</option>
          </select>
        </div>
        <div class="form-group">
          <label>الكمية (كجم)</label>
          <input id="tankMoveQty" type="number" value="1000" min="0">
        </div>
        <div class="form-group">
          <label>ملاحظة</label>
          <input id="tankMoveNote" placeholder="اختياري">
        </div>
      </div>
      <button class="btn" onclick="recordTankMove()">${icon('plus', 16)} تسجيل الحركة</button>
    </div>
  `;
}

async function recordTankMove() {
  if (!guardLocked()) return;
  const tankId = +$('tankSelect').value;
  const type = $('tankMoveType').value;
  const qty = +$('tankMoveQty').value;
  const note = $('tankMoveNote').value;
  const tank = findById(DB.tanks, tankId);
  if (!tank) return toast('التنك غير موجود');
  if (!(qty >= 0)) return toast('أدخل كمية صحيحة');

  let newQty = tank.quantity;
  if (type === 'in') {
    if (tank.quantity + qty > tank.capacity) return toast('مرفوض: تتجاوز السعة القصوى');
    newQty = tank.quantity + qty;
  } else if (type === 'out') {
    if (qty > tank.quantity) return toast('مرفوض: الرصيد لا يصبح سالبًا');
    newQty = tank.quantity - qty;
  } else {
    if (qty > tank.capacity) return toast('مرفوض: تتجاوز السعة');
    newQty = qty;
  }

  const result = await apiAdminFetch(`/api/tanks/${tankId}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity: newQty })
  });
  if (!result.ok) return toast(result.error);
  tank.quantity = newQty;
  logAction(`${tank.name}: ${type} ${fmt(qty)} كجم`);
  toast(`تم حفظ الرصيد في قاعدة البيانات: ${fmt(newQty)} كجم`);
  showDashPage('tanks');
}

// ===== Website settings editor =====
function escapeSettingValue(value) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderSettings() {
  const s = getSiteSettings();
  return `
    <div class="grid grid-2">
      <div class="card">
        <h3>هوية الموقع</h3>
        <div class="form-row mt-2">
          <div class="form-group"><label>اسم العلامة</label><input id="setBrandName" value="${escapeSettingValue(s.brandName)}"></div>
          <div class="form-group"><label>الشعار بالإنجليزية</label><input id="setBrandTagline" value="${escapeSettingValue(s.brandTagline)}"></div>
        </div>
        <div class="form-row mt-2">
          <div class="form-group"><label>اللون الأساسي</label><input id="setPrimaryColor" type="color" value="${escapeSettingValue(s.primaryColor)}"></div>
          <div class="form-group"><label>لون التمييز</label><input id="setAccentColor" type="color" value="${escapeSettingValue(s.accentColor)}"></div>
        </div>
        <button class="btn mt-2" onclick="saveWebsiteSettings()">حفظ الهوية والألوان</button>
      </div>

      <div class="card">
        <h3>بيانات التواصل</h3>
        <div class="form-row mt-2">
          <div class="form-group"><label>رقم الهاتف</label><input id="setPhone" value="${escapeSettingValue(s.phone)}"></div>
          <div class="form-group"><label>رقم الهاتف الدولي</label><input id="setPhoneLink" value="${escapeSettingValue(s.phoneLink)}"></div>
          <div class="form-group"><label>واتساب الدولي</label><input id="setWhatsapp" value="${escapeSettingValue(s.whatsapp)}"></div>
          <div class="form-group"><label>البريد الإلكتروني</label><input id="setEmail" type="email" value="${escapeSettingValue(s.email)}"></div>
          <div class="form-group"><label>ساعات العمل</label><input id="setHours" value="${escapeSettingValue(s.workingHours)}"></div>
        </div>
        <button class="btn mt-2" onclick="saveWebsiteSettings()">حفظ بيانات التواصل</button>
      </div>

      <div class="card">
        <h3>موقعي المصنع</h3>
        <div class="form-row mt-2">
          <div class="form-group"><label>اسم الفرع الأول</label><input id="setBranch1Name" value="${escapeSettingValue(s.branch1Name)}"></div>
          <div class="form-group"><label>عنوان الفرع الأول</label><input id="setBranch1Address" value="${escapeSettingValue(s.branch1Address)}"></div>
          <div class="form-group"><label>اسم الفرع الثاني</label><input id="setBranch2Name" value="${escapeSettingValue(s.branch2Name)}"></div>
          <div class="form-group"><label>عنوان الفرع الثاني</label><input id="setBranch2Address" value="${escapeSettingValue(s.branch2Address)}"></div>
        </div>
        <button class="btn mt-2" onclick="saveWebsiteSettings()">حفظ الفرعين</button>
      </div>

      <div class="card">
        <h3>المحتوى الرئيسي</h3>
        <div class="form-group mt-2"><label>شارة الواجهة</label><input id="setHeroBadge" value="${escapeSettingValue(s.heroBadge)}"></div>
        <div class="form-group mt-2"><label>عنوان الواجهة</label><input id="setHeroTitle" value="${escapeSettingValue(s.heroTitle)}"></div>
        <div class="form-group mt-2"><label>وصف الواجهة</label><textarea id="setHeroDescription" rows="3">${escapeSettingValue(s.heroDescription)}</textarea></div>
        <div class="form-group mt-2"><label>عنوان الدعوة للإجراء</label><input id="setCtaTitle" value="${escapeSettingValue(s.ctaTitle)}"></div>
        <div class="form-group mt-2"><label>وصف الدعوة للإجراء</label><input id="setCtaDescription" value="${escapeSettingValue(s.ctaDescription)}"></div>
        <button class="btn mt-2" onclick="saveWebsiteSettings()">حفظ محتوى الموقع</button>
      </div>
    </div>

    <div class="card mt-3">
      <h3>بيانات الدخول</h3>
      <div class="form-row mt-2">
        <div class="form-group"><label>اسم المستخدم</label><input id="setNewUser" autocomplete="username"></div>
        <div class="form-group"><label>كلمة المرور الحالية</label><input id="setCurrentPass" type="password"></div>
        <div class="form-group"><label>كلمة مرور جديدة</label><input id="setNewPass" type="password"></div>
        <div class="form-group"><label>تأكيد كلمة المرور</label><input id="setNewPass2" type="password"></div>
      </div>
      <button class="btn secondary mt-2" onclick="changePassword()">تحديث بيانات الدخول</button>
      <button class="btn ghost mt-2" onclick="resetWebsiteSettings()">إعادة ضبط إعدادات الموقع</button>
    </div>

    <div class="card mt-3">
      <h3>إعدادات الصفحة الرئيسية</h3>
      <div class="form-row mt-2">
        <div class="form-group"><label>إحصاء 1</label><input id="setStat1Value" value="${escapeSettingValue(s.stat1Value)}"></div>
        <div class="form-group"><label>اسم إحصاء 1</label><input id="setStat1Label" value="${escapeSettingValue(s.stat1Label)}"></div>
        <div class="form-group"><label>إحصاء 2</label><input id="setStat2Value" value="${escapeSettingValue(s.stat2Value)}"></div>
        <div class="form-group"><label>اسم إحصاء 2</label><input id="setStat2Label" value="${escapeSettingValue(s.stat2Label)}"></div>
        <div class="form-group"><label>إحصاء 3</label><input id="setStat3Value" value="${escapeSettingValue(s.stat3Value)}"></div>
        <div class="form-group"><label>اسم إحصاء 3</label><input id="setStat3Label" value="${escapeSettingValue(s.stat3Label)}"></div>
        <div class="form-group"><label>إحصاء 4</label><input id="setStat4Value" value="${escapeSettingValue(s.stat4Value)}"></div>
        <div class="form-group"><label>اسم إحصاء 4</label><input id="setStat4Label" value="${escapeSettingValue(s.stat4Label)}"></div>
      </div>
      <div class="form-row mt-2">
        <div class="form-group"><label>عنوان قسم المميزات</label><input id="setFeaturesTitle" value="${escapeSettingValue(s.featuresTitle)}"></div>
        <div class="form-group"><label>وصف قسم المميزات</label><input id="setFeaturesDescription" value="${escapeSettingValue(s.featuresDescription)}"></div>
        <div class="form-group"><label>عنوان قسم الخطوات</label><input id="setStepsTitle" value="${escapeSettingValue(s.stepsTitle)}"></div>
        <div class="form-group"><label>وصف قسم الخطوات</label><input id="setStepsDescription" value="${escapeSettingValue(s.stepsDescription)}"></div>
      </div>
      <button class="btn mt-2" onclick="saveWebsiteSettings()">حفظ إعدادات الصفحة الرئيسية</button>
    </div>
  `;
}

function saveWebsiteSettings() {
  const s = getSiteSettings();
  const values = {
    brandName: $('setBrandName')?.value.trim() || s.brandName,
    brandTagline: $('setBrandTagline')?.value.trim() || s.brandTagline,
    primaryColor: $('setPrimaryColor')?.value || s.primaryColor,
    accentColor: $('setAccentColor')?.value || s.accentColor,
    phone: $('setPhone')?.value.trim() || s.phone,
    phoneLink: $('setPhoneLink')?.value.trim() || s.phoneLink,
    whatsapp: $('setWhatsapp')?.value.trim() || s.whatsapp,
    email: $('setEmail')?.value.trim() || s.email,
    workingHours: $('setHours')?.value.trim() || s.workingHours,
    branch1Name: $('setBranch1Name')?.value.trim() || s.branch1Name,
    branch1Address: $('setBranch1Address')?.value.trim() || s.branch1Address,
    branch2Name: $('setBranch2Name')?.value.trim() || s.branch2Name,
    branch2Address: $('setBranch2Address')?.value.trim() || s.branch2Address,
    heroBadge: $('setHeroBadge')?.value.trim() || s.heroBadge,
    heroTitle: $('setHeroTitle')?.value.trim() || s.heroTitle,
    heroDescription: $('setHeroDescription')?.value.trim() || s.heroDescription,
    ctaTitle: $('setCtaTitle')?.value.trim() || s.ctaTitle,
    ctaDescription: $('setCtaDescription')?.value.trim() || s.ctaDescription,
    stat1Value: $('setStat1Value')?.value.trim() || s.stat1Value,
    stat1Label: $('setStat1Label')?.value.trim() || s.stat1Label,
    stat2Value: $('setStat2Value')?.value.trim() || s.stat2Value,
    stat2Label: $('setStat2Label')?.value.trim() || s.stat2Label,
    stat3Value: $('setStat3Value')?.value.trim() || s.stat3Value,
    stat3Label: $('setStat3Label')?.value.trim() || s.stat3Label,
    stat4Value: $('setStat4Value')?.value.trim() || s.stat4Value,
    stat4Label: $('setStat4Label')?.value.trim() || s.stat4Label,
    featuresTitle: $('setFeaturesTitle')?.value.trim() || s.featuresTitle,
    featuresDescription: $('setFeaturesDescription')?.value.trim() || s.featuresDescription,
    stepsTitle: $('setStepsTitle')?.value.trim() || s.stepsTitle,
    stepsDescription: $('setStepsDescription')?.value.trim() || s.stepsDescription
  };
  saveSiteSettings(values);
  logAction('تحديث إعدادات موقع TITAN GASES');
  toast('تم حفظ إعدادات الموقع وتطبيقها');
  showDashPage('settings');
}

function resetWebsiteSettings() {
  if (!confirm('هل تريد إعادة ضبط إعدادات الموقع إلى القيم الافتراضية؟')) return;
  resetSiteSettings();
  logAction('إعادة ضبط إعدادات الموقع');
  toast('تمت إعادة ضبط إعدادات الموقع');
  showDashPage('settings');
}

// ===== Renderers map =====
const DASH_RENDERERS = {
  overview: renderOverview,
  filling: renderFilling,
  tanks: renderTanks,
  cylinders: renderCylinders,
  sales: renderSales,
  purchases: renderPurchases,
  customers: renderCustomers,
  suppliers: renderSuppliers,
  expenses: renderExpenses,
  finance: renderFinance,
  reports: renderReports,
  messages: renderMessages,
  audit: renderAudit,
  settings: renderSettings,
  daily: renderDaily
};

function renderDaily() {
  const pnl = computePnL(s => s.date === today(), e => e.date === today(), j => j.date === today());
  return `<div class="kpi-grid"><div class="card kpi"><div class="kpi-label">مبيعات اليوم</div><div class="kpi-value">${fmt(pnl.revenue)} ج</div></div><div class="card kpi"><div class="kpi-label">مصروفات اليوم</div><div class="kpi-value">${fmt(pnl.expenses)} ج</div></div><div class="card kpi"><div class="kpi-label">صافي الربح</div><div class="kpi-value">${fmt(pnl.net)} ج</div></div></div>`;
}

window.addEventListener('load', () => {
  if (sessionStorage.getItem('titan_logged_in') !== '1') return;
  if (typeof initDashboard === 'function') initDashboard();
});

function statusPill(status) {
  const labels = {
    pending: ['قيد الانتظار', 'yellow'],
    completed: ['مكتمل', 'green'],
    approved: ['معتمد', 'green'],
    cancelled: ['ملغي', 'red'],
    draft: ['مسودة', 'yellow']
  };
  const [label, tone] = labels[status] || [status, 'yellow'];
  return `<span class="pill ${tone}">${label}</span>`;
}

function tableHTML(headers, rows) {
  if (!rows.length) return `<div class="card"><p class="text-muted">لا توجد بيانات بعد.</p></div>`;
  return `<div class="table-wrap"><table><thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

// ===== Complete remaining dashboard sections =====
function renderCylinders() {
  return `<div class="grid grid-3">${DB.cylinders.map(c => `
      <div class="card"><h3>${gasName(c.gas)} · ${c.size} كجم</h3>
        <div class="form-row mt-2">
          <div class="form-group"><label>ممتلئة</label><input id="cyFull${c.id}" type="number" value="${c.full}" min="0"></div>
          <div class="form-group"><label>فارغة</label><input id="cyEmpty${c.id}" type="number" value="${c.empty}" min="0"></div>
          <div class="form-group"><label>عند العملاء</label><input id="cyCustomer${c.id}" type="number" value="${c.withCustomer}" min="0"></div>
          <div class="form-group"><label>صيانة</label><input id="cyMaintenance${c.id}" type="number" value="${c.maintenance}" min="0"></div>
          <div class="form-group"><label>تالفة</label><input id="cyDamaged${c.id}" type="number" value="${c.damaged}" min="0"></div>
        </div>
        <button class="btn mt-2" onclick="saveCylinder(${c.id})">حفظ الأسطوانات</button>
      </div>`).join('')}</div>`;
}

async function saveCylinder(id) {
  const c = findById(DB.cylinders, id); if (!c) return;
  const ids = ['cyFull', 'cyEmpty', 'cyCustomer', 'cyMaintenance', 'cyDamaged'];
  const keys = ['full', 'empty', 'withCustomer', 'maintenance', 'damaged'];
  ids.forEach((prefix, i) => { c[keys[i]] = Math.max(0, +($(prefix + id)?.value || 0)); });
  const result = await apiAdminFetch(`/api/cylinders/${id}`, {
    method: 'PUT',
    body: JSON.stringify(c)
  });
  if (!result.ok) return toast(result.error);
  logAction(`تحديث مخزون ${gasName(c.gas)} ${c.size} كجم`);
  toast('تم حفظ مخزون الأسطوانات في قاعدة البيانات');
  showDashPage('cylinders');
}

function renderSales() {
  const rows = DB.sales.slice().sort((a, b) => b.id - a.id).map(s => [s.no, esc(findById(DB.customers, s.customerId)?.name || '-'), gasName(s.gas), fmt(s.kg) + ' كجم', fmt(s.total) + ' ج', fmt(s.paid) + ' ج', statusPill(s.status)]);
  return `<div class="card"><h3>سجل المبيعات</h3>${tableHTML(['رقم', 'العميل', 'الغاز', 'الكمية', 'الإجمالي', 'المدفوع', 'الحالة'], rows)}</div>`;
}

function renderPurchases() {
  const rows = DB.purchases.slice().sort((a, b) => b.id - a.id).map(p => [p.no, esc(findById(DB.suppliers, p.supplierId)?.name || '-'), gasName(p.gas), fmt(p.kg) + ' كجم', fmt(p.total) + ' ج', fmt(p.paid) + ' ج', statusPill(p.status)]);
  return `<div class="card"><h3>سجل المشتريات</h3>${tableHTML(['رقم', 'المورد', 'الغاز', 'الكمية', 'الإجمالي', 'المدفوع', 'الحالة'], rows)}</div>`;
}

function renderCustomers() {
  return `<div class="card"><h3>العملاء</h3><div class="table-wrap mt-2"><table><thead><tr><th>الاسم</th><th>الهاتف</th><th>النوع</th><th>حد الائتمان</th></tr></thead><tbody>${DB.customers.map(c => `<tr><td>${esc(c.name)}</td><td>${esc(c.phone)}</td><td>${c.type === 'company' ? 'شركة' : 'ورشة'}</td><td>${fmt(c.creditLimit)} ج</td></tr>`).join('')}</tbody></table></div></div>`;
}

function renderSuppliers() {
  return `<div class="card"><h3>الموردون</h3><div class="table-wrap mt-2"><table><thead><tr><th>المورد</th><th>الهاتف</th><th>الغازات</th></tr></thead><tbody>${DB.suppliers.map(s => `<tr><td>${esc(s.name)}</td><td>${esc(s.phone)}</td><td>${s.gases.map(gasName).join('، ')}</td></tr>`).join('')}</tbody></table></div></div>`;
}

function renderExpenses() {
  const rows = DB.expenses.slice().sort((a, b) => b.id - a.id).map(e => [e.category, fmt(e.amount) + ' ج', esc(e.note || ''), e.date]);
  return `<div class="card"><h3>المصروفات</h3>${tableHTML(['الفئة', 'المبلغ', 'البيان', 'التاريخ'], rows)}</div>`;
}

function renderFinance() {
  const pnl = computePnL(() => true, () => true, () => true);
  return `<div class="kpi-grid"><div class="card kpi"><div class="kpi-label">الإيرادات</div><div class="kpi-value">${fmt(pnl.revenue)} ج</div></div><div class="card kpi"><div class="kpi-label">المصروفات</div><div class="kpi-value">${fmt(pnl.expenses)} ج</div></div><div class="card kpi"><div class="kpi-label">التكلفة</div><div class="kpi-value">${fmt(pnl.cogs)} ج</div></div><div class="card kpi"><div class="kpi-label">صافي الربح</div><div class="kpi-value">${fmt(pnl.net)} ج</div></div></div>`;
}

function renderReports() {
  return `<div class="grid grid-2"><div class="card"><h3>تقرير المخزون</h3><p class="mt-2">إجمالي التنكات: ${fmt(sumBy(DB.tanks, 'quantity'))} كجم</p><p>أسطوانات ممتلئة: ${fmt(sumBy(DB.cylinders, 'full'))}</p></div><div class="card"><h3>تقرير الأعمال</h3><p class="mt-2">المبيعات: ${DB.sales.length}</p><p>التعبئات المكتملة: ${completedJobs().length}</p><p>الرسائل الجديدة: ${(DB.contactMessages || []).filter(m => m.status === 'new').length}</p></div></div>`;
}

function renderMessages() {
  const msgs = (DB.contactMessages || []).slice().sort((a, b) => b.id - a.id);
  if (!msgs.length) return `<div class="card"><p class="text-muted">لا توجد رسائل بعد.</p></div>`;
  return `<div class="grid">${msgs.map(m => `<div class="card"><h3>${esc(m.name)}</h3><p class="mt-2"><strong>الهاتف:</strong> ${esc(m.phone)}</p><p><strong>الفرع:</strong> ${esc(m.branch || '-')}</p><p><strong>الغاز:</strong> ${esc(m.gas || '-')}</p><p><strong>الكمية:</strong> ${esc(m.qty || '-')} كجم</p><p><strong>الرسالة:</strong> ${esc(m.notes || '-')}</p></div>`).join('')}</div>`;
}

function renderAudit() {
  return tableHTML(['الوقت', 'الإجراء', 'المستخدم'], (DB.log || []).map(l => [esc(l.time), esc(l.action), esc(l.user)]));
}

// Shared Railway-admin fetch helper for dashboard database mutations
async function apiAdminFetch(path, options = {}) {
  const apiUrl = window.TITAN_CONFIG?.apiUrl;
  const token = sessionStorage.getItem('titan_api_token') || window.TITAN_CONFIG?.adminToken;
  if (!apiUrl || !token) return { ok: false, error: 'API غير متصل أو التوكن غير موجود' };
  try {
    const response = await fetch(`${apiUrl}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}`, ...(options.headers || {}) }
    });
    const body = await response.json().catch(() => ({}));
    return response.ok ? { ok: true, body } : { ok: false, error: body.error || 'فشل الاتصال بقاعدة البيانات' };
  } catch (error) {
    return { ok: false, error: 'تعذر الاتصال بـRailway' };
  }
}