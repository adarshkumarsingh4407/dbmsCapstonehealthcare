function $(id){return document.getElementById(id);}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function getUser(){try{return JSON.parse(localStorage.getItem('user'));}catch(e){return null;}}

async function api(path, method, body){
  const res = await fetch('/api'+path,{
    method: method||'GET',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+(localStorage.getItem('token')||'')},
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(function(){return {};});
  if(res.status===401 && path.indexOf('/auth/login')!==0){localStorage.clear();location.href='/index.html';}
  if(!res.ok) throw new Error(data.error||'Kuch galat ho gaya');
  return data;
}

// Page kholte hi role check: galat role wale ko login par bhej deta hai
function guard(role){
  const u=getUser();
  if(!u||u.role!==role){location.href='/index.html';return null;}
  document.body.classList.add(role);
  $('who').textContent=u.name;
  return u;
}
async function logout(){
  try{await api('/auth/logout','POST');}catch(e){}
  localStorage.clear();location.href='/index.html';
}

function toast(msg,bad){
  const t=$('toast');t.textContent=msg;t.className='show'+(bad?' bad':'');
  clearTimeout(toast.t);toast.t=setTimeout(function(){t.className='';},3500);
}
// Action chalao, error aaye to toast me dikhao
async function run(fn,okMsg){
  try{const r=await fn();if(okMsg)toast(okMsg);return r;}
  catch(e){toast(e.message,true);}
}

function fmt(k,v){
  if(v===null||v===undefined||v==='')return '';
  if(/time$/.test(k))return String(v).slice(0,5);
  if(/amount|paid|balance|revenue|fee|cost|price/.test(k)&&!isNaN(v))return 'Rs '+Number(v).toLocaleString();
  return v;
}
function cell(k,v){
  if(k==='status'&&v)return '<span class="st st-'+esc(v)+'">'+esc(v)+'</span>';
  return esc(fmt(k,v));
}
// table('divId', rows, [[key,'Heading'],...], row => '<button ...>')
function table(id,rows,cols,actions){
  const el=$(id);
  if(!rows.length){el.innerHTML='<p class="empty">Abhi koi record nahi hai.</p>';return;}
  el.innerHTML='<div class="scroll"><table><thead><tr>'
    +cols.map(function(c){return '<th>'+c[1]+'</th>';}).join('')+(actions?'<th></th>':'')
    +'</tr></thead><tbody>'
    +rows.map(function(r){
      return '<tr>'+cols.map(function(c){return '<td>'+cell(c[0],r[c[0]])+'</td>';}).join('')
        +(actions?'<td class="act">'+actions(r)+'</td>':'')+'</tr>';
    }).join('')+'</tbody></table></div>';
}
function opts(id,rows,val,label){
  $(id).innerHTML=rows.map(function(r){
    return '<option value="'+esc(r[val])+'">'+esc(typeof label==='function'?label(r):r[label])+'</option>';
  }).join('');
}
function form(id){const o={};new FormData($(id)).forEach(function(v,k){o[k]=v;});return o;}
function today(){return new Date().toISOString().slice(0,10);}

// Sidebar tabs: <button data-tab="x"> <-> <section id="tab-x">
function tabs(){
  const btns=document.querySelectorAll('nav button[data-tab]');
  function show(n){
    btns.forEach(function(b){b.classList.toggle('on',b.dataset.tab===n);});
    document.querySelectorAll('main section').forEach(function(s){s.hidden=s.id!=='tab-'+n;});
    if(window.onTab)window.onTab(n);
  }
  btns.forEach(function(b){b.onclick=function(){show(b.dataset.tab);};});
  show(btns[0].dataset.tab);
  window.showTab=show;
}
