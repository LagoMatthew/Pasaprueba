(() => {
 const base="https://dnguxhmjfnmaegblczvd.supabase.co",key="sb_publishable_y3H-9LPt6vIL8AMoiyu89g_Bk-yIibv",root=document.getElementById('pasa-auth');if(!root)return;
 const node=(tag,t='')=>{const e=document.createElement(tag);e.textContent=t;return e;};
 const box=node('details'),head=node('summary','Cuenta y privacidad');box.className='panel';
 const info=node('p','La demostración se puede usar sin cuenta. El inicio de sesión está disponible para usuarios que ya estén confirmados en Supabase.');
 const privacy=node('p','La revisión de archivos extrae texto en el navegador. El servidor no guarda tus archivos o el texto del análisis en la base de datos. Si autorizas el análisis con IA, se envía un extracto al proveedor del modelo; no envíes datos personales, credenciales ni material confidencial. El control de abuso usa un identificador diario derivado de la conexión, no guarda la dirección IP en la tabla de PasaPrueba.');
 const f=node('form'),le=node('label','Correo'),lp=node('label','Contraseña'),mail=node('input'),pwd=node('input');
 mail.type='email';mail.required=true;mail.autocomplete='username';mail.maxLength=254;
 pwd.type='password';pwd.required=true;pwd.autocomplete='current-password';pwd.maxLength=250;
 le.append(mail);lp.append(pwd);
 const login=node('button','Iniciar sesión'),logout=node('button','Cerrar sesión'),msg=node('p');msg.setAttribute('role','status');login.type='submit';logout.type='button';logout.hidden=true;
 f.append(le,lp,login);box.append(head,info,privacy,f,logout,msg);root.append(box);
 let token='',expires=0;
 window.pasaAuth={token:()=>Date.now()<expires?token:''};
 f.addEventListener('submit',async ev=>{
  ev.preventDefault();login.disabled=true;msg.textContent='Verificando cuenta…';
  try{
   const r=await fetch(base+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({email:mail.value.trim(),password:pwd.value}),signal:AbortSignal.timeout(8000)});
   if(r.status===429)throw Error('Demasiados intentos. Intenta en unos minutos.');
   if(!r.ok)throw Error('No se pudo iniciar sesión. Revisa los datos y confirma tu correo.');
   const j=await r.json();if(!j.access_token)throw Error('No se recibió una sesión.');
   token=j.access_token;expires=Date.now()+Math.min(3600,Number(j.expires_in)||3600)*1000;
   f.hidden=true;logout.hidden=false;msg.textContent='Sesión iniciada en esta pestaña.';logout.focus();
  }catch(e){msg.textContent=e.name==='TimeoutError'?'La conexión tardó demasiado. Intenta de nuevo.':e.message;}
  finally{pwd.value='';login.disabled=false;}
 });
 logout.addEventListener('click',async()=>{const old=token;token='';expires=0;f.hidden=false;logout.hidden=true;msg.textContent='Sesión cerrada en esta pestaña.';mail.focus();
  if(old)try{await fetch(base+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+old},signal:AbortSignal.timeout(5000)});}catch{}
 });
})();