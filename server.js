/**
 * TVS Fasteners — backend server
 * Uses 'nedb-promises' (pure JS, no C++ build tools needed)
 * + xlsx for Excel export + express for serving
 */
const path    = require('path');
const fs      = require('fs');
const express = require('express');
const XLSX    = require('xlsx');
const Datastore = require('@seald-io/nedb');
const cors = require('cors');
const app = express();
app.use(cors({ origin: 'https://bnfboltnut.com' }));  // ← ADD THIS LINE (line 11)
const PORT     = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const XLSX_PATH = path.join(DATA_DIR, 'clients.xlsx');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

/* ---------- Datastores (pure-JS flat-file DBs) ---------- */
const users = new Datastore({ filename: path.join(DATA_DIR, 'users.db'),  autoload: true });
const leads = new Datastore({ filename: path.join(DATA_DIR, 'leads.db'),  autoload: true });

users.ensureIndex({ fieldName: 'mobile', unique: true });

/* ---------- Excel export ---------- */
async function exportExcel() {
  try {
    const allUsers = await users.findAsync({});
    const allLeads = await leads.findAsync({});

    const fmtUsers = allUsers.length
      ? allUsers.map(u => ({ ID: u._id, Name: u.name, Mobile: u.mobile, 'Signed Up': u.createdAt }))
      : [{ ID: '', Name: '', Mobile: '', 'Signed Up': '' }];

    const fmtLeads = allLeads.length
      ? allLeads.map(l => ({ ID: l._id, Name: l.name, Mobile: l.mobile, Email: l.email, 'Date': l.createdAt }))
      : [{ ID: '', Name: '', Mobile: '', Email: '', Date: '' }];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(fmtUsers), 'Signups');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(fmtLeads), 'Product Leads');
    XLSX.writeFile(wb, XLSX_PATH);
  } catch (e) {
    console.error('Excel export failed:', e.message);
  }
}

/* ---------- Middleware ---------- */
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const isMobile = v => typeof v === 'string' && /^[0-9+ ]{8,15}$/.test(v.trim());
const isEmail  = v => typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

/* ---------- Signup ---------- */
app.post('/api/signup', async (req, res) => {
  const { name, mobile, password } = req.body || {};
  if (!name || !name.trim())        return res.status(400).json({ error: 'Name is required' });
  if (!isMobile(mobile))            return res.status(400).json({ error: 'Enter a valid mobile number' });
  if (!password || password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  try {
    await users.insertAsync({ name: name.trim(), mobile: mobile.trim(), password, createdAt: new Date().toISOString() });
    exportExcel();
    res.json({ ok: true });
  } catch (e) {
    if (e.errorType === 'uniqueViolated') return res.status(409).json({ error: 'This mobile number is already registered' });
    res.status(500).json({ error: 'Server error' });
  }
});

/* ---------- Login ---------- */
app.post('/api/login', async (req, res) => {
  const { mobile, password } = req.body || {};
  if (!isMobile(mobile) || !password) return res.status(400).json({ error: 'Invalid credentials' });
  const u = await users.findOneAsync({ mobile: mobile.trim() });
  if (!u || u.password !== password)  return res.status(401).json({ error: 'Mobile number or password is incorrect' });
  res.json({ ok: true, name: u.name });
});

/* ---------- Product lead ---------- */
app.post('/api/product-lead', async (req, res) => {
  const { name, mobile, email } = req.body || {};
  if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });
  if (!isMobile(mobile))     return res.status(400).json({ error: 'Enter a valid mobile number' });
  if (!isEmail(email))       return res.status(400).json({ error: 'Enter a valid email' });
  try {
    await leads.insertAsync({ name: name.trim(), mobile: mobile.trim(), email: email.trim(), createdAt: new Date().toISOString() });
    exportExcel();
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

/* ---------- Download Excel ---------- */
app.get('/api/clients.xlsx', async (_req, res) => {
  await exportExcel();
  res.download(XLSX_PATH, 'clients.xlsx');
});
// Keep alive - ping every 10 minutes
const https = require('https');

setInterval(() => {
  https.get('https://boltnutfasteners.onrender.com', (res) => {
    console.log('Keep alive ping sent:', res.statusCode);
  }).on('error', (err) => {
    console.log('Ping error:', err.message);
  });
}, 10 * 60 * 1000); // every 10 minutes
exportExcel();
app.listen(PORT, () => console.log(`TVS Fasteners running at http://localhost:${PORT}`));
