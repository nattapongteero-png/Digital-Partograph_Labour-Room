# Digital Partograph — Smart Labour Room System
### ระบบพาร์โตกราฟดิจิทัล ห้องคลอดอัจฉริยะ

ระบบบันทึกและติดตามการดำเนินการคลอดแบบดิจิทัล ตามมาตรฐาน WHO Partograph สำหรับทีมแพทย์และพยาบาลห้องคลอด

---

## ✨ ฟีเจอร์หลัก

- **พาร์โตกราฟ WHO** — กราฟติดตามการเปิดปากมดลูก พร้อม Alert Line / Action Line และ Zone สีตามมาตรฐาน
- **บันทึกข้อมูลแบบ Real-time** — บันทึกข้อมูลทารก สัญญาณชีพ ยา & สารน้ำ ปัสสาวะ และการหดรัดตัวของมดลูก
- **Preview ก่อนบันทึก** — แสดง Preview Card ก่อน Save ทุกครั้ง
- **Audit Log** — บันทึกประวัติการแก้ไขข้อมูลพร้อมผู้แก้ไขและเวลา
- **ระบบแจ้งเตือน** — แจ้งเตือนเมื่อค่าข้าม Alert / Action Line ผ่าน Bell icon dropdown
- **Vital Signs Warning** — ขึ้นสีแดงอัตโนมัติเมื่อค่าสัญญาณชีพเกินเกณฑ์
- **สรุปผลการคลอด** — บันทึกสรุปผลหลังสิ้นสุดการคลอด (NVD / C-Section)
- **Responsive** — รองรับหน้าจอ Desktop, iPad, และ Tablet

---

## 🖥️ Tech Stack

| ส่วน | เทคโนโลยี |
|---|---|
| Frontend Framework | React 18 + Vite 5 |
| Styling | Tailwind CSS 3 |
| Chart | Chart.js 4 + react-chartjs-2 |
| Icons | lucide-react |
| Routing | React Router DOM 6 |

---

## 🚀 การติดตั้งและรัน

```bash
# ติดตั้ง dependencies
npm install

# รัน development server
npm run dev

# Build สำหรับ production
npm run build
```

เปิดที่ `http://localhost:5173`

---

## 👤 บัญชีผู้ใช้ทดสอบ

| Username | Password | Role |
|---|---|---|
| nurse.somchai | 1234 | พยาบาล |
| doctor.wanchai | 1234 | แพทย์ |
| admin | 1234 | ผู้ดูแลระบบ |

---

## 📁 โครงสร้างโปรเจกต์

```
src/
├── components/
│   ├── Layout/
│   │   ├── AppLayout.jsx      # Layout หลัก
│   │   ├── Topbar.jsx         # Top navigation + การแจ้งเตือน
│   │   └── BottomTabBar.jsx   # Floating pill tab bar
│   └── UI/
│       └── Badge.jsx          # Status badge component
├── pages/
│   ├── DashboardPage.jsx      # แดชบอร์ดภาพรวม
│   ├── PatientsPage.jsx       # รายการเคสการคลอด
│   ├── PartographPage.jsx     # หน้าพาร์โตกราฟหลัก
│   ├── ProvincialPage.jsx     # แดชบอร์ดระดับจังหวัด
│   └── LoginPage.jsx          # หน้า Login
└── data/
    └── mockData.js            # ข้อมูลตัวอย่าง
```

---

## 📊 เกณฑ์ WHO Partograph

| Zone | เงื่อนไข | สี |
|---|---|---|
| ปกติ | ต่ำกว่า Alert Line | เขียว |
| เฝ้าระวัง | ข้าม Alert Line | เหลือง |
| วิกฤต | ข้าม Action Line | แดง |

### Vital Signs เกณฑ์ปกติ
- ชีพจร: 60–100 ครั้ง/นาที
- ความดันโลหิต Systolic: 90–140 mmHg
- ความดันโลหิต Diastolic: 60–90 mmHg
- อุณหภูมิ: 36.1–37.5 °C

---

## 📝 License

สงวนสิทธิ์ — พัฒนาเพื่อใช้งานภายในโรงพยาบาล
