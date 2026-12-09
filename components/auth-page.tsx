"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"

const copy = {
 fa:{login:"ورود به حساب",register:"ایجاد حساب",name:"نام کامل",email:"ایمیل",password:"رمز عبور",confirm:"تکرار رمز عبور",submitLogin:"ورود",submitRegister:"ثبت‌نام",switchLogin:"قبلاً حساب دارید؟ ورود",switchRegister:"حساب ندارید؟ ثبت‌نام",mismatch:"رمزهای عبور یکسان نیستند.",config:"تنظیمات اتصال Supabase در فایل محیطی کامل نشده است.",generic:"عملیات انجام نشد.",registered:"ثبت‌نام انجام شد. برای فعال‌سازی حساب، ایمیل خود را بررسی کنید."},
 en:{login:"Sign in",register:"Create account",name:"Full name",email:"Email",password:"Password",confirm:"Confirm password",submitLogin:"Sign in",submitRegister:"Create account",switchLogin:"Already registered? Sign in",switchRegister:"No account? Sign up",mismatch:"Passwords do not match.",config:"Supabase environment settings are missing.",generic:"Something went wrong.",registered:"Registration successful. Check your email to verify your account."},
 ar:{login:"تسجيل الدخول",register:"إنشاء حساب",name:"الاسم الكامل",email:"البريد الإلكتروني",password:"كلمة المرور",confirm:"تأكيد كلمة المرور",submitLogin:"دخول",submitRegister:"إنشاء الحساب",switchLogin:"لديك حساب؟ دخول",switchRegister:"ليس لديك حساب؟ سجل",mismatch:"كلمتا المرور غير متطابقتين.",config:"إعدادات Supabase غير مكتملة.",generic:"حدث خطأ.",registered:"تم التسجيل بنجاح. تحقق من بريدك الإلكتروني لتفعيل الحساب."},
 de:{login:"Anmelden",register:"Konto erstellen",name:"Vollständiger Name",email:"E-Mail",password:"Passwort",confirm:"Passwort bestätigen",submitLogin:"Anmelden",submitRegister:"Konto erstellen",switchLogin:"Bereits registriert? Anmelden",switchRegister:"Noch kein Konto? Registrieren",mismatch:"Passwörter stimmen nicht überein.",config:"Supabase-Einstellungen fehlen.",generic:"Ein Fehler ist aufgetreten.",registered:"Registrierung erfolgreich. Bitte bestätigen Sie Ihre E-Mail."},
 zh:{login:"登录",register:"创建账户",name:"姓名",email:"电子邮件",password:"密码",confirm:"确认密码",submitLogin:"登录",submitRegister:"创建账户",switchLogin:"已有账户？登录",switchRegister:"还没有账户？注册",mismatch:"两次输入的密码不一致。",config:"Supabase 环境配置尚未完成。",generic:"操作失败。",registered:"注册成功。请检查电子邮件以验证账户。" },
} as const

export function AuthPage({mode}:{mode:"login"|"register"}) {
 const {locale,dir}=useLanguage(); const t=copy[locale]; const router=useRouter()
 const [busy,setBusy]=useState(false); const [error,setError]=useState(""); const [show,setShow]=useState(false)
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError("")
  const data=new FormData(event.currentTarget)
  const email=String(data.get("email")||"").trim()
  const password=String(data.get("password")||"")
  const name=String(data.get("name")||"").trim()
  if(mode==="register"&&password!==String(data.get("confirm")||"")){setError(t.mismatch);setBusy(false);return}
  try{
   const response=await fetch(mode==="login"?"/api/auth/login":"/api/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",cache:"no-store",body:JSON.stringify(mode==="login"?{email,password}:{email,password,name})})
   const result=await response.json()
   if(!response.ok)throw new Error(result.error||t.generic)
   if(mode==="login"||!result.requiresEmailConfirmation){router.push("/profile");return}
   setError(t.registered)

  }catch(e){setError(e instanceof Error?e.message:t.generic)}finally{setBusy(false)}
 }
 return <main dir={dir} className="min-h-screen bg-slate-50 px-4 py-6"><div className="mx-auto max-w-md">
  <header className="mb-8 flex items-center justify-between"><Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-600"><ArrowLeft className="h-4 w-4"/>{locale==="fa"?"بازگشت":"Back"}</Link><LanguageSwitcher/></header>
  <section className="rounded-3xl border bg-white p-7 shadow-sm"><h1 className="text-2xl font-bold">{mode==="login"?t.login:t.register}</h1>
   <form onSubmit={submit} className="mt-7 space-y-4">
    {mode==="register"&&<div><label className="mb-2 block text-sm font-medium">{t.name}</label><div className="relative"><UserRound className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input name="name" required minLength={2} className="h-12 w-full rounded-xl border px-10 outline-none focus:border-indigo-500"/></div></div>}
    <div><label className="mb-2 block text-sm font-medium">{t.email}</label><div className="relative"><Mail className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input name="email" type="email" required autoComplete="email" className="h-12 w-full rounded-xl border px-10 outline-none focus:border-indigo-500"/></div></div>
    <div><label className="mb-2 block text-sm font-medium">{t.password}</label><div className="relative"><LockKeyhole className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input name="password" type={show?"text":"password"} required minLength={8} autoComplete={mode==="login"?"current-password":"new-password"} className="h-12 w-full rounded-xl border px-10 pe-12 outline-none focus:border-indigo-500"/><button type="button" onClick={()=>setShow(v=>!v)} className="absolute end-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">{show?<EyeOff className="h-4 w-4"/>:<Eye className="h-4 w-4"/>}</button></div></div>
    {mode==="register"&&<div><label className="mb-2 block text-sm font-medium">{t.confirm}</label><input name="confirm" type={show?"text":"password"} required minLength={8} className="h-12 w-full rounded-xl border px-4 outline-none focus:border-indigo-500"/></div>}
    {error&&<p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{error}</p>}
    <button disabled={busy} className="h-12 w-full rounded-xl bg-indigo-600 font-semibold text-white disabled:opacity-60">{busy?"...":mode==="login"?t.submitLogin:t.submitRegister}</button>
   </form>
   <div className="mt-6 border-t pt-5 text-center text-sm"><Link className="font-semibold text-indigo-600" href={mode==="login"?"/register":"/login"}>{mode==="login"?t.switchRegister:t.switchLogin}</Link></div>
  </section>
 </div></main>
}
