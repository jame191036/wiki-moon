# คู่มือการ Deploy Wiki Moon ขึ้น Production

โครงสร้างที่แนะนำ (ฟรี/ประหยัดและเสถียร):
- **Database + Storage:** Supabase (PostgreSQL + Public Storage Bucket)
- **Backend API (NestJS):** Render (ใช้ [render.yaml](render.yaml)) หรือ Railway
- **Frontend Web (Next.js):** Vercel

---

## ขั้นตอนที่ 1: เตรียม Supabase (Database + Storage)

1. ใช้ Connection String แบบ **Session Pooler (port 5432)** เป็น `DATABASE_URL`
2. หากต้องการเก็บภาพประกอบขึ้น Cloud:
   - เข้าหน้า Supabase -> **Storage** -> กด **New bucket**
   - ตั้งชื่อ Bucket ว่า `wiki-moon-media` และติ๊กเปิด **Public bucket**
   - คัดลอก `Project URL` (`SUPABASE_URL`) และ `service_role` key (`SUPABASE_SERVICE_ROLE_KEY`) จาก **Project Settings -> API** (เก็บไว้เฉพาะฝั่ง Backend เท่านั้น)

---

## ขั้นตอนที่ 2: TypeORM Migrations (ปิด `DB_SYNCHRONIZE` บน Production)

ตั้งค่า `DB_SYNCHRONIZE=false` บน Production และจัดการ Schema ผ่าน Migration:

```powershell
# สร้าง Migration ใหม่เมื่อแก้ไข Entity
npm.cmd --prefix backend run migration:generate -- src/database/migrations/InitialSchema

# รัน Migration ลงฐานข้อมูล
npm.cmd --prefix backend run migration:run

# ดูสถานะ Migration
npm.cmd --prefix backend run migration:show
```

---

## ขั้นตอนที่ 3: Deploy Backend (Render / Railway)

ใช้ Blueprint จากไฟล์ `render.yaml` หรือตั้งค่า Environment Variables ดังนี้:

| ตัวแปร | ค่าที่แนะนำบน Production |
| :--- | :--- |
| `DATABASE_URL` | Session Pooler URI ของ Supabase |
| `DATABASE_SSL` | `true` |
| `DB_SYNCHRONIZE` | `false` |
| `CORS_ORIGIN` | `https://your-domain.vercel.app` |
| `JWT_SECRET` | สุ่มคีย์ยาวอย่างน้อย 32 ตัวอักษร |
| `API_KEY_REQUIRED` | `true` |
| `INTERNAL_API_KEY` | คีย์ลับยาวๆ (ต้องตรงกับฝั่ง Vercel) |
| `ENABLE_SWAGGER` | `false` (ปิด Docs บน Production) |
| `SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Service Role Key จาก Supabase |
| `SUPABASE_STORAGE_BUCKET` | `wiki-moon-media` |

---

## ขั้นตอนที่ 4: Deploy Frontend (Vercel)

1. Import repository ใน Vercel และตั้ง **Root Directory** เป็น `frontend`
2. ตั้งค่า Environment Variables ใน Vercel:
   - `NEXT_PUBLIC_API_URL` = `https://wiki-moon-api.onrender.com/api`
   - `API_SERVER_URL` = `https://wiki-moon-api.onrender.com/api`
   - `WIKI_INTERNAL_API_KEY` = *(ใส่ค่าเดียวกับ `INTERNAL_API_KEY` ของ Backend — ห้ามขึ้นต้นด้วย `NEXT_PUBLIC_`)*

---

## เช็กลิสต์ความปลอดภัยก่อนเปิดใช้งานจริง

- [ ] เปลี่ยนรหัสผ่านบัญชีแอดมินเริ่มต้นผ่านหน้า `/admin`
- [ ] ตั้ง `JWT_SECRET` และ `INTERNAL_API_KEY` เป็นค่าสุ่มใหม่ ไม่ใช้ค่า Dev
- [ ] ปิด `ENABLE_SWAGGER=false` และ `DB_SYNCHRONIZE=false`
- [ ] ตรวจสอบ `npm.cmd --prefix backend test` และ `typecheck` ผ่านครบ 100%
