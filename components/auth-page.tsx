"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"

const copy = {
 fa:{login:"ورود به حساب",register:"ایجاد حساب",name:"نام کامل",email:"ایمیل",password:"رمز عبور",confirm:"تکرار رمز عبور",submitLogin:"ورود",submitRegister:"ثبت‌نام",switchLogin:"قبلاً حساب دارید؟ ورود",switchRegister:"حساب ندارید؟ ثبت‌نام",mismatch:"رمزهای عبور یکسان نیستند.",generic:"عملیات انجام نشد.",unconfirmed:"ایمیل این حساب هنوز تأیید نشده است. برای دریافت کد، دکمه ارسال دوباره کد را بزنید.",codeHelp:"کد شش‌رقمی را وارد کنید. اگر کدی دریافت نکردید، ارسال دوباره کد را انتخاب کنید.",registered:"کد شش‌رقمی به ایمیل شما ارسال شد.",codeTitle:"تأیید ایمیل",codeLabel:"کد شش‌رقمی ایمیل",verify:"تأیید کد و فعال‌سازی حساب",resend:"ارسال دوباره کد",resent:"در صورت وجود حساب تأییدنشده، کد جدید ارسال شد.",back:"بازگشت به ثبت‌نام",forgot:"فراموشی رمز عبور",resendLink:"ارسال مجدد ایمیل تأیید"},
 en:{login:"Sign in",register:"Create account",name:"Full name",email:"Email",password:"Password",confirm:"Confirm password",submitLogin:"Sign in",submitRegister:"Create account",switchLogin:"Already registered? Sign in",switchRegister:"No account? Sign up",mismatch:"Passwords do not match.",generic:"Something went wrong.",unconfirmed:"This account email is not verified yet. Select Resend code to receive a new code.",codeHelp:"Enter the six-digit code. If you did not receive one, select Resend code.",registered:"A six-digit code has been sent to your email.",codeTitle:"Verify your email",codeLabel:"Six-digit email code",verify:"Verify code and activate account",resend:"Resend code",resent:"If the account is awaiting verification, a new code has been sent.",back:"Back to registration",forgot:"Forgot password?",resendLink:"Resend email verification"},
 ar:{login:"تسجيل الدخول",register:"إنشاء حساب",name:"الاسم الكامل",email:"البريد الإلكتروني",password:"كلمة المرور",confirm:"تأكيد كلمة المرور",submitLogin:"دخول",submitRegister:"إنشاء الحساب",switchLogin:"لديك حساب؟ دخول",switchRegister:"ليس لديك حساب؟ سجل",mismatch:"كلمتا المرور غير متطابقتين.",generic:"حدث خطأ.",unconfirmed:"لم يتم تأكيد البريد الإلكتروني لهذا الحساب. اختر إعادة إرسال الرمز لاستلام رمز جديد.",codeHelp:"أدخل الرمز المكون من ستة أرقام. إذا لم يصلك، اختر إعادة إرسال الرمز.",registered:"تم إرسال رمز من ستة أرقام إلى بريدك الإلكتروني.",codeTitle:"تأكيد البريد الإلكتروني",codeLabel:"رمز البريد المكون من ستة أرقام",verify:"تأكيد الرمز وتفعيل الحساب",resend:"إعادة إرسال الرمز",resent:"إذا كان الحساب بانتظار التأكيد، فسيتم إرسال رمز جديد.",back:"العودة إلى التسجيل",forgot:"نسيت كلمة المرور؟",resendLink:"إعادة إرسال تأكيد البريد"},
 de:{login:"Anmelden",register:"Konto erstellen",name:"Vollständiger Name",email:"E-Mail",password:"Passwort",confirm:"Passwort bestätigen",submitLogin:"Anmelden",submitRegister:"Konto erstellen",switchLogin:"Bereits registriert? Anmelden",switchRegister:"Noch kein Konto? Registrieren",mismatch:"Passwörter stimmen nicht überein.",generic:"Ein Fehler ist aufgetreten.",unconfirmed:"Die E-Mail dieses Kontos ist noch nicht bestätigt. Wählen Sie Code erneut senden.",codeHelp:"Geben Sie den sechsstelligen Code ein. Falls Sie keinen erhalten haben, senden Sie ihn erneut.",registered:"Ein sechsstelliger Code wurde an Ihre E-Mail gesendet.",codeTitle:"E-Mail bestätigen",codeLabel:"Sechsstelliger E-Mail-Code",verify:"Code bestätigen und Konto aktivieren",resend:"Code erneut senden",resent:"Falls das Konto noch unbestätigt ist, wurde ein neuer Code gesendet.",back:"Zurück zur Registrierung",forgot:"Passwort vergessen?",resendLink:"E-Mail-Bestätigung erneut senden"},
 zh:{login:"登录",register:"创建账户",name:"姓名",email:"电子邮件",password:"密码",confirm:"确认密码",submitLogin:"登录",submitRegister:"创建账户",switchLogin:"已有账户？登录",switchRegister:"还没有账户？注册",mismatch:"两次输入的密码不一致。",generic:"操作失败。",unconfirmed:"此账户的电子邮件尚未验证。请选择重新发送验证码。",codeHelp:"请输入六位验证码。如果没有收到，请选择重新发送验证码。",registered:"六位验证码已发送到您的邮箱。",codeTitle:"验证电子邮件",codeLabel:"六位邮箱验证码",verify:"验证代码并激活账户",resend:"重新发送验证码",resent:"如果账户尚未验证，新的验证码已发送。",back:"返回注册",forgot:"忘记密码？",resendLink:"重新发送邮箱验证"},
} as const

export function AuthPage({mode}:{mode:"login"|"register"}) {
 const {locale,dir}=useLanguage(); const t=copy[locale]; const router=useRouter()
 const [busy,setBusy]=useState(false); const [error,setError]=useState(""); const [show,setShow]=useState(false)
 const [pendingEmail,setPendingEmail]=useState(""); const [code,setCode]=useState("")
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError("")
  const data=new FormData(event.currentTarget)
  const email=String(data.get("email")||"").trim().toLowerCase()
  const password=String(data.get("password")||"")
  const name=String(data.get("name")||"").trim()
  if(mode==="register"&&password!==String(data.get("confirm")||"")){setError(t.mismatch);setBusy(false);return}
  try{
   const response=await fetch(mode==="login"?"/api/auth/login":"/api/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",cache:"no-store",body:JSON.stringify(mode==="login"?{email,password}:{email,password,name})})
   const result=await response.json()
   if(!response.ok&&mode==="login"&&result.code==="EMAIL_NOT_CONFIRMED"){setPendingEmail(email);setError(t.unconfirmed);return}
   if(!response.ok)throw new Error(result.error||t.generic)
   if(mode==="login"||!result.requiresEmailConfirmation){router.push("/profile");return}
   setPendingEmail(email);setError(t.registered)
  }catch(e){setError(e instanceof Error?e.message:t.generic)}finally{setBusy(false)}
 }
 async function verifyCode(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError("")
  try{
   const response=await fetch("/api/auth/verify-email",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",cache:"no-store",body:JSON.stringify({email:pendingEmail,token:code})})
   const result=await response.json()
   if(!response.ok)throw new Error(result.error||t.generic)
   router.push("/profile")
  }catch(e){setError(e instanceof Error?e.message:t.generic)}finally{setBusy(false)}
 }
 async function resendCode(){
  setBusy(true);setError("")
  try{
   const response=await fetch("/api/auth/resend-code",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",cache:"no-store",body:JSON.stringify({email:pendingEmail})})
   const result=await response.json()
   if(!response.ok)throw new Error(result.error||t.generic)
   setError(t.resent)
  }catch(e){setError(e instanceof Error?e.message:t.generic)}finally{setBusy(false)}
 }
 return <main dir={dir} className="min-h-screen bg-slate-50 px-4 py-6"><div className="mx-auto max-w-md">
  <header className="mb-8 flex items-center justify-between"><Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-600"><ArrowLeft className="h-4 w-4"/>{locale==="fa"?"بازگشت":"Back"}</Link><LanguageSwitcher/></header>
  <section className="rounded-3xl border bg-white p-7 shadow-sm"><h1 className="text-2xl font-bold">{pendingEmail?t.codeTitle:mode==="login"?t.login:t.register}</h1>
   {pendingEmail?<form onSubmit={verifyCode} className="mt-7 space-y-4">
    <p className="text-sm text-slate-600">{t.codeHelp}<br/><span dir="ltr" className="font-medium">{pendingEmail}</span></p>
    <div><label className="mb-2 block text-sm font-medium">{t.codeLabel}</label><input name="otp" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} minLength={6} required value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,"").slice(0,6))} className="h-14 w-full rounded-xl border px-4 text-center text-2xl tracking-[0.5em] outline-none focus:border-indigo-500" dir="ltr"/></div>
    {error&&<p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{error}</p>}
    <button disabled={busy||code.length!==6} className="h-12 w-full rounded-xl bg-indigo-600 font-semibold text-white disabled:opacity-60">{busy?"...":t.verify}</button>
    <button type="button" disabled={busy} onClick={resendCode} className="w-full py-2 text-sm font-semibold text-indigo-600 disabled:opacity-60">{t.resend}</button>
    <button type="button" disabled={busy} onClick={()=>{setPendingEmail("");setCode("");setError("")}} className="w-full py-2 text-sm text-slate-500">{t.back}</button>
   </form>:<form onSubmit={submit} className="mt-7 space-y-4">
    {mode==="register"&&<div><label className="mb-2 block text-sm font-medium">{t.name}</label><div className="relative"><UserRound className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input name="name" required minLength={2} className="h-12 w-full rounded-xl border px-10 outline-none focus:border-indigo-500"/></div></div>}
    <div><label className="mb-2 block text-sm font-medium">{t.email}</label><div className="relative"><Mail className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input name="email" type="email" required autoComplete="email" className="h-12 w-full rounded-xl border px-10 outline-none focus:border-indigo-500"/></div></div>
    <div><label className="mb-2 block text-sm font-medium">{t.password}</label><div className="relative"><LockKeyhole className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input name="password" type={show?"text":"password"} required minLength={8} autoComplete={mode==="login"?"current-password":"new-password"} className="h-12 w-full rounded-xl border px-10 pe-12 outline-none focus:border-indigo-500"/><button type="button" onClick={()=>setShow(v=>!v)} className="absolute end-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">{show?<EyeOff className="h-4 w-4"/>:<Eye className="h-4 w-4"/>}</button></div></div>
    {mode==="register"&&<div><label className="mb-2 block text-sm font-medium">{t.confirm}</label><input name="confirm" type={show?"text":"password"} required minLength={8} className="h-12 w-full rounded-xl border px-4 outline-none focus:border-indigo-500"/></div>}
    {error&&<p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{error}</p>}
    <button disabled={busy} className="h-12 w-full rounded-xl bg-indigo-600 font-semibold text-white disabled:opacity-60">{busy?"...":mode==="login"?t.submitLogin:t.submitRegister}</button>
    {mode==="login"&&<div className="flex flex-col gap-3 text-center text-sm"><Link href="/forgot-password" className="font-semibold text-indigo-600">{t.forgot}</Link><Link href="/resend-verification" className="text-slate-600">{t.resendLink}</Link></div>}
   </form>}
   {!pendingEmail&&<div className="mt-6 border-t pt-5 text-center text-sm"><Link className="font-semibold text-indigo-600" href={mode==="login"?"/register":"/login"}>{mode==="login"?t.switchRegister:t.switchLogin}</Link></div>}
  </section>
 </div></main>
}
