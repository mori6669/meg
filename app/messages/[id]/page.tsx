"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Loader2, Send } from "lucide-react"
import { productRequest } from "@/lib/product-client"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"

type Message={id:string;sender_id:string;body:string;created_at:string}
type Conversation={id:string;buyer_id:string;seller_id:string;product:{id:string;title:string}|null}
const labels={fa:{title:"گفتگو",placeholder:"پیام خود را بنویسید...",send:"ارسال",error:"بارگذاری گفتگو ناموفق بود.",back:"پیام‌ها",you:"شما"},en:{title:"Conversation",placeholder:"Write a message...",send:"Send",error:"Could not load conversation.",back:"Messages",you:"You"},ar:{title:"المحادثة",placeholder:"اكتب رسالة...",send:"إرسال",error:"تعذر تحميل المحادثة.",back:"الرسائل",you:"أنت"},de:{title:"Unterhaltung",placeholder:"Nachricht schreiben...",send:"Senden",error:"Unterhaltung konnte nicht geladen werden.",back:"Nachrichten",you:"Sie"}, zh:{title:"对话",placeholder:"输入消息...",send:"发送",error:"无法加载对话。",back:"消息",you:"你"}} as const
export default function ConversationPage(){
 const {locale,dir}=useLanguage();const t=labels[locale];const params=useParams<{id:string}>()
 const [conversation,setConversation]=useState<Conversation|null>(null);const [messages,setMessages]=useState<Message[]>([]);const [currentUser,setCurrentUser]=useState("");const [body,setBody]=useState("");const [loading,setLoading]=useState(true);const [sending,setSending]=useState(false);const [error,setError]=useState("")
 const load=useCallback(async()=>{try{const [conversationsResponse,messagesResponse]=await Promise.all([productRequest("/api/conversations"),productRequest("/api/conversations/"+params.id+"/messages")]);const cd=await conversationsResponse.json();const md=await messagesResponse.json();if(!conversationsResponse.ok||!messagesResponse.ok)throw new Error(md.error||cd.error||t.error);const found=(cd.conversations||[]).find((c:Conversation)=>c.id===params.id);if(!found)throw new Error(t.error);setConversation(found);setMessages(md.messages||[]);setCurrentUser(md.current_user_id||"")}catch(e){setError(e instanceof Error?e.message:t.error)}finally{setLoading(false)}},[params.id,t.error])
 useEffect(()=>{void load();const timer=window.setInterval(()=>{void load()},5000);return()=>window.clearInterval(timer)},[load])
 async function send(event:FormEvent<HTMLFormElement>){event.preventDefault();const text=body.trim();if(!text||sending)return;setSending(true);setError("");try{const r=await productRequest("/api/conversations/"+params.id+"/messages",{method:"POST",body:JSON.stringify({body:text})});const d=await r.json();if(!r.ok)throw new Error(d.error||t.error);setMessages(current=>[...current,d.message]);setBody("")}catch(e){setError(e instanceof Error?e.message:t.error)}finally{setSending(false)}}
 return <main dir={dir} className="flex min-h-screen flex-col bg-slate-50 px-4 py-5"><div className="mx-auto flex w-full max-w-3xl flex-1 flex-col"><header className="mb-4 flex items-center justify-between"><Link href="/messages" className="inline-flex items-center gap-2 text-sm text-slate-600"><ArrowLeft className="h-4 w-4"/>{t.back}</Link><LanguageSwitcher/></header>
 <section className="flex flex-1 flex-col overflow-hidden rounded-2xl border bg-white shadow-sm"><div className="border-b p-4"><h1 className="font-semibold">{conversation?.product?.title||t.title}</h1></div>
 {loading?<div className="flex flex-1 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin"/></div>:error&&!conversation?<p role="alert" className="m-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>:<div className="flex-1 space-y-3 overflow-y-auto p-4">{messages.map(m=><div key={m.id} className={m.sender_id===currentUser?"flex justify-end":"flex justify-start"}><div className={m.sender_id===currentUser?"max-w-[85%] rounded-2xl rounded-ee-sm bg-indigo-600 px-4 py-3 text-white":"max-w-[85%] rounded-2xl rounded-es-sm bg-slate-100 px-4 py-3 text-slate-900"}><p className="whitespace-pre-wrap break-words text-sm">{m.body}</p><time className="mt-1 block text-[10px] opacity-70">{new Date(m.created_at).toLocaleString(locale)}</time></div></div>)}</div>}
 {error&&conversation&&<p role="alert" className="mx-4 mb-2 text-xs text-red-600">{error}</p>}
 <form onSubmit={send} className="flex gap-2 border-t p-3"><input value={body} onChange={e=>setBody(e.target.value)} maxLength={4000} placeholder={t.placeholder} className="h-11 min-w-0 flex-1 rounded-xl border px-4 outline-none focus:border-indigo-500"/><button disabled={sending||!body.trim()} aria-label={t.send} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white disabled:opacity-50">{sending?<Loader2 className="h-4 w-4 animate-spin"/>:<Send className="h-4 w-4"/>}</button></form>
 </section></div></main>
}
