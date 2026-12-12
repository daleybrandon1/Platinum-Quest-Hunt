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
  const i="g"+uid();
  return `<svg viewBox="0 0 200 270" xmlns="http://www.w3.org/2000/svg"><defs>
  <linearGradient id="${i}s" x1="0" x2="1"><stop offset="0" stop-color="#7c829f"/><stop offset=".4" stop-color="#f7f9ff"/><stop offset=".75" stop-color="#a9afc9"/><stop offset="1" stop-color="#666c8c"/></linearGradient>
  <linearGradient id="${i}d" x1="0" x2="1"><stop offset="0" stop-color="#454b6b"/><stop offset=".5" stop-color="#c9cee6"/><stop offset="1" stop-color="#7a809d"/></linearGradient>
  <radialGradient id="${i}b" cx=".5" cy=".62" r=".65"><stop offset="0" stop-color="#f2feff"/><stop offset=".3" stop-color="#8fe3ff"/><stop offset=".65" stop-color="#2f8bff"/><stop offset="1" stop-color="#1536c9"/></radialGradient>
  <filter id="${i}f" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter></defs>
  <circle cx="100" cy="78" r="66" fill="#5fd8ff" opacity=".55" filter="url(#${i}f)"/>
  <g id="${i}a"><path d="M62 160C14 128 16 62 54 16C44 64 60 112 104 156Z" fill="url(#${i}s)"/><path d="M72 172C46 154 36 122 44 92C58 128 82 148 104 160Z" fill="url(#${i}d)"/></g>
  <use href="#${i}a" transform="translate(200 0) scale(-1 1)"/>
  <path d="M80 150L100 210L120 150L110 225H90Z" fill="url(#${i}s)"/>
  <path d="M96 150L100 225L104 150Z" fill="#fff" opacity=".6"/>
  <path d="M72 226H128L142 248H58Z" fill="url(#${i}s)"/><rect x="52" y="248" width="96" height="13" rx="4" fill="url(#${i}d)"/>
  <circle cx="100" cy="78" r="56" fill="url(#${i}b)"/>
  <g fill="#fff"><circle cx="64" cy="100" r="1.3"/><circle cx="138" cy="106" r="1.5"/><circle cx="120" cy="40" r="1.2"/><circle cx="78" cy="48" r="1"/><circle cx="148" cy="70" r="1"/></g>
  <ellipse cx="84" cy="38" rx="22" ry="10" fill="#fff" opacity=".35" transform="rotate(-25 84 38)"/>
  <g fill="none" stroke="#fff" stroke-width="4.5" stroke-linejoin="round" opacity=".95"><rect x="62" y="50" width="19" height="19"/><path d="M104 69L114 49L124 69Z"/><path d="M63 78L82 97M82 78L63 97"/><circle cx="114" cy="88" r="11"/></g></svg>`;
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
    if(!u){main.hidden=true;ue.innerHTML="";gate.style.display="grid";
      gate.innerHTML=`<div><h1>Lock in your platinums</h1><p>Track every trophy. Show off every platinum.</p><button class="fill" id="login">Sign in with Google</button></div>`;
      document.getElementById("login").onclick=()=>signInWithPopup(auth,new GoogleAuthProvider()).catch(e=>alert(e.message));return}
    gate.style.display="none";main.hidden=false;
    ue.innerHTML=`${u.photoURL?`<img src="${esc(u.photoURL)}" alt="">`:""}<span>${esc(u.displayName||"")}</span><button class="ghost" id="out">Log out</button>`;
    document.getElementById("out").onclick=()=>signOut(auth);
    unsub=onSnapshot(gamesCol(u),s=>onReady(u,s.docs.map(d=>d.data())));
  });
}
