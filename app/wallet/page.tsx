"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Loader2, Wallet, Globe2, ArrowDownLeft, ArrowUpRight, ShoppingBag, Info } from "lucide-react"
import { productRequest } from "@/lib/product-client"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"
import { countryCurrencies, currencyByCountry } from "@/lib/country-currencies"

type Entry={id:string;entry_type:"credit"|"debit";amount:string|number;currency_code:string;description:string;created_at:string;order_id?:string|null}
type Order={id:string;amount:string|number;currency_code:string;status:string;created_at:string;product_id:string;buyer_id?:string;seller_id?:string}
type Converted={amount:number;currency:string;updatedAt:number|null}
const words={
 fa:{title:"کیف پول MEG",balance:"موجودی واقعی کیف پول",history:"گردش حساب",orders:"سفارش‌ها",empty:"موردی ثبت نشده است.",back:"بازگشت",error:"برای مشاهده کیف پول وارد حساب شوید.",success:"خرید با موفقیت ثبت شد.",notice:"این کیف پول فعلاً دفتر حساب داخلی MEG است؛ به شبکه Pi یا بانک و پرداخت واقعی متصل نیست.",unit:"ریال",paid:"پرداخت‌شده",cancelled:"لغوشده",refunded:"بازپرداخت‌شده",country:"کشور و ارز نمایشی",approx:"معادل تقریبی با نرخ مرجع روز",base:"مبلغ اصلی",noDeposit:"واریز و برداشت واقعی هنوز فعال نیست.",buyer:"خریدار",seller:"فروشنده",credit:"دریافت",debit:"پرداخت",fx:"منبع نرخ: ExchangeRate-API؛ نرخ روزانه و صرفاً نمایشی"},
 en:{title:"MEG Wallet",balance:"Actual wallet balance",history:"Transactions",orders:"Orders",empty:"No records yet.",back:"Back",error:"Sign in to view your wallet.",success:"Purchase completed.",notice:"This is an internal MEG ledger only. It is not connected to Pi Network, a bank, or real payment rails.",unit:"IRR",paid:"Paid",cancelled:"Cancelled",refunded:"Refunded",country:"Country and display currency",approx:"Approximate equivalent at reference daily rates",base:"Original amount",noDeposit:"Real deposits and withdrawals are not enabled.",buyer:"Buyer",seller:"Seller",credit:"Received",debit:"Paid",fx:"Rate source: ExchangeRate-API; daily reference rate for display only"},
 ar:{title:"محفظة MEG",balance:"الرصيد الفعلي",history:"المعاملات",orders:"الطلبات",empty:"لا توجد سجلات بعد.",back:"رجوع",error:"سجل الدخول لعرض المحفظة.",success:"تم الشراء بنجاح.",notice:"هذه محفظة داخلية لسجلات MEG فقط، وليست متصلة بشبكة Pi أو بنك أو مدفوعات حقيقية.",unit:"ريال إيراني",paid:"مدفوع",cancelled:"ملغي",refunded:"مسترد",country:"البلد وعملة العرض",approx:"قيمة تقريبية بسعر مرجعي يومي",base:"المبلغ الأصلي",noDeposit:"الإيداع والسحب الحقيقيان غير متاحين حالياً.",buyer:"مشتري",seller:"بائع",credit:"مستلم",debit:"مدفوع",fx:"مصدر السعر: ExchangeRate-API؛ سعر يومي للعرض فقط"},
 de:{title:"MEG Wallet",balance:"Tatsächlicher Wallet-Saldo",history:"Transaktionen",orders:"Bestellungen",empty:"Noch keine Einträge.",back:"Zurück",error:"Bitte anmelden.",success:"Kauf abgeschlossen.",notice:"Dies ist nur ein internes MEG-Kontenbuch. Keine Verbindung zu Pi Network, einer Bank oder echten Zahlungen.",unit:"IRR",paid:"Bezahlt",cancelled:"Storniert",refunded:"Erstattet",country:"Land und Anzeigewährung",approx:"Ungefährer Gegenwert zum täglichen Referenzkurs",base:"Originalbetrag",noDeposit:"Echte Ein- und Auszahlungen sind nicht aktiviert.",buyer:"Käufer",seller:"Verkäufer",credit:"Erhalten",debit:"Bezahlt",fx:"Kursquelle: ExchangeRate-API; täglicher Referenzkurs nur zur Anzeige"},
 zh:{title:"MEG 钱包",balance:"实际钱包余额",history:"交易记录",orders:"订单",empty:"暂无记录。",back:"返回",error:"请登录以查看钱包。",success:"购买成功。",notice:"这只是 MEG 内部记账钱包，未连接 Pi Network、银行或真实支付。",unit:"伊朗里亚尔",paid:"已支付",cancelled:"已取消",refunded:"已退款",country:"国家/地区和显示货币",approx:"按每日参考汇率估算",base:"原始金额",noDeposit:"真实充值和提现尚未启用。",buyer:"买家",seller:"卖家",credit:"收入",debit:"支出",fx:"汇率来源：ExchangeRate-API；每日参考汇率，仅供显示"}
} as const

export default function WalletPage(){
 const {locale,dir}=useLanguage();const t=words[locale]
 const [balance,setBalance]=useState<string|number>(0);const [currency,setCurrency]=useState("IRR")
 const [country,setCountry]=useState("DE");const [converted,setConverted]=useState<Converted|null>(null)
 const [entries,setEntries]=useState<Entry[]>([]);const [orders,setOrders]=useState<Order[]>([])
 const [loading,setLoading]=useState(true);const [error,setError]=useState("");const [purchaseSuccess,setPurchaseSuccess]=useState(false)
 useEffect(()=>{
  let active=true
  setPurchaseSuccess(new URLSearchParams(window.location.search).get("purchase")==="success")
  const local=window.localStorage.getItem("meg-market-country")
  if(local&&currencyByCountry[local])setCountry(local)
  Promise.all([productRequest("/api/wallet"),productRequest("/api/orders"),productRequest("/api/preferences")]).then(async([wr,orr,pr])=>{
   const wd=await wr.json();const od=await orr.json();const pd=pr.ok?await pr.json():null
   if(!wr.ok)throw Error(wd.error||t.error);if(!orr.ok)throw Error(od.error||t.error)
   if(!active)return
   if(wd.wallet){setBalance(wd.wallet.balance);setCurrency(wd.wallet.currency_code||"IRR")}
   setEntries(wd.transactions||[]);setOrders(od.orders||[])
   const saved=pd?.preferences?.country_code||local
   if(saved&&currencyByCountry[saved]){setCountry(saved);window.localStorage.setItem("meg-market-country",saved)}
  }).catch(e=>{if(active)setError(e instanceof Error?e.message:t.error)}).finally(()=>{if(active)setLoading(false)})
  return()=>{active=false}
 },[])
 useEffect(()=>{
  let active=true
  const target=currencyByCountry[country]
  if(currency!=="IRR"||!target||target==="IRR"){setConverted(null);return}
  fetch(`/api/currency-convert?amount=${encodeURIComponent(String(balance))}&currency=${target}`,{cache:"no-store"})
   .then(async r=>{const d=await r.json();if(!r.ok)throw Error("FX");if(active&&typeof d.amount==="number")setConverted({amount:d.amount,currency:target,updatedAt:d.updatedAt??null})})
   .catch(()=>{if(active)setConverted(null)})
  return()=>{active=false}
 },[balance,currency,country])
 function changeCountry(value:string){
  if(!currencyByCountry[value])return
  setCountry(value);window.localStorage.setItem("meg-market-country",value);window.dispatchEvent(new Event("meg-country-changed"));setConverted(null)
  void productRequest("/api/preferences",{method:"PUT",body:JSON.stringify({country_code:value})}).catch(()=>undefined)
 }
 const localeTag=locale==="fa"?"fa-IR":locale==="zh"?"zh-CN":locale
 const localMoney=(value:number,code:string)=>new Intl.NumberFormat(localeTag,{style:"currency",currency:code,maximumFractionDigits:code==="IRR"?0:2}).format(value)
 const baseMoney=(value:number,code:string)=>`${new Intl.NumberFormat(localeTag,{maximumFractionDigits:2}).format(value)} ${code==="IRR"?t.unit:code}`
 return <main dir={dir} className="min-h-screen bg-slate-50 px-4 py-6"><div className="mx-auto max-w-3xl">
  <header className="mb-6 flex items-center justify-between"><Link href="/" className="flex items-center gap-2 text-sm text-slate-600"><ArrowLeft className="h-4 w-4"/>{t.back}</Link><LanguageSwitcher/></header>
  <h1 className="mb-6 text-2xl font-bold">{t.title}</h1>
  {purchaseSuccess&&<p className="mb-4 rounded-xl bg-emerald-50 p-4 text-emerald-800">{t.success}</p>}
  <p role="note" className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">{t.notice}</p>
  <section className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-4">
   <label htmlFor="wallet-country" className="flex items-center gap-2 text-sm font-semibold"><Globe2 className="h-4 w-4"/>{t.country}</label>
   <select id="wallet-country" value={country} onChange={e=>changeCountry(e.target.value)} className="min-w-48 rounded-lg border bg-white px-3 py-2 text-sm">
    {countryCurrencies.map(item=><option key={item.code} value={item.code}>{item.name} · {item.currency}</option>)}
   </select>
  </section>
  {loading?<div className="flex justify-center py-16"><Loader2 className="animate-spin"/></div>:error?<p className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>:<>
   <section className="rounded-3xl bg-indigo-700 p-6 text-white shadow-lg shadow-indigo-200">
    <div className="flex items-center gap-2 text-indigo-100"><Wallet className="h-5 w-5"/>{t.balance}</div>
    <p className="mt-3 text-3xl font-bold">{baseMoney(Number(balance),currency)}</p>
    {converted&&<div className="mt-3 rounded-xl bg-white/10 p-3"><p className="text-xs text-indigo-100">{t.approx}</p><p className="mt-1 text-xl font-bold">{localMoney(converted.amount,converted.currency)}</p><p className="mt-1 text-[10px] text-indigo-100">{t.fx}</p></div>}
    <p className="mt-3 flex items-center gap-2 text-xs text-indigo-100"><Info className="h-4 w-4"/>{t.noDeposit}</p>
   </section>
   <section className="mt-8"><h2 className="mb-3 text-lg font-bold">{t.history}</h2><div className="overflow-hidden rounded-2xl border bg-white">
    {entries.length?entries.map(e=><div key={e.id} className="flex items-center justify-between gap-3 border-b p-4 last:border-0">
     <div className="flex min-w-0 items-center gap-3"><span className={`rounded-xl p-2 ${e.entry_type==="credit"?"bg-emerald-50 text-emerald-700":"bg-rose-50 text-rose-700"}`}>{e.entry_type==="credit"?<ArrowDownLeft className="h-4 w-4"/>:<ArrowUpRight className="h-4 w-4"/>}</span><div className="min-w-0"><p className="truncate font-medium">{e.description|| (e.entry_type==="credit"?t.credit:t.debit)}</p><p className="mt-1 text-xs text-slate-400">{new Date(e.created_at).toLocaleString(localeTag)}</p></div></div>
     <strong className={`shrink-0 text-sm ${e.entry_type==="credit"?"text-emerald-600":"text-rose-600"}`}>{e.entry_type==="credit"?"+":"−"}{baseMoney(Number(e.amount),e.currency_code)}</strong>
    </div>):<p className="p-5 text-sm text-slate-500">{t.empty}</p>}
   </div></section>
   <section className="mt-8"><h2 className="mb-3 text-lg font-bold">{t.orders}</h2><div className="overflow-hidden rounded-2xl border bg-white">
    {orders.length?orders.map(o=><div key={o.id} className="flex items-center justify-between gap-3 border-b p-4 last:border-0">
     <div className="flex min-w-0 items-center gap-3"><ShoppingBag className="h-5 w-5 shrink-0 text-indigo-600"/><div className="min-w-0"><Link href={o.product_id?"/product/"+o.product_id:"/wallet"} className="text-sm text-indigo-700">{o.product_id?o.product_id.slice(0,8)+"…":o.id.slice(0,8)+"…"}</Link><p className="mt-1 text-xs text-slate-400">{new Date(o.created_at).toLocaleString(localeTag)}</p></div></div>
     <div className="text-end"><strong className="text-sm">{baseMoney(Number(o.amount),o.currency_code)}</strong><p className="text-xs text-emerald-600">{t[o.status as "paid"|"cancelled"|"refunded"]||o.status}</p></div>
    </div>):<p className="p-5 text-sm text-slate-500">{t.empty}</p>}
   </div></section>
  </>}
 </div></main>
}
