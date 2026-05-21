import { useState, useEffect, useRef } from "react";

// ─────────────────────────────────────────────────────────
// ⚙️  CONFIG — paste your Google Apps Script Web App URL
// ─────────────────────────────────────────────────────────
const GSHEET_URL = ""; // e.g. "https://script.google.com/macros/s/YOUR_ID/exec"

const C={bg:"#0A0D0F",surface:"#111518",border:"#1E2428",gold:"#C9A84C",goldLight:"#E2C47A",goldDim:"#7A6430",text:"#E8EDF0",textMuted:"#7A8890",textDim:"#3A4850",green:"#2ECC8A",red:"#E05555",accent:"#1A7FA8"};
const G=`
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=DM+Sans:wght@300;400;500&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{background:${C.bg};color:${C.text};font-family:'DM Sans',sans-serif;min-height:100vh}
input,select,textarea{background:${C.surface};border:1px solid ${C.border};color:${C.text};font-family:'DM Sans',sans-serif;font-size:14px;padding:10px 14px;border-radius:6px;width:100%;outline:none;transition:border-color .2s,box-shadow .2s}
input:focus,select:focus,textarea:focus{border-color:${C.gold};box-shadow:0 0 0 3px ${C.goldDim}33}
input::placeholder,textarea::placeholder{color:${C.textDim}}
select option{background:${C.surface}}
button{font-family:'DM Sans',sans-serif}
@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes spin{to{transform:rotate(360deg)}}
`;

const COUNTRIES=["Afghanistan","Albania","Algeria","Angola","Argentina","Armenia","Australia","Austria","Azerbaijan","Bahrain","Bangladesh","Belarus","Belgium","Bolivia","Brazil","Bulgaria","Cambodia","Cameroon","Canada","Chile","China","Colombia","Congo","Costa Rica","Croatia","Cuba","Czech Republic","Denmark","Dominican Republic","Ecuador","Egypt","Estonia","Ethiopia","Finland","France","Georgia","Germany","Ghana","Greece","Guatemala","Honduras","Hong Kong","Hungary","India","Indonesia","Iran","Iraq","Ireland","Israel","Italy","Ivory Coast","Japan","Jordan","Kazakhstan","Kenya","Kuwait","Laos","Latvia","Lebanon","Libya","Lithuania","Luxembourg","Macau","Malaysia","Mexico","Moldova","Mongolia","Morocco","Mozambique","Myanmar","Nepal","Netherlands","New Zealand","Nicaragua","Nigeria","Norway","Oman","Pakistan","Panama","Paraguay","Peru","Philippines","Poland","Portugal","Qatar","Romania","Russia","Saudi Arabia","Senegal","Serbia","Singapore","Slovakia","Slovenia","South Africa","South Korea","Spain","Sri Lanka","Sudan","Sweden","Switzerland","Syria","Taiwan","Tanzania","Thailand","Tunisia","Turkey","Turkmenistan","Uganda","Ukraine","United Arab Emirates","United Kingdom","United States","Uruguay","Uzbekistan","Venezuela","Vietnam","Yemen","Zambia","Zimbabwe"];
const PORTS=["Nansha Port (China)","Tianjin Port (China)","Qingdao Port (China)","Shanghai Port (China)","Ningbo Port (China)","Guangzhou Port (China)","Yantian Port (China)","Shekou Port (China)","Dalian Port (China)","Xiamen Port (China)","Lianyungang Port (China)","Nanjing Port (China)","Port Klang (Malaysia)","Penang Port (Malaysia)","Johor Port (Malaysia)","Singapore Port","Laem Chabang Port (Thailand)","Bangkok Port (Thailand)","Ho Chi Minh Port (Vietnam)","Haiphong Port (Vietnam)","Jakarta Port (Indonesia)","Manila Port (Philippines)","Cebu Port (Philippines)","Mumbai Port (India)","Nhava Sheva Port (India)","Chennai Port (India)","Colombo Port (Sri Lanka)","Chittagong Port (Bangladesh)","Karachi Port (Pakistan)","Jebel Ali Port (UAE)","Khalifa Port (UAE)","Sohar Port (Oman)","Dammam Port (Saudi Arabia)","Jeddah Port (Saudi Arabia)","Kuwait Port (Kuwait)","Doha Port (Qatar)","Lagos Port (Nigeria)","Mombasa Port (Kenya)","Dar es Salaam Port (Tanzania)","Durban Port (South Africa)","Tema Port (Ghana)","Alexandria Port (Egypt)","Rotterdam Port (Netherlands)","Hamburg Port (Germany)","Antwerp Port (Belgium)","Istanbul Port (Turkey)","Barcelona Port (Spain)"];

const T={
  en:{
    tagline:"Trade Enquiry & Order Portal",subtitle:"Submit your purchase enquiry · We will respond within 24 hours",
    step1:"Identity & Company",step2:"Product & Order",step3:"Review & Submit",
    roleLabel:"I am a",roleBuyer:"Buyer",roleIntermediary:"Broker / Partner",roleHint:"Please select your role in this transaction.",
    companyName:"Company Name (English)",companyNameCN:"Company Name (Chinese, if any)",
    contact:"Contact Person",position:"Position / Title",country:"Country / Region",
    email:"Email",whatsapp:"WhatsApp / WeChat",partnerEmail:"Additional Email (Optional)",
    product:"Product",destPort:"Destination Port",payment:"Payment Method",origin:"Origin",orderType:"Order Type",
    paymentNote:"T.SBLC accepted at destination port only · All other instruments at loading port",
    commissionLabel:"Markup Request (USD/MT or USD/CTN)",
    commissionHint:"All markup requests are subject to a 50% discount. Applies to Brazil-origin products.",
    commissionPlaceholder:"e.g. USD 10/MT or USD 500/CTN",
    remarks:"Remarks / Special Requirements",
    next:"Next →",back:"← Back",submit:"Submit Enquiry",submitting:"Submitting…",
    successTitle:"Enquiry Received!",successMsg:"Your Reference No.",
    successSub:"We will contact you via email or WhatsApp within 24 hours.",
    newEnquiry:"Submit Another Enquiry",
    products:["ICUMSA 45 White Sugar","Frozen Chicken Paws"],
    payments:["Transferable SBLC (MT760) + MT103 – Loading Port","Transferable SBLC (MT760) + MT103 – Destination Port","Revolving T-DLC (MT700) + MT103 – Loading Port","Non-Transferable SBLC (MT760) + MT103 – Loading Port","Non-Transferable DLC (MT700) + MT103 – Loading Port","Bank Guarantee (BG) + MT103 – Loading Port","Bank Guarantee (BG) + MT103 – Destination Port","TT 20% + 80%","TT 30% + 70%","To be discussed"],
    origins:["Brazil","Thailand","Chile","Malaysia","To be discussed"],
    sugarTrialQtys:["12,500 MT","25,000 MT","50,000 MT"],
    sugarAnnualQtys:["12,500 MT / month","25,000 MT / month","50,000 MT / month","100,000 MT / month"],
    thaiSugarTrialQtys:["2,000 MT","3,000 MT","5,000 MT"],
    thaiSugarAnnualQtys:["5,000 MT / month","10,000 MT / month","30,000 MT / month","50,000 MT / month"],
    pawsTrialQtys:["1 CTN","2 CTN","3 CTN","4 CTN","5 CTN"],
    pawsAnnualQtys:["10 CTN / month","20 CTN / month","30 CTN / month","40 CTN / month","50 CTN / month"],
    trialLabel:"Trial Order",annualLabel:"Annual Contract (Monthly)",
    trialQtyLabel:"Trial Quantity",annualQtyLabel:"Annual Monthly Quantity",
    bothNote:"You may select both — covered in one contract",thaiNote:"🇹🇭 Thailand Sugar quantities applied",
    review:"Review Your Submission",
    uploadTitle:"Required Documents",uploadHint:"PDF, JPG or PNG · Max 10MB each · Both required to submit",
    uploadBiz:"Business Registration / Company License",uploadPassport:"Passport / ID of Contact Person",
    uploadIdDoc:"Identity Document (IC / ID / Passport)",
    uploadDone:"Uploaded",uploadClick:"Click to upload",
    required:"Required field",emailInvalid:"Please enter a valid email address",
    countryInvalid:"Please select a valid country",portInvalid:"Please select a valid port",portHint:"Type to search or select",
  },
  zh:{
    tagline:"贸易询盘 & 订单提交平台",subtitle:"提交您的采购询盘 · 我们将在24小时内回复",
    step1:"身份与公司资料",step2:"产品与订单",step3:"确认提交",
    roleLabel:"我的身份",roleBuyer:"买家",roleIntermediary:"中介 / 伙伴",roleHint:"请选择您在本次交易中的角色。",
    companyName:"公司名称（英文）",companyNameCN:"公司名称（中文，如有）",
    contact:"联系人",position:"职位",country:"国家/地区",
    email:"电子邮件",whatsapp:"WhatsApp / 微信",partnerEmail:"附加邮箱（选填）",
    product:"产品",destPort:"目的港",payment:"付款方式",origin:"货源地",orderType:"订单类型",
    paymentNote:"T.SBLC 仅接受于目的港 · 其余付款工具均可于装货港使用",
    commissionLabel:"加价要求（美元/吨 或 美元/柜）",
    commissionHint:"所有加价申请按 50% 折扣执行，包括巴西货源产品。",
    commissionPlaceholder:"如：10 美元/吨 或 500 美元/柜",
    remarks:"备注 / 特殊要求",
    next:"下一步 →",back:"← 返回",submit:"提交询盘",submitting:"提交中…",
    successTitle:"询盘已收到！",successMsg:"您的参考编号",
    successSub:"我们将在24小时内通过邮件或WhatsApp联系您。",
    newEnquiry:"再次提交询盘",
    products:["ICUMSA 45 白糖","冷冻鸡爪"],
    payments:["Transferable SBLC (MT760) + MT103 – 装货港付款","Transferable SBLC (MT760) + MT103 – 目的港付款","Revolving T-DLC (MT700) + MT103 – 装货港付款","Non-Transferable SBLC (MT760) + MT103 – 装货港付款","Non-Transferable DLC (MT700) + MT103 – 装货港付款","银行保函 (BG) + MT103 – 装货港付款","银行保函 (BG) + MT103 – 目的港付款","电汇 (TT) 20% + 80%","电汇 (TT) 30% + 70%","待商议"],
    origins:["巴西","泰国","智利","马来西亚","待商议"],
    sugarTrialQtys:["12,500 MT","25,000 MT","50,000 MT"],
    sugarAnnualQtys:["12,500 MT / 月","25,000 MT / 月","50,000 MT / 月","100,000 MT / 月"],
    thaiSugarTrialQtys:["2,000 MT","3,000 MT","5,000 MT"],
    thaiSugarAnnualQtys:["5,000 MT / 月","10,000 MT / 月","30,000 MT / 月","50,000 MT / 月"],
    pawsTrialQtys:["1柜","2柜","3柜","4柜","5柜"],
    pawsAnnualQtys:["10柜 / 月","20柜 / 月","30柜 / 月","40柜 / 月","50柜 / 月"],
    trialLabel:"试单",annualLabel:"年单（每月固定发货）",
    trialQtyLabel:"试单数量",annualQtyLabel:"年单每月数量",
    bothNote:"可同时选择试单和年单，将在同一合同完成",thaiNote:"🇹🇭 已切换为泰国白糖专属数量",
    review:"确认您的提交内容",
    uploadTitle:"必要文件上传",uploadHint:"支持 PDF、JPG 或 PNG · 每份不超过 10MB · 两份均须上传",
    uploadBiz:"营业执照 / 公司注册证明",uploadPassport:"联系人护照 / 身份证",
    uploadIdDoc:"身份证明文件 (IC / ID / 护照)",
    uploadDone:"已上传",uploadClick:"点击上传",
    required:"必填项",emailInvalid:"请输入有效的电子邮件地址",
    countryInvalid:"请从列表中选择有效国家",portInvalid:"请从列表中选择有效港口",portHint:"输入搜索或下拉选择",
  },
};

function genRef(p){return `SL-${p.includes("Sugar")||p.includes("白糖")?"SG":"CP"}-${Date.now().toString(36).toUpperCase()}`;}
function nowStr(){return new Date().toLocaleString("zh-MY",{hour12:false});}
function validEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v||"").trim());}

async function toBase64(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result.split(",")[1]);r.onerror=rej;r.readAsDataURL(file);});}

async function submitToSheet(data){
  if(!GSHEET_URL)return{ok:true,demo:true};
  try{
    const payload={};
    Object.entries(data).forEach(([k,v])=>{
      if(!k.endsWith('B64'))payload[k]=String(v||'');
    });
    const r=await fetch('/api/submit',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(payload),
    });
    const result=await r.json();
    return{ok:true,result};
  }catch(e){return{ok:false};}
}

// ── UI ────────────────────────────────────────────────────
function Lbl({text,req}){return <div style={{fontSize:11,color:C.textMuted,marginBottom:6,letterSpacing:"0.06em",textTransform:"uppercase"}}>{text}{req&&<span style={{color:C.gold,marginLeft:3}}>*</span>}</div>;}
function Field({label,req,hint,children}){return <div style={{marginBottom:18}}><Lbl text={label} req={req}/>{children}{hint&&<div style={{fontSize:11,color:C.textDim,marginTop:4}}>{hint}</div>}</div>;}
function Err({msg}){return <div style={{fontSize:11,color:C.red,marginTop:4}}>* {msg}</div>;}
function Spin({s=15}){return <span style={{width:s,height:s,border:`2px solid ${C.border}`,borderTopColor:C.gold,borderRadius:"50%",display:"inline-block",animation:"spin .7s linear infinite"}}/>;}

function GoldBtn({onClick,disabled,children,style={}}){
  return <button onClick={onClick} disabled={disabled} style={{background:disabled?C.border:`linear-gradient(135deg,${C.gold},${C.goldLight})`,color:disabled?C.textMuted:"#0A0D0F",border:"none",borderRadius:8,padding:"11px 26px",fontWeight:500,fontSize:14,cursor:disabled?"not-allowed":"pointer",...style}}>{children}</button>;
}
function GhostBtn({onClick,children,style={}}){
  const[h,sH]=useState(false);
  return <button onClick={onClick} onMouseEnter={()=>sH(true)} onMouseLeave={()=>sH(false)} style={{background:"transparent",color:h?C.gold:C.textMuted,border:`1px solid ${h?C.gold:C.border}`,borderRadius:8,padding:"10px 20px",fontSize:14,cursor:"pointer",transition:"all .2s",...style}}>{children}</button>;
}
function StepBar({step,labels}){
  return <div style={{display:"flex",alignItems:"center",marginBottom:32}}>{labels.map((l,i)=>{const active=i===step,done=i<step;return(<div key={i} style={{display:"flex",alignItems:"center",flex:i<labels.length-1?1:"none"}}><div style={{display:"flex",flexDirection:"column",alignItems:"center"}}><div style={{width:30,height:30,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:600,background:done?C.gold:active?C.goldDim:C.border,border:`2px solid ${done||active?C.gold:C.border}`,color:done?"#0A0D0F":active?C.goldLight:C.textDim}}>{done?"✓":i+1}</div><div style={{fontSize:10,color:active?C.gold:done?C.goldDim:C.textDim,marginTop:4,whiteSpace:"nowrap"}}>{l}</div></div>{i<labels.length-1&&<div style={{flex:1,height:1,background:done?C.goldDim:C.border,margin:"0 8px",marginBottom:16}}/>}</div>);})}</div>;
}
function ComboBox({value,onChange,options,placeholder,hasError}){
  const[q,setQ]=useState(value||"");const[open,setOpen]=useState(false);const ref=useRef(null);
  useEffect(()=>{const h=e=>{if(ref.current&&!ref.current.contains(e.target))setOpen(false);};document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h);},[]);
  useEffect(()=>{if(!value)setQ("");},[value]);
  const hits=q.length<1?options:options.filter(o=>o.toLowerCase().includes(q.toLowerCase())).slice(0,60);
  return <div ref={ref} style={{position:"relative"}}><input value={q} placeholder={placeholder} style={hasError?{borderColor:C.red}:{}} onChange={e=>{setQ(e.target.value);onChange("");setOpen(true);}} onFocus={()=>setOpen(true)}/>{open&&hits.length>0&&<div style={{position:"absolute",top:"calc(100% + 4px)",left:0,right:0,background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,maxHeight:200,overflowY:"auto",zIndex:300,boxShadow:"0 8px 24px #00000088"}}>{hits.map(opt=><div key={opt} onMouseDown={()=>{onChange(opt);setQ(opt);setOpen(false);}} style={{padding:"8px 14px",fontSize:13,cursor:"pointer",color:opt===value?C.goldLight:C.text,background:opt===value?C.goldDim+"33":"transparent",borderBottom:`1px solid ${C.border}`}} onMouseEnter={e=>e.currentTarget.style.background=C.border} onMouseLeave={e=>e.currentTarget.style.background=opt===value?C.goldDim+"33":"transparent"}>{opt}</div>)}</div>}</div>;
}
function QtyPicker({options,value,onChange,hasError,accent}){
  const ac=accent||C.gold;
  return <div style={{display:"flex",flexWrap:"wrap",gap:8}}>{options.map(q=><button key={q} onClick={()=>onChange(q)} style={{padding:"8px 14px",borderRadius:8,cursor:"pointer",fontSize:13,border:`1px solid ${value===q?ac:hasError?C.red:C.border}`,background:value===q?ac+"22":C.surface,color:value===q?(accent?"#7FD4F0":C.goldLight):C.textMuted,transition:"all .2s"}}>{q}</button>)}</div>;
}
function UploadBox({file,onFile,label,icon,hasError}){
  return <label style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:7,padding:"18px 10px",borderRadius:10,cursor:"pointer",textAlign:"center",border:`1.5px dashed ${file?C.green:hasError?C.red:C.border}`,background:file?C.green+"0D":hasError?C.red+"0A":C.surface,transition:"all .2s"}}><input type="file" accept=".pdf,.jpg,.jpeg,.png" style={{display:"none"}} onChange={e=>{const f=e.target.files[0];if(f&&f.size<=10*1024*1024)onFile(f);}}/><span style={{fontSize:22}}>{file?"✅":icon}</span><span style={{fontSize:11,color:file?C.green:hasError?C.red:C.textMuted,lineHeight:1.4}}>{file?file.name:label}</span>{!file&&<span style={{fontSize:10,color:C.textDim}}>PDF / JPG / PNG · Max 10MB</span>}</label>;
}

const EMPTY={role:"",companyName:"",companyNameCN:"",contact:"",position:"",country:"",email:"",whatsapp:"",partnerEmail:"",product:"",orderTypes:[],trialQty:"",annualQty:"",destPort:"",payment:"",origin:"",commission:"",remarks:""};
const EFILES={biz:null,passport:null,idDoc:null};

export default function App(){
  const[lang,setLang]=useState("zh");
  const[step,setStep]=useState(0);
  const[form,setForm]=useState(EMPTY);
  const[files,setFiles]=useState(EFILES);
  const[errors,setErrors]=useState({});
  const[submitting,setSubmitting]=useState(false);
  const[done,setDone]=useState(false);
  const[successRef,setSuccessRef]=useState("");

  const t=T[lang];
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  const setFile=(k,f)=>setFiles(p=>({...p,[k]:f}));

  const isSugar=form.product.includes("Sugar")||form.product.includes("白糖");
  const isThai=isSugar&&(form.origin==="Thailand"||form.origin==="泰国");
  const trialQtys=isSugar?(isThai?t.thaiSugarTrialQtys:t.sugarTrialQtys):t.pawsTrialQtys;
  const annualQtys=isSugar?(isThai?t.thaiSugarAnnualQtys:t.sugarAnnualQtys):t.pawsAnnualQtys;
  const hasTrial=form.orderTypes.includes("trial");
  const hasAnnual=form.orderTypes.includes("annual");

  const toggleOT=key=>{
    const cur=form.orderTypes,next=cur.includes(key)?cur.filter(x=>x!==key):[...cur,key];
    set("orderTypes",next);
    if(key==="trial"&&cur.includes("trial"))set("trialQty","");
    if(key==="annual"&&cur.includes("annual"))set("annualQty","");
  };

  const validate=s=>{
    const e={};
    if(s===0){if(!form.role)e.role=1;if(!form.companyName.trim())e.companyName=1;if(!form.contact.trim())e.contact=1;if(!COUNTRIES.includes(form.country))e.country=1;if(!validEmail(form.email))e.email=1;if(form.partnerEmail&&!validEmail(form.partnerEmail))e.partnerEmail=1;if(form.role==="intermediary"&&!files.idDoc)e.idDoc=1;}
    if(s===1){if(!form.product)e.product=1;if(!form.orderTypes.length)e.orderTypes=1;if(hasTrial&&!form.trialQty)e.trialQty=1;if(hasAnnual&&!form.annualQty)e.annualQty=1;if(!PORTS.includes(form.destPort))e.destPort=1;if(!form.payment)e.payment=1;}
    if(s===2){if(!files.biz)e.biz=1;if(!files.passport)e.passport=1;}
    setErrors(e);return!Object.keys(e).length;
  };

  const handleNext=()=>{if(validate(step))setStep(s=>s+1);};
  const handleBack=()=>{setErrors({});setStep(s=>s-1);};
  const reset=()=>{setForm(EMPTY);setFiles(EFILES);setStep(0);setErrors({});setDone(false);};

  const handleSubmit=async()=>{
    if(!validate(2))return;
    setSubmitting(true);
    const ref=genRef(form.product);
    // Convert files to base64 for Apps Script
    const[bizB64,passB64,idB64]=await Promise.all([
      files.biz?toBase64(files.biz):Promise.resolve(""),
      files.passport?toBase64(files.passport):Promise.resolve(""),
      files.idDoc?toBase64(files.idDoc):Promise.resolve(""),
    ]);
    await submitToSheet({
      ref,time:nowStr(),status:"New",
      role:form.role==="buyer"?"Buyer":"Broker/Partner",
      companyName:form.companyName,companyNameCN:form.companyNameCN,
      contact:form.contact,position:form.position,country:form.country,
      email:form.email,whatsapp:form.whatsapp,partnerEmail:form.partnerEmail||"",
      product:form.product,orderTypes:form.orderTypes.join("+"),
      trialQty:form.trialQty||"",annualQty:form.annualQty||"",
      destPort:form.destPort,payment:form.payment,origin:form.origin,
      commission:form.commission||"",remarks:form.remarks||"",
      docBizName:files.biz?.name||"",docBizB64:bizB64,
      docPassName:files.passport?.name||"",docPassB64:passB64,
      docIdName:files.idDoc?.name||"",docIdB64:idB64,
      adminNote:"",
    });
    setSuccessRef(ref);setSubmitting(false);setDone(true);
  };

  const card={background:C.surface,border:`1px solid ${C.border}`,borderRadius:16,padding:"32px 36px",maxWidth:620,margin:"0 auto",animation:"fadeUp .4s ease both"};

  if(done) return(
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",flexDirection:"column"}}><style>{G}</style>
      <Header lang={lang} setLang={setLang}/>
      <main style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
        <div style={{...card,textAlign:"center"}}>
          <div style={{fontSize:52,marginBottom:16}}>✅</div>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:26,color:C.goldLight,marginBottom:10}}>{t.successTitle}</div>
          <div style={{color:C.textMuted,marginBottom:8}}>{t.successMsg}</div>
          <div style={{fontFamily:"monospace",fontSize:20,color:C.gold,background:C.bg,padding:"11px 22px",borderRadius:8,border:`1px solid ${C.goldDim}`,letterSpacing:"0.1em",marginBottom:18,display:"inline-block"}}>{successRef}</div>
          <div style={{color:C.textMuted,fontSize:14,marginBottom:28}}>{t.successSub}</div>
          <GoldBtn onClick={reset}>{t.newEnquiry}</GoldBtn>
        </div>
      </main><Footer/>
    </div>
  );

  return(
    <div style={{minHeight:"100vh",background:C.bg}}><style>{G}</style>
      <Header lang={lang} setLang={setLang}/>
      <div style={{borderBottom:`1px solid ${C.border}`,background:`linear-gradient(180deg,#0E1215 0%,${C.bg} 100%)`,padding:"36px 28px 28px",textAlign:"center"}}>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:30,fontWeight:700,color:C.goldLight,letterSpacing:"0.04em",marginBottom:8}}>{t.tagline}</div>
        <div style={{fontSize:14,color:C.textMuted}}>{t.subtitle}</div>
        <div style={{marginTop:14,display:"flex",justifyContent:"center",gap:8}}>{["🍬 ICUMSA 45 Sugar","🐾 Frozen Chicken Paws"].map(tag=><span key={tag} style={{background:C.border,color:C.textMuted,borderRadius:20,padding:"3px 13px",fontSize:12}}>{tag}</span>)}</div>
      </div>
      <main style={{padding:"36px 16px",maxWidth:700,margin:"0 auto"}}>
        <div style={card}>
          <StepBar step={step} labels={[t.step1,t.step2,t.step3]}/>

          {step===0&&<Step0 form={form} set={set} files={files} setFile={setFile} errors={errors} t={t} lang={lang} onNext={handleNext}/>}
          {step===1&&<Step1 form={form} set={set} errors={errors} t={t} lang={lang} isSugar={isSugar} isThai={isThai} trialQtys={trialQtys} annualQtys={annualQtys} hasTrial={hasTrial} hasAnnual={hasAnnual} toggleOT={toggleOT} onNext={handleNext} onBack={handleBack}/>}
          {step===2&&<Step2 form={form} files={files} setFile={setFile} errors={errors} t={t} lang={lang} submitting={submitting} onSubmit={handleSubmit} onBack={handleBack}/>}
        </div>
      </main><Footer/>
    </div>
  );
}

function Step0({form,set,files,setFile,errors,t,lang,onNext}){
  return(
    <div>
      <SecTitle>{t.step1}</SecTitle>
      <div style={{marginBottom:22}}>
        <Lbl text={t.roleLabel} req/>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          {[{key:"buyer",label:t.roleBuyer,icon:"🏢"},{key:"intermediary",label:t.roleIntermediary,icon:"🤝"}].map(({key,label,icon})=>(
            <button key={key} onClick={()=>set("role",key)} style={{padding:"14px 10px",borderRadius:10,cursor:"pointer",textAlign:"center",fontSize:14,border:`1px solid ${form.role===key?C.gold:errors.role?C.red:C.border}`,background:form.role===key?C.goldDim+"33":C.surface,color:form.role===key?C.goldLight:C.textMuted,transition:"all .2s"}}>
              <div style={{fontSize:22,marginBottom:5}}>{icon}</div><div style={{fontWeight:500}}>{label}</div>
            </button>
          ))}
        </div>
        {errors.role&&<Err msg={t.required}/>}
        <div style={{fontSize:11,color:C.textDim,marginTop:5}}>{t.roleHint}</div>
      </div>
      <Field label={t.companyName} req><input value={form.companyName} onChange={e=>set("companyName",e.target.value)} style={errors.companyName?{borderColor:C.red}:{}}/></Field>
      <Field label={t.companyNameCN}><input value={form.companyNameCN} onChange={e=>set("companyNameCN",e.target.value)}/></Field>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
        <Field label={t.contact} req><input value={form.contact} onChange={e=>set("contact",e.target.value)} style={errors.contact?{borderColor:C.red}:{}}/></Field>
        <Field label={t.position}><input value={form.position} onChange={e=>set("position",e.target.value)}/></Field>
      </div>
      <Field label={t.country} req hint={errors.country?t.countryInvalid:undefined}>
        <ComboBox value={form.country} onChange={v=>set("country",v)} options={COUNTRIES} placeholder={lang==="zh"?"搜索国家…":"Search country…"} hasError={errors.country}/>
      </Field>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
        <Field label={t.email} req>
          <input type="email" value={form.email} onChange={e=>set("email",e.target.value)} style={errors.email?{borderColor:C.red}:{}}/>
          {errors.email&&<Err msg={t.emailInvalid}/>}
        </Field>
        <Field label={t.whatsapp}><input value={form.whatsapp} onChange={e=>set("whatsapp",e.target.value)} placeholder="+60…"/></Field>
      </div>
      {form.role==="intermediary"&&(
        <>
          <Field label={t.partnerEmail} hint={lang==="zh"?"如有其他联系邮箱，可填写于此":"Additional contact email if applicable"}>
            <input type="email" value={form.partnerEmail} onChange={e=>set("partnerEmail",e.target.value)} placeholder="email@company.com" style={errors.partnerEmail?{borderColor:C.red}:{}}/>
            {errors.partnerEmail&&<Err msg={t.emailInvalid}/>}
          </Field>
          <div style={{marginBottom:18}}>
            <Lbl text={t.uploadIdDoc} req/>
            <UploadBox file={files.idDoc} onFile={f=>setFile("idDoc",f)} label={t.uploadIdDoc} icon="🪪" hasError={errors.idDoc}/>
            {errors.idDoc&&<Err msg={lang==="zh"?"请上传身份证明文件":"Please upload your identity document"}/>}
          </div>
        </>
      )}
      <div style={{display:"flex",justifyContent:"flex-end",marginTop:4}}>
        <GoldBtn onClick={onNext}>{t.next}</GoldBtn>
      </div>
    </div>
  );
}

function Step1({form,set,errors,t,lang,isSugar,isThai,trialQtys,annualQtys,hasTrial,hasAnnual,toggleOT,onNext,onBack}){
  return(
    <div>
      <SecTitle>{t.step2}</SecTitle>
      <Field label={t.product} req>
        <select value={form.product} onChange={e=>{set("product",e.target.value);set("orderTypes",[]);set("trialQty","");set("annualQty","");}} style={errors.product?{borderColor:C.red}:{}}>
          <option value="">— {lang==="zh"?"请选择":"Select"} —</option>
          {t.products.map(p=><option key={p} value={p}>{p}</option>)}
        </select>
      </Field>
      <Field label={t.origin}>
        <select value={form.origin} onChange={e=>{set("origin",e.target.value);set("trialQty","");set("annualQty","");}}>
          <option value="">— {lang==="zh"?"请选择":"Select"} —</option>
          {t.origins.map(o=><option key={o} value={o}>{o}</option>)}
        </select>
      </Field>
      {isThai&&form.product&&<div style={{fontSize:11,color:C.accent,background:C.accent+"11",border:`1px solid ${C.accent}33`,borderRadius:7,padding:"6px 12px",marginBottom:14}}>{t.thaiNote}</div>}
      {form.product&&(
        <>
          <div style={{marginBottom:18}}>
            <Lbl text={t.orderType} req/>
            <div style={{display:"flex",gap:10}}>
              {[{key:"trial",label:t.trialLabel},{key:"annual",label:t.annualLabel}].map(({key,label})=>{
                const on=form.orderTypes.includes(key);
                return <button key={key} onClick={()=>toggleOT(key)} style={{flex:1,padding:"10px 12px",borderRadius:8,cursor:"pointer",fontSize:13,position:"relative",border:`1px solid ${on?C.gold:errors.orderTypes?C.red:C.border}`,background:on?C.goldDim+"44":C.surface,color:on?C.goldLight:C.textMuted,transition:"all .2s"}}>
                  {on&&<span style={{position:"absolute",top:5,right:8,fontSize:10,color:C.gold}}>✓</span>}
                  {label}
                </button>;
              })}
            </div>
            {errors.orderTypes&&<Err msg={t.required}/>}
            <div style={{fontSize:11,color:C.textDim,marginTop:5}}>{t.bothNote}</div>
          </div>
          {hasTrial&&<div style={{marginBottom:18,paddingLeft:12,borderLeft:`2px solid ${C.goldDim}`}}><Lbl text={t.trialQtyLabel} req/><QtyPicker options={trialQtys} value={form.trialQty} onChange={v=>set("trialQty",v)} hasError={errors.trialQty}/>{errors.trialQty&&<Err msg={t.required}/>}</div>}
          {hasAnnual&&<div style={{marginBottom:18,paddingLeft:12,borderLeft:`2px solid ${C.accent}`}}><Lbl text={t.annualQtyLabel} req/><QtyPicker options={annualQtys} value={form.annualQty} onChange={v=>set("annualQty",v)} hasError={errors.annualQty} accent={C.accent}/>{errors.annualQty&&<Err msg={t.required}/>}</div>}
        </>
      )}
      <Field label={t.destPort} req hint={errors.destPort?t.portInvalid:t.portHint}>
        <ComboBox value={form.destPort} onChange={v=>set("destPort",v)} options={PORTS} placeholder={lang==="zh"?"搜索港口…":"Search port…"} hasError={errors.destPort}/>
      </Field>
      <Field label={t.payment} req hint={t.paymentNote}>
        <select value={form.payment} onChange={e=>set("payment",e.target.value)} style={errors.payment?{borderColor:C.red}:{}}>
          <option value="">— {lang==="zh"?"请选择":"Select"} —</option>
          {t.payments
            .filter(p=>isSugar || (!p.includes("目的港") && !p.includes("Destination Port")))
            .map(p=><option key={p} value={p}>{p}</option>)}
        </select>
      </Field>
      <Field label={t.remarks}><textarea rows={3} value={form.remarks} onChange={e=>set("remarks",e.target.value)} placeholder={lang==="zh"?"如有特殊要求请填写…":"Any special requirements…"}/></Field>
      {form.role==="intermediary"&&(
        <div style={{background:C.bg,border:`1px solid ${C.goldDim}55`,borderRadius:10,padding:"14px 16px",marginBottom:18}}>
          <Lbl text={t.commissionLabel}/><input value={form.commission} onChange={e=>set("commission",e.target.value)} placeholder={t.commissionPlaceholder} style={{marginBottom:8}}/>
          <div style={{fontSize:11,color:C.goldDim,lineHeight:1.5}}>⚠️ {t.commissionHint}</div>
        </div>
      )}
      <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
        <GhostBtn onClick={onBack}>{t.back}</GhostBtn>
        <GoldBtn onClick={onNext}>{t.next}</GoldBtn>
      </div>
    </div>
  );
}

function Step2({form,files,setFile,errors,t,lang,submitting,onSubmit,onBack}){
  return(
    <div>
      <SecTitle>{t.review}</SecTitle>
      <div style={{background:C.bg,borderRadius:10,padding:18,marginBottom:20,border:`1px solid ${C.border}`}}>
        {[
          [t.roleLabel,form.role==="buyer"?t.roleBuyer:t.roleIntermediary],
          [t.companyName,form.companyName],[t.companyNameCN,form.companyNameCN],
          [t.contact,`${form.contact}${form.position?" · "+form.position:""}`],
          [t.country,form.country],[t.email,form.email],[t.whatsapp,form.whatsapp],
          ...(form.partnerEmail?[[t.partnerEmail,form.partnerEmail]]:[]),
          [t.product,form.product],
          [t.orderType,form.orderTypes.map(k=>k==="trial"?t.trialLabel:t.annualLabel).join(" + ")],
          [t.trialQtyLabel,form.trialQty],[t.annualQtyLabel,form.annualQty],
          [t.origin,form.origin],[t.destPort,form.destPort],[t.payment,form.payment],
          ...(form.commission?[[t.commissionLabel,form.commission]]:[]),
          [t.remarks,form.remarks],
        ].filter(([,v])=>v).map(([k,v])=>(
          <div key={k} style={{display:"flex",borderBottom:`1px solid ${C.border}`,padding:"7px 0",gap:12}}>
            <div style={{minWidth:130,fontSize:11,color:C.textMuted,textTransform:"uppercase",letterSpacing:"0.05em",paddingTop:1}}>{k}</div>
            <div style={{fontSize:13,color:C.text,flex:1}}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{marginBottom:22}}>
        <div style={{fontSize:13,fontWeight:500,color:C.goldLight,marginBottom:4}}>{t.uploadTitle} <span style={{color:C.gold}}>*</span></div>
        <div style={{fontSize:11,color:C.textDim,marginBottom:12}}>{t.uploadHint}</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <UploadBox file={files.biz} onFile={f=>setFile("biz",f)} label={t.uploadBiz} icon="🏢" hasError={errors.biz}/>
          <UploadBox file={files.passport} onFile={f=>setFile("passport",f)} label={t.uploadPassport} icon="🪪" hasError={errors.passport}/>
        </div>
        {(errors.biz||errors.passport)&&<div style={{color:C.red,fontSize:11,marginTop:8}}>* {lang==="zh"?"请上传所有必要文件":"Please upload all required documents"}</div>}
      </div>
      <div style={{display:"flex",justifyContent:"space-between"}}>
        <GhostBtn onClick={onBack}>{t.back}</GhostBtn>
        <GoldBtn onClick={onSubmit} disabled={submitting}>
          {submitting?<span style={{display:"flex",alignItems:"center",gap:7}}><Spin s={13}/>{t.submitting}</span>:t.submit}
        </GoldBtn>
      </div>
    </div>
  );
}

function SecTitle({children}){return <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:20,color:C.goldLight,marginBottom:22}}>{children}</div>;}
function Header({lang,setLang}){
  return(
    <header style={{borderBottom:`1px solid ${C.border}`,padding:"0 28px",display:"flex",alignItems:"center",justifyContent:"space-between",height:58,position:"sticky",top:0,background:C.bg,zIndex:100}}>
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        <div style={{width:32,height:32,borderRadius:7,background:`linear-gradient(135deg,${C.gold},${C.goldLight})`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Cormorant Garamond',serif",fontSize:15,fontWeight:700,color:"#0A0D0F"}}>SL</div>
        <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:17,fontWeight:600,color:C.text,letterSpacing:"0.04em"}}>SL Sugar Sdn Bhd</span>
      </div>
      <div style={{display:"flex",background:C.border,borderRadius:6,overflow:"hidden"}}>
        {["zh","en"].map(l=><button key={l} onClick={()=>setLang(l)} style={{padding:"5px 11px",border:"none",cursor:"pointer",fontSize:12,background:lang===l?C.goldDim:"transparent",color:lang===l?C.goldLight:C.textMuted}}>{l==="zh"?"中文":"EN"}</button>)}
      </div>
    </header>
  );
}
function Footer(){return <footer style={{textAlign:"center",padding:"28px 16px",borderTop:`1px solid ${C.border}`,color:C.textDim,fontSize:11}}>© 2026 SL Sugar Sdn Bhd · All rights reserved</footer>;}
