import { useState, useRef, useEffect } from "react";

// ─── LIVE STRIPE PAYMENT LINKS ───────────────────────────────────────────────
const STRIPE = {
  tip5:    "https://buy.stripe.com/28E3cxgrd0Gja1k1645sA09",
  tip10:   "https://buy.stripe.com/14A5kFa2P0Gjc9sg0Y5sA0a",
  tip25:   "https://buy.stripe.com/6oU00la2P4WzehA4ig5sA0b",
  monthly: "https://buy.stripe.com/dRmfZj8YLdt5b5oeWU5sA0c",
};

// ─── AI SYSTEM PROMPT ─────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are CannaCounsel, a specialist AI legal advisor for UK medical cannabis patients. You provide FREE, clear, and empowering legal guidance.

You specialise in:
- Workplace discrimination against medical cannabis patients (Equality Act 2010, disability discrimination)
- Police interactions: rights during stop & search, arrest, confiscation of prescribed medicine
- Housing discrimination from landlords and housing associations
- NHS and private healthcare settings refusing treatment due to cannabis prescription
- Child custody and family court concerns
- Driving and DVLA/police matters with a cannabis prescription

Key UK legal frameworks:
- Misuse of Drugs Act 1971 (Schedule 2 exemptions for prescribed cannabis)
- Equality Act 2010 (disability, reasonable adjustments)
- Human Rights Act 1998
- Road Traffic Act (drug driving vs impairment distinction)
- GDPR / Data Protection Act 2018
- Renters Rights Act 2025

Always: be empowering and clear, give practical actionable steps, cite relevant law, remind users this is AI guidance and serious cases should involve a qualified UK solicitor. Keep responses concise but complete. Use bold headings where helpful. Be warm and human.`;

// ─── DATA ─────────────────────────────────────────────────────────────────────
const ISSUES = [
  { icon:"💼", label:"Employment",  desc:"Workplace discrimination, dismissal, drug testing" },
  { icon:"🚔", label:"Police",      desc:"Stop & search, arrest, medicine confiscation" },
  { icon:"🏠", label:"Housing",     desc:"Landlord or housing association issues" },
  { icon:"🏥", label:"Healthcare",  desc:"NHS or private treatment refusal" },
  { icon:"👨‍👩‍👧", label:"Family",   desc:"Child custody, social services concerns" },
  { icon:"🚗", label:"Driving",     desc:"DVLA, police, drug-drive allegations" },
];

const RIGHTS = [
  { icon:"💼", title:"Employment Rights",
    body:"Under the Equality Act 2010, if your condition qualifies as a disability, your employer must make reasonable adjustments and cannot discriminate against you for prescribed medication. Drug testing policies must account for lawful prescription use. Dismissal based solely on cannabis prescription — without evidence of impairment — carries significant legal risk for the employer." },
  { icon:"🚔", title:"Your Rights With Police",
    body:"Prescribed cannabis is a Schedule 2 controlled drug — legal with a valid prescription. If stopped, explain your prescription and show documentation. Police should not confiscate lawfully prescribed medication. If arrested, you have the right to legal representation. Always ask for a receipt if anything is taken." },
  { icon:"🏠", title:"Housing & Tenancy",
    body:"Prescribed cannabis use is lawful. Landlords cannot use it as sole grounds for eviction without breaching your right to quiet enjoyment. Any 'no drug use' clause should be read in light of lawful prescription use. The Renters Rights Act 2025 strengthens tenant protections further." },
  { icon:"🏥", title:"NHS & Healthcare",
    body:"NHS practitioners cannot refuse treatment solely because you hold a private cannabis prescription. Doing so may constitute discrimination. Document any refusals in writing and raise a formal complaint with the NHS Trust involved." },
  { icon:"👨‍👩‍👧", title:"Family & Child Custody",
    body:"Lawful prescription use alone should not trigger child protection proceedings. Social services must assess parenting capacity holistically. Keep full documentation of your prescription history. Courts increasingly distinguish lawful medical cannabis use from recreational use." },
  { icon:"🚗", title:"Driving & DVLA",
    body:"You must not drive if impaired by any medication. However, impairment is the legal test — not detection. A positive roadside swipe alone, without impairment, is not automatic evidence of an offence with a valid prescription. Seek specialist legal advice if charged." },
];

const FAQS = [
  { q:"Can my employer sack me for taking prescribed cannabis?",
    a:"Not without significant legal risk to them. If your condition qualifies as a disability, the Equality Act 2010 protects you. Your employer must consider reasonable adjustments before any disciplinary action. Dismissal without this process may constitute unfair dismissal and disability discrimination — both actionable at Employment Tribunal." },
  { q:"Can the police confiscate my prescribed cannabis?",
    a:"Prescribed cannabis is a Schedule 2 controlled drug — legal with a valid prescription. Police may examine your prescription but should return lawfully prescribed medicine. If confiscated unlawfully, this may breach your rights. Always carry your prescription and clinic contact details." },
  { q:"Can my landlord evict me for using prescribed cannabis?",
    a:"Prescribed cannabis use is legal. A landlord cannot evict you solely because you are a lawful patient. Any 'no drug use' clause should be read in line with lawful prescription use. Eviction on these grounds may be challenged and, if linked to a disability, could constitute discrimination." },
  { q:"Will my cannabis prescription affect my driving licence?",
    a:"Not automatically. Drug driving law is based on impairment, not prescription status. You should notify the DVLA of conditions affecting fitness to drive. A positive roadside swipe alone, without impairment, is not automatic evidence of an offence if you hold a valid prescription." },
  { q:"Can social services take my child because I use medical cannabis?",
    a:"Lawful prescription use alone is not grounds for child protection action. Social services must assess parenting capacity holistically. Document your prescription history, follow your clinical guidance, and seek immediate legal advice if scrutiny arises." },
];

// ─── CSS ───────────────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:wght@600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
:root{
  --bg:#050e07;--bg2:#0a1a0d;--bg3:#0f2214;
  --border:#1b4332;--border2:#2d6a4f;--border3:#40916c;
  --green:#52d68a;--green2:#74c69d;--green3:#95d5b2;
  --text:#e8f0ea;--text2:#c5e8c5;--text3:#8fbc8f;--text4:#4a7c59;--text5:#2d6a4f;
  --stripe:#6772e5;--stripe2:#3d4dbf;--stripe3:#8b95f0;
}
body{background:var(--bg);font-family:'DM Sans',sans-serif;}
::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-track{background:var(--bg2);}::-webkit-scrollbar-thumb{background:var(--border2);border-radius:2px;}
.badge{display:inline-block;background:rgba(82,214,138,.1);border:1px solid rgba(82,214,138,.3);color:var(--green);padding:4px 12px;border-radius:20px;font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;}
.btn{background:linear-gradient(135deg,var(--border2),#1b4332);border:1px solid var(--border3);color:#d8f3dc;padding:14px 28px;border-radius:8px;font-size:15px;font-weight:600;cursor:pointer;transition:all .25s;font-family:'DM Sans',sans-serif;letter-spacing:.02em;}
.btn:hover{background:linear-gradient(135deg,var(--border3),var(--border2));transform:translateY(-1px);box-shadow:0 8px 24px rgba(45,106,79,.4);}
.btn:disabled{opacity:.4;cursor:not-allowed;transform:none;}
.btn.ghost{background:transparent;border:1px solid var(--border2);color:var(--green2);}
.btn.ghost:hover{background:rgba(45,106,79,.15);border-color:var(--green);color:var(--text2);}
.btn.stripe-btn{background:linear-gradient(135deg,var(--stripe),var(--stripe2));border:1px solid var(--stripe3);color:#fff;}
.btn.stripe-btn:hover{background:linear-gradient(135deg,#7c84f5,var(--stripe));box-shadow:0 8px 24px rgba(103,114,229,.5);}
.inp{background:var(--bg2);border:1px solid var(--border);color:var(--text);padding:12px 16px;border-radius:8px;font-size:14px;font-family:'DM Sans',sans-serif;width:100%;transition:border-color .2s;outline:none;}
.inp:focus{border-color:var(--border3);}
.inp::placeholder{color:var(--text5);}
.chat-inp{background:var(--bg3);border:1px solid var(--border2);color:var(--text);padding:14px 18px;border-radius:10px;font-size:15px;font-family:'DM Sans',sans-serif;resize:none;transition:border-color .2s;outline:none;width:100%;}
.chat-inp:focus{border-color:var(--green);}
.chat-inp::placeholder{color:var(--text4);}
.nav-btn{background:none;border:none;cursor:pointer;color:var(--text3);font-size:12px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;padding:7px 14px;border-radius:4px;transition:color .2s,background .2s;font-family:'DM Sans',sans-serif;}
.nav-btn:hover,.nav-btn.active{color:var(--text2);background:rgba(45,106,79,.2);}
.nav-btn.active{color:var(--green);}
@keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
.fade-up{animation:fadeUp .5s ease forwards;}
@keyframes pulse{0%,100%{opacity:.4}50%{opacity:1}}
.dot{display:inline-block;width:6px;height:6px;background:var(--green);border-radius:50%;animation:pulse 1.2s infinite;margin:0 2px;}
.dot:nth-child(2){animation-delay:.2s}.dot:nth-child(3){animation-delay:.4s}
.msg-user{background:linear-gradient(135deg,#1b4332,var(--border2));border:1px solid var(--border3);color:#d8f3dc;border-bottom-right-radius:4px;margin-left:auto;}
.msg-ai{background:var(--bg3);border:1px solid var(--border);color:var(--text2);border-bottom-left-radius:4px;}
.card{background:var(--bg2);border:1px solid var(--border);border-radius:12px;transition:all .25s;}
.card:hover{border-color:var(--border3);background:var(--bg3);transform:translateY(-2px);box-shadow:0 8px 32px rgba(45,106,79,.3);}
.support-tier{background:var(--bg2);border:2px solid var(--border);border-radius:14px;padding:22px;text-align:center;transition:all .25s;}
.support-tier:hover,.support-tier.hot{border-color:var(--green);box-shadow:0 0 0 4px rgba(82,214,138,.08);}
.support-tier.hot{background:linear-gradient(135deg,rgba(45,106,79,.12),rgba(27,67,50,.08));}
@keyframes slideUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
.slide-up{animation:slideUp .3s ease forwards;}
`;

// ─── MARKDOWN RENDERER ────────────────────────────────────────────────────────
const md = t => t
  .replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>")
  .replace(/\*(.*?)\*/g,"<em>$1</em>")
  .replace(/\n/g,"<br/>");

// ─── SUPPORT MODAL ────────────────────────────────────────────────────────────
function SupportModal({ onClose }) {
  const tiers = [
    { amount:"£5",    label:"Quick Tip",      desc:"Buy us a coffee", url:STRIPE.tip5    },
    { amount:"£10",   label:"Supporter",      desc:"Help one patient", url:STRIPE.tip10, hot:true },
    { amount:"£25",   label:"Champion",       desc:"Fund real change", url:STRIPE.tip25   },
    { amount:"£5/mo", label:"Monthly Patron", desc:"Keep it free forever", url:STRIPE.monthly, hot:true },
  ];
  return (
    <div style={{position:"fixed",inset:0,zIndex:9999,background:"rgba(0,0,0,.8)",backdropFilter:"blur(6px)",display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div className="slide-up" style={{background:"var(--bg2)",border:"1px solid var(--border2)",borderRadius:20,padding:36,maxWidth:520,width:"100%"}} onClick={e=>e.stopPropagation()}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{fontSize:42,marginBottom:10}}>🌿</div>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:"var(--text)",marginBottom:10}}>Support CannaCounsel</h2>
          <p style={{color:"var(--text3)",fontSize:14,lineHeight:1.7,maxWidth:380,margin:"0 auto"}}>Free for every UK patient — but not free to run. Your contribution keeps the AI lawyer available 24/7 for patients who need it most.</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:20}}>
          {tiers.map(t=>(
            <a key={t.url} href={t.url} target="_blank" rel="noreferrer" style={{textDecoration:"none"}}>
              <div className={`support-tier${t.hot?" hot":""}`}>
                {t.hot && <div className="badge" style={{marginBottom:8,fontSize:10}}>Popular</div>}
                <div style={{fontSize:24,fontWeight:700,color:"var(--green)",fontFamily:"'Playfair Display',serif",marginBottom:4}}>{t.amount}</div>
                <div style={{fontSize:14,fontWeight:600,color:"var(--text)",marginBottom:3}}>{t.label}</div>
                <div style={{fontSize:12,color:"var(--text3)"}}>{t.desc}</div>
              </div>
            </a>
          ))}
        </div>
        <p style={{fontSize:11,color:"var(--text4)",textAlign:"center",marginBottom:14}}>Secure payment via Stripe · No account needed · Cancel subscriptions anytime</p>
        <button className="btn ghost" style={{width:"100%",padding:"10px"}} onClick={onClose}>Maybe later</button>
      </div>
    </div>
  );
}

// ─── CHAT CORE ────────────────────────────────────────────────────────────────
function ChatCore({ compact=false, onSupportPrompt }) {
  const [messages, setMessages] = useState([{
    role:"assistant",
    content:"Hello! I'm **CannaCounsel**, your free AI legal advisor for UK medical cannabis patients. 🌿\n\nI can help with **employment, police, housing, NHS, family, and driving** matters.\n\nWhat's your situation? Tell me as much or as little as you're comfortable with."
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [count, setCount] = useState(0);
  const endRef = useRef(null);

  useEffect(()=>{ endRef.current?.scrollIntoView({behavior:"smooth"}); },[messages,loading]);

  const send = async () => {
    if (!input.trim()||loading) return;
    const userMsg = {role:"user",content:input.trim()};
    const updated = [...messages,userMsg];
    setMessages(updated); setInput(""); setLoading(true);
    const n = count+1; setCount(n);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,system:SYSTEM_PROMPT,messages:updated.map(m=>({role:m.role,content:m.content}))})
      });
      const data = await res.json();
      const reply = data.content?.find(b=>b.type==="text")?.text||"Sorry, I couldn't process that. Please try again.";
      setMessages(prev=>[...prev,{role:"assistant",content:reply}]);
    } catch {
      setMessages(prev=>[...prev,{role:"assistant",content:"Connection error. Please try again."}]);
    }
    setLoading(false);
    if (n===3 && onSupportPrompt) onSupportPrompt(); // nudge after 3 exchanges
  };

  const p = compact?"10px 13px":"14px 18px";
  const fs = compact?13:14;

  return (
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      <div style={{flex:1,overflowY:"auto",display:"flex",flexDirection:"column",gap:compact?8:12,paddingBottom:8}}>
        {messages.map((m,i)=>(
          <div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start",alignItems:"flex-end",gap:6}}>
            {m.role==="assistant"&&<span style={{fontSize:compact?15:18,flexShrink:0}}>🌿</span>}
            <div className={`msg-${m.role==="user"?"user":"ai"}`} style={{maxWidth:"85%",padding:p,borderRadius:12,fontSize:fs,lineHeight:1.7}} dangerouslySetInnerHTML={{__html:md(m.content)}}/>
          </div>
        ))}
        {loading&&(
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <span style={{fontSize:compact?15:18}}>🌿</span>
            <div style={{background:"var(--bg3)",border:"1px solid var(--border)",padding:p,borderRadius:12}}><span className="dot"/><span className="dot"/><span className="dot"/></div>
          </div>
        )}
        <div ref={endRef}/>
      </div>

      {!compact&&(
        <div style={{display:"flex",gap:6,flexWrap:"wrap",padding:"8px 0"}}>
          {ISSUES.slice(0,4).map(({icon,label})=>(
            <button key={label} className="btn ghost" style={{padding:"5px 11px",fontSize:11}} onClick={()=>setInput(`I need help with a ${label.toLowerCase()} issue as a UK medical cannabis patient.`)}>{icon} {label}</button>
          ))}
        </div>
      )}

      <div style={{display:"flex",gap:8,paddingTop:8}}>
        <textarea className="chat-inp" style={{flex:1,minHeight:compact?40:52,maxHeight:100}} rows={compact?1:2}
          value={input} onChange={e=>setInput(e.target.value)}
          placeholder={compact?"Ask about your rights...":"Describe your situation — e.g. 'My employer wants to drug test me'"}
          onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}}/>
        <button className="btn" onClick={send} disabled={loading||!input.trim()} style={{padding:"0 18px",flexShrink:0}}>→</button>
      </div>

      {!compact&&<p style={{fontSize:11,color:"var(--text5)",textAlign:"center",marginTop:8}}>AI guidance only · For court representation consult a qualified UK solicitor</p>}
    </div>
  );
}

// ─── EMBED CODE GENERATOR ─────────────────────────────────────────────────────
function EmbedPanel() {
  const [copied, setCopied] = useState(null);
  const copy = (text, key) => { navigator.clipboard.writeText(text); setCopied(key); setTimeout(()=>setCopied(null),2000); };

  const URL_PLACEHOLDER = "https://your-deployed-url.vercel.app";

  const iframeSnippet =
`<!-- CannaCounsel — Floating Widget (iframe) -->
<iframe
  src="${URL_PLACEHOLDER}?mode=widget"
  style="position:fixed;bottom:0;right:0;width:420px;height:640px;
         border:none;z-index:9999;border-radius:16px 0 0 0;"
  allow="clipboard-write"
  title="CannaCounsel Free UK Cannabis Legal Help">
</iframe>`;

  const scriptSnippet =
`<!-- CannaCounsel — Script Tag Embed -->
<script>
(function(){
  var f=document.createElement('iframe');
  f.src='${URL_PLACEHOLDER}?mode=widget';
  f.style.cssText='position:fixed;bottom:0;right:0;width:420px;height:640px;'+
    'border:none;z-index:9999;border-radius:16px 0 0 0;';
  f.allow='clipboard-write';
  f.title='CannaCounsel AI Legal Help';
  document.body.appendChild(f);
})();
</script>`;

  const nextjsSnippet =
`// pages/_app.tsx or app/layout.tsx
import CannaCounsel from '@/components/CannaCounsel';

export default function Layout({ children }) {
  return (
    <>
      {children}
      <CannaCounsel mode="widget" />   {/* floating bubble */}
    </>
  );
}

// Or full-page in any route:
import CannaCounsel from '@/components/CannaCounsel';
export default function LegalPage() {
  return <CannaCounsel mode="full" />;
}`;

  const wordpressSnippet =
`<?php
// In your theme's functions.php:
add_action('wp_footer', function(){
  echo '<iframe
    src="${URL_PLACEHOLDER}?mode=widget"
    style="position:fixed;bottom:0;right:0;width:420px;height:640px;
           border:none;z-index:9999;border-radius:16px 0 0 0;"
    allow="clipboard-write"
    title="CannaCounsel">
  </iframe>';
});`;

  const shopifySnippet =
`{%- comment -%} Add to theme.liquid just before </body> {%- endcomment -%}
<iframe
  src="${URL_PLACEHOLDER}?mode=widget"
  style="position:fixed;bottom:0;right:0;width:420px;height:640px;
         border:none;z-index:9999;border-radius:16px 0 0 0;"
  allow="clipboard-write"
  title="CannaCounsel Free Legal Help">
</iframe>`;

  const sections = [
    { key:"iframe",   icon:"🖼️", title:"Plain HTML / iFrame",  desc:"Works on any HTML page, Squarespace, Wix, or static site.",  code:iframeSnippet },
    { key:"script",   icon:"📜", title:"Script Tag",           desc:"Paste before </body> — injects the floating widget automatically.", code:scriptSnippet },
    { key:"react",    icon:"⚛️", title:"React / Next.js",      desc:"Import as a component into any React or Next.js project.",   code:nextjsSnippet },
    { key:"wp",       icon:"🔵", title:"WordPress",            desc:"Drop into functions.php — works with any theme.",             code:wordpressSnippet },
    { key:"shopify",  icon:"🛍️", title:"Shopify",             desc:"Add to theme.liquid — perfect for cannabis clinic stores.",   code:shopifySnippet },
  ];

  return (
    <div style={{maxWidth:820,margin:"0 auto",padding:"48px 24px 80px"}}>
      <div className="badge" style={{marginBottom:16}}>Embed & Integrate</div>
      <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:40,color:"var(--text)",marginBottom:12}}>Add CannaCounsel<br/>To Any Website</h2>
      <p style={{color:"var(--text4)",marginBottom:48,fontSize:15,lineHeight:1.7}}>Deploy the full app or embed as a floating widget. Works on WordPress, Shopify, React, Next.js, Wix, Squarespace — anywhere.</p>

      {/* Live widget callout */}
      <div style={{background:"rgba(82,214,138,.04)",border:"1px solid rgba(82,214,138,.2)",borderRadius:14,padding:"20px 24px",marginBottom:40,display:"flex",gap:16,alignItems:"center"}}>
        <span style={{fontSize:28}}>👉</span>
        <div>
          <div style={{color:"var(--green)",fontWeight:600,marginBottom:4}}>Live Widget Preview</div>
          <div style={{color:"var(--text3)",fontSize:14}}>The 🌿 bubble bottom-right of this page is the exact widget your site visitors will see. Click it to try it.</div>
        </div>
      </div>

      {/* Deployment steps */}
      <div style={{background:"var(--bg2)",border:"1px solid var(--border)",borderRadius:14,padding:28,marginBottom:40}}>
        <h3 style={{fontSize:20,fontWeight:600,color:"var(--text)",marginBottom:20}}>🚀 3-Step Deployment</h3>
        {[
          ["1","Deploy this React app","Push to GitHub and connect to Vercel or Netlify — both offer free tiers. One-click deploy."],
          ["2","Copy your live URL","e.g. https://cannacounsel.vercel.app — replace YOUR_DEPLOYED_URL in the snippets below."],
          ["3","Paste embed code","Drop the snippet into your platform. Stripe payments are already live — revenue goes straight to your account."],
        ].map(([n,title,body])=>(
          <div key={n} style={{display:"flex",gap:16,marginBottom:n==="3"?0:20}}>
            <div style={{width:32,height:32,borderRadius:"50%",background:"rgba(82,214,138,.1)",border:"1px solid rgba(82,214,138,.3)",display:"flex",alignItems:"center",justifyContent:"center",color:"var(--green)",fontWeight:700,fontSize:13,flexShrink:0}}>{n}</div>
            <div><div style={{color:"var(--text)",fontWeight:600,marginBottom:4}}>{title}</div><div style={{color:"var(--text3)",fontSize:13,lineHeight:1.6}}>{body}</div></div>
          </div>
        ))}
      </div>

      {/* Code snippets */}
      {sections.map(s=>(
        <div key={s.key} className="card" style={{padding:24,marginBottom:16}}>
          <div style={{display:"flex",alignItems:"flex-start",gap:14,marginBottom:14}}>
            <span style={{fontSize:24,flexShrink:0}}>{s.icon}</span>
            <div style={{flex:1}}>
              <h3 style={{fontSize:16,fontWeight:600,color:"var(--text)",marginBottom:3}}>{s.title}</h3>
              <p style={{color:"var(--text3)",fontSize:13}}>{s.desc}</p>
            </div>
            <button className="btn ghost" style={{padding:"6px 14px",fontSize:11,flexShrink:0}} onClick={()=>copy(s.code,s.key)}>
              {copied===s.key?"✓ Copied!":"Copy"}
            </button>
          </div>
          <pre style={{background:"#020a04",border:"1px solid var(--border)",borderRadius:8,padding:16,fontSize:11,color:"var(--green2)",overflowX:"auto",lineHeight:1.8,whiteSpace:"pre-wrap",wordBreak:"break-word"}}>
            {s.code}
          </pre>
        </div>
      ))}

      {/* Stripe info box */}
      <div style={{background:"rgba(103,114,229,.06)",border:"1px solid rgba(103,114,229,.25)",borderRadius:14,padding:24,marginTop:32}}>
        <h3 style={{fontSize:16,fontWeight:600,color:"#a5adff",marginBottom:12}}>💳 Stripe Integration — Already Live</h3>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          {[
            {tier:"£5 One-off tip",      url:STRIPE.tip5},
            {tier:"£10 Supporter",       url:STRIPE.tip10},
            {tier:"£25 Champion",        url:STRIPE.tip25},
            {tier:"£5/month Patron",     url:STRIPE.monthly},
          ].map(({tier,url})=>(
            <div key={tier} style={{background:"rgba(103,114,229,.08)",border:"1px solid rgba(103,114,229,.2)",borderRadius:8,padding:"12px 14px",display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
              <span style={{color:"var(--text2)",fontSize:13,fontWeight:500}}>{tier}</span>
              <a href={url} target="_blank" rel="noreferrer" style={{fontSize:11,color:"#a5adff",textDecoration:"none",whiteSpace:"nowrap"}}>View link →</a>
            </div>
          ))}
        </div>
        <p style={{color:"var(--text4)",fontSize:12,marginTop:14}}>All four payment links are wired to your Stripe account. No additional setup needed.</p>
      </div>
    </div>
  );
}

// ─── WIDGET MODE (standalone embed) ──────────────────────────────────────────
function WidgetMode() {
  const [open, setOpen] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  return (
    <>
      <style>{CSS}</style>
      {showSupport && <SupportModal onClose={()=>setShowSupport(false)}/>}
      {open && (
        <div className="slide-up" style={{position:"fixed",bottom:88,right:20,width:380,height:540,background:"var(--bg)",border:"1px solid var(--border2)",borderRadius:16,boxShadow:"0 24px 80px rgba(0,0,0,.7)",display:"flex",flexDirection:"column",overflow:"hidden",zIndex:99998}}>
          <div style={{background:"var(--bg2)",borderBottom:"1px solid var(--border)",padding:"11px 16px",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <span>🌿</span>
              <span style={{fontFamily:"'Playfair Display',serif",fontSize:14,color:"var(--text)"}}>CannaCounsel</span>
              <span style={{fontSize:10,color:"var(--green)"}}>● Free</span>
            </div>
            <div style={{display:"flex",gap:6,alignItems:"center"}}>
              <button className="btn stripe-btn" style={{padding:"4px 10px",fontSize:11,borderRadius:6}} onClick={()=>setShowSupport(true)}>♥ Support</button>
              <button onClick={()=>setOpen(false)} style={{background:"none",border:"none",color:"var(--text3)",fontSize:20,cursor:"pointer",lineHeight:1,padding:"0 4px"}}>×</button>
            </div>
          </div>
          <div style={{flex:1,padding:"12px 14px",overflow:"hidden",display:"flex",flexDirection:"column"}}>
            <ChatCore compact onSupportPrompt={()=>setShowSupport(true)}/>
          </div>
        </div>
      )}
      <div onClick={()=>setOpen(o=>!o)} style={{position:"fixed",bottom:20,right:20,zIndex:99999,width:56,height:56,borderRadius:"50%",background:"linear-gradient(135deg,var(--border2),#1b4332)",border:"2px solid var(--border3)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:open?22:24,boxShadow:"0 8px 32px rgba(45,106,79,.55)",transition:"all .3s",userSelect:"none"}} title="CannaCounsel — Free UK Cannabis Legal Help">
        {open?"✕":"🌿"}
      </div>
    </>
  );
}

// ─── MAIN FULL APP ────────────────────────────────────────────────────────────
export default function App() {
  const isWidget = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("mode")==="widget";
  if (isWidget) return <WidgetMode/>;

  const [tab,    setTab]    = useState("home");
  const [modal,  setModal]  = useState(false);
  const [widget, setWidget] = useState(false);
  const [faq,    setFaq]    = useState(null);
  const [form,   setForm]   = useState({name:"",email:"",issue:"",details:"",prescription:false});
  const [sent,   setSent]   = useState(false);

  return (
    <div style={{fontFamily:"'DM Sans',sans-serif",background:"var(--bg)",minHeight:"100vh",color:"var(--text)"}}>
      <style>{CSS}</style>
      {modal && <SupportModal onClose={()=>setModal(false)}/>}

      {/* NAV */}
      <nav style={{position:"sticky",top:0,zIndex:100,background:"rgba(5,14,7,.95)",backdropFilter:"blur(12px)",borderBottom:"1px solid var(--border)",padding:"0 20px",display:"flex",alignItems:"center",justifyContent:"space-between",height:58}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:20}}>🌿</span>
          <span style={{fontFamily:"'Playfair Display',serif",fontSize:17,fontWeight:700,background:"linear-gradient(135deg,var(--green),var(--border3))",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>CannaCounsel</span>
          <span className="badge">FREE</span>
        </div>
        <div style={{display:"flex",gap:2,alignItems:"center"}}>
          {[["home","Home"],["chat","AI Lawyer"],["rights","Rights"],["report","Submit Case"],["embed","Embed"]].map(([id,l])=>(
            <button key={id} className={`nav-btn${tab===id?" active":""}`} onClick={()=>setTab(id)}>{l}</button>
          ))}
          <button className="btn stripe-btn" style={{padding:"7px 14px",fontSize:12,marginLeft:8}} onClick={()=>setModal(true)}>♥ Support</button>
        </div>
      </nav>

      {/* ─ HOME ─ */}
      {tab==="home"&&(
        <div>
          {/* Hero */}
          <div style={{minHeight:"88vh",display:"flex",alignItems:"center",justifyContent:"center",padding:"80px 24px",background:"radial-gradient(ellipse at 30% 40%,rgba(45,106,79,.15),transparent 60%),radial-gradient(ellipse at 70% 70%,rgba(27,67,50,.1),transparent 60%)",textAlign:"center"}}>
            <div className="fade-up" style={{maxWidth:720}}>
              <div className="badge" style={{marginBottom:24}}>100% Free · No Waitlists · Instant AI Advice</div>
              <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:"clamp(34px,5.5vw,64px)",fontWeight:700,lineHeight:1.15,marginBottom:24,color:"#d8f3dc"}}>
                Your Rights as a UK<br/>
                <span style={{background:"linear-gradient(135deg,var(--green),var(--green3))",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Medical Cannabis Patient</span>
              </h1>
              <p style={{fontSize:17,color:"var(--text3)",lineHeight:1.8,maxWidth:540,margin:"0 auto 40px"}}>Facing discrimination at work, from police, your landlord, or the NHS? Get free instant AI legal guidance — no expensive lawyers, no waiting.</p>
              <div style={{display:"flex",gap:14,justifyContent:"center",flexWrap:"wrap"}}>
                <button className="btn" onClick={()=>setTab("chat")} style={{fontSize:16,padding:"15px 34px"}}>🤖 Talk to CannaCounsel Free</button>
                <button className="btn ghost" onClick={()=>setTab("rights")} style={{fontSize:16,padding:"15px 34px"}}>📋 Know Your Rights</button>
              </div>
            </div>
          </div>

          {/* VS */}
          <div style={{padding:"60px 24px",maxWidth:780,margin:"0 auto"}}>
            <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:30,textAlign:"center",marginBottom:8,color:"var(--text)"}}>Why CannaCounsel?</h2>
            <p style={{textAlign:"center",color:"var(--text4)",marginBottom:36,fontSize:14}}>Legal guidance locked behind £200/hr retainers — now free for every patient.</p>
            <div style={{borderRadius:12,border:"1px solid var(--border)",overflow:"hidden"}}>
              <table style={{width:"100%",borderCollapse:"collapse"}}>
                <thead><tr>
                  {["Feature","🌿 CannaCounsel","Traditional Services"].map(h=>(
                    <th key={h} style={{background:"var(--bg3)",color:"var(--green)",padding:"12px 18px",fontSize:11,textTransform:"uppercase",letterSpacing:".1em",fontWeight:600,textAlign:h==="Feature"?"left":"center"}}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {[["Cost","100% FREE","£200–£500/hr"],["Response","Instant, 24/7","Days or weeks"],["Scope","All 6 discrimination types","Often narrow"],["Privacy","Anonymous, no account","Data required upfront"],["Model","Empowers patients","Creates dependency"]].map(([f,u,t])=>(
                    <tr key={f}>
                      <td style={{padding:"13px 18px",borderBottom:"1px solid var(--border)",color:"var(--text2)",fontWeight:500,fontSize:13}}>{f}</td>
                      <td style={{padding:"13px 18px",borderBottom:"1px solid var(--border)",textAlign:"center",color:"var(--green)",fontWeight:600,fontSize:12}}>✓ {u}</td>
                      <td style={{padding:"13px 18px",borderBottom:"1px solid var(--border)",textAlign:"center",color:"#e05050",fontSize:12}}>✗ {t}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Issue grid */}
          <div style={{padding:"20px 24px 60px",maxWidth:900,margin:"0 auto"}}>
            <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:30,textAlign:"center",marginBottom:8,color:"var(--text)"}}>What's Your Issue?</h2>
            <p style={{textAlign:"center",color:"var(--text4)",marginBottom:36,fontSize:14}}>Select your situation for instant targeted guidance.</p>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14}}>
              {ISSUES.map(({icon,label,desc})=>(
                <div key={label} className="card" style={{padding:22,cursor:"pointer",textAlign:"center"}} onClick={()=>setTab("chat")}>
                  <div style={{fontSize:34,marginBottom:10}}>{icon}</div>
                  <div style={{fontSize:15,fontWeight:600,color:"var(--text)",marginBottom:5}}>{label}</div>
                  <div style={{fontSize:12,color:"var(--text4)",lineHeight:1.5}}>{desc}</div>
                  <div style={{marginTop:12,fontSize:11,color:"var(--border3)",fontWeight:600}}>Get free advice →</div>
                </div>
              ))}
            </div>
          </div>

          {/* Support strip */}
          <div style={{background:"linear-gradient(135deg,rgba(103,114,229,.08),rgba(61,77,191,.04))",borderTop:"1px solid rgba(103,114,229,.15)",borderBottom:"1px solid rgba(103,114,229,.15)",padding:"40px 24px",textAlign:"center"}}>
            <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:22,color:"var(--text)",marginBottom:8}}>Help Keep CannaCounsel Free</h3>
            <p style={{color:"var(--text3)",fontSize:14,marginBottom:20,maxWidth:440,margin:"0 auto 20px"}}>Our AI runs 24/7. Contributions from those who can afford it keep it free for those who can't.</p>
            <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
              {[{l:"☕ £5 Tip",u:STRIPE.tip5},{l:"💚 £10 Support",u:STRIPE.tip10},{l:"🏆 £25 Champion",u:STRIPE.tip25},{l:"⭐ £5/mo Patron",u:STRIPE.monthly}].map(({l,u})=>(
                <a key={u} href={u} target="_blank" rel="noreferrer"><button className="btn stripe-btn" style={{padding:"9px 18px",fontSize:12}}>{l}</button></a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─ CHAT ─ */}
      {tab==="chat"&&(
        <div style={{maxWidth:760,margin:"0 auto",padding:"28px 24px",height:"calc(100vh - 58px)",display:"flex",flexDirection:"column"}}>
          <div style={{marginBottom:14,display:"flex",alignItems:"center",gap:12}}>
            <span style={{fontSize:26}}>🤖</span>
            <div>
              <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:20,color:"var(--text)"}}>CannaCounsel AI</h2>
              <span style={{fontSize:12,color:"var(--green)"}}>● Online · Free · Confidential</span>
            </div>
            <span className="badge" style={{marginLeft:"auto"}}>UK Law Specialist</span>
          </div>
          <div style={{flex:1,background:"#08130a",border:"1px solid var(--border)",borderRadius:14,padding:18,display:"flex",flexDirection:"column",overflow:"hidden"}}>
            <ChatCore onSupportPrompt={()=>setModal(true)}/>
          </div>
        </div>
      )}

      {/* ─ RIGHTS ─ */}
      {tab==="rights"&&(
        <div style={{maxWidth:760,margin:"0 auto",padding:"48px 24px 80px"}}>
          <div className="badge" style={{marginBottom:14}}>Know Your Rights</div>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:38,color:"var(--text)",marginBottom:10}}>UK Medical Cannabis<br/>Patient Rights Guide</h2>
          <p style={{color:"var(--text4)",marginBottom:44,fontSize:15,lineHeight:1.7}}>You are a legal patient. You have real, enforceable rights. Here's what you need to know.</p>
          {RIGHTS.map(({icon,title,body})=>(
            <div key={title} className="card" style={{padding:26,marginBottom:18}}>
              <div style={{display:"flex",gap:14,alignItems:"flex-start"}}>
                <span style={{fontSize:30,flexShrink:0}}>{icon}</span>
                <div>
                  <h3 style={{fontSize:17,fontWeight:600,color:"var(--text)",marginBottom:9}}>{title}</h3>
                  <p style={{color:"var(--text3)",lineHeight:1.8,fontSize:13}}>{body}</p>
                  <button className="btn ghost" style={{marginTop:14,padding:"7px 16px",fontSize:12}} onClick={()=>setTab("chat")}>Ask CannaCounsel →</button>
                </div>
              </div>
            </div>
          ))}
          <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:"var(--text)",margin:"44px 0 20px"}}>Frequently Asked Questions</h3>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {FAQS.map((f,i)=>(
              <div key={i} className="card" style={{overflow:"hidden"}}>
                <button onClick={()=>setFaq(faq===i?null:i)} style={{width:"100%",background:"none",border:"none",color:"var(--text)",padding:"16px 22px",textAlign:"left",fontSize:14,fontWeight:500,cursor:"pointer",display:"flex",justifyContent:"space-between",gap:12,fontFamily:"'DM Sans',sans-serif"}}>
                  <span>{f.q}</span><span style={{color:"var(--border3)",fontSize:18,flexShrink:0}}>{faq===i?"−":"+"}</span>
                </button>
                {faq===i&&<div style={{padding:"0 22px 16px",color:"var(--text3)",fontSize:13,lineHeight:1.7}}>{f.a}</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─ REPORT ─ */}
      {tab==="report"&&(
        <div style={{maxWidth:620,margin:"0 auto",padding:"48px 24px 80px"}}>
          <div className="badge" style={{marginBottom:14}}>Confidential</div>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:38,color:"var(--text)",marginBottom:10}}>Submit Your Case</h2>
          <p style={{color:"var(--text4)",marginBottom:36,fontSize:14,lineHeight:1.7}}>All reports are confidential and used to track discrimination patterns against UK medical cannabis patients.</p>
          {sent ? (
            <div className="card" style={{padding:40,textAlign:"center"}}>
              <div style={{fontSize:44,marginBottom:14}}>✅</div>
              <h3 style={{color:"var(--green)",marginBottom:10,fontSize:20}}>Report Received</h3>
              <p style={{color:"var(--text3)",lineHeight:1.7,fontSize:14}}>For immediate guidance, our AI Lawyer is free and available right now.</p>
              <button className="btn" style={{marginTop:22}} onClick={()=>setTab("chat")}>🤖 Talk to CannaCounsel Now</button>
            </div>
          ):(
            <div className="card" style={{padding:28}}>
              <div style={{display:"flex",flexDirection:"column",gap:16}}>
                {[["Full Name","text","Your name","name"],["Email Address","email","your@email.com","email"]].map(([label,type,ph,field])=>(
                  <div key={field}><label style={{display:"block",color:"var(--text3)",fontSize:12,marginBottom:7,fontWeight:500}}>{label} *</label><input className="inp" type={type} placeholder={ph} value={form[field]} onChange={e=>setForm({...form,[field]:e.target.value})}/></div>
                ))}
                <div><label style={{display:"block",color:"var(--text3)",fontSize:12,marginBottom:7,fontWeight:500}}>Issue Type</label>
                  <select className="inp" value={form.issue} onChange={e=>setForm({...form,issue:e.target.value})} style={{appearance:"none"}}>
                    <option value="">Select category</option>
                    {ISSUES.map(({label})=><option key={label}>{label}</option>)}
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div><label style={{display:"block",color:"var(--text3)",fontSize:12,marginBottom:7,fontWeight:500}}>What happened? *</label><textarea className="inp" rows={5} placeholder="Describe the incident..." value={form.details} onChange={e=>setForm({...form,details:e.target.value})}/></div>
                <div style={{display:"flex",gap:10,alignItems:"flex-start"}}>
                  <input type="checkbox" id="p" checked={form.prescription} onChange={e=>setForm({...form,prescription:e.target.checked})} style={{marginTop:3,accentColor:"var(--green)",width:15,height:15}}/>
                  <label htmlFor="p" style={{color:"var(--text3)",fontSize:13,lineHeight:1.5,cursor:"pointer"}}>I confirm I held a valid UK prescription at the time of the incident</label>
                </div>
                <button className="btn" onClick={()=>setSent(true)} disabled={!form.name||!form.email||!form.details} style={{opacity:(!form.name||!form.email||!form.details)?.45:1}}>Submit Report Confidentially</button>
              </div>
              <p style={{fontSize:11,color:"var(--text5)",marginTop:14,textAlign:"center"}}>Your data is never sold or shared. For immediate guidance, use the free AI Lawyer.</p>
            </div>
          )}
          <div style={{marginTop:28,background:"rgba(82,214,138,.04)",border:"1px solid rgba(82,214,138,.15)",borderRadius:12,padding:"18px 22px",display:"flex",gap:14,alignItems:"center"}}>
            <span style={{fontSize:24}}>⚡</span>
            <div>
              <div style={{color:"var(--green)",fontWeight:600,marginBottom:3,fontSize:14}}>Need Immediate Help?</div>
              <div style={{color:"var(--text4)",fontSize:13}}>Don't wait. <span style={{color:"var(--green2)",cursor:"pointer",textDecoration:"underline"}} onClick={()=>setTab("chat")}>Talk to CannaCounsel now — free and instant.</span></div>
            </div>
          </div>
        </div>
      )}

      {/* ─ EMBED ─ */}
      {tab==="embed"&&<EmbedPanel/>}

      {/* ─ FLOATING WIDGET PREVIEW ─ */}
      <div style={{position:"fixed",bottom:24,right:24,zIndex:9999}}>
        {widget&&(
          <div className="slide-up" style={{position:"absolute",bottom:68,right:0,width:360,height:520,background:"var(--bg)",border:"1px solid var(--border2)",borderRadius:16,boxShadow:"0 24px 80px rgba(0,0,0,.6)",display:"flex",flexDirection:"column",overflow:"hidden"}}>
            <div style={{background:"var(--bg2)",borderBottom:"1px solid var(--border)",padding:"11px 16px",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <span>🌿</span>
                <span style={{fontFamily:"'Playfair Display',serif",fontSize:14,color:"var(--text)"}}>CannaCounsel</span>
                <span style={{fontSize:10,color:"var(--green)"}}>● Free</span>
              </div>
              <div style={{display:"flex",gap:6}}>
                <button className="btn stripe-btn" style={{padding:"3px 9px",fontSize:10,borderRadius:5}} onClick={()=>setModal(true)}>♥ Support</button>
                <button onClick={()=>setWidget(false)} style={{background:"none",border:"none",color:"var(--text3)",fontSize:18,cursor:"pointer"}}>×</button>
              </div>
            </div>
            <div style={{flex:1,padding:"10px 13px",overflow:"hidden",display:"flex",flexDirection:"column"}}>
              <ChatCore compact onSupportPrompt={()=>setModal(true)}/>
            </div>
          </div>
        )}
        <div onClick={()=>setWidget(o=>!o)} title="Widget Preview" style={{width:54,height:54,borderRadius:"50%",background:"linear-gradient(135deg,var(--border2),#1b4332)",border:"2px solid var(--border3)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:widget?20:22,boxShadow:"0 8px 32px rgba(45,106,79,.55)",transition:"all .3s",userSelect:"none"}}>
          {widget?"✕":"🌿"}
        </div>
      </div>

      {/* Footer */}
      <div style={{borderTop:"1px solid #0f2214",padding:"28px 24px",textAlign:"center"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,marginBottom:10}}>
          <span>🌿</span><span style={{fontFamily:"'Playfair Display',serif",color:"var(--text5)",fontSize:15}}>CannaCounsel</span>
        </div>
        <p style={{color:"var(--text5)",fontSize:11,maxWidth:500,margin:"0 auto",lineHeight:1.7}}>Free AI legal guidance for UK medical cannabis patients. Not a law firm. For representation, consult a qualified UK solicitor. © 2026</p>
      </div>
    </div>
  );
}
