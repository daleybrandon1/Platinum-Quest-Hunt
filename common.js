import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,doc,onSnapshot,setDoc,deleteDoc,getDoc} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {firebaseConfig} from "./firebase-config.js";
export {safeUrl,compressImage} from "./util.js?v=8";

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
