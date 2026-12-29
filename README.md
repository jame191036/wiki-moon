# 🌙 Wiki Moon — เว็บบทสรุปเกมหลายเกม (Multi-Game Walkthrough & Wiki)

เว็บบทสรุปเกมและฐานข้อมูลแบบโต้ตอบได้สำหรับเกมเมอร์ไทย พัฒนาด้วย **NestJS (OOP + TypeORM + DTO + Swagger)** + **Next.js (App Router + Tailwind CSS)** + **Supabase PostgreSQL**

ออกแบบให้รองรับ **หลายเกมในฐานข้อมูลเดียว** โดยเริ่มต้นด้วยข้อมูลครบชุดของเกม **Harvest Moon 64 (หมู่บ้านฟลาวเวอร์บัด)**

---

## ✨ ฟีเจอร์หลักในเฟสแรก (MVP)

- **โครงสร้าง Multi-Game (OOP / TypeORM):** ทุก Entity (`Guide`, `Item`, `Npc`, `NpcItemPreference`, `Quest`, `Location`, `Recipe`, `Comment`) ผูกกับ `Game` (`gameId` / `slug`) พร้อมเพิ่มเกมใหม่ในอนาคตได้ทันที
- **ตารางสารบัญ 12 หัวข้อหลัก** (สไตล์เว็บบทสรุปคลาสสิก + อ่านง่ายทันสมัย):
  1. เริ่มเกมส์ (ปุ่มควบคุม, การตั้งชื่อ, เซฟ, ข้อมูลในบ้าน)
  2. การปลูกผัก (ผักตามฤดู, แปลงตัว U, เรือนกระจก)
  3. เทคนิคการเลี้ยงสัตว์ต่างๆ (ไก่, วัว, แกะ, ม้า, สุนัข)
  4. ตำราอาหาร (ส่วนผสม, อุปกรณ์, วิธีปลดล็อก)
  5. แนะนำสถานที่ต่างๆ (เวลาเปิด-ปิด, วันหยุด, บริการ)
  6. สังคมชาวเมืองฟลาวเวอร์บัด
  7. ต้อนรับสู่ฟาร์มของเรา (ราคาต่อเติมบ้านทั้งหมด)
  8. ข้อมูลสิ่งของต่างๆ (ระบบอัปเกรดอุปกรณ์, ราคาสินค้า)
  9. เหตุการณ์อื่นๆ ที่จะพบในเกมส์ (อัลบั้มรูป 16 ใบ & Power Berry)
  10. วันสำคัญและเทศกาลต่างๆ (ปฏิทิน 4 ฤดู)
  11. วิธีการพิชิตใจสาวๆ (ทั้ง 5 คน, คู่แข่ง, ขอแต่งงาน)
  12. สูตรของเกมส์ & เทคนิคลับ (Karen Dog Trick, กล่องดนตรีซ้ำ ฯลฯ)
- **ตารางฐานข้อมูลแบบค้นหาได้ทั้งไทย-อังกฤษ:**
  - **ตารางไอเทม** (กรองตามหมวดหมู่/ฤดู + กดขยายดูรายชื่อ NPC ที่ชอบของชิ้นนั้น)
  - **ตาราง NPC & สาวๆ ที่จีบได้** (วันเกิด, ตารางเวลา, คู่แข่ง, อีเวนต์หัวใจ, ของขวัญ LOVE/LIKE/DISLIKE/HATE)
  - **ตารางเควสต์ เทศกาล อัลบั้มรูป & Power Berry** (พร้อม **Checklist ส่วนตัว** บันทึกอัตโนมัติในเบราว์เซอร์)
  - **ตารางสถานที่เปิด-ปิดร้าน** และ **ตารางตำราอาหาร**
- **ระบบคอมเมนต์ (Database-backed):** ผู้เล่นสามารถคอมเมนต์ ตอบกลับ (nested reply) และกดถูกใจได้ในทุกหน้า บันทึกลง Supabase PostgreSQL
- **Swagger OpenAPI Docs:** ทดสอบและดูสเปก DTO / API ทั้งหมดได้ที่ `http://localhost:4000/api/docs`

---

## 🛠️ วิธีตั้งค่าและรันโปรเจกต์

### 1. ตั้งค่า Environment Variables

คัดลอกไฟล์ `.env.example` ทั้งสองฝั่ง:

```bash
# Backend
copy backend\.env.example backend\.env

# Frontend
copy frontend\.env.example frontend\.env.local
```

จากนั้นเปิดไฟล์ `backend/.env` แล้วใส่ **Supabase Connection String** ลงใน `DATABASE_URL`:
> แนะนำให้ใช้ **Session Pooler URI (port `5432`)** จากหน้า Supabase Dashboard → `Connect` / `Project Settings` → `Database` → `Connection string (URI - Session pooler)`

```env
DATABASE_URL=postgresql://postgres.YOUR_PROJECT_REF:YOUR_PASSWORD@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
DATABASE_SSL=true
DB_SYNCHRONIZE=true
```

### 2. ติดตั้ง Dependencies (หากยังไม่ได้ติดตั้ง)

```bash
npm run install:all
```

*(ใน Windows PowerShell หากติด Execution Policy สามารถใช้ `npm.cmd` แทน `npm` ได้)*

### 3. Seed ข้อมูล Harvest Moon 64 ลง Supabase

```bash
npm run seed
```

สคริปต์จะสร้างตารางทั้งหมดอัตโนมัติและเพิ่มข้อมูล Harvest Moon 64 (12 บทสรุป, 29 ไอเทม, 10 NPC + ความชอบของขวัญ, 16 เควสต์/เทศกาล/Power Berry, 10 สถานที่, 12 สูตรอาหาร, และคอมเมนต์ตัวอย่าง) โดยสามารถรันซ้ำได้อย่างปลอดภัย (idempotent)

### 4. รัน Backend และ Frontend

เปิด 2 เทอร์มินัล:

```bash
# Terminal 1 — NestJS API (http://localhost:4000/api และ Swagger ที่ /api/docs)
npm run dev:backend

# Terminal 2 — Next.js Frontend (http://localhost:3000)
npm run dev:frontend
```

---

## 📂 โครงสร้างโปรเจกต์

```text
wiki-moon/
├── backend/                  # NestJS + TypeORM + PostgreSQL (Supabase) + Swagger
│   ├── .env.example
│   └── src/
│       ├── common/           # BaseEntity, Enums, PaginationQueryDto
│       ├── config/           # TypeORM / Supabase database config
│       ├── database/         # Seed runner & Harvest Moon 64 datasets
│       └── modules/          # games, guides, items, npcs, quests, locations, recipes, comments
└── frontend/                 # Next.js App Router + TypeScript + Tailwind CSS
    ├── .env.example
    └── src/
        ├── app/              # Pages (Home, Game Dashboard, Guides, Items, NPCs, Quests, Locations, Recipes)
        ├── components/       # Navbar, GameSubNav, CommentSection, Explorers
        ├── lib/              # Typed API client & Thai display labels
        └── types/            # Shared frontend TypeScript models
```
