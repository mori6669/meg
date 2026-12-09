"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ImagePlus, Loader2, X } from "lucide-react"
import { productRequest } from "@/lib/product-client"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"
import { marketCategories } from "@/lib/market-categories"

const copy = {
  fa: { title:"ثبت کالای جدید", intro:"اطلاعات کالا را وارد کنید تا آگهی شما ثبت شود.", name:"عنوان کالا", desc:"توضیحات", price:"قیمت (π)", category:"دسته‌بندی", condition:"وضعیت کالا", location:"موقعیت (اختیاری)", images:"تصاویر کالا", submit:"ثبت آگهی", saving:"در حال ثبت...", choose:"انتخاب کنید", categories:["الکترونیک","مد و پوشاک","خانه و آشپزخانه","ورزش","کتاب","اسباب‌بازی","خودرو","سایر"], conditions:["نو","در حد نو","خوب","قابل قبول","نیازمند تعمیر"], login:"برای ثبت کالا ابتدا وارد حساب شوید.", max:"حداکثر ۵ تصویر، هرکدام تا ۵ مگابایت." },
  en: { title:"List a new item", intro:"Add item details to publish your listing.", name:"Product title", desc:"Description", price:"Price (π)", category:"Category", condition:"Condition", location:"Location (optional)", images:"Product images", submit:"Publish listing", saving:"Publishing...", choose:"Choose an option", categories:["Electronics","Fashion","Home & Kitchen","Sports","Books","Toys","Automotive","Other"], conditions:["New","Like new","Good","Fair","Needs repair"], login:"Please sign in before listing an item.", max:"Up to 5 images, 5 MB each." },
  ar: { title:"إضافة منتج جديد", intro:"أدخل تفاصيل المنتج لنشر إعلانك.", name:"عنوان المنتج", desc:"الوصف", price:"السعر (π)", category:"الفئة", condition:"الحالة", location:"الموقع (اختياري)", images:"صور المنتج", submit:"نشر الإعلان", saving:"جارٍ النشر...", choose:"اختر", categories:["إلكترونيات","أزياء","المنزل والمطبخ","رياضة","كتب","ألعاب","سيارات","أخرى"], conditions:["جديد","شبه جديد","جيد","مقبول","بحاجة إلى إصلاح"], login:"يرجى تسجيل الدخول أولاً.", max:"حتى ٥ صور، ٥ ميغابايت لكل صورة." },
  de: { title:"Neuen Artikel einstellen", intro:"Geben Sie die Artikeldaten ein, um Ihre Anzeige zu veröffentlichen.", name:"Produkttitel", desc:"Beschreibung", price:"Preis (π)", category:"Kategorie", condition:"Zustand", location:"Standort (optional)", images:"Produktbilder", submit:"Anzeige veröffentlichen", saving:"Wird veröffentlicht...", choose:"Bitte wählen", categories:["Elektronik","Mode","Wohnen & Küche","Sport","Bücher","Spielzeug","Auto","Sonstiges"], conditions:["Neu","Wie neu","Gut","Akzeptabel","Reparaturbedürftig"], login:"Bitte melden Sie sich zuerst an.", max:"Bis zu 5 Bilder, jeweils maximal 5 MB." },
 zh:{title:"发布新商品",intro:"填写商品信息以发布商品。",name:"商品标题",desc:"商品描述",price:"价格 (π)",category:"分类",condition:"商品状况",location:"地点（可选）",images:"商品图片",submit:"发布商品",saving:"正在发布...",choose:"请选择",categories:["电子产品","服装","家居与厨房","运动","图书","玩具","汽车","其他"],conditions:["全新","近乎全新","良好","一般","需要维修"],login:"请先登录后再发布商品。",max:"最多上传 5 张图片，每张不超过 5 MB。"}
} as const

export default function SellPage() {
  const { locale, dir } = useLanguage()
  const t = copy[locale]
  const router = useRouter()
  const [files, setFiles] = useState<File[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true); setError("")
    const form = new FormData(event.currentTarget)
    try {
      const imageUrls: string[] = []
      for (const file of files) {
        const upload = new FormData()
        upload.append("file", file)
        const response = await productRequest("/api/uploads", { method:"POST", body:upload })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || t.login)
        imageUrls.push(result.url)
      }
      const payload = {
        title:String(form.get("title") || ""),
        description:String(form.get("description") || ""),
        price:Number(form.get("price")),
        category:String(form.get("category") || ""),
        condition:String(form.get("condition") || ""),
        location:String(form.get("location") || ""),
        image_urls:imageUrls,
      }
      const response = await productRequest("/api/products", { method:"POST", body:JSON.stringify(payload) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || t.login)
      router.push("/my-listings")
    } catch (e) {
      setError(e instanceof Error ? e.message : t.login)
    } finally { setBusy(false) }
  }

  return <main dir={dir} className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900">
    <div className="mx-auto max-w-3xl">
      <header className="mb-6 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-600"><ArrowLeft className="h-4 w-4"/>{locale === "fa" ? "بازگشت" : "Back"}</Link>
        <LanguageSwitcher/>
      </header>
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <p className="mt-2 text-sm text-slate-500">{t.intro}</p>
        <form onSubmit={submit} className="mt-7 space-y-5">
          <div><label className="mb-2 block text-sm font-medium">{t.name}</label><input name="title" required minLength={3} maxLength={120} className="h-12 w-full rounded-xl border border-slate-200 px-4 outline-none focus:border-indigo-500"/></div>
          <div><label className="mb-2 block text-sm font-medium">{t.desc}</label><textarea name="description" required minLength={10} maxLength={5000} rows={5} className="w-full rounded-xl border border-slate-200 p-4 outline-none focus:border-indigo-500"/></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="mb-2 block text-sm font-medium">{t.price}</label><input name="price" type="number" min="0.000001" step="any" required className="h-12 w-full rounded-xl border border-slate-200 px-4 outline-none focus:border-indigo-500"/></div>
            <div><label className="mb-2 block text-sm font-medium">{t.location}</label><input name="location" maxLength={160} className="h-12 w-full rounded-xl border border-slate-200 px-4 outline-none focus:border-indigo-500"/></div>
            <div><label className="mb-2 block text-sm font-medium">{t.category}</label><select name="category" required defaultValue="" className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3"><option value="" disabled>{t.choose}</option>{marketCategories.map(category=><option key={category.id} value={category.id}>{category.labels[locale]}</option>)}</select></div>
            <div><label className="mb-2 block text-sm font-medium">{t.condition}</label><select name="condition" required defaultValue="" className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3"><option value="" disabled>{t.choose}</option>{t.conditions.map((v,i)=><option key={i} value={["new","like-new","good","fair","needs-repair"][i]}>{v}</option>)}</select></div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">{t.images}</label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-600 hover:bg-slate-50"><ImagePlus className="h-5 w-5"/>{t.max}<input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={e=>{const selected=Array.from(e.target.files ?? []).slice(0,5);if(selected.some(f=>f.size>5*1024*1024)){setError(t.max);return}setFiles(selected)}}/></label>
            {files.length>0 && <div className="mt-3 flex flex-wrap gap-2">{files.map((file,i)=><span key={file.name+i} className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs">{file.name}<button type="button" onClick={()=>setFiles(current=>current.filter((_,n)=>n!==i))} aria-label="Remove"><X className="h-3 w-3"/></button></span>)}</div>}
          </div>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin"/>}{busy?t.saving:t.submit}</button>
        </form>
      </section>
    </div>
  </main>
}
