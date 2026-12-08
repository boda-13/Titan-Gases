import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pg from 'pg';
import crypto from 'node:crypto';

const { Pool } = pg;
const app = express();
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.PGSSLMODE === 'disable' ? false : { rejectUnauthorized: false }
});

app.use(cors({ origin: process.env.FRONTEND_ORIGIN?.split(',') || '*' }));
app.use(express.json({ limit: '1mb' }));

async function query(text, params = []) {
    return pool.query(text, params);
}

async function ensureSchema() {
    const fs = await import('node:fs/promises');
    const schema = await fs.readFile(new URL('../schema.sql', import.meta.url), 'utf8');
    await pool.query(schema);
}

function requireAdmin(req, res, next) {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
    if (!process.env.ADMIN_API_TOKEN || token !== process.env.ADMIN_API_TOKEN) {
        return res.status(401).json({ error: 'غير مصرح' });
    }
    next();
}

const hashPassword = password => crypto.createHash('sha256').update(`titan:${password}`).digest('hex');

app.get('/api/health', async (_req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ ok: true, database: 'connected' });
    } catch (error) {
        res.status(503).json({ ok: false, error: 'database unavailable' });
    }
});

app.get('/api/settings', async (_req, res) => {
    const result = await query('SELECT * FROM site_settings WHERE id = 1');
    res.json(result.rows[0] || null);
});

app.put('/api/settings', requireAdmin, async (req, res) => {
    const s = req.body;
    const result = await query(`
    INSERT INTO site_settings (id, brand_name, brand_tagline, phone, phone_link, whatsapp, email, working_hours,
      branch1_name, branch1_address, branch2_name, branch2_address, hero_badge, hero_title, hero_description,
      cta_title, cta_description, accent_color, primary_color, surface_color, updated_at)
    VALUES (1,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,NOW())
    ON CONFLICT (id) DO UPDATE SET
      brand_name=EXCLUDED.brand_name, brand_tagline=EXCLUDED.brand_tagline, phone=EXCLUDED.phone,
      phone_link=EXCLUDED.phone_link, whatsapp=EXCLUDED.whatsapp, email=EXCLUDED.email,
      working_hours=EXCLUDED.working_hours, branch1_name=EXCLUDED.branch1_name,
      branch1_address=EXCLUDED.branch1_address, branch2_name=EXCLUDED.branch2_name,
      branch2_address=EXCLUDED.branch2_address, hero_badge=EXCLUDED.hero_badge,
      hero_title=EXCLUDED.hero_title, hero_description=EXCLUDED.hero_description,
      cta_title=EXCLUDED.cta_title, cta_description=EXCLUDED.cta_description,
      accent_color=EXCLUDED.accent_color, primary_color=EXCLUDED.primary_color,
      surface_color=EXCLUDED.surface_color, updated_at=NOW()
    RETURNING *
  `, [s.brandName, s.brandTagline, s.phone, s.phoneLink, s.whatsapp, s.email, s.workingHours,
    s.branch1Name, s.branch1Address, s.branch2Name, s.branch2Address, s.heroBadge, s.heroTitle, s.heroDescription,
    s.ctaTitle, s.ctaDescription, s.accentColor, s.primaryColor, s.surfaceColor]);
    res.json(result.rows[0]);
});

app.get('/api/dashboard', requireAdmin, async (_req, res) => {
    const [gases, tanks, cylinders, customers, suppliers, sales, purchases, jobs, expenses, messages, log] = await Promise.all([
        query('SELECT * FROM gases ORDER BY code'), query('SELECT * FROM tanks ORDER BY id'),
        query('SELECT * FROM cylinders ORDER BY id'), query('SELECT * FROM customers ORDER BY id'),
        query('SELECT * FROM suppliers ORDER BY id'), query('SELECT * FROM sales ORDER BY id DESC'),
        query('SELECT * FROM purchases ORDER BY id DESC'), query('SELECT * FROM filling_jobs ORDER BY id DESC'),
        query('SELECT * FROM expenses ORDER BY expense_date DESC'), query('SELECT * FROM contact_messages ORDER BY id DESC'),
        query('SELECT * FROM audit_log ORDER BY id DESC LIMIT 100')
    ]);
    res.json({
        gases: gases.rows, tanks: tanks.rows, cylinders: cylinders.rows, customers: customers.rows,
        suppliers: suppliers.rows, sales: sales.rows, purchases: purchases.rows, fillingJobs: jobs.rows,
        expenses: expenses.rows, contactMessages: messages.rows, log: log.rows
    });
});

app.post('/api/messages', async (req, res) => {
    const m = req.body;
    const result = await query(`INSERT INTO contact_messages
    (name,phone,email,branch,gas,quantity,own_cylinder,service,location,notes,status)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'new') RETURNING *`,
        [m.name, m.phone, m.email || null, m.branch || null, m.gas || null, m.qty || null, m.ownCyl === 'yes', m.service || null, m.location || null, m.notes || null]);
    res.status(201).json(result.rows[0]);
});

app.post('/api/audit', requireAdmin, async (req, res) => {
    const result = await query('INSERT INTO audit_log(action,username) VALUES($1,$2) RETURNING *', [req.body.action || 'إجراء إداري', req.body.username || 'admin']);
    res.status(201).json(result.rows[0]);
});

app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    const result = await query('SELECT * FROM admin_users WHERE id = 1');
    const admin = result.rows[0];
    if (!admin || username !== admin.username || hashPassword(password) !== admin.password_hash) {
        return res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });
    }
    const token = process.env.ADMIN_API_TOKEN || 'change-me';
    res.json({ token, username: admin.username });
});

app.post('/api/auth/password', requireAdmin, async (req, res) => {
    const { username, currentPassword, newPassword } = req.body;
    const result = await query('SELECT * FROM admin_users WHERE id = 1');
    const admin = result.rows[0];
    if (!admin || hashPassword(currentPassword) !== admin.password_hash) {
        return res.status(401).json({ error: 'كلمة المرور الحالية غير صحيحة' });
    }
    await query('UPDATE admin_users SET username=$1,password_hash=$2 WHERE id=1', [username || admin.username, hashPassword(newPassword)]);
    res.json({ ok: true });
});

app.put('/api/tanks/:id', requireAdmin, async (req, res) => {
    const { quantity } = req.body;
    const result = await query('UPDATE tanks SET quantity=$1 WHERE id=$2 RETURNING *', [quantity, req.params.id]);
    res.json(result.rows[0]);
});

app.put('/api/cylinders/:id', requireAdmin, async (req, res) => {
    const c = req.body;
    const result = await query(`UPDATE cylinders SET full_count=$1,empty_count=$2,customer_count=$3,maintenance_count=$4,damaged_count=$5 WHERE id=$6 RETURNING *`,
        [c.full, c.empty, c.withCustomer, c.maintenance, c.damaged, req.params.id]);
    res.json(result.rows[0]);
});

app.post('/api/filling', requireAdmin, async (req, res) => {
    const j = req.body;
    const result = await query(`INSERT INTO filling_jobs(number,customer_id,gas_code,kg,cylinder_size,cylinder_ownership,price_per_kg,total,paid,job_date,status)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,CURRENT_DATE,$10) RETURNING *`,
        [j.no, j.customerId, j.gas, j.kg, j.cylinderSize, j.cylinderOwnership, j.pricePerKg, j.total, j.paid, j.status || 'pending']);
    res.status(201).json(result.rows[0]);
});

app.post('/api/filling/:id/complete', requireAdmin, async (req, res) => {
    const jobResult = await query('SELECT * FROM filling_jobs WHERE id=$1', [req.params.id]);
    const job = jobResult.rows[0];
    if (!job) return res.status(404).json({ error: 'التعبئة غير موجودة' });
    await query('UPDATE filling_jobs SET status=$1 WHERE id=$2', ['completed', req.params.id]);
    await query('UPDATE tanks SET quantity=GREATEST(quantity-$1,0) WHERE gas_code=$2', [job.kg, job.gas_code]);
    res.json({ ok: true });
});

const port = Number(process.env.PORT || 8080);
ensureSchema().then(() => {
    app.listen(port, () => console.log(`TITAN GASES API listening on ${port}`));
}).catch(error => {
    console.error('Failed to initialize database schema', error);
    process.exit(1);
});
