const cfg = {
  active:    { cls:'bg-emerald-50 text-emerald-700 border border-emerald-200', dot:'bg-emerald-500', label:'กำลังคลอด' },
  alert:     { cls:'bg-amber-50 text-amber-700 border border-amber-200',       dot:'bg-amber-500',   label:'เฝ้าระวัง' },
  critical:  { cls:'bg-red-50 text-red-700 border border-red-200',             dot:'bg-red-500',     label:'วิกฤต' },
  info:      { cls:'bg-blue-50 text-blue-700 border border-blue-200',          dot:'bg-blue-500',    label:'' },
  neutral:   { cls:'bg-slate-100 text-slate-600 border border-slate-200',      dot:'',               label:'' },
  resolved:  { cls:'bg-slate-100 text-slate-500 border border-slate-200',      dot:'',               label:'แก้ไขแล้ว' },
  monitoring:{ cls:'bg-amber-50 text-amber-700 border border-amber-200',       dot:'bg-amber-500',   label:'ติดตาม' },
}
export default function Badge({ variant = 'neutral', children }) {
  const c = cfg[variant] || cfg.neutral
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${c.cls}`}>
      {c.dot && <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${c.dot}`} />}
      {children || c.label}
    </span>
  )
}
