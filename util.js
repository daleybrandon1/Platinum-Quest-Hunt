// Returns the URL if it is safe to use, otherwise "". Links allow only http(s); images also allow uploaded data: images.
export function safeUrl(u,{image=false}={}){
  u=String(u||"").trim();if(!u)return "";
  if(image&&/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(u))return u;
  try{const p=new URL(u,location.href).protocol;return p==="http:"||p==="https:"?u:""}catch{return ""}
}
// Shrinks an uploaded image file and returns a JPEG data URL.
export function compressImage(file,maxDim=600,quality=.75){
  return new Promise((res,rej)=>{
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{const k=Math.min(1,maxDim/Math.max(img.width,img.height));
      const c=document.createElement("canvas");c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
      const x=c.getContext("2d");x.fillStyle="#0a0a3a";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(url);res(c.toDataURL("image/jpeg",quality))};
    img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("Could not read that image"))};
    img.src=url;
  });
}
