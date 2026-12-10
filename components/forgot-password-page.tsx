"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"

const text = {
 fa:{title:"بازیابی رمز عبور",intro:"ایمیل حساب خود را وارد کنید. اگر حسابی با این ایمیل وجود داشته باشد، لینک بازیابی برایتان ارسال می‌شود.",email:"ایمیل",send:"ارسال لینک بازیابی",sent:"اگر این ایمیل در سامانه ثبت شده باشد، پیام بازیابی ارسال خواهد شد. صندوق ورودی و پوشه هرزنامه را بررسی کنید.",back:"بازگشت به ورود",error:"ارسال درخواست انجام نشد."},
 en:{title:"Reset password",intro:"Enter your account email. If an account exists, a password reset link will be sent.",email:"Email",send:"Send reset link",sent:"If an account exists for this address, a reset email will be sent. Check your inbox and spam folder.",back:"Back to sign in",error:"Could not submit the request."},
 de:{title:"Passwort zurücksetzen",intro:"Geben Sie Ihre Konto-E-Mail ein. Falls ein Konto existiert, wird ein Link gesendet.",email:"E-Mail",send:"Link senden",sent:"Falls ein Konto existiert, wird eine E-Mail gesendet. Prüfen Sie auch den Spam-Ordner.",back:"Zur Anmeldung",error:"Anfrage fehlgeschlagen."},
 ar:{title:"استعادة كلمة المرور",intro:"أدخل بريد حسابك. إذا كان الحساب موجودًا، فسيتم إرسال رابط الاستعادة.",email:"البريد الإلكتروني",send:"إرسال رابط الاستعادة",sent:"إذا كان الحساب موجودًا، فسيتم إرسال رسالة. تحقق من البريد الوارد والرسائل غير المرغوب فيها.",back:"العودة لتسجيل الدخول",error:"تعذر إرسال الطلب."},
 zh:{title:"重置密码",intro:"输入账户邮箱。如果账户存在，我们会发送重置链接。",email:"电子邮件",send:"发送重置链接",sent:"如果该邮箱对应账户，系统将发送重置邮件。请检查收件箱和垃圾邮件。",back:"返回登录",error:"请求未能提交。"}
} as const

export function ForgotPasswordPage(){
 const {locale,dir}=useLanguage(); const t=text[locale]; const [email,setEmail]=useState(""); const [busy,setBusy]=useState(false); const [message,setMessage]=useState(""); const [error,setError]=useState("")
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError("");setMessage("");try{const r=await fetch("/api/auth/forgot-password",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",cache:"no-store",body:JSON.stringify({email})});const d=await r.json();if(!r.ok)throw new Error(d.error||t.error);setMessage(t.sent)}catch(err){setError(err instanceof Error?err.message:t.error)}finally{setBusy(false)}}
 return <main dir={dir} className="min-h-screen bg-slate-50 px-4 py-8"><div className="mx-auto max-w-md"><div className="mb-6 flex justify-end"><LanguageSwitcher/></div><section className="rounded-3xl border bg-white p-7 shadow-sm"><h1 className="text-2xl font-bold">{t.title}</h1><p className="mt-3 text-sm leading-7 text-slate-600">{t.intro}</p><form onSubmit={submit} className="mt-6 space-y-4"><label className="block text-sm font-medium">{t.email}<input type="email" required maxLength={254} autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 h-12 w-full rounded-xl border px-4 outline-none focus:border-indigo-500" dir="ltr"/></label>{error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}{message&&<p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}<button disabled={busy} className="h-12 w-full rounded-xl bg-indigo-600 font-semibold text-white disabled:opacity-60">{busy?"...":t.send}</button></form><Link href="/login" className="mt-6 block text-center text-sm font-semibold text-indigo-600">{t.back}</Link></section></div></main>
}
