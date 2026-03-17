import { useState, useEffect } from 'react'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import {
  AlertTriangle, CheckCircle, List, Minus, Plus,
  Pencil, Lock, Clock, UserCheck, X, AlertCircle,
} from 'lucide-react'
import { partographData } from '../data/mockData'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

const { patient, entries: initialEntries } = partographData

// ─── WHO Clinical Logic ───────────────────────────────────────────────────────
function getStatus(hour, cervix) {
  if (hour <= cervix - 4) return 'normal'
  if (hour <= cervix)     return 'alert'
  return 'critical'
}
function overallStatus(entries) {
  if (entries.some(e => getStatus(e.hour, e.cervix) === 'critical')) return 'critical'
  if (entries.some(e => getStatus(e.hour, e.cervix) === 'alert'))    return 'alert'
  return 'normal'
}
const STATUS_COLOR  = { normal: '#059669', alert: '#D97706', critical: '#DC2626' }
const STATUS_LABEL  = { normal: 'ปกติ', alert: 'เฝ้าระวัง', critical: 'วิกฤต' }
const STATUS_BANNER = {
  normal:   { bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-800', icon: 'text-emerald-600', badge: 'bg-emerald-100 text-emerald-700' },
  alert:    { bg: 'bg-amber-50 border-amber-200',     text: 'text-amber-800',   icon: 'text-amber-600',   badge: 'bg-amber-100 text-amber-700'   },
  critical: { bg: 'bg-red-50 border-red-200',         text: 'text-red-800',     icon: 'text-red-600',     badge: 'bg-red-100 text-red-700'       },
}
const STATUS_MSG = {
  normal:   'สภาวะปกติ — การดำเนินการคลอดเป็นไปตามปกติ',
  alert:    'ข้าม Alert Line — กรุณาเฝ้าระวังอย่างใกล้ชิด',
  critical: 'ข้าม Action Line — ต้องการการดูแลทางการแพทย์ทันที',
}

// ─── Role prefix helper ───────────────────────────────────────────────────────
const ROLE_PREFIX = { nurse: 'พย.', doctor: 'นพ./พญ.', admin: '', provincial: '' }
function displayName(user) {
  if (!user) return 'ไม่ระบุ'
  const prefix = ROLE_PREFIX[user.role] ?? ''
  // If name already contains Thai prefix, skip adding
  return user.name.startsWith('พย.') || user.name.startsWith('นพ.') || user.name.startsWith('พญ.')
    ? user.name
    : prefix + user.name
}

// ─── Parse patient admit DateTime ────────────────────────────────────────────
function parseAdmitDateTime(dateStr, timeStr) {
  try {
    const [dd, mm, bb] = dateStr.split('/')
    const ce = parseInt(bb, 10) - 543
    const [hh, min] = timeStr.split(':')
    return new Date(ce, parseInt(mm,10)-1, parseInt(dd,10), parseInt(hh,10), parseInt(min,10), 0)
  } catch { return new Date() }
}
function calcElapsed(admitDT, now) {
  const diffMins = Math.max(0, Math.floor((now - admitDT) / 60000))
  return { hours: Math.floor(diffMins / 60), minutes: diffMins % 60 }
}
function fmtDatetime(d) {
  return d.toLocaleString('th-TH', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit', hour12:false })
}

// ─── Chart.js plugin: colored zone background ────────────────────────────────
const partographZonesPlugin = {
  id: 'partographZones',
  beforeDatasetsDraw(chart) {
    const { ctx, chartArea, scales } = chart
    if (!chartArea || !scales.x || !scales.y) return
    ctx.save()
    ctx.rect(chartArea.left, chartArea.top, chartArea.width, chartArea.height)
    ctx.clip()
    const px = (x, y) => [scales.x.getPixelForValue(x), scales.y.getPixelForValue(y)]
    const fill = (pts, color) => {
      ctx.beginPath(); ctx.moveTo(...px(pts[0][0], pts[0][1]))
      for (let i = 1; i < pts.length; i++) ctx.lineTo(...px(pts[i][0], pts[i][1]))
      ctx.closePath(); ctx.fillStyle = color; ctx.fill()
    }
    fill([[0,4],[6,10],[0,10]],              'rgba(16,185,129,0.13)')
    fill([[0,4],[4,4],[10,10],[6,10]],       'rgba(245,158,11,0.13)')
    fill([[4,4],[4,0],[12,0],[12,10],[10,10]],'rgba(239,68,68,0.13)')
    ctx.restore()
  },
}
ChartJS.register(partographZonesPlugin)

const LABELS = ['0ชม','1ชม','2ชม','3ชม','4ชม','5ชม','6ชม','7ชม','8ชม','9ชม','10ชม','11ชม','12ชม']
const HOURS  = Array.from({ length: 13 }, (_, i) => i)


// ─── Reusable tap-based inputs ────────────────────────────────────────────────
function TapGrid({ label, options, value, onChange, cols = 4, disabled }) {
  return (
    <div>
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">{label}</p>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
        {options.map(o => (
          <button key={o.value} onClick={() => !disabled && onChange(value === o.value ? '' : o.value)} disabled={disabled}
            className={`h-9 rounded-lg text-xs font-semibold border transition-colors px-1 truncate ${
              disabled ? 'opacity-50 cursor-not-allowed bg-slate-50 border-slate-200 text-slate-400' :
              value === o.value
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
            }`}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function Stepper({ label, value, onChange, min, max, step = 1, unit = '', disabled, warnLow, warnHigh, warnMsg }) {
  const hasVal  = value !== '' && value !== null && value !== undefined
  const num     = hasVal ? Number(value) : null
  const isWarn  = hasVal && num !== null && (
    (warnLow  !== undefined && num < warnLow) ||
    (warnHigh !== undefined && num > warnHigh)
  )
  const dec = () => onChange(+(Math.max(min, (num ?? min) - step).toFixed(1)))
  const inc = () => onChange(+(Math.min(max, (num ?? min) + step).toFixed(1)))
  return (
    <div>
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">{label}</p>
      <div className="flex items-center gap-2">
        <button onClick={dec} disabled={disabled}
          className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors flex-shrink-0 ${
            disabled ? 'opacity-50 cursor-not-allowed bg-slate-50 border-slate-200' :
            isWarn   ? 'bg-red-50 border-red-200 text-red-500 hover:bg-red-100' :
                       'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}>
          <Minus size={14} />
        </button>
        <div className={`flex-1 h-9 border rounded-lg flex items-center justify-center gap-1 ${
          isWarn ? 'bg-red-50 border-red-300' : 'bg-slate-50 border-slate-200'
        }`}>
          {hasVal
            ? <>
                <span className={`text-sm font-bold ${isWarn ? 'text-red-600' : 'text-slate-800'}`}>{num}</span>
                {unit && <span className={`text-[10px] ${isWarn ? 'text-red-400' : 'text-slate-400'}`}>{unit}</span>}
              </>
            : <span className="text-sm text-slate-300">—</span>
          }
        </div>
        <button onClick={inc} disabled={disabled}
          className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors flex-shrink-0 ${
            disabled ? 'opacity-50 cursor-not-allowed bg-slate-50 border-slate-200' :
            isWarn   ? 'bg-red-50 border-red-200 text-red-500 hover:bg-red-100' :
                       'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}>
          <Plus size={14} />
        </button>
      </div>
      {isWarn && (
        <p className="text-[11px] text-red-600 font-semibold mt-1 flex items-center gap-1">
          <AlertTriangle size={10} />
          {warnMsg ?? `ค่าผิดปกติ (${warnLow !== undefined ? warnLow : ''}${warnLow !== undefined && warnHigh !== undefined ? '–' : ''}${warnHigh !== undefined ? warnHigh : ''} ${unit})`}
        </p>
      )}
    </div>
  )
}

// ─── VitalCard ────────────────────────────────────────────────────────────────
function VitalCard({ label, value, unit, highlight }) {
  return (
    <div className={`bg-white rounded-xl border p-3 text-center ${highlight ? 'border-red-300' : 'border-slate-200'}`}>
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">{label}</p>
      <p className={`text-lg font-bold leading-none ${highlight ? 'text-red-600' : 'text-slate-800'}`}>{value}</p>
      {unit && <p className="text-[10px] text-slate-400 mt-0.5">{unit}</p>}
    </div>
  )
}

// ─── ContractionGrid ──────────────────────────────────────────────────────────
function ContractionGrid({ entries }) {
  return (
    <div className="flex gap-4 items-end overflow-x-auto pb-1">
      {entries.map(e => {
        const durCls = e.ctxDur === 'strong' ? 'bg-blue-600' : e.ctxDur === 'medium' ? 'bg-blue-200 border border-blue-300' : 'border-2 border-dashed border-blue-300 bg-blue-50'
        return (
          <div key={e.hour} className="flex flex-col items-center gap-1 flex-shrink-0">
            <p className="text-[9px] text-slate-400 font-semibold">{e.time}</p>
            <div className="grid grid-rows-5 gap-0.5 h-20 w-5">
              {Array.from({ length: 5 }, (_, i) => <div key={i} className={`rounded-sm ${i < e.ctxFreq ? durCls : 'border border-slate-100'}`} />)}
            </div>
            <p className="text-[9px] text-slate-500">{e.ctxFreq}/10น.</p>
          </div>
        )
      })}
    </div>
  )
}

// ─── Confirmation Dialog ──────────────────────────────────────────────────────
function ConfirmDialog({ pending, onConfirm, onCancel }) {
  if (!pending) return null
  const s = STATUS_BANNER[getStatus(pending.hour, pending.cervix)]
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-[400px] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
            <AlertCircle size={18} className="text-amber-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">ยืนยันการแก้ไขข้อมูล</p>
            <p className="text-xs text-slate-400 mt-0.5">การเปลี่ยนแปลงนี้จะถูกบันทึกใน Audit Log</p>
          </div>
          <button onClick={onCancel} className="ml-auto w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center">
            <X size={15} className="text-slate-400" />
          </button>
        </div>
        <div className="px-5 py-4 space-y-3">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-700">
            คุณกำลัง<span className="font-bold text-amber-700"> แก้ไข </span>ข้อมูลของ
            <span className="font-bold"> ชั่วโมงที่ {pending.hour} (เวลา {pending.time}) </span>
            ยืนยันการเปลี่ยนแปลงหรือไม่?
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-50 rounded-lg p-2">
              <p className="text-slate-400 mb-0.5">ผู้แก้ไข</p>
              <p className="font-semibold text-slate-700 flex items-center gap-1">
                <UserCheck size={11} className="text-slate-400" />{pending.editedBy}
              </p>
            </div>
            <div className={`rounded-lg p-2 ${s.bg}`}>
              <p className="text-slate-400 mb-0.5">สถานะ</p>
              <p className={`font-bold text-xs ${s.text}`}>{STATUS_LABEL[getStatus(pending.hour, pending.cervix)]}</p>
            </div>
          </div>
        </div>
        <div className="px-5 pb-4 flex gap-2">
          <button onClick={onCancel} className="flex-1 h-10 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold rounded-lg text-sm transition-colors">
            ยกเลิก
          </button>
          <button onClick={onConfirm} className="flex-1 h-10 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-lg text-sm flex items-center justify-center gap-2 transition-colors">
            <Pencil size={13} />ยืนยันการแก้ไข
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── End Labour Dialog ────────────────────────────────────────────────────────
function EndLabourDialog({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-[400px] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
            <CheckCircle size={18} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">ยืนยันการสิ้นสุดการคลอด</p>
            <p className="text-xs text-slate-400 mt-0.5">คลอดแล้วใช่หรือไม่?</p>
          </div>
          <button onClick={onCancel} className="ml-auto w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center">
            <X size={15} className="text-slate-400" />
          </button>
        </div>
        <div className="px-5 py-4 space-y-3">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-sm text-emerald-800">
            <p className="font-bold mb-1">หลังยืนยัน:</p>
            <ul className="space-y-0.5 text-xs text-emerald-700">
              <li>• พาร์โตกราฟจะถูกล็อค — ไม่สามารถแก้ไขข้อมูลการคลอดได้อีก</li>
              <li>• แบบฟอร์ม <span className="font-bold">สรุปผลการคลอด</span> จะเปิดให้กรอกข้อมูล</li>
            </ul>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600">
            กรุณาตรวจสอบข้อมูลในพาร์โตกราฟให้ครบถ้วนก่อนยืนยัน
          </div>
        </div>
        <div className="px-5 pb-4 flex gap-2">
          <button onClick={onCancel} className="flex-1 h-10 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold rounded-lg text-sm transition-colors">
            ยกเลิก
          </button>
          <button onClick={onConfirm} className="flex-1 h-10 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-sm flex items-center justify-center gap-2 transition-colors">
            <CheckCircle size={13} />ใช่ — คลอดแล้ว
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function PartographPage({ currentUser }) {
  // Default blank form for Create mode
  const DEFAULT_FORM = {
    fhr: '', amnio: '', moulding: '', station: '',
    ctxFreq: '', ctxDur: '',
    oxytocin: 0, oxyDrop: 0, drug: '',
    pulse: '', bpSys: '', bpDia: '', temp: '',
    urineProtein: '', urineAcetone: '', urineVolume: 0,
    cervix: '',
  }

  const DEFAULT_DELIVERY = {
    deliveryDT: '', deliveryMode: '', babyWeight: 3000, babySex: '',
    apgar1: '', apgar5: '', bloodLoss: 300, perineum: '', complications: '', notes: '',
  }

  const [entries, setEntries]         = useState(initialEntries)
  const [entryTab, setEntryTab]       = useState('record')
  const [now, setNow]                 = useState(new Date())
  const [labourEnded, setLabourEnded] = useState(false)
  const [confirmSave, setConfirmSave] = useState(null)
  const [showEndDialog, setShowEndDialog] = useState(false)
  const [editingEntry, setEditingEntry]   = useState(null)   // null = Create, entry = Edit
  const [deliveryForm, setDeliveryForm]   = useState(DEFAULT_DELIVERY)
  const [deliverySaved, setDeliverySaved] = useState(false)
  const setD = (k, v) => setDeliveryForm(f => ({ ...f, [k]: v }))

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(id)
  }, [])

  const admitDT  = parseAdmitDateTime(patient.admitDate, patient.admitTime)
  const elapsed  = calcElapsed(admitDT, now)
  // ถ้าชั่วโมงที่คำนวณได้บันทึกไปแล้ว ให้ใช้ชั่วโมงถัดไปที่ยังว่าง
  const lastRecordedHour = entries.length > 0 ? Math.max(...entries.map(e => e.hour)) : -1
  const autoHour = Math.min(12, Math.max(elapsed.hours, lastRecordedHour + 1))
  const autoTime = now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false })

  const [form, setForm] = useState(DEFAULT_FORM)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  function startEdit(entry) {
    setEditingEntry(entry)
    setForm({ ...DEFAULT_FORM, ...entry })
    setEntryTab('fetal')
  }
  function cancelEdit() {
    setEditingEntry(null)
    setForm(DEFAULT_FORM)
  }

  const status        = overallStatus(entries)
  const theme         = STATUS_BANNER[status]
  const latest        = entries.length ? entries[entries.length - 1] : null
  const activeHour    = editingEntry ? editingEntry.hour : autoHour
  const currentStatus = form.cervix !== '' ? getStatus(activeHour, form.cervix) : 'normal'
  const recorderName  = displayName(currentUser)

  // ── Save logic — Create and Edit are fully separate ──────────────────────────
  function handleCreate() {
    if (labourEnded) return
    const payload = {
      ...form,
      hour:       autoHour,
      time:       autoTime,
      recorder:   recorderName,
      recordedAt: fmtDatetime(now),
      editedBy:   null,
      editedAt:   null,
      isEdited:   false,
    }
    setEntries(prev => [...prev, payload].sort((a, b) => a.hour - b.hour))
    setForm(DEFAULT_FORM)
  }

  function requestUpdate() {
    if (labourEnded || !editingEntry) return
    const payload = {
      ...editingEntry,
      ...form,
      hour:      editingEntry.hour,
      time:      editingEntry.time,
      recorder:  editingEntry.recorder,
      recordedAt: editingEntry.recordedAt,
      editedBy:  recorderName,
      editedAt:  fmtDatetime(now),
      isEdited:  true,
    }
    setConfirmSave(payload)
  }

  function commitSave(data) {
    setEntries(prev => {
      const idx = prev.findIndex(e => e.hour === data.hour)
      if (idx >= 0) { const n = [...prev]; n[idx] = { ...prev[idx], ...data }; return n }
      return [...prev, data].sort((a, b) => a.hour - b.hour)
    })
    setConfirmSave(null)
    setEditingEntry(null)
    setForm(DEFAULT_FORM)
  }

  // ── Chart data ──────────────────────────────────────────────────────────────
  const cervixByHour   = HOURS.map(h => { const e = entries.find(e => e.hour === h); return e ? e.cervix : null })
  const cervixPtColors = HOURS.map(h => { const e = entries.find(e => e.hour === h); if (!e) return STATUS_COLOR.normal; return STATUS_COLOR[getStatus(e.hour, e.cervix)] })
  // Edited entries shown as hollow circle overlay
  const editedPtRadius = HOURS.map(h => { const e = entries.find(e => e.hour === h); return (e?.isEdited) ? 10 : 0 })

  const partographChartData = {
    labels: LABELS,
    datasets: [
      { label: 'เส้น Alert',   data: HOURS.map(h => { const v=4+h; return v<=10?v:null }), borderColor:'#D97706', borderDash:[8,4], pointRadius:0, tension:0, borderWidth:2.5, backgroundColor:'transparent', order:3 },
      { label: 'เส้น Action',  data: HOURS.map(h => h<4?null:(h<=10?h:null)),               borderColor:'#DC2626', borderDash:[8,4], pointRadius:0, tension:0, borderWidth:2.5, backgroundColor:'transparent', order:3 },
      { label: 'ปากมดลูก',    data: cervixByHour, borderColor:STATUS_COLOR[status], backgroundColor:'transparent', pointStyle:'crossRot', pointRadius:8, pointBorderWidth:3, pointBorderColor:cervixPtColors, tension:0.1, borderWidth:2, order:1 },
      // Edited indicator ring
      { label: '_edited',      data: cervixByHour, borderColor:'rgba(0,0,0,0)', backgroundColor:'transparent', pointStyle:'circle', pointRadius:editedPtRadius, pointBorderWidth:2, pointBorderColor:'#7C3AED', tension:0, borderWidth:0, order:0 },
      { label: 'ศีรษะทารก',   data: HOURS.map(h => { const e=entries.find(e=>e.hour===h); return e?e.station+3:null }), borderColor:'#2563EB', borderDash:[4,2], pointStyle:'circle', pointRadius:5, pointBackgroundColor:'white', pointBorderWidth:2, pointBorderColor:'#2563EB', yAxisID:'y1', tension:0.1, borderWidth:1.5, backgroundColor:'transparent', order:2 },
    ],
  }

  const partographChartOptions = {
    responsive: true, maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: { size: 11 }, padding: 12, usePointStyle: true,
          filter: item => item.text !== '_edited',
        },
      },
      tooltip: { callbacks: { label: ctx => ctx.dataset.label === '_edited' ? null : `${ctx.dataset.label}: ${ctx.parsed.y}` } },
    },
    scales: {
      x: { grid: { color: '#e2e8f0' }, ticks: { font: { size: 10 } } },
      y: { min:0, max:10, title:{ display:true, text:'ปากมดลูก (ซม.)', font:{size:10} }, grid:{color:'#e2e8f0'}, ticks:{font:{size:10}, stepSize:1} },
      y1: { min:0, max:5, reverse:true, position:'right', title:{ display:true, text:'ศีรษะทารก (fifths)', font:{size:10} }, grid:{drawOnChartArea:false}, ticks:{font:{size:10}, stepSize:1} },
    },
  }

  const fhrData        = HOURS.map(h => { const e = entries.find(e => e.hour === h); return e ? e.fhr : null })
  const fhrPointColors = HOURS.map(h => { const e = entries.find(e => e.hour === h); if (!e) return '#059669'; return (e.fhr<110||e.fhr>160)?'#DC2626':'#059669' })
  const fhrChartData = {
    labels: LABELS,
    datasets: [
      { label:'FHR', data:fhrData, borderColor:'#059669', backgroundColor:'rgba(5,150,105,0.06)', fill:true, tension:0.3, pointRadius:4, pointBackgroundColor:fhrPointColors, borderWidth:2, spanGaps:false },
      { label:'110 bpm', data:Array(13).fill(110), borderColor:'#EF4444', borderDash:[6,3], pointRadius:0, borderWidth:1.5, backgroundColor:'transparent' },
      { label:'160 bpm', data:Array(13).fill(160), borderColor:'#EF4444', borderDash:[6,3], pointRadius:0, borderWidth:1.5, backgroundColor:'transparent' },
    ],
  }
  const fhrChartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position:'top', labels:{ font:{size:10}, padding:8, usePointStyle:true } } },
    scales: {
      x: { grid:{color:'#e2e8f0'}, ticks:{font:{size:10}} },
      y: { min:80, max:200, title:{ display:true, text:'FHR (bpm)', font:{size:10} }, grid:{color:'#e2e8f0'}, ticks:{font:{size:10}, stepSize:20} },
    },
  }

  const vitalStrip = latest ? [
    { label:'FHR',       value:latest.fhr,  unit:'bpm',          highlight:latest.fhr<110||latest.fhr>160 },
    { label:'ปากมดลูก', value:`${latest.cervix} ซม.`, unit:'' },
    { label:'ความดัน',  value:`${latest.bpSys}/${latest.bpDia}`, unit:'mmHg' },
    { label:'ชีพจร',    value:latest.pulse, unit:'ครั้ง/นาที' },
    { label:'อุณหภูมิ', value:`${latest.temp}°C`, unit:'' },
    { label:'หดรัดตัว', value:`${latest.ctxFreq}/10น.`, unit:'' },
    { label:'Station',   value:latest.station>0?`+${latest.station}`:latest.station, unit:'' },
    { label:'น้ำคร่ำ',  value:latest.amnio, unit:'' },
  ] : []

  const cervixOpts = [4,4.5,5,5.5,6,6.5,7,7.5,8,8.5,9,9.5,10].map(v => ({ value:v, label:String(v) }))
  const fhrOpts    = [80,90,100,110,120,130,140,150,160,170,180,190,200].map(v => ({ value:v, label:String(v) }))

  const ro = labourEnded  // read-only shorthand

  return (
    <div className="space-y-4">
      {/* Dialogs */}
      <ConfirmDialog pending={confirmSave} onConfirm={() => commitSave(confirmSave)} onCancel={() => setConfirmSave(null)} />
      {showEndDialog && <EndLabourDialog onConfirm={() => { setLabourEnded(true); setShowEndDialog(false); setEntryTab('delivery') }} onCancel={() => setShowEndDialog(false)} />}

      {/* Read-Only banner */}
      {labourEnded && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 flex items-center gap-3">
          <Lock size={16} className="text-slate-300 flex-shrink-0" />
          <p className="text-sm font-semibold text-slate-200">โหมดอ่านอย่างเดียว — การคลอดสิ้นสุดแล้ว ไม่สามารถแก้ไขข้อมูลได้</p>
          <button onClick={() => setLabourEnded(false)} className="ml-auto text-[11px] font-semibold text-slate-400 hover:text-slate-200 underline">
            ยกเลิก (Admin)
          </button>
        </div>
      )}

      {/* Status Banner */}
      {!labourEnded && (
        <div className={`border rounded-xl px-4 py-3 flex items-center gap-3 ${theme.bg}`}>
          {status === 'normal' ? <CheckCircle size={16} className={theme.icon} /> : <AlertTriangle size={16} className={theme.icon} />}
          <p className={`text-sm font-semibold ${theme.text}`}>{STATUS_MSG[status]} ({patient.name})</p>
          <span className={`ml-auto text-xs font-bold px-2.5 py-1 rounded-full ${theme.badge}`}>{STATUS_LABEL[status]}</span>
        </div>
      )}

      {/* Patient Info */}
      <div className="bg-white rounded-xl border border-slate-200 px-4 py-3.5 flex items-center gap-3 md:gap-5 flex-wrap md:flex-nowrap">
        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-sm font-bold text-blue-700 flex-shrink-0">
          {patient.name.slice(0, 2)}
        </div>
        <div className="flex-1 grid grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3 md:gap-4">
          {[
            { label:'ชื่อผู้ป่วย', val:patient.name },
            { label:'HN',          val:patient.hn },
            { label:'AN',          val:patient.an },
            { label:'อายุครรภ์',  val:patient.ga },
            { label:'ครรภ์/คลอด',val:patient.gp },
            { label:'วันรับเข้า', val:patient.admitDate },
            { label:'เวลารับเข้า',val:patient.admitTime },
          ].map(f => (
            <div key={f.label}>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{f.label}</p>
              <p className="text-sm font-semibold text-slate-800 mt-0.5">{f.val}</p>
            </div>
          ))}
        </div>
        {!labourEnded ? (
          <button onClick={() => setShowEndDialog(true)}
            className="px-3 py-2 border border-red-200 hover:bg-red-50 text-red-600 text-xs font-semibold rounded-lg transition-colors flex-shrink-0 flex items-center gap-1.5">
            <Lock size={12} />สิ้นสุดการคลอด
          </button>
        ) : (
          <span className="px-3 py-2 bg-slate-100 text-slate-500 text-xs font-semibold rounded-lg flex items-center gap-1.5 flex-shrink-0">
            <Lock size={12} />ล็อคแล้ว
          </span>
        )}
      </div>

      {/* Vital Strip */}
      {vitalStrip.length > 0 && (
        <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
          {vitalStrip.map(v => <VitalCard key={v.label} {...v} />)}
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-col lg:flex-row gap-4 items-start">

        {/* ── Charts ──────────────────────────────────────────────────────── */}
        <div className="flex-1 space-y-4 min-w-0 w-full">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-700">พาร์โตกราฟ — ปากมดลูกและการลงของศีรษะทารก</h3>
              <div className="flex items-center gap-3 text-[11px] text-slate-500">
                <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 rounded-sm" style={{background:'rgba(16,185,129,0.35)'}} />ปกติ</span>
                <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 rounded-sm" style={{background:'rgba(245,158,11,0.35)'}} />เฝ้าระวัง</span>
                <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 rounded-sm" style={{background:'rgba(239,68,68,0.35)'}} />อันตราย</span>
                <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 rounded-full border-2 border-violet-500" />แก้ไขแล้ว</span>
              </div>
            </div>
            <div className="h-56 md:h-72 lg:h-80">
              <Line data={partographChartData} options={partographChartOptions} />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-slate-700 mb-3">อัตราการเต้นของหัวใจทารก (FHR)</h3>
            <div className="h-32 md:h-36 lg:h-40"><Line data={fhrChartData} options={fhrChartOptions} /></div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-slate-700 mb-3">การหดรัดตัวของมดลูก</h3>
            <ContractionGrid entries={entries} />
            <div className="flex gap-5 mt-3 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-xs text-slate-500"><div className="w-3 h-3 border-2 border-dashed border-blue-300 bg-blue-50 rounded-sm" />น้อยกว่า 20 วินาที</div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500"><div className="w-3 h-3 bg-blue-200 border border-blue-300 rounded-sm" />20–40 วินาที</div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500"><div className="w-3 h-3 bg-blue-600 rounded-sm" />มากกว่า 40 วินาที</div>
            </div>
          </div>
        </div>

        {/* ── Right column ─────────────────────────────────────────────────── */}
        <div className="w-full lg:w-72 lg:flex-shrink-0 flex flex-col gap-4 lg:sticky lg:top-14">

        {/* Entry form panel */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col lg:max-h-[calc(100vh-120px)]">

          {/* ReadOnly overlay header */}
          {labourEnded && entryTab !== 'delivery' ? (
            <div className="px-3 py-3 bg-slate-100 border-b border-slate-200 flex items-center gap-2">
              <Lock size={13} className="text-slate-500" />
              <p className="text-xs font-bold text-slate-500">ล็อคแล้ว — โหมดอ่านอย่างเดียว</p>
              <button onClick={() => setEntryTab('delivery')} className="ml-auto text-[11px] font-bold text-emerald-600 hover:underline">สรุปผลการคลอด →</button>
            </div>
          ) : labourEnded && entryTab === 'delivery' ? (
            <div className="px-3 py-3 bg-emerald-50 border-b border-emerald-200 flex items-center gap-2">
              <CheckCircle size={13} className="text-emerald-600" />
              <p className="text-xs font-bold text-emerald-700">บันทึกสรุปผลการคลอด</p>
            </div>
          ) : (
            <>
              {/* Status stripe */}
              {currentStatus !== 'normal' && (
                <div className={`px-3 py-2 text-[11px] font-semibold flex items-center gap-1.5 border-b ${currentStatus === 'critical' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>
                  <AlertTriangle size={11} />
                  {currentStatus === 'critical' ? 'ข้าม Action Line — วิกฤต' : 'ข้าม Alert Line — เฝ้าระวัง'}
                </div>
              )}

              {/* Mode header + time info */}
              <div className="border-b border-slate-100">
                {/* Mode indicator */}
                {editingEntry ? (
                  <div className="px-3 pt-3 pb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                      <p className="text-xs font-bold text-amber-700">กำลังแก้ไข — ชั่วโมงที่ {editingEntry.hour}</p>
                    </div>
                    <button onClick={cancelEdit}
                      className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-red-600 transition-colors">
                      <X size={12} />ยกเลิก
                    </button>
                  </div>
                ) : (
                  <div className="px-3 pt-3 pb-2 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    <p className="text-xs font-bold text-blue-700">บันทึกใหม่ — ชั่วโมงที่ {autoHour}</p>
                  </div>
                )}

                {/* Time display */}
                <div className="px-3 pb-3 grid grid-cols-2 gap-2">
                  <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">เวลาปัจจุบัน</p>
                    <p className="text-base font-bold text-slate-800 leading-tight mt-0.5">{autoTime} น.</p>
                  </div>
                  <div className={`rounded-lg px-3 py-2 border ${
                    editingEntry ? 'bg-amber-50 border-amber-200' :
                    currentStatus==='critical'?'bg-red-50 border-red-200':currentStatus==='alert'?'bg-amber-50 border-amber-200':'bg-emerald-50 border-emerald-200'
                  }`}>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                      {editingEntry ? 'แก้ไขชั่วโมงที่' : 'ชั่วโมงที่'}
                    </p>
                    <p className={`text-base font-bold leading-tight mt-0.5 ${
                      editingEntry ? 'text-amber-700' :
                      currentStatus==='critical'?'text-red-700':currentStatus==='alert'?'text-amber-700':'text-emerald-700'
                    }`}>
                      {activeHour}
                      {!editingEntry && <span className="text-xs font-normal text-slate-400 ml-1">({elapsed.minutes} น.)</span>}
                    </p>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 px-3 pb-2 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300 inline-block" />
                  รับเข้า {patient.admitDate} เวลา {patient.admitTime} น.
                </p>
              </div>

              {/* Current user badge */}
              <div className="px-3 py-2.5 border-b border-slate-100">
                {editingEntry ? (
                  <div className="flex items-center gap-1.5">
                    <Pencil size={12} className="text-amber-500 flex-shrink-0" />
                    <p className="text-[12px] font-bold text-slate-700 truncate">{recorderName}</p>
                  </div>
                ) : (
                  <>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <UserCheck size={11} />ผู้บันทึก
                    </p>
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${currentUser?.role === 'doctor' ? 'bg-violet-50 border-violet-200' : 'bg-blue-50 border-blue-200'}`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${currentUser?.role === 'doctor' ? 'bg-violet-200 text-violet-700' : 'bg-blue-200 text-blue-700'}`}>
                        {recorderName.slice(-2)}
                      </div>
                      <div className="min-w-0">
                        <p className={`text-xs font-bold truncate ${currentUser?.role === 'doctor' ? 'text-violet-700' : 'text-blue-700'}`}>{recorderName}</p>
                        <p className="text-[10px] text-slate-400">{currentUser?.role === 'doctor' ? 'แพทย์' : currentUser?.role === 'nurse' ? 'พยาบาล' : currentUser?.role ?? 'ผู้ใช้'}</p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </>
          )}

          {/* Tab toggle — แสดงเฉพาะหลังคลอด */}
          {labourEnded && (
            <div className="flex gap-1 p-2 border-b border-slate-100 flex-shrink-0">
              <button onClick={() => setEntryTab('record')}
                className={`flex-1 py-2 rounded-xl text-[11px] font-bold transition-colors ${entryTab==='record' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>
                บันทึกการคลอด
              </button>
              <button onClick={() => setEntryTab('delivery')}
                className={`flex-1 py-2 rounded-xl text-[11px] font-bold transition-colors ${entryTab==='delivery' ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>
                สรุปการคลอด{deliverySaved ? ' ✓' : ''}
              </button>
            </div>
          )}

          {/* Form content */}
          <div className="flex-1 overflow-y-auto scrollbar">
            {/* ── Delivery form (หลังคลอดเท่านั้น) ────────────────────────── */}
            {entryTab === 'delivery' ? (
              <div className="space-y-0">
                {/* ทารกแรกเกิด */}
                <div className="px-3 pt-4 pb-1">
                  <div className="flex items-center gap-2 mb-3">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">ทารกแรกเกิด</p>
                    <div className="flex-1 h-px bg-slate-100" />
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">วันเวลาคลอด</p>
                      <input type="datetime-local" value={deliveryForm.deliveryDT} onChange={e => setD('deliveryDT', e.target.value)} disabled={deliverySaved}
                        className={`w-full h-9 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${deliverySaved?'bg-slate-50 opacity-50':''}`} />
                    </div>
                    <TapGrid label="วิธีคลอด" value={deliveryForm.deliveryMode} onChange={v => setD('deliveryMode', v)} cols={2} disabled={deliverySaved}
                      options={[{value:'normal',label:'Normal'},{value:'cs',label:'C/S'},{value:'forceps',label:'Forceps'},{value:'vacuum',label:'Vacuum'}]} />
                    <Stepper label="น้ำหนักแรกเกิด" value={deliveryForm.babyWeight} onChange={v => setD('babyWeight', v)} min={500} max={6000} step={50} unit="g" disabled={deliverySaved} />
                    <TapGrid label="เพศทารก" value={deliveryForm.babySex} onChange={v => setD('babySex', v)} cols={2} disabled={deliverySaved}
                      options={[{value:'male',label:'ชาย'},{value:'female',label:'หญิง'}]} />
                  </div>
                </div>
                {/* APGAR */}
                <div className="px-3 pt-4 pb-1 border-t border-slate-50">
                  <div className="flex items-center gap-2 mb-3">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">APGAR Score</p>
                    <div className="flex-1 h-px bg-slate-100" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[{key:'apgar1',label:'1 นาที'},{key:'apgar5',label:'5 นาที'}].map(({key,label}) => (
                      <div key={key}>
                        <p className="text-[10px] text-slate-400 mb-1.5 font-semibold">{label}</p>
                        <div className="grid grid-cols-4 gap-1">
                          {[0,1,2,3,4,5,6,7,8,9,10].map(n => (
                            <button key={n} disabled={deliverySaved} onClick={() => setD(key, n)}
                              className={`h-8 rounded-lg text-xs font-bold border transition-colors ${
                                deliveryForm[key]===n
                                  ? (n>=7?'bg-emerald-600 border-emerald-600 text-white':n>=4?'bg-amber-500 border-amber-500 text-white':'bg-red-600 border-red-600 text-white')
                                  : (n>=7?'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100':n>=4?'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100':'bg-red-50 border-red-200 text-red-700 hover:bg-red-100')
                              } ${deliverySaved?'opacity-50 cursor-not-allowed':''}`}>
                              {n}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                {/* มารดา */}
                <div className="px-3 pt-4 pb-1 border-t border-slate-50">
                  <div className="flex items-center gap-2 mb-3">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">มารดา</p>
                    <div className="flex-1 h-px bg-slate-100" />
                  </div>
                  <div className="space-y-3">
                    <Stepper label="เลือดออก (mL)" value={deliveryForm.bloodLoss} onChange={v => setD('bloodLoss', v)} min={0} max={3000} step={50} unit="mL" disabled={deliverySaved} />
                    <TapGrid label="ฝีเย็บ" value={deliveryForm.perineum} onChange={v => setD('perineum', v)} cols={2} disabled={deliverySaved}
                      options={[{value:'intact',label:'สมบูรณ์'},{value:'epis',label:'Episiotomy'},{value:'lac1',label:'ฉีก ระดับ 1'},{value:'lac2',label:'ฉีก ระดับ 2'},{value:'lac3',label:'ฉีก ระดับ 3'},{value:'lac4',label:'ฉีก ระดับ 4'}]} />
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">ภาวะแทรกซ้อน</p>
                      <textarea rows={2} disabled={deliverySaved} value={deliveryForm.complications} onChange={e => setD('complications', e.target.value)}
                        placeholder="ระบุภาวะแทรกซ้อน (ถ้ามี)..."
                        className={`w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none ${deliverySaved?'bg-slate-50 opacity-50 cursor-not-allowed':''}`} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">หมายเหตุ</p>
                      <textarea rows={2} disabled={deliverySaved} value={deliveryForm.notes} onChange={e => setD('notes', e.target.value)}
                        placeholder="หมายเหตุเพิ่มเติม..."
                        className={`w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none ${deliverySaved?'bg-slate-50 opacity-50 cursor-not-allowed':''}`} />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
            /* ── Sectioned clinical form ────────────────────────────────── */
            <div className={ro ? 'opacity-50 pointer-events-none' : ''}>

              {/* Section: ทารก */}
              <div className="px-3 pt-4 pb-3 border-b border-slate-50">
                <div className="flex items-center gap-2 mb-3">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">ทารก</p>
                  <div className="flex-1 h-px bg-slate-100" />
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">FHR (bpm)</p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {fhrOpts.map(o => {
                        const oor = o.value < 110 || o.value > 160
                        const sel = form.fhr === o.value
                        return (
                          <button key={o.value} onClick={() => set('fhr', form.fhr === o.value ? '' : o.value)} disabled={ro}
                            className={`h-8 rounded-lg text-xs font-semibold border transition-colors ${sel?(oor?'bg-red-600 border-red-600 text-white':'bg-blue-600 border-blue-600 text-white'):(oor?'border-red-200 text-red-500 bg-red-50 hover:bg-red-100':'bg-white border-slate-200 text-slate-600 hover:border-blue-300')}`}>
                            {o.value}
                          </button>
                        )
                      })}
                    </div>
                    {(form.fhr < 110 || form.fhr > 160) && <p className="text-[11px] text-red-600 font-semibold mt-1">นอกช่วงปกติ (110–160 bpm)</p>}
                  </div>
                  <TapGrid label="น้ำคร่ำ" value={form.amnio} onChange={v => set('amnio', v)} cols={3} disabled={ro} options={[
                    {value:'I',label:'I-Intact'},{value:'C',label:'C-ใส'},{value:'M',label:'M-ขี้เทา'},{value:'B',label:'B-เลือด'},{value:'A',label:'A-ไม่มี'},
                  ]} />
                  <TapGrid label="Moulding" value={form.moulding} onChange={v => set('moulding', v)} cols={4} disabled={ro} options={[
                    {value:'0',label:'0'},{value:'+',label:'+'},{value:'++',label:'++'},{value:'+++',label:'+++'},
                  ]} />
                  <TapGrid label="ศีรษะทารก (fifths)" value={String(form.station)} onChange={v => set('station',+v)} cols={3} disabled={ro}
                    options={[5,4,3,2,1,0].map(n => ({value:String(n),label:`${n}/5`}))} />
                </div>
              </div>

              {/* Section: การคลอด */}
              <div className="px-3 pt-4 pb-3 border-b border-slate-50">
                <div className="flex items-center gap-2 mb-3">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">การคลอด</p>
                  <div className="flex-1 h-px bg-slate-100" />
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">ปากมดลูก (ซม.)</p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {cervixOpts.map(o => {
                        const s = getStatus(activeHour, o.value)
                        const sel = form.cervix === o.value
                        const base = s==='critical'?{sel:'bg-red-600 border-red-600 text-white',unsel:'bg-red-50 border-red-200 text-red-600 hover:bg-red-100'}
                                   : s==='alert'   ?{sel:'bg-amber-500 border-amber-500 text-white',unsel:'bg-amber-50 border-amber-200 text-amber-600 hover:bg-amber-100'}
                                   :                {sel:'bg-emerald-600 border-emerald-600 text-white',unsel:'bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100'}
                        return <button key={o.value} onClick={() => set('cervix', form.cervix === o.value ? '' : o.value)} disabled={ro} className={`h-9 rounded-lg text-xs font-bold border transition-colors ${sel?base.sel:base.unsel}`}>{o.value}</button>
                      })}
                    </div>
                    {currentStatus !== 'normal' && (
                      <p className={`text-[11px] font-semibold mt-1.5 ${currentStatus==='critical'?'text-red-600':'text-amber-600'}`}>สถานะ: {STATUS_LABEL[currentStatus]}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Station</p>
                    <div className="flex gap-1">
                      {[-3,-2,-1,0,1,2,3].map(s => (
                        <button key={s} onClick={() => set('station', form.station === s ? '' : s)} disabled={ro}
                          className={`flex-1 h-9 rounded-lg text-xs font-semibold border transition-colors ${form.station===s?'bg-blue-600 border-blue-600 text-white':'bg-white border-slate-200 text-slate-600 hover:border-blue-300'}`}>
                          {s>0?`+${s}`:s}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">ความถี่หดรัดตัว</p>
                    <div className="flex gap-1.5">
                      {[1,2,3,4,5].map(n => (
                        <button key={n} onClick={() => set('ctxFreq', form.ctxFreq === n ? '' : n)} disabled={ro}
                          className={`flex-1 h-10 rounded-lg text-sm font-bold border transition-colors ${form.ctxFreq===n?'bg-blue-600 border-blue-600 text-white':'bg-white border-slate-200 text-slate-600 hover:border-blue-300'}`}>
                          {n}
                        </button>
                      ))}
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">ครั้ง / 10 นาที</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">ระยะเวลาหดรัดตัว</p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        {value:'light', label:'< 20 วิ', blockCls:'border-2 border-dashed border-blue-400 bg-blue-50'},
                        {value:'medium',label:'20–40 วิ',blockCls:'bg-blue-200 border border-blue-400'},
                        {value:'strong',label:'> 40 วิ', blockCls:'bg-blue-600'},
                      ].map(o => (
                        <button key={o.value} onClick={() => set('ctxDur', form.ctxDur === o.value ? '' : o.value)} disabled={ro}
                          className={`h-16 rounded-lg border flex flex-col items-center justify-center gap-1.5 transition-all ${form.ctxDur===o.value?'border-blue-500 ring-2 ring-blue-400 ring-offset-1 bg-white':'border-slate-200 bg-white hover:border-slate-300'}`}>
                          <div className={`w-6 h-6 rounded-sm ${o.blockCls}`} />
                          <span className="text-[10px] font-semibold text-slate-600">{o.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Section: ยา & สารน้ำ */}
              <div className="px-3 pt-4 pb-3 border-b border-slate-50">
                <div className="flex items-center gap-2 mb-3">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">ยา & สารน้ำ</p>
                  <div className="flex-1 h-px bg-slate-100" />
                </div>
                <div className="space-y-3">
                  <Stepper label="Oxytocin (U/L)"       value={form.oxytocin} onChange={v=>set('oxytocin',v)} min={0} max={40} step={1}   disabled={ro} />
                  <Stepper label="หยด/นาที (drops/min)" value={form.oxyDrop}  onChange={v=>set('oxyDrop',v)}  min={0} max={60} step={2}   disabled={ro} unit="drops/min" />
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">ยาที่ให้</p>
                    <input type="text" value={form.drug} onChange={e=>set('drug',e.target.value)} disabled={ro}
                      placeholder="ระบุยา..." className={`w-full h-9 px-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${ro?'bg-slate-50 cursor-not-allowed':''}`} />
                  </div>
                </div>
              </div>

              {/* Section: สัญญาณชีพ */}
              <div className="px-3 pt-4 pb-3 border-b border-slate-50">
                <div className="flex items-center gap-2 mb-3">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">สัญญาณชีพ</p>
                  <div className="flex-1 h-px bg-slate-100" />
                </div>
                <div className="space-y-3">
                  <Stepper label="ชีพจร (bpm)"       value={form.pulse}  onChange={v=>set('pulse',v)}  min={40} max={200} step={2}   disabled={ro}
                    warnLow={60}   warnHigh={100}  warnMsg="ชีพจรผิดปกติ (ปกติ 60–100 ครั้ง/นาที)" />
                  <Stepper label="ความดัน Systolic"  value={form.bpSys}  onChange={v=>set('bpSys',v)}  min={60} max={250} step={2}   disabled={ro} unit="mmHg"
                    warnLow={90}   warnHigh={140}  warnMsg="Systolic ผิดปกติ (ปกติ 90–140 mmHg)" />
                  <Stepper label="ความดัน Diastolic" value={form.bpDia}  onChange={v=>set('bpDia',v)}  min={40} max={150} step={2}   disabled={ro} unit="mmHg"
                    warnLow={60}   warnHigh={90}   warnMsg="Diastolic ผิดปกติ (ปกติ 60–90 mmHg)" />
                  <Stepper label="อุณหภูมิ (°C)"     value={form.temp}   onChange={v=>set('temp',v)}   min={35} max={42}  step={0.1} disabled={ro} unit="°C"
                    warnLow={36.1} warnHigh={37.5} warnMsg="อุณหภูมิผิดปกติ (ปกติ 36.1–37.5 °C)" />
                </div>
              </div>

              {/* Section: ปัสสาวะ */}
              <div className="px-3 pt-4 pb-3">
                <div className="flex items-center gap-2 mb-3">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">ปัสสาวะ</p>
                  <div className="flex-1 h-px bg-slate-100" />
                </div>
                <div className="space-y-3">
                  <TapGrid label="โปรตีน"   value={form.urineProtein}  onChange={v=>set('urineProtein',v)}  cols={4} disabled={ro} options={[{value:'0',label:'ลบ'},{value:'+',label:'+'},{value:'++',label:'++'},{value:'+++',label:'+++'}]} />
                  <TapGrid label="อะซีโตน" value={form.urineAcetone} onChange={v=>set('urineAcetone',v)} cols={4} disabled={ro} options={[{value:'0',label:'ลบ'},{value:'+',label:'+'},{value:'++',label:'++'},{value:'+++',label:'+++'}]} />
                  <Stepper label="ปริมาณ (mL)" value={form.urineVolume} onChange={v=>set('urineVolume',v)} min={0} max={1000} step={50} disabled={ro} unit="mL" />
                </div>
              </div>

            </div>
            )}

            {/* ── Preview before save ─────────────────────────────────────── */}
            {!ro && entryTab !== 'delivery' && (
              <div className="mx-3 mb-3 rounded-xl border overflow-hidden" style={{
                borderColor: currentStatus==='critical'?'#fca5a5':currentStatus==='alert'?'#fcd34d':'#a7f3d0'
              }}>
                {/* Preview header */}
                <div className="px-3 py-2 flex items-center gap-2" style={{
                  background: currentStatus==='critical'?'#fef2f2':currentStatus==='alert'?'#fffbeb':'#f0fdf4'
                }}>
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: STATUS_COLOR[currentStatus] }} />
                  <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: STATUS_COLOR[currentStatus] }}>
                    Preview — {editingEntry ? `แก้ไขชั่วโมงที่ ${editingEntry.hour}` : `บันทึกใหม่ ชั่วโมงที่ ${autoHour}`}
                  </p>
                </div>
                {/* Preview grid */}
                <div className="px-3 py-2.5 grid grid-cols-3 gap-x-3 gap-y-2 bg-white">
                  {[
                    { label: 'ปากมดลูก', value: form.cervix !== '' ? `${form.cervix} ซม.` : '—', highlight: currentStatus !== 'normal' },
                    { label: 'FHR',       value: form.fhr !== '' ? `${form.fhr} bpm` : '—', highlight: form.fhr !== '' && (form.fhr < 110 || form.fhr > 160) },
                    { label: 'Station',   value: form.station !== '' ? (form.station > 0 ? `+${form.station}` : String(form.station)) : '—' },
                    { label: 'ชีพจร',    value: form.pulse !== '' ? `${form.pulse}` : '—',       highlight: form.pulse !== '' && (form.pulse < 60 || form.pulse > 100) },
                    { label: 'ความดัน',  value: form.bpSys !== '' && form.bpDia !== '' ? `${form.bpSys}/${form.bpDia}` : '—', highlight: (form.bpSys !== '' && (form.bpSys < 90 || form.bpSys > 140)) || (form.bpDia !== '' && (form.bpDia < 60 || form.bpDia > 90)) },
                    { label: 'อุณหภูมิ', value: form.temp !== '' ? `${form.temp}°C` : '—',        highlight: form.temp !== '' && (form.temp < 36.1 || form.temp > 37.5) },
                    { label: 'หดรัดตัว', value: form.ctxFreq !== '' ? `${form.ctxFreq}/10น.` : '—' },
                    { label: 'น้ำคร่ำ',  value: form.amnio || '—' },
                    { label: 'Oxytocin', value: form.oxytocin > 0 ? `${form.oxytocin} U/L` : '—' },
                  ].map(({ label, value, highlight }) => (
                    <div key={label}>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wide leading-none mb-0.5">{label}</p>
                      <p className={`text-xs font-bold leading-none ${highlight ? 'text-red-600' : value === '—' ? 'text-slate-300' : 'text-slate-700'}`}>{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Delivery save button */}
            {entryTab === 'delivery' && labourEnded && (
              <div className="px-3 pb-3">
                {deliverySaved ? (
                  <div className="w-full py-3 bg-emerald-50 border border-emerald-200 rounded-lg text-center">
                    <p className="text-xs font-bold text-emerald-700 flex items-center justify-center gap-1.5">
                      <CheckCircle size={13} />บันทึกสรุปการคลอดเรียบร้อยแล้ว
                    </p>
                  </div>
                ) : (
                  <button onClick={() => setDeliverySaved(true)}
                    className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-sm flex items-center justify-center gap-2 transition-colors">
                    <CheckCircle size={15} />บันทึกสรุปการคลอด
                  </button>
                )}
              </div>
            )}

            {/* Save button */}
            {!ro && entryTab !== 'delivery' && (() => {
              const hourTaken = !editingEntry && !!entries.find(e => e.hour === autoHour)
              if (editingEntry) {
                // ── Edit mode ──────────────────────────────────────────────
                return (
                  <div className="px-3 pb-3 space-y-2">
                    <button onClick={requestUpdate}
                      className="w-full h-11 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-lg text-sm flex items-center justify-center gap-2 transition-colors">
                      <Pencil size={14} />บันทึกการแก้ไข
                    </button>
                    <button onClick={cancelEdit}
                      className="w-full h-9 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold rounded-lg text-sm transition-colors">
                      ยกเลิกการแก้ไข
                    </button>
                  </div>
                )
              }
              // ── Create mode ────────────────────────────────────────────
              return (
                <div className="px-3 pb-3">
                  {hourTaken ? (
                    <div className="w-full h-auto py-3 bg-slate-50 border border-slate-200 rounded-lg text-center space-y-1">
                      <p className="text-xs font-bold text-slate-500 flex items-center justify-center gap-1.5">
                        <AlertCircle size={13} className="text-amber-500" />
                        ชั่วโมงที่ {autoHour} มีข้อมูลแล้ว
                      </p>
                      <p className="text-[11px] text-slate-400">กดปุ่ม <span className="font-bold text-amber-600">Edit</span> ในประวัติเพื่อแก้ไข</p>
                    </div>
                  ) : (
                    <button onClick={handleCreate}
                      className={`w-full h-11 text-white font-semibold rounded-lg text-sm flex items-center justify-center gap-2 transition-colors ${
                        currentStatus==='critical'?'bg-red-600 hover:bg-red-700':currentStatus==='alert'?'bg-amber-600 hover:bg-amber-700':'bg-blue-600 hover:bg-blue-700'
                      }`}>
                      <CheckCircle size={15} />บันทึก
                    </button>
                  )}
                </div>
              )
            })()}

          </div>
        </div>

        {/* ── Audit Log ───────────────────────────────────────────────────── */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
            <List size={13} className="text-slate-500" />
            <p className="text-sm font-bold text-slate-800">ประวัติการบันทึก</p>
            <span className="ml-auto text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{entries.length}</span>
          </div>
          <div className="divide-y divide-slate-50 overflow-y-auto scrollbar max-h-48 md:max-h-64 lg:max-h-[420px]">
            {[...entries].reverse().map(e => {
              const s    = STATUS_BANNER[getStatus(e.hour, e.cervix)]
              const isMe = editingEntry?.hour === e.hour
              return (
                <div key={e.hour} className={`px-4 py-3 transition-colors ${isMe ? 'bg-amber-50' : 'hover:bg-slate-50'}`}>
                  <div className="flex items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                        <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-0.5" style={{ background: STATUS_COLOR[getStatus(e.hour, e.cervix)] }} />
                        <p className="text-xs font-bold text-slate-700">ชม. {e.hour} · {e.time}</p>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${s.badge}`}>
                          {STATUS_LABEL[getStatus(e.hour, e.cervix)]}
                        </span>
                        {e.isEdited && (
                          <span className="text-[9px] font-bold text-violet-600 bg-violet-50 border border-violet-200 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                            <Pencil size={7} />แก้ไข
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600">
                        ปากมดลูก {e.cervix} ซม. ·{' '}
                        <span className={e.fhr < 110 || e.fhr > 160 ? 'text-red-600 font-bold' : ''}>FHR {e.fhr}</span>
                        {' '}· S{e.station > 0 ? `+${e.station}` : e.station}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1 flex-wrap">
                        {e.isEdited ? (
                          <>
                            <UserCheck size={9} className="flex-shrink-0" />{e.recorder || '—'}
                            <span className="text-slate-300">·</span>
                            <Pencil size={9} className="text-violet-500 flex-shrink-0" />
                            <span className="text-violet-600 font-semibold">{e.editedBy}</span>
                          </>
                        ) : (
                          <><UserCheck size={9} />{e.recorder || '—'}</>
                        )}
                      </p>
                    </div>
                    {!ro && (
                      isMe ? (
                        <button onClick={cancelEdit}
                          className="px-2 py-1 text-[10px] font-semibold bg-amber-50 border border-amber-300 text-amber-700 rounded-lg hover:bg-amber-100 flex items-center gap-0.5 flex-shrink-0 transition-colors">
                          <X size={9} />ยกเลิก
                        </button>
                      ) : (
                        <button onClick={() => startEdit(e)}
                          className="px-2 py-1 text-[10px] font-semibold border border-slate-200 text-slate-500 rounded-lg hover:border-amber-300 hover:text-amber-700 hover:bg-amber-50 flex items-center gap-0.5 flex-shrink-0 transition-colors">
                          <Pencil size={9} />Edit
                        </button>
                      )
                    )}
                  </div>
                </div>
              )
            })}
            {entries.length === 0 && (
              <p className="px-4 py-6 text-center text-xs text-slate-400">ยังไม่มีข้อมูลการบันทึก</p>
            )}
          </div>
        </div>

        </div>{/* end right column */}
      </div>{/* end flex gap-4 */}

    </div>
  )
}
