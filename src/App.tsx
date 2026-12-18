import { useEffect, useState } from "react";

type Recipe = { id:string; name:string; water:number; oil:number; trayOil:number; salt:number; sugar:number; yeast:number; ball:number; tray:number };
const starter:Recipe={id:"classic",name:"الوصفة الأساسية",water:2000,oil:800,trayOil:200,salt:80,sugar:70,yeast:44,ball:250,tray:1500};
const savedKey="obnar-pizza-recipes-v1";
const normalizeRecipe=(value:Record<string,unknown>):Recipe=>({...value,ball:typeof value.ball==="number"&&Number.isFinite(value.ball)&&value.ball>0?value.ball:250,tray:typeof value.tray==="number"&&Number.isFinite(value.tray)&&value.tray>0?value.tray:1500}) as Recipe;
const readSaved=():Recipe[]=>{try{const data:unknown=JSON.parse(localStorage.getItem(savedKey)||"[]");return Array.isArray(data)?data.filter(x=>x&&typeof x==="object").map(x=>normalizeRecipe(x as Record<string,unknown>)):[]}catch{return []}};
const n=(v:number)=>Number.isFinite(v)?v:0;
const fmt=(v:number,d=0)=>new Intl.NumberFormat("fr-FR",{maximumFractionDigits:d}).format(v);
export default function App(){
 const [lang,setLang]=useState<"ar"|"fr">("ar");
 const [flour,setFlour]=useState(4);
 const [ball,setBall]=useState(250);
 const [tray,setTray]=useState(1500);
 const [recipe,setRecipe]=useState<Recipe>(starter);
 const [saved,setSaved]=useState<Recipe[]>(readSaved);
 const [recipeName,setRecipeName]=useState("الوصفة الأساسية");
 const [notice,setNotice]=useState("");
 const [editingId,setEditingId]=useState<string|null>(null);
 const ar=lang==="ar";
 const t=(a:string,f:string)=>ar?a:f;
 useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=ar?"rtl":"ltr"},[lang,ar]);
 useEffect(()=>{localStorage.setItem(savedKey,JSON.stringify(saved))},[saved]);
 const scale=flour/4;
 const amounts={water:recipe.water*scale,oil:recipe.oil*scale,trayOil:recipe.trayOil*scale,salt:recipe.salt*scale,sugar:recipe.sugar*scale,yeast:recipe.yeast*scale};
 const dough=flour*1000+amounts.water+amounts.oil*0.92+amounts.salt+amounts.sugar+amounts.yeast;
 const balls=ball>0?Math.floor(dough/ball):0;
 const trays=tray>0?Math.floor(dough/tray):0;
 const ingredients=[
  {key:"water",label:t("الماء","Eau"),value:amounts.water,unit:"ml"},
  {key:"oil",label:t("زيت داخل العجين","Huile dans la pâte"),value:amounts.oil,unit:"ml"},
  {key:"trayOil",label:t("زيت الصواني","Huile des plaques"),value:amounts.trayOil,unit:"ml"},
  {key:"salt",label:t("الملح","Sel"),value:amounts.salt,unit:"g"},
  {key:"sugar",label:t("السكر","Sucre"),value:amounts.sugar,unit:"g"},
  {key:"yeast",label:t("الخميرة الجافة","Levure sèche"),value:amounts.yeast,unit:"g"}
 ];
 function change(k:keyof Omit<Recipe,"id"|"name">,v:number){setRecipe(r=>({...r,[k]:Math.max(0,v)}))}
 function notify(message:string){setNotice(message);window.setTimeout(()=>setNotice(""),2200)}
 function downloadJson(data:unknown,fileName:string){const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=fileName;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url)}
 function save(){const name=recipeName.trim()||t("وصفة جديدة","Nouvelle recette");const current={...recipe,ball,tray};if(editingId){const item={...current,id:editingId,name};setSaved(s=>s.map(r=>r.id===editingId?item:r));setRecipe(item);setEditingId(null);notify(t("تم تحديث الوصفة المحفوظة","Recette mise à jour"));return}const item={...current,id:crypto.randomUUID(),name};setSaved(s=>[...s,item]);setRecipe(item);notify(t("تم حفظ الوصفة على هذا الجهاز","Recette enregistrée sur cet appareil"))}
 function load(r:Recipe){setRecipe(r);setBall(r.ball);setTray(r.tray);setRecipeName(r.name);setEditingId(r.id);notify(t("تم تحميل الوصفة للتعديل","Recette chargée pour modification"))}
 function remove(id:string){setSaved(s=>s.filter(x=>x.id!==id));if(editingId===id){setEditingId(null);setRecipe(starter);setBall(starter.ball);setTray(starter.tray);setRecipeName(starter.name)}}
 function reset(){setRecipe(starter);setBall(starter.ball);setTray(starter.tray);setRecipeName(starter.name);setEditingId(null)}
 function isRecipe(value:unknown):value is Recipe {
  if(!value||typeof value!=="object")return false;
  const r=value as Record<string,unknown>;
  return typeof r.id==="string"&&r.id.length>0&&typeof r.name==="string"&&
   ["water","oil","trayOil","salt","sugar","yeast"].every(k=>typeof r[k]==="number"&&Number.isFinite(r[k])&&(r[k] as number)>=0)&&
   ["ball","tray"].every(k=>r[k]===undefined||(typeof r[k]==="number"&&Number.isFinite(r[k])&&(r[k] as number)>0));
 }
 async function importJson(file?:File){
  if(!file)return;
  try{
   const parsed:unknown=JSON.parse(await file.text());
   let incoming:unknown[];
   if(isRecipe(parsed))incoming=[parsed];
   else if(parsed&&typeof parsed==="object"&&(parsed as Record<string,unknown>).app==="OBNAR PIZZA"&&Array.isArray((parsed as Record<string,unknown>).recipes))incoming=(parsed as {recipes:unknown[]}).recipes;
   else throw new Error("format");
   if(!incoming.length||!incoming.every(isRecipe))throw new Error("recipes");
   const normalized=(incoming as Recipe[]).map(item=>normalizeRecipe(item as unknown as Record<string,unknown>));
   setSaved(current=>{
    const merged=[...current];
    for(const item of normalized){
     const index=merged.findIndex(r=>r.id===item.id);
     if(index>=0)merged[index]=item;else merged.push(item);
    }
    return merged;
   });
   notify(t("تم استيراد الوصفات بنجاح","Recettes importées avec succès"));
  }catch{
   notify(t("ملف غير صالح أو لا يحتوي على وصفات OBNAR PIZZA","Fichier invalide ou sans recettes OBNAR PIZZA"));
  }
 }

 return <main className="app-shell">
  <header className="topbar"><div className="brand"><div className="brand-mark">O</div><div><div className="brand-name">OBNAR <span>PIZZA</span></div><div className="brand-sub">{t("حاسبة وصفات العجين","PIZZA DOUGH CALCULATOR")}</div></div></div><button className="lang" onClick={()=>setLang(ar?"fr":"ar")}>{ar?"FR":"عربي"} <span>↔</span></button></header>
  <section className="hero"><div className="eyebrow">{t("إدارة الوصفة والإنتاج","RECIPE & PRODUCTION")}</div><h1>{t("احسب عجينتك بدقة.","Calculez votre pâte avec précision.")}</h1><p>{t("غيّر كمية الفرينة واحصل فورًا على المقادير وعدد الكريات والصواني.","Ajustez la farine et obtenez instantanément les ingrédients, pâtons et plaques.")}</p></section>
  <section className="panel main-panel">
   <div className="section-head"><div><span className="step">01</span><h2>{t("كمية الفرينة","Quantité de farine")}</h2></div><span className="unit-pill">KG</span></div>
   <div className="flour-control"><button aria-label="إنقاص" onClick={()=>setFlour(v=>Math.max(.1,Math.round((v-.5)*10)/10))}>−</button><label><input type="number" min="0.1" step="0.1" value={flour} onChange={e=>setFlour(Math.max(.1,n(+e.target.value)))}/><small>{t("كيلوغرام فرينة","kg de farine")}</small></label><button aria-label="زيادة" onClick={()=>setFlour(v=>Math.round((v+.5)*10)/10)}>＋</button></div>
   <div className="quick-values">{[2,4,5,10,20].map(v=><button className={flour===v?"chosen":""} key={v} onClick={()=>setFlour(v)}>{v} kg</button>)}</div>
  </section>
  <section className="panel">
   <div className="section-head"><div><span className="step">02</span><h2>{t("مقادير الوصفة","Ingrédients")}</h2></div><button className="text-button" onClick={reset}>{t("إعادة الأصلية","Réinitialiser")}</button></div>
   <div className="ingredient-grid">{ingredients.map(item=><div className="ingredient" key={item.key}><div className="ingredient-label">{item.label}</div><div className="ingredient-value">{fmt(item.value,item.unit==="ml"?0:1)} <small>{item.unit}</small></div><div className="base-edit"><span>{t("لكل 4 كغ","Pour 4 kg")}</span><input aria-label={item.label} type="number" min="0" step="1" value={recipe[item.key as keyof Recipe] as number} onChange={e=>change(item.key as keyof Omit<Recipe,"id"|"name">,+e.target.value)}/><span>{item.unit}</span></div></div>)}</div>
   <p className="hint">{t("القيم في الخانات الصغيرة هي مقادير الأساس لكل 4 كغ فرينة؛ يمكنك تعديلها. زيت الصواني لا يدخل في وزن العجين.","Les petits champs indiquent la base pour 4 kg de farine et restent modifiables. L’huile des plaques n’est pas incluse dans le poids de pâte.")}</p>
  </section>
  <section className="panel">
   <div className="section-head"><div><span className="step">03</span><h2>{t("نتائج الإنتاج","Résultats de production")}</h2></div><span className="live-dot">{t("مباشر","LIVE")}</span></div>
   <div className="stats"><div className="stat featured"><span>{t("وزن العجين التقريبي","Poids estimé de pâte")}</span><strong>{fmt(dough/1000,2)} <small>kg</small></strong><em>{fmt(dough,0)} g</em></div><div className="stat"><span>{t("عدد كريات العجين","Nombre de pâtons")}</span><strong>{fmt(balls)}</strong><em>{t("وزن الكرية","Poids par pâton")} {fmt(ball)} g</em></div><div className="stat"><span>{t("عدد الصواني","Nombre de plaques")}</span><strong>{fmt(trays)}</strong><em>{t("وزن العجين للصينية","Pâte par plaque")} {fmt(tray)} g</em></div></div>
   <div className="inputs-row"><label>{t("وزن الكرية (غ)","Poids d’un pâton (g)")}<input type="number" min="1" value={ball} onChange={e=>setBall(Math.max(1,n(+e.target.value)))}/></label><label>{t("وزن العجين للصينية (غ)","Pâte par plaque (g)")}<input type="number" min="1" value={tray} onChange={e=>setTray(Math.max(1,n(+e.target.value)))}/></label></div>
   <div className="remainder"><span>{t("المتبقي بعد تقسيم الكريات","Reste après division en pâtons")}</span><b>{fmt(dough-balls*ball)} g</b><span>{t("المتبقي بعد تقسيم الصواني","Reste après division en plaques")}</span><b>{fmt(dough-trays*tray)} g</b></div>
  </section>
  <section className="panel">
   <div className="section-head"><div><span className="step">04</span><h2>{t("حفظ وإدارة الوصفات","Enregistrer les recettes")}</h2></div></div>
   <div className="save-row"><input value={recipeName} onChange={e=>setRecipeName(e.target.value)} placeholder={t("اسم الوصفة","Nom de la recette")}/><button className="gold-button" onClick={save}>{editingId?t("تحديث الوصفة","Mettre à jour"):t("حفظ الوصفة","Enregistrer")}</button>{editingId&&<button className="text-button" onClick={reset}>{t("إلغاء التعديل","Annuler")}</button>}</div>
   <div className="export-row"><button className="text-button export-button" onClick={()=>saved.length&&downloadJson({app:"OBNAR PIZZA",version:1,exportedAt:new Date().toISOString(),recipes:saved},"obnar-pizza-recipes.json")} disabled={!saved.length}>{t("تنزيل جميع الوصفات","Télécharger toutes les recettes")} ↓</button><label className="text-button export-button import-button">{t("استيراد ملف JSON","Importer un fichier JSON")} ↑<input type="file" accept=".json,application/json" onChange={e=>{void importJson(e.target.files?.[0]);e.currentTarget.value=""}}/></label></div>
   {saved.length>0?<div className="saved-list">{saved.map(r=><div className="saved-item" key={r.id}><button className="saved-name" onClick={()=>load(r)}><strong>{r.name}</strong><small>{t("ماء","Eau")} {r.water} ml · {t("خميرة","Levure")} {r.yeast} g</small></button><button className="download-one" aria-label={t("تنزيل الوصفة","Télécharger la recette")} onClick={()=>downloadJson(r,`obnar-${r.id}.json`)}>↓</button><button className="delete" aria-label="حذف" onClick={()=>remove(r.id)}>×</button></div>)}</div>:<p className="empty">{t("لا توجد وصفات محفوظة بعد.","Aucune recette enregistrée.")}</p>}
  </section>
  <footer><span>OBNAR PIZZA</span><span>{t("أداة حساب محلية — لا تحتاج إلى حساب","Calcul local — sans compte")}</span></footer>
  {notice&&<div className="toast">{notice}</div>}
 </main>
}