import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,doc,onSnapshot,setDoc,deleteDoc,getDoc} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {firebaseConfig} from "./firebase-config.js";

const app=initializeApp(firebaseConfig), auth=getAuth(app), db=getFirestore(app);
export const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
export const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const platinumEarned=g=>(g.trophies||[]).some(t=>t.type==="platinum"&&t.done);
export const progress=g=>{const t=g.trophies||[];return t.length?Math.round(100*t.filter(x=>x.done).length/t.length):0};
export const status=g=>platinumEarned(g)?"platinum":(g.trophies||[]).some(t=>t.done)?"progress":"new";

const gamesCol=u=>collection(db,"users",u.uid,"games");
export const saveGame=(u,g)=>setDoc(doc(db,"users",u.uid,"games",g.id),g);
export const deleteGame=(u,id)=>deleteDoc(doc(db,"users",u.uid,"games",id));
export const getGame=async(u,id)=>{const s=await getDoc(doc(db,"users",u.uid,"games",id));return s.exists()?s.data():null};

export function trophySVG(){
  const id="g"+uid();
  return `<svg viewBox="0 0 200 270" xmlns="http://www.w3.org/2000/svg"><defs>
  <linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#8d93ad"/><stop offset=".35" stop-color="#f4f6ff"/><stop offset=".7" stop-color="#aab0c8"/><stop offset="1" stop-color="#6b7190"/></linearGradient>
  <radialGradient id="${id}b" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#7fb2ff"/><stop offset=".45" stop-color="#1c4fe0"/><stop offset="1" stop-color="#071a6e"/></radialGradient></defs>
  <path d="M30 70C28 120 60 150 82 175L84 215L116 215L118 175C140 150 172 120 170 70C158 105 134 128 100 150C66 128 42 105 30 70Z" fill="url(#${id}s)"/>
  <path d="M60 165C45 150 30 150 18 140C40 142 58 148 74 168Z M140 165C155 150 170 150 182 140C160 142 142 148 126 168Z" fill="url(#${id}s)"/>
  <path d="M92 150L100 235L108 150Z" fill="#fff" opacity=".55"/>
  <path d="M78 215H122L132 245H68Z" fill="url(#${id}s)"/><rect x="60" y="245" width="80" height="12" rx="3" fill="url(#${id}s)"/>
  <circle cx="100" cy="72" r="58" fill="url(#${id}b)"/><ellipse cx="82" cy="38" rx="22" ry="11" fill="#fff" opacity=".28" transform="rotate(-25 82 38)"/>
  <g fill="none" stroke="#e8ecff" stroke-width="4.5" stroke-linejoin="round"><rect x="62" y="48" width="19" height="19"/><path d="M104 67L114 47L124 67Z"/><path d="M63 76L82 95M82 76L63 95"/><circle cx="114" cy="86" r="11"/></g></svg>`;
}

export function boot(page,onReady){
  const main=document.getElementById("app");
  document.querySelector("header.top").innerHTML=`<a class="logo" href="index.html">◈ Platinum Vault</a>
  <nav><a href="index.html" class="${page==="lib"?"on":""}">Library</a><a href="case.html" class="${page==="case"?"on":""}">Display Case</a></nav><div class="user" id="user"></div>`;
  const gate=document.createElement("div");gate.id="gate";main.before(gate);
  let unsub=null;
  onAuthStateChanged(auth,u=>{
    if(unsub){unsub();unsub=null}
    const ue=document.getElementById("user");
    if(!u){main.hidden=true;ue.innerHTML="";gate.hidden=false;
      gate.innerHTML=`<div><h1>Lock in your platinums</h1><p>Track every trophy. Show off every platinum.</p><button class="fill" id="login">Sign in with Google</button></div>`;
      document.getElementById("login").onclick=()=>signInWithPopup(auth,new GoogleAuthProvider()).catch(e=>alert(e.message));return}
    gate.hidden=true;main.hidden=false;
    ue.innerHTML=`${u.photoURL?`<img src="${esc(u.photoURL)}" alt="">`:""}<span>${esc(u.displayName||"")}</span><button class="ghost" id="out">Log out</button>`;
    document.getElementById("out").onclick=()=>signOut(auth);
    unsub=onSnapshot(gamesCol(u),s=>onReady(u,s.docs.map(d=>d.data())));
  });
}
