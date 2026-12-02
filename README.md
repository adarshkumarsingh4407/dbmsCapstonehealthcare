# Healthcare Management System (DBMS Capstone - Project 2)

Node.js + Express (backend), MySQL (database), HTML/CSS/JS (frontend).
Teen alag sections hain: Admin, Doctor, Patient. Har section ka apna login role aur apna page hai.

## Folders
```
database/   schema, data, views, procedures, triggers, users, indexes (.sql)
backend/    server.js, config, middleware, routes (auth, admin, doctor, patient)
frontend/   index.html (login), admin/, doctor/, patient/, css/, js/
```

## Setup (pehli baar)

### 1. Database (MySQL Workbench me, is order me, har file par ⚡ dabao)
1. `database/schema.sql`
2. `database/data.sql`
3. `database/views.sql`
4. `database/procedures.sql`
5. `database/triggers.sql`
6. `database/users.sql`   (login table)
7. `database/indexes.sql`

Agar 1 se 5 pehle hi run kar chuke ho to sirf 6 aur 7 run karo.

### 2. Backend
1. `backend/.env` kholo aur `DB_PASSWORD=` ke aage apna MySQL root password likho.
2. VS Code terminal me:
```
cd backend
npm install
npm run seed
npm start
```
`npm run seed` sirf ek baar chalana hai (login users banata hai).

### 3. Browser
`http://localhost:5000` kholo. Frontend isi server se khulta hai.

## Demo logins
| Section | Username | Password |
|---------|----------|----------|
| Admin   | admin    | admin123 |
| Doctor  | doctor1 ... doctor6 | doctor123 |
| Patient | patient1 ... patient8 | patient123 |

Naya patient login page par "Account banao" se khud account bana sakta hai.

## Kaun kya kar sakta hai
**Admin:** dashboard, patients (search, add), doctors (add), appointments (book, complete, cancel), billing aur payments, department-wise report.

**Doctor:** apni appointments, apne patients, consultation (medical history, diagnostic tests, prescription), appointment complete karte hi bill automatic.

**Patient:** profile aur history, appointment book/cancel, prescriptions, test reports, bills pay karna.

## DBMS concepts jo use hue
- Tables with PK, FK, UNIQUE, CHECK, ENUM, NOT NULL (3NF)
- Views: `dept_report`, `upcoming_appointments`, `billing_status`
- Function `get_bill_total`, procedures `generate_bill`, `patient_summary`
- Triggers: purani date/double booking rokna, zyada payment rokna, bill auto Paid
- Indexes: `indexes.sql`
- Joins, GROUP BY, subqueries, transactions (patient register)
