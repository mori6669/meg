"use client"

import { useState } from "react"
import { Flag } from "lucide-react"
import { productRequest } from "@/lib/product-client"
import { useLanguage } from "@/components/language-provider"

const labels = {
  fa: { report:"گزارش آگهی", reason:"دلیل گزارش", details:"توضیحات تکمیلی (اختیاری)", send:"ارسال گزارش", sent:"گزارش ثبت شد و برای بررسی ارسال شد.", fraud:"کلاهبرداری", prohibited_item:"کالای غیرمجاز", misleading:"اطلاعات گمراه‌کننده", spam:"هرزنامه", harassment:"آزار یا رفتار نامناسب", other:"سایر موارد", failed:"ثبت گزارش انجام نشد." },
  en: { report:"Report listing", reason:"Reason", details:"Additional details (optional)", send:"Submit report", sent:"Your report was submitted for review.", fraud:"Fraud", prohibited_item:"Prohibited item", misleading:"Misleading information", spam:"Spam", harassment:"Harassment", other:"Other", failed:"Could not submit report." },
  ar: { report:"الإبلاغ عن الإعلان", reason:"السبب", details:"تفاصيل إضافية (اختياري)", send:"إرسال البلاغ", sent:"تم إرسال البلاغ للمراجعة.", fraud:"احتيال", prohibited_item:"منتج محظور", misleading:"معلومات مضللة", spam:"رسائل مزعجة", harassment:"إساءة أو مضايقة", other:"أخرى", failed:"تعذر إرسال البلاغ." },
  de: { report:"Anzeige melden", reason:"Grund", details:"Weitere Angaben (optional)", send:"Meldung senden", sent:"Die Meldung wurde zur Prüfung eingereicht.", fraud:"Betrug", prohibited_item:"Verbotener Artikel", misleading:"Irreführende Angaben", spam:"Spam", harassment:"Belästigung", other:"Sonstiges", failed:"Meldung konnte nicht gesendet werden." },
  zh: { report:"举报商品", reason:"原因", details:"补充说明（可选）", send:"提交举报", sent:"举报已提交审核。", fraud:"欺诈", prohibited_item:"违禁商品", misleading:"误导信息", spam:"垃圾信息", harassment:"骚扰或不当行为", other:"其他", failed:"举报提交失败。" }
} as const

export function ReportProductButton({ productId }: { productId: string }) {
  const { locale } = useLanguage()
  const t = labels[locale]
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState("misleading")
  const [details, setDetails] = useState("")
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  async function submit() {
    setBusy(true); setMessage("")
    try {
      const response = await productRequest("/api/reports", { method:"POST", body:JSON.stringify({ product_id:productId, reason, details }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || t.failed)
      setMessage(t.sent); setOpen(false); setDetails("")
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t.failed)
    } finally { setBusy(false) }
  }
  return <section className="mt-4">
    <button type="button" onClick={()=>setOpen(v=>!v)} className="inline-flex items-center gap-2 text-sm text-slate-500 underline"><Flag className="h-4 w-4"/>{t.report}</button>
    {open && <div className="mt-3 space-y-3 rounded-xl border bg-slate-50 p-4">
      <label className="block text-sm font-medium">{t.reason}
        <select value={reason} onChange={e=>setReason(e.target.value)} className="mt-1 w-full rounded-lg border bg-white p-2">
          {(["fraud","prohibited_item","misleading","spam","harassment","other"] as const).map(value=><option key={value} value={value}>{t[value]}</option>)}
        </select>
      </label>
      <label className="block text-sm font-medium">{t.details}
        <textarea value={details} onChange={e=>setDetails(e.target.value)} maxLength={2000} rows={3} className="mt-1 w-full rounded-lg border bg-white p-2"/>
      </label>
      <button type="button" disabled={busy} onClick={()=>void submit()} className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{busy?"…":t.send}</button>
    </div>}
    {message && <p role="status" className="mt-2 text-sm text-slate-600">{message}</p>}
  </section>
}
