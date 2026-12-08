import 'dotenv/config';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import pg from 'pg';

const { Pool } = pg;
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.PGSSLMODE === 'disable' ? false : { rejectUnauthorized: false }
});

const hash = password => crypto.createHash('sha256').update(`titan:${password}`).digest('hex');

await pool.query(await fs.readFile(new URL('../schema.sql', import.meta.url), 'utf8'));

await pool.query(`INSERT INTO gases(code,name_ar,name_en,symbol,avg_cost,price_per_kg,color) VALUES
  ('N2','نيتروجين','Nitrogen','N₂',20,30,'#D6A85F'),
  ('AR','أرجون','Argon','Ar',35,50,'#A97732'),
  ('CO2','ثاني أكسيد الكربون','Carbon Dioxide','CO₂',12,18,'#0B1420')
  ON CONFLICT(code) DO NOTHING`);

await pool.query(`INSERT INTO tanks(name,gas_code,capacity,quantity,min_level,location) SELECT x.* FROM (VALUES
  ('تنك 1','N2',50000,30000,10000,'المخزن A'),('تنك 2','AR',20000,8000,4000,'المخزن A'),
  ('تنك 3','CO2',30000,5400,6000,'المخزن B'),('تنك 4','N2',40000,26000,8000,'المخزن B')) AS x(name,gas_code,capacity,quantity,min_level,location)
  WHERE NOT EXISTS (SELECT 1 FROM tanks)`);

await pool.query(`INSERT INTO cylinders(gas_code,size_kg,full_count,empty_count,customer_count,maintenance_count,damaged_count)
  SELECT * FROM (VALUES ('N2',10,50,20,12,2,0),('AR',20,6,15,9,1,0),('CO2',25,40,10,7,2,1)) AS x(gas_code,size_kg,full_count,empty_count,customer_count,maintenance_count,damaged_count)
  WHERE NOT EXISTS (SELECT 1 FROM cylinders)`);

await pool.query(`INSERT INTO customers(name,phone,type,credit_limit) SELECT * FROM (VALUES
 ('شركة النيل للصناعات','0100 111 1111','company',100000),('مصنع الدلتا','0100 222 2222','company',75000),('ورشة الأمل','0100 333 3333','workshop',20000)) AS x(name,phone,type,credit_limit)
 WHERE NOT EXISTS (SELECT 1 FROM customers)`);

await pool.query(`INSERT INTO suppliers(name,phone,gases) SELECT * FROM (VALUES
 ('الشركة الصناعية للغازات','0100 444 4444','["N2","CO2"]'::jsonb),('مورد الأرجون','0100 555 5555','["AR"]'::jsonb)) AS x(name,phone,gases)
 WHERE NOT EXISTS (SELECT 1 FROM suppliers)`);

await pool.query(`INSERT INTO admin_users(id,username,password_hash) VALUES(1,$1,$2)
  ON CONFLICT(id) DO NOTHING`, [process.env.ADMIN_USERNAME || 'admin', hash(process.env.ADMIN_PASSWORD || 'admin123')]);

await pool.end();
console.log('TITAN GASES database migrated and seeded');
