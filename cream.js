/* Maazi — cream theme: card layout, WhatsApp float, Cash on Delivery checkout. Load LAST (after pdp.js). */
(function(){
  const FEE=250;
  const M={black:"#141414",navy:"#1f2a4d",camel:"#b98d5e",brown:"#6b4328",cream:"#efe6d6",beige:"#d9c7a8",grey:"#9a9a9a",gray:"#9a9a9a",white:"#ffffff",olive:"#6b6b3a",maroon:"#6d1f2b"};
  const dc=c=>{const k=String(c).toLowerCase().trim();return M[k]||(window.CSS&&CSS.supports("color",k)?k:"#c9b8a0")};
  const sums=()=>{let sub=0,T=0;st.cart.forEach(l=>{const f=findV(l.vid);if(f){T+=f.p.price*l.q;sub+=(f.p.old>f.p.price?f.p.old:f.p.price)*l.q}});const del=FEE;return{sub,T,disc:sub-T,del,tot:T+del}};

  const pic=(p,k,first)=>p.imgs.length?`<img src="${esc(p.imgs[k])}" alt="${esc(p.name)}" ${first?'loading="eager" fetchpriority="high"':'loading="lazy"'} decoding="async" draggable="false">`:`<div class="ph">Photo coming soon</div>`;
  /* description: turn emoji into real line icons */
  const SV={crown:'<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',sparkle:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',jacket:'<path d="M8 4l-5 3 1 6 3-.5V20h10v-7.5l3 .5 1-6-5-3c-.5 1.5-2 2.5-4 2.5S8.5 5.5 8 4z"/>',palette:'<path d="M12 3a9 9 0 100 18c1.5 0 2-1 1.5-2s0-2 1.5-2h2a3 3 0 003-3c0-5-4-11-8-11z"/><circle cx="8" cy="11" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="10" r="1"/>',snow:'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',yarn:'<circle cx="12" cy="12" r="8"/><path d="M5 9c4 2 10 2 14 0M5 15c4-2 10-2 14 0M9 4.5c2 4 2 11 0 15"/>',tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',truck:'<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',phone:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',check:'<path d="M5 12l5 5 9-10"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'};
  const EM={"1f451":"crown","1f3f0":"crown","2728":"sparkle","1f9e5":"jacket","1f455":"jacket","1f3a8":"palette","2744":"snow","1f9f6":"yarn","1f4b0":"tag","1f3f7":"tag","1f4b5":"tag","1f69a":"truck","1f4e6":"truck","1f4f2":"phone","1f4f1":"phone","260e":"phone","1f4de":"phone","2705":"check","2714":"check","2b50":"star","1f31f":"star"};
  const icons=root=>root.querySelectorAll("details:not(.rvd) p").forEach(p=>{
    if(p.dataset.ei)return;p.dataset.ei="1";
    const re=/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/gu,t=p.textContent;
    if(!re.test(t))return;
    p.innerHTML=esc(t).replace(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/gu,m=>{const n=EM[m.codePointAt(0).toString(16)];return n?'<svg class="ei" viewBox="0 0 24 24" aria-hidden="true">'+SV[n]+'</svg>':""})});

  /* product card */
  window.card=function(p){
    const n=Math.max(1,p.imgs.length),i=Math.min(st.pos[p.id]||0,n-1),s=stockOf(p),
      d=p.old>p.price?Math.round(100-p.price/p.old*100):0,
      tag=s<=0?'<span class="badge w">SOLD OUT</span>':s<=4?`<span class="badge w">ONLY ${s} LEFT</span>`:d?`<span class="badge">-${d}%</span>`:"",
      cols=[...new Set(p.v.map(v=>v.color).filter(Boolean))];
    return `<article class="card"><div class="slider" data-sl="${esc(p.id)}" data-n="${n}"><div class="slides" style="transform:translateX(-${i*100}%)">${Array.from({length:n},(_,k)=>`<div class="slide" data-o="${esc(p.id)}">${pic(p,k,k==0&&P.indexOf(p)<6)}</div>`).join("")}</div>${tag}${n>1?`<div class="dots">${Array.from({length:n},(_,k)=>`<i class="${k==i?"on":""}" data-d="${esc(p.id)}:${k}"></i>`).join("")}</div>`:""}</div>
    <div class="meta" data-o="${esc(p.id)}"><div><div class="ct">${esc(p.cat)}</div><div class="pn">${esc(p.name)}</div></div><div class="price">${rs(p.price)}${p.old>p.price?`<s>${rs(p.old)}</s>`:""}</div></div>
    <div class="cdots">${cols.map(c=>`<i style="background:${dc(c)}"></i>`).join("")}</div></article>`;
  };

  /* cart drawer: Cash on Delivery */
  window.drawCart=function(){
    $("cc").textContent=st.cart.reduce((t,l)=>t+l.q,0);const S=sums();
    $("cart").innerHTML=`<button class="x" id="cx" aria-label="Close cart">×</button><h2 style="margin-bottom:8px">Your cart</h2>`+(st.cart.length?st.cart.map((l,k)=>{const f=findV(l.vid);return `<div class="line"><div class="th">${art(f.p,0)}</div><div style="flex:1"><div>${esc(f.p.name)}</div><small style="color:var(--mut)">${esc(vlabel(f.v))} · ${rs(f.p.price)}</small></div><div class="q"><button data-q="${k}:-1" aria-label="Less">−</button> ${l.q} <button data-q="${k}:1" aria-label="More">+</button></div></div>`}).join("")+`<p style="margin-top:16px;display:flex;justify-content:space-between"><span>Items total</span><b>${rs(S.T)}</b></p><p class="note">Cash on Delivery · Delivery ${rs(S.del)}</p><button class="primary" id="co">Checkout</button>`:`<p style="color:var(--mut)">Your cart is empty. Pick a product and size to start.</p>`);
    $("cx").onclick=()=>showCart(false);if($("co"))$("co").onclick=()=>{showCart(false);checkout()};
  };

  /* checkout */
  window.checkout=function(){const S=sums();
    $("cp").innerHTML=`<button class="x" aria-label="Close">×</button><h2 style="margin-bottom:12px">Checkout</h2>
    <div class="f"><label>Full name</label><input type="text" id="nm" maxlength="100"></div><div class="f"><label>Phone / WhatsApp</label><input type="tel" id="ph" maxlength="25" placeholder="03XX XXXXXXX"></div>
    <div class="f"><label>City</label><input type="text" id="ct" maxlength="100"></div><div class="f"><label>Delivery address</label><textarea id="ad" rows="2" maxlength="1000"></textarea></div>
    <div class="pay"><b>Cash on Delivery</b><p style="color:var(--mut)">Pay in cash when your parcel arrives.</p></div>
    <p class="sum"><span>Subtotal</span><b>${rs(S.sub)}</b></p>${S.disc?`<p class="sum"><span>Discount</span><b>-${rs(S.disc)}</b></p>`:""}<p class="sum"><span>Delivery</span><b>${rs(S.del)}</b></p><p class="sum" style="font-size:16px;border-top:1px solid var(--line);padding-top:10px"><span>Total</span><b>${rs(S.tot)}</b></p>
    <button class="primary" id="place">Place order</button>`;
    $("cp").querySelector(".x").onclick=()=>$("cov").classList.remove("show");$("place").onclick=place;$("cov").classList.add("show");
  };

  /* place order (no advance, COD) */
  window.place=async function(){const v=id=>$(id).value.trim(),nm=v("nm"),ph=v("ph"),ct=v("ct"),ad=v("ad");
    if(!st.cart.length)return toast("Your cart is empty");
    if(!nm||!ph||!ct||!ad)return toast("Fill in all delivery details");
    const b=$("place");b.disabled=true;b.textContent="Please wait...";
    try{const S=sums(),items=st.cart.map(l=>{const f=findV(l.vid);return f?{name:f.p.name,v:vlabel(f.v),q:l.q,price:f.p.price,img:(f.p.imgs&&f.p.imgs[0])||""}:null}).filter(Boolean),fd=new FormData();
      fd.append("customer_name",nm);fd.append("phone",ph);fd.append("city",ct);fd.append("address",ad);fd.append("payment_method","COD");fd.append("advance_amount","0");
      fd.append("items",JSON.stringify(st.cart.map(l=>({variant_id:String(l.vid),qty:l.q}))));
      const r=await fetch(FN,{method:"POST",headers:{apikey:KEY},body:fd});let j;
      try{j=await r.json()}catch{throw new Error("Server ka response samajh nahi aaya.")}
      if(!r.ok||!j.success)throw new Error(j.error||"Order submit nahi hua.");
      st.cart=[];saveCart();drawCart();done(j.order_number,{nm,ph,ct,ad,items,S});load();
    }catch(e){toast(e.message||"Order submit nahi hua.");b.disabled=false;b.textContent="Place order"}
  };

  window.done=function(no,i){
    const msg=["Hello Maazi, I placed order "+no+".","Name: "+i.nm,"Phone: "+i.ph,"City: "+i.ct,"Address: "+i.ad,"","Items:"].concat(i.items.map((x,n)=>(n+1)+") "+x.name+" - "+x.v+" x "+x.q+" - "+rs(x.price*x.q)+(x.img?"\nPhoto: "+x.img:"")),["","Items total: "+rs(i.S.T),"Delivery: "+rs(i.S.del),"Total (Cash on Delivery): "+rs(i.S.tot)]).join("\n");
    $("cp").innerHTML=`<button class="x" aria-label="Close">×</button><h2>Order placed</h2><p style="margin:10px 0">Your order number is <b>${esc(no)}</b>. Keep it to track your delivery.</p><div class="pay"><b>Cash on Delivery</b><p>Pay <b>${rs(i.S.tot)}</b> in cash when your parcel arrives.</p></div><a class="primary" target="_blank" rel="noopener noreferrer" href="${wa(msg)}">Send order on WhatsApp</a><button class="primary ghost" id="tr">Track this order</button>`;
    $("cp").querySelector(".x").onclick=()=>$("cov").classList.remove("show");$("tr").onclick=()=>{$("cov").classList.remove("show");track(no)};
  };

  /* texts: footer, product-page trust box */
  const ft=document.querySelector(".ftag");if(ft)ft.textContent="Cash on Delivery · Delivery PKR 250";
  const pp=document.getElementById("pp");
  if(pp)new MutationObserver(()=>{icons(pp);const t=pp.querySelectorAll(".trust div");
    if(t.length>2&&!/Size exchange/.test(t[2].textContent)){t[0].innerHTML="<b>Cash on Delivery across Pakistan</b>";t[1].innerHTML="<b>Delivery in 3\u20135 working days</b>";t[2].innerHTML="<b>Size exchange available via WhatsApp</b>"}
  }).observe(pp,{childList:true,subtree:true});

  /* whatsapp floating button */
  const w=document.getElementById("waBtn");
  if(w&&!document.querySelector(".fab")){const a=document.createElement("a");a.className="fab";a.href="https://wa.me/923189250877?text="+encodeURIComponent("Assalam o Alaikum! I have a question about Winter Collection by Maazi.");a.target="_blank";a.rel="noopener noreferrer";a.setAttribute("aria-label","WhatsApp");a.innerHTML=w.innerHTML;document.body.appendChild(a)}

  /* texts left over from the old advance design (sections.js) */
  const fixStats=()=>{const s=document.getElementById("stt");if(!s||!/ADVANCE ONLY/.test(s.textContent))return;
    [...s.children].forEach(d=>{if(/ADVANCE ONLY/.test(d.textContent))d.innerHTML="<b>COD</b><span>CASH ON DELIVERY</span>"})};
  const sEl=document.getElementById("stt");if(sEl)new MutationObserver(fixStats).observe(sEl,{childList:true});fixStats();
  const ez=[...document.querySelectorAll("#why .wy div")].find(d=>/Easy Payment/.test(d.textContent));
  if(ez){const h=ez.querySelector("h3"),q=ez.querySelector("p");if(h)h.textContent="Cash on Delivery";if(q)q.textContent="Pay in cash when your parcel arrives."}

  /* header search icon (like the reference site) */
  const cb=document.getElementById("cartBtn");
  if(cb&&!document.getElementById("srchBtn")){const b=document.createElement("button");b.className="ic";b.id="srchBtn";b.setAttribute("aria-label","Search");
    b.innerHTML='<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/></svg>';
    b.onclick=()=>{const t=document.getElementById("shopTop");if(t)t.scrollIntoView({behavior:"smooth"});setTimeout(()=>{const q=document.getElementById("sq");if(q)q.focus()},350)};cb.before(b)}

  /* faster repeat visits: show last known products at once, refresh in background */
  const CK="maazi_products_v1";
  try{const c=JSON.parse(localStorage.getItem(CK)||"null");
    if(Array.isArray(c)&&c.length&&!P.length){P=c;st.max=Math.max(1000,Math.ceil(Math.max(0,...P.map(x=>x.price))/250)*250);st.price=st.max;
      const r=$("price");r.min=0;r.max=st.max;r.step=250;r.value=st.price;$("pv").textContent=st.price}}catch(e){}
  const L1=window.list;window.list=function(){L1();const eb=document.getElementById("eb");if(eb)eb.style.display=st.cat=="All Products"?"":"none";extras();const T0=document.getElementById("title");if(T0)T0.textContent=st.cat=="All Products"?"Featured this winter":st.cat;try{if(P.length)localStorage.setItem(CK,JSON.stringify(P))}catch(e){}};

  /* hero like the reference site */
  const hero=document.querySelector(".hero");
  if(hero){hero.onclick=null;hero.innerHTML='<div class="hx"><small>Winter 2026</small><h1>Warmth, tailored for Pakistani winters</h1><p>Puffers, wool coats, knits and shawls in black, white and beige \u2014 made to layer from Lahore mornings to Murree nights.</p><div class="hb"><a class="hbtn" href="#shopTop">Order Now \u2192</a><a class="hbtn ghost" target="_blank" rel="noopener noreferrer" href="https://wa.me/923189250877?text='+encodeURIComponent("Assalam o Alaikum! I would like to place an order.")+'">Order on WhatsApp</a></div></div><div class="hph" id="hph"></div>'}

  /* shop bar: search + sort on one row, count under the title */
  const bar=document.querySelector(".bar"),so=document.getElementById("sort"),cn=document.getElementById("count");
  if(bar){if(cn)bar.before(cn);if(so)bar.appendChild(so)}

  /* footer: Shop / Contact / Follow */
  const foot=document.querySelector("footer");let rf=null;
  const buildRf=()=>{if(!foot)return;if(!rf){rf=document.createElement("div");rf.className="rf";foot.appendChild(rf)}
    const cs=(typeof cats=="function"?cats():[]).filter(c=>c!="All Products"&&c!="Sale");
    const ig=(document.querySelector('.social a[href*="instagram"]')||{}).href||"https://www.instagram.com/winter_collection_27";
    rf.innerHTML='<div class="rg"><div><div class="rb">Winter Collection by Maazi</div><p class="fd">Premium winter wear delivered across Pakistan. Cash on Delivery on every order.</p></div><div><h4>SHOP</h4>'+(cs.map(c=>`<a href="#shopTop" data-fc="${esc(c)}">${esc(c)}</a>`).join("")||'<a href="#shopTop">All Products</a>')+'</div><div><h4>CONTACT</h4><a target="_blank" rel="noopener noreferrer" href="https://wa.me/923189250877"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/></svg>+92 318 9250877</a><a href="#" data-tr><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/></svg>Track your order</a></div><div><h4>FOLLOW</h4><div class="rs"><a target="_blank" rel="noopener noreferrer" aria-label="Instagram" href="'+esc(ig)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/></svg></a><a target="_blank" rel="noopener noreferrer" aria-label="TikTok" href="https://www.tiktok.com/@winter_collection_27"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4v10.5a3.5 3.5 0 11-3.5-3.5M14 4c.3 2.3 1.8 3.8 4 4"/></svg></a></div><p class="dl">Delivery: PKR 250</p></div></div><p class="cp">\u00a9 2026 Winter Collection by Maazi</p>'};
  const buildTn=()=>{const tn=document.querySelector(".tn");if(!tn)return;const cs=(typeof cats=="function"?cats():[]).filter(c=>c!="All Products"&&c!="Sale");
    tn.innerHTML='<a href="#shopTop" data-fc="All Products">Shop all</a>'+cs.slice(0,4).map(c=>`<a href="#shopTop" data-fc="${esc(c)}">${esc(c)}</a>`).join("")};
  const cEl=document.getElementById("cats");if(cEl)new MutationObserver(()=>{buildRf();buildTn()}).observe(cEl,{childList:true});buildRf();buildTn();

  /* sections like the reference site: category row first, then sale, new arrivals, best sellers, limited stock, trust strip */
  const sd=document.getElementById("side");if(sd&&hero)hero.before(sd);
  const ttl=document.getElementById("title");
  if(ttl&&!document.getElementById("eb")){const e=document.createElement("small");e.id="eb";e.className="eb";e.textContent="Curated";ttl.before(e)}
  const exd=document.createElement("div");exd.id="extras";
  const saleEl=document.getElementById("sale");if(saleEl)saleEl.after(exd);else if(foot)foot.before(exd);
  const tr=document.createElement("section");tr.id="trust";tr.className="tr";
  tr.innerHTML='<div><b><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/></svg>Cash on Delivery</b><p>Pay when your order arrives.</p></div><div><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/></svg>Nationwide delivery</b><p>Delivery PKR 250 across Pakistan.</p></div><div><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 11-3-6.2"/><path d="M20 4v5h-5"/></svg>Easy exchange</b><p>Size not right? Message us on WhatsApp.</p></div>';
  exd.after(tr);
  const mkSec=(id,eb,t,l,note)=>l.length?`<section class="sx hs" id="${id}"><div class="shd"><div><small>${eb}</small><h2>${t}</h2></div><a href="#shopTop" data-fc="All Products">View all \u2192</a></div>${note?`<p class="hn">${note}</p>`:""}<div class="grid">${l.map(card).join("")}</div></section>`:"";
  const extras=()=>{
    if(typeof P=="undefined"||!P.length)return;
    const ni=P.slice(0,3),bs=P.slice(-3).reverse(),ls=P.filter(p=>{const n=stockOf(p);return n>0&&n<=4}).slice(0,4);
    exd.innerHTML=mkSec("newin","Just in","New arrivals",ni)+mkSec("best","Customer favourites","Best sellers",bs)+mkSec("lim","Hurry","Limited stock \u2014 almost gone",ls,"These pieces have only a few sizes left.");
    const sale=document.getElementById("sale"),sp=P.filter(p=>p.old>p.price);
    if(sale&&sp.length){const m=Math.round(Math.max(...sp.map(p=>(p.old-p.price)/p.old*100))),im=sp.filter(p=>p.imgs.length).slice(0,2),sb=sale.querySelector(".sb");
      if(sb)sb.innerHTML='<div class="sbt"><small>SPECIAL OFFER</small><h2>Season Sale \u2014 up to '+m+'% off</h2><p>Selected jackets and coats at winter-launch prices while stock lasts.</p><a href="#shopTop" data-fc="Sale">Shop the sale</a></div>'+(im.length?'<div class="sbi">'+im.map(p=>'<button type="button" data-o="'+esc(p.id)+'"><img src="'+esc(p.imgs[0])+'" alt="'+esc(p.name)+'" loading="lazy" decoding="async"></button>').join("")+'</div>':"")}
  };

  drawNav();list();drawCart();
})();
