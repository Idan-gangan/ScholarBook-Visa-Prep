(()=>{
 const token=new URLSearchParams(location.hash.slice(1)).get('token');
 history.replaceState(null,'',location.pathname);
 const button=document.getElementById('confirm'),status=document.getElementById('status'),resend=document.getElementById('resend');
 async function account(){
  const r=await fetch('/api/me',{cache:'no-store'});
  if(r.status===401)return null;
  const data=await r.json();if(!r.ok)throw Error(data.error||'Unable to check your account. Please try again.');
  return data;
 }
 function alreadyVerified(user){
  if(!user?.emailVerified)return false;
  status.textContent='Your signed-in account is already verified. Select Continue to VisaAtlas.';
  button.hidden=true;resend.hidden=true;return true;
 }
 if(!token){button.disabled=true;status.textContent='No verification link found. Request a new email below.';}
 button.onclick=async()=>{
  button.disabled=true;status.textContent='Verifying…';
  try{
   const r=await fetch('/api/verify-email',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token})});
   const data=await r.json();
   if(!r.ok){
    if(r.status===400){
     if(alreadyVerified(await account()))return;
     status.textContent='This link has expired, was already used, or was replaced by a newer email. Request a fresh link below, or sign in if you already verified.';
     return;
    }
    throw Error(data.error||'Verification failed. Please try again.');
   }
   status.textContent='Email verified. Opening VisaAtlas…';location.replace('/?signin=1');
  }catch(e){status.textContent=e.message;button.disabled=false;}
 };
 resend.onclick=async()=>{
  resend.disabled=true;
  try{
   const user=await account();
   if(!user){status.textContent='Sign in to your VisaAtlas account, then select Resend email. You do not need to create another account.';resend.disabled=false;return;}
   if(alreadyVerified(user))return;
   const r=await fetch('/api/resend-verification',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
   const data=await r.json();if(!r.ok)throw Error(data.error||'Unable to send an email. Please try again.');
   status.textContent='New verification email sent. Open the newest email and check your spam folder. It is valid for 24 hours.';
   button.disabled=true;resend.textContent='Email sent — wait 60 seconds';
   setTimeout(()=>{resend.disabled=false;resend.textContent='Send me a new verification link';},60000);
  }catch(e){status.textContent=e.message;resend.disabled=false;}
 };
})();
