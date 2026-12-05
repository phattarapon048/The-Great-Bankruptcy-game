# The Great Bankruptcy (ชัยชนะของผู้อยู่รอด)

เกมการ์ดออนไลน์แบบเรียลไทม์ (2–10 ผู้เล่น) ธีม **Satirical Corporate Warfare** สร้างด้วย React + TypeScript + Tailwind CSS + Express + Socket.io โดยใช้ระบบ **Server-Authoritative** (Anti-Cheat เต็มรูปแบบ ไม่ส่งลำดับกองจั่วหรือการ์ดในมือผู้เล่นอื่นไปยัง Client)

## ไฮไลต์ฟีเจอร์
- **ระบบการ์ด 124 ใบครบสูตร (Pure Deck):** ล้มละลาย (9), กองทุน (11), เหรียญทุน 1/2/3 (45), สกิล Tier 1 (9), Tier 2 (20), Tier 3 (30)
- **2 โหมดการเล่น:** `โหมดปกติ (Normal: N - 1 ล้มละลาย)` และ `โหมดฮาร์ดคอร์ (Hardcore: 9 ล้มละลายเต็มแม็กซ์)`
- **Action Window 5 วินาที & Stack Resolution:** ขัดขวางซ้อนกันได้ด้วย `กูว่าไม่เวิร์คว่ะ` / `ยัดซองสั่งเบรก (5 เหรียญ)` และโยนผลโจมตีต่อด้วย `กูไม่รับ`
- **ตลาดมืด 2 โซน (Exact Change Only — ไม่มีเงินทอน!):** โซนรายย่อย ($\le 5$ เหรียญ ขัดได้) และโซนเจ้าสัว ($> 5$ เหรียญ ห้ามขัด!) พร้อม `กองทุนเจ้าสัว 10 เหรียญ` บนโปรไฟล์
- **Mobile-First Dark Luxury Wall Street UI:** เล่นลื่นบนมือถือแนวตั้งและขยายสวยงามบนเดสก์ท็อป พร้อมระบบ Reconnect อัตโนมัติเมื่อรีเฟรชหน้าจอ

---

## โครงสร้างโปรเจกต์
```text
.
├── package.json        # Root scripts (dev, build, start, test:engine)
├── shared/             # Shared TypeScript types, 124-card definitions, exact-change coin logic
├── server/             # Express + Socket.io authoritative server & game state machine
└── client/             # React + TypeScript + Vite + Tailwind CSS + Lucide icons
```

---

## วิธีรันบนเครื่อง (Local Development)

> ต้องติดตั้ง **Node.js v18+** (แนะนำ v20 หรือ v22+)

1. **ติดตั้ง Dependencies ทั้งฝั่ง Server และ Client:**
   ```bash
   npm run install:all
   ```

2. **รันโหมดพัฒนา (เปิด Server พอร์ต `3000` และ Vite Client พอร์ต `5173` พร้อมกัน):**
   ```bash
   npm run dev
   ```
   เปิดเบราว์เซอร์ไปที่ `http://localhost:5173` (สามารถเปิดหลายแท็บเพื่อทดสอบหลายคนพร้อมกันได้)

3. **รันชุดทดสอบกฎและ Edge Cases ของ Game Engine:**
   ```bash
   npm run test:engine
   ```

4. **ทดสอบ Production Build บนเครื่อง:**
   ```bash
   npm run build
   npm start
   ```
   เปิดเบราว์เซอร์ไปที่ `http://localhost:3000`

---

## วิธี Deploy ขึ้น Render (Free Tier)

โปรเจกต์ถูกออกแบบให้เป็น **Single Repo Web Service** พร้อมเสิร์ฟ Static Frontend (`/client/dist`) จาก Express โดยตรง และรองรับ `process.env.PORT || 3000`:

1. Push โค้ดขึ้น GitHub / GitLab Repository
2. ไปที่ [Render Dashboard](https://dashboard.render.com) → **New +** → **Web Service**
3. เชื่อมต่อ Repository ของคุณ แล้วตั้งค่าดังนี้:
   - **Environment:** `Node`
   - **Branch:** `main`
   - **Build Command:**
     ```bash
     npm run build
     ```
   - **Start Command:**
     ```bash
     npm start
     ```
   - **Instance Type:** `Free`
4. กด **Create Web Service** รอจน Build สำเร็จ แล้วส่งลิงก์ให้เพื่อนเข้ามาร่วมห้องประชุมได้เลย!
