# TVS Fasteners Website

## ✅ Fixed: No more Visual Studio / C++ build tools needed

The database was switched from `better-sqlite3` (requires C++ compiler) to
`@seald-io/nedb` (pure JavaScript — works on any Windows machine instantly).

## Setup

```bash
npm install
npm start
```

Open: http://localhost:3000

## What changed
- `better-sqlite3` → `@seald-io/nedb` (pure JS, no compiler needed)
- Data is stored in `data/users.db` and `data/leads.db` (plain text files)
- Excel export still works → `data/clients.xlsx`
- All API endpoints work exactly the same:
  - POST /api/signup
  - POST /api/login
  - POST /api/product-lead
  - GET  /api/clients.xlsx

