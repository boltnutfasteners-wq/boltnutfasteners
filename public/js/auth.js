/* Show / hide password toggle */
function togglePass(btn){
  const inp = btn.parentElement.querySelector('input');
  if(inp.type === 'password'){ inp.type='text'; btn.textContent='🙈'; }
  else { inp.type='password'; btn.textContent='👁'; }
}

/* Signup */
function bindSignup(){
  const f = document.getElementById('signup-form');
  if(!f) return;
  f.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const msg = document.getElementById('auth-msg');
    const data = {
      name: f.name.value.trim(),
      mobile: f.mobile.value.trim(),
      password: f.password.value
    };
    try{
      const r = await fetch('/api/signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
      const j = await r.json();
      if(!r.ok) throw new Error(j.error||'Signup failed');
      Auth.set({name:data.name, mobile:data.mobile});
      Auth.grantProductAccess();
      msg.className='msg ok'; msg.textContent='Account created! Redirecting…';
      setTimeout(()=>location.href='store.html',900);
    }catch(err){ msg.className='msg err'; msg.textContent=err.message; }
  });
}

/* Login */
function bindLogin(){
  const f = document.getElementById('login-form');
  if(!f) return;
  f.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const msg = document.getElementById('auth-msg');
    const data = { mobile: f.mobile.value.trim(), password: f.password.value };
    try{
      const r = await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
      const j = await r.json();
      if(!r.ok) throw new Error(j.error||'Login failed');
      Auth.set({name:j.name, mobile:data.mobile});
      Auth.grantProductAccess();
      msg.className='msg ok'; msg.textContent='Welcome back! Redirecting…';
      setTimeout(()=>location.href='store.html',800);
    }catch(err){ msg.className='msg err'; msg.textContent=err.message; }
  });
}

document.addEventListener('DOMContentLoaded', ()=>{ bindSignup(); bindLogin(); });
