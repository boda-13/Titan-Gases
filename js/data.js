/* ================================================================
   TITAN GASES – Data Layer (API-first with in-memory fallback)
   Business: Filling service + Sales by kilogram
   ================================================================ */

const DATA_KEY = 'titan_gases_data_v1';

/**
 * Seed demo data
 */
function seedData() {
    const gases = {
        N2: { name: 'نيتروجين', nameEn: 'Nitrogen', symbol: 'N₂', avgCost: 20, color: '#D6A85F', pricePerKg: 30 },
        AR: { name: 'أرجون', nameEn: 'Argon', symbol: 'Ar', avgCost: 35, color: '#A97732', pricePerKg: 50 },
        CO2: { name: 'ثاني أكسيد الكربون', nameEn: 'Carbon Dioxide', symbol: 'CO₂', avgCost: 12, color: '#0B1420', pricePerKg: 18 }
    };

    const tanks = [
        { id: 1, name: 'تنك 1', gas: 'N2', capacity: 50000, quantity: 30000, minLevel: 10000, location: 'المخزن A' },
        { id: 2, name: 'تنك 2', gas: 'AR', capacity: 20000, quantity: 8000, minLevel: 4000, location: 'المخزن A' },
        { id: 3, name: 'تنك 3', gas: 'CO2', capacity: 30000, quantity: 5400, minLevel: 6000, location: 'المخزن B' },
        { id: 4, name: 'تنك 4', gas: 'N2', capacity: 40000, quantity: 26000, minLevel: 8000, location: 'المخزن B' }
    ];

    // Cylinders: customer-owned and factory-owned
    const cylinders = [
        { id: 1, gas: 'N2', size: 10, full: 50, empty: 20, withCustomer: 12, maintenance: 2, damaged: 0, ownership: 'factory' },
        { id: 2, gas: 'AR', size: 20, full: 6, empty: 15, withCustomer: 9, maintenance: 1, damaged: 0, ownership: 'factory' },
        { id: 3, gas: 'CO2', size: 25, full: 40, empty: 10, withCustomer: 7, maintenance: 2, damaged: 1, ownership: 'factory' }
    ];

    const customers = [
        { id: 1, name: 'شركة النيل للصناعات', phone: '0100 111 1111', type: 'company', creditLimit: 100000 },
        { id: 2, name: 'مصنع الدلتا', phone: '0100 222 2222', type: 'company', creditLimit: 75000 },
        { id: 3, name: 'ورشة الأمل', phone: '0100 333 3333', type: 'workshop', creditLimit: 20000 }
    ];

    const suppliers = [
        { id: 1, name: 'الشركة الصناعية للغازات', phone: '0100 444 4444', gases: ['N2', 'CO2'] },
        { id: 2, name: 'مورد الأرجون', phone: '0100 555 5555', gases: ['AR'] }
    ];

    const sales = [];
    const purchases = [];
    const fillingJobs = []; // NEW: filling service jobs
    let seqSale = 1040;
    let seqPurchase = 300;
    let seqJob = 100;

    // Seed 7 days of sales history (by kg)
    for (let i = 6; i >= 0; i--) {
        const kg = 800 + i * 150;
        const price = 30;
        const total = kg * price;
        const paid = i % 3 === 0 ? Math.round(total / 2) : total;
        seqSale++;
        sales.push({
            id: seqSale,
            no: 'S-' + seqSale,
            customerId: 1 + (i % 2),
            gas: 'N2',
            tankId: 1,
            kg: kg,
            pricePerKg: price,
            discount: 0,
            total: total,
            paid: paid,
            cogs: kg * 20,
            date: daysAgo(i),
            status: 'approved',
            type: 'bulk'
        });
    }

    // Seed filling jobs (customer brings cylinder, we fill by kg)
    seqJob++;
    fillingJobs.push({
        id: seqJob,
        no: 'F-' + seqJob,
        customerId: 3,
        gas: 'CO2',
        kg: 15,
        cylinderSize: 25,
        cylinderOwnership: 'customer',
        pricePerKg: 18,
        total: 270,
        paid: 270,
        date: today(),
        status: 'completed'
    });

    seqJob++;
    fillingJobs.push({
        id: seqJob,
        no: 'F-' + seqJob,
        customerId: 1,
        gas: 'N2',
        kg: 8,
        cylinderSize: 10,
        cylinderOwnership: 'customer',
        pricePerKg: 30,
        total: 240,
        paid: 0,
        date: today(),
        status: 'pending'
    });

    // Seed purchases
    seqPurchase++;
    purchases.push({
        id: seqPurchase,
        no: 'P-' + seqPurchase,
        supplierId: 1,
        gas: 'CO2',
        tankId: 3,
        kg: 3000,
        costPerKg: 12,
        transport: 500,
        total: 36500,
        paid: 20000,
        date: today(),
        status: 'approved'
    });

    seqPurchase++;
    purchases.push({
        id: seqPurchase,
        no: 'P-' + seqPurchase,
        supplierId: 2,
        gas: 'AR',
        tankId: 2,
        kg: 1500,
        costPerKg: 35,
        transport: 300,
        total: 52800,
        paid: 30000,
        date: daysAgo(1),
        status: 'approved'
    });

    const expenses = [
        { id: 1, category: 'النقل', amount: 3200, note: 'توصيل طلبات', date: today() },
        { id: 2, category: 'الكهرباء والمرافق', amount: 2400, note: 'فاتورة الشهر', date: today() },
        { id: 3, category: 'الصيانة', amount: 1800, note: 'صيانة تنك 2', date: daysAgo(1) },
        { id: 4, category: 'الرواتب', amount: 15000, note: 'رواتب شهرية', date: daysAgo(5) }
    ];

    const log = [
        { time: new Date().toLocaleString('ar-EG'), action: 'اعتماد فاتورة بيع S-1042', user: 'أحمد' },
        { time: new Date().toLocaleString('ar-EG'), action: 'تسجيل وارد تنك 1', user: 'منى' },
        { time: new Date().toLocaleString('ar-EG'), action: 'تعديل سعر أرجون', user: 'المدير' }
    ];

    return {
        gases, tanks, cylinders, customers, suppliers,
        sales, purchases, fillingJobs, expenses, log,
        closedDays: [],
        seq: { sale: seqSale, purchase: seqPurchase, job: seqJob },
        inventoryMovements: []
    };
}

/**
 * Load data from API or seed
 */
async function loadData() {
    const apiUrl = window.TITAN_CONFIG?.apiUrl;
    if (apiUrl) {
        try {
            const token = sessionStorage.getItem('titan_api_token') || window.TITAN_CONFIG?.adminToken;
            const response = await fetch(`${apiUrl}/api/dashboard`, {
                headers: token ? { Authorization: `Bearer ${token}`, Accept: 'application/json' } : { Accept: 'application/json' }
            });
            if (response.ok) {
                const remote = await response.json();
                DB = normalizeRemoteData(remote);
                return DB;
            }
        } catch (error) {
            console.warn('Railway dashboard unavailable; using temporary demo state.', error);
        }
    }
    const fallback = seedData();
    DB = fallback;
    return fallback;
}

function normalizeRemoteData(remote) {
    const gases = Object.fromEntries((remote.gases || []).map(g => [g.code, {
        name: g.name_ar, nameEn: g.name_en, symbol: g.symbol,
        avgCost: Number(g.avg_cost), color: g.color, pricePerKg: Number(g.price_per_kg)
    }]));
    return {
        gases,
        tanks: (remote.tanks || []).map(t => ({ id: t.id, name: t.name, gas: t.gas_code, capacity: Number(t.capacity), quantity: Number(t.quantity), minLevel: Number(t.min_level), location: t.location })),
        cylinders: (remote.cylinders || []).map(c => ({ id: c.id, gas: c.gas_code, size: Number(c.size_kg), full: c.full_count, empty: c.empty_count, withCustomer: c.customer_count, maintenance: c.maintenance_count, damaged: c.damaged_count, ownership: c.ownership })),
        customers: (remote.customers || []).map(c => ({ id: c.id, name: c.name, phone: c.phone, type: c.type, creditLimit: Number(c.credit_limit) })),
        suppliers: (remote.suppliers || []).map(s => ({ id: s.id, name: s.name, phone: s.phone, gases: s.gases || [] })),
        sales: (remote.sales || []).map(s => ({ id: s.id, no: s.number, customerId: s.customer_id, gas: s.gas_code, tankId: s.tank_id, kg: Number(s.kg), pricePerKg: Number(s.price_per_kg), discount: Number(s.discount), total: Number(s.total), paid: Number(s.paid), cogs: Number(s.cogs), date: s.sale_date, status: s.status, type: s.type })),
        purchases: (remote.purchases || []).map(p => ({ id: p.id, no: p.number, supplierId: p.supplier_id, gas: p.gas_code, tankId: p.tank_id, kg: Number(p.kg), costPerKg: Number(p.cost_per_kg), transport: Number(p.transport), total: Number(p.total), paid: Number(p.paid), date: p.purchase_date, status: p.status })),
        fillingJobs: (remote.fillingJobs || []).map(j => ({ id: j.id, no: j.number, customerId: j.customer_id, gas: j.gas_code, kg: Number(j.kg), cylinderSize: Number(j.cylinder_size), cylinderOwnership: j.cylinder_ownership, pricePerKg: Number(j.price_per_kg), total: Number(j.total), paid: Number(j.paid), date: j.job_date, status: j.status })),
        expenses: (remote.expenses || []).map(e => ({ id: e.id, category: e.category, amount: Number(e.amount), note: e.note, date: e.expense_date })),
        log: (remote.log || []).map(l => ({ time: l.created_at, action: l.action, user: l.username })),
        contactMessages: remote.contactMessages || [],
        inventoryMovements: [], closedDays: [], seq: { sale: 1040, purchase: 300, job: 100 }
    };
}

function saveData(data) {
    DB = data;
}

// Global data reference
let DB = seedData();
loadData();

// ===== Data helpers =====
const gasName = g => DB.gases[g]?.name || g;
const gasSymbol = g => DB.gases[g]?.symbol || g;
const sumBy = (arr, fn) => arr.reduce((s, x) => s + (+(typeof fn === 'function' ? fn(x) : x[fn]) || 0), 0);
const findById = (arr, id) => arr.find(x => x.id == id);
const approvedSales = () => DB.sales.filter(s => s.status === 'approved');
const approvedPurchases = () => DB.purchases.filter(p => p.status === 'approved');
const completedJobs = () => DB.fillingJobs.filter(j => j.status === 'completed');
const todaySales = () => approvedSales().filter(s => s.date === today());
const todayJobs = () => completedJobs().filter(j => j.date === today());
const todayPurchases = () => approvedPurchases().filter(p => p.date === today());
const todayExpenses = () => DB.expenses.filter(e => e.date === today());

/**
 * Compute P&L for a given filter
 */
function computePnL(salesFilter, expFilter, jobFilter) {
    const sales = approvedSales().filter(salesFilter || (() => true));
    const jobs = completedJobs().filter(jobFilter || (() => true));
    const exps = DB.expenses.filter(expFilter || (() => true));
    const revenue = sumBy(sales, 'total') + sumBy(jobs, 'total');
    const cogs = sumBy(sales, 'cogs') + sumBy(jobs, j => j.kg * (DB.gases[j.gas]?.avgCost || 0));
    const gross = revenue - cogs;
    const expenses = sumBy(exps, 'amount');
    return { revenue, cogs, gross, expenses, net: gross - expenses };
}

/**
 * Log an action
 */
function logAction(action, user) {
    DB.log.unshift({
        time: new Date().toLocaleString('ar-EG'),
        action: action,
        user: user || 'admin'
    });
    DB.log = DB.log.slice(0, 200);
    saveData(DB);
}

/**
 * Check if a day is locked
 */
function isDayLocked(date) {
    return DB.closedDays.includes(date || today());
}

/**
 * Guard against editing locked days
 */
function guardLocked() {
    if (isDayLocked()) {
        toast('اليوم مُقفل. التعديل يتطلب صلاحية مدير.');
        return false;
    }
    return true;
}