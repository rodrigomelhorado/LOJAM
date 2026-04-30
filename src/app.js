const $ = (s) => document.querySelector(s);
const STORAGE_KEYS = { products:'ar_products', cart:'ar_cart', customers:'ar_customers', sales:'ar_sales', visits:'ar_visits', views:'ar_views', pageHits:'ar_page_hits' };
const defaultProducts=[
{id:crypto.randomUUID(),name:'Whey Premium 900g',price:139.9,category:'whey',image:'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=800&q=60',description:'Alta concentração proteica.'},
{id:crypto.randomUUID(),name:'Creatina Monohidratada 300g',price:79.9,category:'creatina',image:'https://images.unsplash.com/photo-1622543925917-763c34d1a86e?auto=format&fit=crop&w=800&q=60',description:'Força e desempenho.'},
{id:crypto.randomUUID(),name:'Pré-treino Nitro Blast',price:99.9,category:'pretreino',image:'https://images.unsplash.com/photo-1579758629938-03607ccdbaba?auto=format&fit=crop&w=800&q=60',description:'Energia explosiva.'},
];
const get=(k,f)=>JSON.parse(localStorage.getItem(k)||JSON.stringify(f)); const set=(k,v)=>localStorage.setItem(k,JSON.stringify(v)); const money=(n)=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const today = () => new Date().toISOString().slice(0,10);
function init(){ if(!localStorage.getItem(STORAGE_KEYS.products)) set(STORAGE_KEYS.products,defaultProducts); set(STORAGE_KEYS.visits,get(STORAGE_KEYS.visits,0)+1); trackPage('home'); renderProducts(); renderCart(); renderAdminProducts(); renderDashboard(); setInterval(renderDashboard,5000); }

function trackPage(page){ const p=get(STORAGE_KEYS.pageHits,{}); p[page]=(p[page]||0)+1; set(STORAGE_KEYS.pageHits,p); }
window.addEventListener('hashchange',()=>trackPage((location.hash||'#home').replace('#','')));

function renderProducts(){ const q=$('#search').value.toLowerCase(),f=$('#category-filter').value; const prods=get(STORAGE_KEYS.products,defaultProducts).filter(p=>p.name.toLowerCase().includes(q)).filter(p=>f==='all'||p.category===f); $('#product-grid').innerHTML=prods.map(p=>`<article class="product"><img src="${p.image}" alt="${p.name}"/><div class="content"><strong>${p.name}</strong><small>${p.description}</small><span>${money(p.price)}</span><button class="btn" onclick="viewProduct('${p.id}')">Ver detalhes</button><button class="btn btn-outline" onclick="addToCart('${p.id}')">Adicionar</button></div></article>`).join(''); }
function viewProduct(id){ const v=get(STORAGE_KEYS.views,{}); v[id]=(v[id]||0)+1; set(STORAGE_KEYS.views,v); addToCart(id); }
window.viewProduct=viewProduct;
function addToCart(id){ const c=get(STORAGE_KEYS.cart,[]); c.push(id); set(STORAGE_KEYS.cart,c); renderCart(); }
window.addToCart=addToCart;
function renderCart(){ const ps=get(STORAGE_KEYS.products,defaultProducts),c=get(STORAGE_KEYS.cart,[]); $('#cart-count').textContent=c.length; const g=c.reduce((a,id)=>(a[id]=(a[id]||0)+1,a),{}); let t=0; $('#cart-items').innerHTML=Object.entries(g).map(([id,q])=>{const p=ps.find(x=>x.id===id); if(!p) return ''; t+=p.price*q; return `<div class="row"><span>${p.name} x${q}</span><span>${money(p.price*q)}</span></div>`}).join('')||'<p>Carrinho vazio.</p>'; $('#cart-total').textContent=money(t); }
function renderAdminProducts(){ $('#admin-products').innerHTML=get(STORAGE_KEYS.products,defaultProducts).map(p=>`<div class="row"><span>${p.name}</span><button class="btn btn-outline" onclick="removeProduct('${p.id}')">Remover</button></div>`).join(''); }
function removeProduct(id){ set(STORAGE_KEYS.products,get(STORAGE_KEYS.products,defaultProducts).filter(p=>p.id!==id)); renderProducts(); renderAdminProducts(); }
window.removeProduct=removeProduct;

$('#search').addEventListener('input',renderProducts); $('#category-filter').addEventListener('change',renderProducts);
$('#customer-register').addEventListener('submit',(e)=>{e.preventDefault(); const cs=get(STORAGE_KEYS.customers,[]); cs.push(Object.fromEntries(new FormData(e.target).entries())); set(STORAGE_KEYS.customers,cs); alert('Cadastro realizado!'); e.target.reset();});
$('#customer-login').addEventListener('submit',(e)=>{e.preventDefault(); const f=Object.fromEntries(new FormData(e.target).entries()); alert(get(STORAGE_KEYS.customers,[]).some(c=>c.email===f.email&&c.password===f.password)?'Login realizado.':'Credenciais inválidas.');});
$('#admin-login').addEventListener('submit',(e)=>{e.preventDefault(); const d=Object.fromEntries(new FormData(e.target).entries()); if(d.user==='admin'&&d.password==='ar2026'){ $('#admin').classList.remove('hidden'); alert('Admin autenticado.');} else alert('Login admin inválido.');});
$('#product-form').addEventListener('submit',(e)=>{e.preventDefault(); const d=Object.fromEntries(new FormData(e.target).entries()); const p=get(STORAGE_KEYS.products,defaultProducts); p.push({id:crypto.randomUUID(),...d,price:Number(d.price)}); set(STORAGE_KEYS.products,p); renderProducts(); renderAdminProducts(); e.target.reset();});

function mask(v,t){const n=v.replace(/\D/g,''); if(t==='cpf') return n.slice(0,11).replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d{1,2})$/,'$1-$2'); if(t==='phone') return n.slice(0,11).replace(/(\d{2})(\d)/,'($1) $2').replace(/(\d{5})(\d{1,4})$/,'$1-$2'); if(t==='cep') return n.slice(0,8).replace(/(\d{5})(\d)/,'$1-$2'); return v;}
['cpf','phone','cep'].forEach(id=>{const el=document.getElementById(id); if(el) el.addEventListener('input',e=>e.target.value=mask(e.target.value,id==='phone'?'phone':id));});
$('#cep').addEventListener('blur', async ()=>{ const cep=$('#cep').value.replace(/\D/g,''); if(cep.length!==8) return; try{ const r=await fetch(`https://viacep.com.br/ws/${cep}/json/`); const d=await r.json(); if(!d.erro){ $('#street').value=d.logradouro||''; $('#district').value=d.bairro||''; $('#city').value=d.localidade||''; $('#state').value=d.uf||''; } }catch(e){} });
$('#checkout-form').addEventListener('submit',(e)=>{e.preventDefault(); const f=Object.fromEntries(new FormData(e.target).entries()); if(!/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(f.cpf)){alert('CPF inválido.'); return;} if(!/^\(\d{2}\) \d{5}-\d{4}$/.test(f.phone)){alert('Telefone inválido.'); return;} if(!/^\d{5}-\d{3}$/.test(f.cep)){alert('CEP inválido.'); return;} const total=$('#cart-total').textContent; const cart=get(STORAGE_KEYS.cart,[]); const sales=get(STORAGE_KEYS.sales,[]); const orderId='AR'+Date.now(); sales.push({date:new Date().toISOString(), day:today(), total:Number(String(total).replace(/[^\d,]/g,'').replace(',', '.'))||0, items:cart, customer:f, orderId}); set(STORAGE_KEYS.sales,sales); set(STORAGE_KEYS.cart,[]); renderCart(); renderDashboard(); $('#confirmation').classList.remove('hidden'); $('#order-number').textContent=`Pedido #${orderId}`; $('#order-summary').innerHTML=`<p>Total: <strong>${total}</strong></p><p>Itens: ${cart.length}</p><p>Fique atento ao e-mail para finalizar o pagamento.</p>`; window.location.href=`mailto:aelsonsousa07@gmail.com?subject=Novo Pedido ${orderId}&body=${encodeURIComponent(`Novo pedido ${orderId}\nCliente: ${f.name}\nCPF: ${f.cpf}\nTelefone: ${f.phone}\nTotal: ${total}\nVocê receberá um e-mail com as formas de pagamento.`)}`; e.target.reset(); location.hash='#confirmation';});

document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b)); $('#tab-dashboard').classList.toggle('hidden',b.dataset.tab!=='dashboard'); $('#tab-produtos').classList.toggle('hidden',b.dataset.tab!=='produtos');}));
$('#chart-range').addEventListener('change',renderDashboard);

function renderDashboard(){ const sales=get(STORAGE_KEYS.sales,[]), visits=get(STORAGE_KEYS.visits,0), views=get(STORAGE_KEYS.views,{}), pages=get(STORAGE_KEYS.pageHits,{}), products=get(STORAGE_KEYS.products,defaultProducts);
 const revenue=sales.reduce((a,s)=>a+s.total,0), orders=sales.length, byDay={}; sales.forEach(s=>byDay[s.day]=(byDay[s.day]||0)+s.total);
 const todayRev=byDay[today()]||0, conversion=visits?((orders/visits)*100):0;
 const soldCount={}; sales.forEach(s=>s.items.forEach(id=>soldCount[id]=(soldCount[id]||0)+1));
 const topSoldId=Object.entries(soldCount).sort((a,b)=>b[1]-a[1])[0]?.[0]; const topViewedId=Object.entries(views).sort((a,b)=>b[1]-a[1])[0]?.[0];
 const findName=(id)=>products.find(p=>p.id===id)?.name||'-';
 $('#metric-sales').textContent=money(revenue); $('#metric-sales-count').textContent=String(orders); $('#orders-count').textContent=String(orders); $('#metric-visits').textContent=String(visits); $('#sales-today').textContent=money(todayRev); $('#metric-conversion').textContent=`${conversion.toFixed(1)}%`; $('#top-seller').textContent=findName(topSoldId); $('#top-viewed').textContent=findName(topViewedId);
 $('#top-pages').textContent=Object.entries(pages).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>`${k} (${v})`).join(' · ')||'-';
 $('#best-sellers').innerHTML=Object.entries(soldCount).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([id,q])=>`<div class="row"><span>${findName(id)}</span><strong>${q} vendas</strong></div>`).join('')||'<p>Sem vendas ainda.</p>';
 drawChart(sales,$('#chart-range').value);
}
function drawChart(sales,range){ const agg={}; sales.forEach(s=>{const d=new Date(s.date); const key=range==='day'?d.toISOString().slice(0,10):range==='week'?`${d.getUTCFullYear()}-S${Math.ceil((d.getUTCDate())/7)}`:`${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,'0')}`; agg[key]=(agg[key]||0)+s.total;}); const labels=Object.keys(agg).sort(); const vals=labels.map(k=>agg[k]); const c=$('#sales-chart'),ctx=c.getContext('2d'); ctx.clearRect(0,0,c.width,c.height); ctx.strokeStyle='#dc1f26'; ctx.lineWidth=3; ctx.beginPath(); const max=Math.max(...vals,1); vals.forEach((v,i)=>{const x=(i/Math.max(vals.length-1,1))*(c.width-40)+20; const y=c.height-((v/max)*(c.height-40)+20); if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y);}); ctx.stroke(); }
init();
