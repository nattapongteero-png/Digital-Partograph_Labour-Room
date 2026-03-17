export const activeCases = [
  { id:1, name:'สมหญิง มีสุข',    hn:'6401234', an:'670012345', ga:'39+2', gp:'G2P1', dilation:6,  fhr:140, status:'active',   duration:'2ชม. 10น.',  diagnosis:'Labour pain',            initials:'สม', admitTime:'13:47' },
  { id:2, name:'นภาพร จันทร์ดี',  hn:'6401567', an:'670012389', ga:'40+0', gp:'G1P0', dilation:5,  fhr:158, status:'alert',    duration:'8ชม. 15น.',  diagnosis:'Labour pain, PROM',      initials:'นภ', admitTime:'07:30' },
  { id:3, name:'วรรณา เรืองศรี',  hn:'6402001', an:'670012401', ga:'38+5', gp:'G3P2', dilation:4,  fhr:105, status:'critical', duration:'10ชม. 45น.', diagnosis:'Slow progress',          initials:'วร', admitTime:'05:00' },
]

export const recentDeliveries = [
  { name:'พิมพ์ใจ สุขสวัสดิ์', an:'670012100', mode:'NVD', weight:'3,250', apgar:'8/9',  time:'08:30' },
  { name:'อรทัย พงษ์เจริญ',   an:'670012088', mode:'NVD', weight:'3,100', apgar:'9/10', time:'06:15' },
  { name:'สุภาพร แก้วมณี',    an:'670012055', mode:'C/S', weight:'3,800', apgar:'7/9',  time:'03:45' },
]

// ─── Partograph mock data ───────────────────────────────────────────────────
// สมหญิง มีสุข — G2P1, GA 39+2, รับเข้า 13:47 น.
// ความก้าวหน้าปากมดลูก ~1-1.5 ซม./ชม. (Normal zone ตาม WHO)
// Status check: getStatus(hour, cervix) → 'normal' ถ้า hour <= cervix - 4
//   h0: 0 ≤ 4−4 = 0 → normal (on alert line)
//   h1: 1 ≤ 5−4 = 1 → normal (on alert line)
//   h2: 2 ≤ 6.5−4 = 2.5 → normal (ahead of alert line)
export const partographData = {
  patient: {
    name: 'สมหญิง มีสุข',
    hn: '6401234',
    an: '670012345',
    ga: '39+2',
    gp: 'G2P1',
    admitDate: '16/03/2569',
    admitTime: '13:47',
    hospital: '10735',
  },
  entries: [
    {
      // ─── ชั่วโมงที่ 0 (13:47) ───────────────────────────────────────────
      hour: 0, time: '13:47',
      // Labour
      cervix: 4, station: -2, ctxFreq: 2, ctxDur: 'light',
      // Fetal
      fhr: 140, amnio: 'I', moulding: '0',
      // Drugs
      oxytocin: 0, oxyDrop: 0, drug: '',
      // Vitals
      pulse: 80, bpSys: 118, bpDia: 76, temp: 36.6,
      // Urine
      urineProtein: '0', urineAcetone: '0', urineVolume: 150,
      // Audit
      recorder: 'พย.สมศรี วงศ์ทอง', recordedAt: '16/03, 13:49', editedBy: null, editedAt: null, isEdited: false,
    },
    {
      // ─── ชั่วโมงที่ 1 (14:47) ───────────────────────────────────────────
      hour: 1, time: '14:47',
      // Labour
      cervix: 5, station: -2, ctxFreq: 3, ctxDur: 'medium',
      // Fetal
      fhr: 138, amnio: 'I', moulding: '0',
      // Drugs
      oxytocin: 0, oxyDrop: 0, drug: '',
      // Vitals
      pulse: 82, bpSys: 120, bpDia: 78, temp: null,
      // Urine
      urineProtein: '0', urineAcetone: '0', urineVolume: 0,
      // Audit
      recorder: 'พย.สมศรี วงศ์ทอง', recordedAt: '16/03, 14:50', editedBy: null, editedAt: null, isEdited: false,
    },
  ],
}

export const hospitals = [
  { name:'รพ.สมุทรสาคร', code:'10735', active:3, delivered:5, alert:1, critical:0 },
  { name:'รพ.กระทุ่มแบน', code:'10736', active:2, delivered:4, alert:0, critical:1 },
  { name:'รพ.บ้านแพ้ว',   code:'10737', active:2, delivered:3, alert:0, critical:0 },
  { name:'รพ.เจ้าพระยา',  code:'10738', active:1, delivered:2, alert:0, critical:0 },
  { name:'รพ.มหาชัย',     code:'10739', active:2, delivered:2, alert:1, critical:0 },
  { name:'รพ.อ้อมน้อย',   code:'10740', active:2, delivered:2, alert:0, critical:0 },
]

export const alertsData = [
  { id:1, time:'15:30', patient:'นภาพร จันทร์ดี',  type:'ความคืบหน้า', detail:'ข้าม Alert Line — ความก้าวหน้าช้า 0.5 ซม./ชม.',  severity:'alert',    status:'monitoring' },
  { id:2, time:'15:00', patient:'วรรณา เรืองศรี',  type:'FHR',         detail:'FHR 105 bpm — หัวใจทารกเต้นช้า (Bradycardia)',   severity:'critical', status:'active'     },
  { id:3, time:'14:30', patient:'วรรณา เรืองศรี',  type:'ความคืบหน้า', detail:'ข้าม Action Line — ต้องพิจารณาแทรกแซงทันที',       severity:'critical', status:'active'     },
  { id:4, time:'13:50', patient:'สมหญิง มีสุข',    type:'FHR',         detail:'FHR 158 bpm — เฝ้าระวัง Tachycardia (แก้ไขแล้ว)', severity:'alert',    status:'resolved'   },
]
