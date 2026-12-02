/* Maazi — cream theme: card layout, WhatsApp float, Cash on Delivery checkout. Load LAST (after pdp.js). */
(function(){
  const FEE=250;
  const M={black:"#141414",navy:"#1f2a4d",camel:"#b98d5e",brown:"#6b4328",cream:"#efe6d6",beige:"#d9c7a8",grey:"#9a9a9a",gray:"#9a9a9a",white:"#ffffff",olive:"#6b6b3a",maroon:"#6d1f2b"};
  const dc=c=>{const k=String(c).toLowerCase().trim();return M[k]||(window.CSS&&CSS.supports("color",k)?k:"#c9b8a0")};
  const sums=()=>{let sub=0,T=0;st.cart.forEach(l=>{const f=findV(l.vid);if(f){T+=f.p.price*l.q;sub+=(f.p.old>f.p.price?f.p.old:f.p.price)*l.q}});const del=FEE;return{sub,T,disc:sub-T,del,tot:T+del}};

  const pic=(p,k,first)=>p.imgs.length?`<img src="${esc(p.imgs[k])}" alt="${esc(p.name)}" ${first?'loading="eager" fetchpriority="high"':'loading="lazy"'} decoding="async" draggable="false">`:`<div class="ph">Photo coming soon</div>`;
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
    try{const S=sums(),lines=st.cart.map(l=>{const f=findV(l.vid);return f?f.p.name+" ("+vlabel(f.v)+") x "+l.q:""}).filter(Boolean),fd=new FormData();
      fd.append("customer_name",nm);fd.append("phone",ph);fd.append("city",ct);fd.append("address",ad);fd.append("payment_method","COD");fd.append("advance_amount","0");
      fd.append("items",JSON.stringify(st.cart.map(l=>({variant_id:String(l.vid),qty:l.q}))));
      const r=await fetch(FN,{method:"POST",headers:{apikey:KEY},body:fd});let j;
      try{j=await r.json()}catch{throw new Error("Server ka response samajh nahi aaya.")}
      if(!r.ok||!j.success)throw new Error(j.error||"Order submit nahi hua.");
      st.cart=[];saveCart();drawCart();done(j.order_number,{nm,ph,ct,ad,lines,S});load();
    }catch(e){toast(e.message||"Order submit nahi hua.");b.disabled=false;b.textContent="Place order"}
  };

  window.done=function(no,i){
    const msg="Hello Maazi, I placed order "+no+".\nName: "+i.nm+"\nPhone: "+i.ph+"\nCity: "+i.ct+"\nAddress: "+i.ad+"\nItems: "+i.lines.join(", ")+"\nTotal (Cash on Delivery): "+rs(i.S.tot);
    $("cp").innerHTML=`<button class="x" aria-label="Close">×</button><h2>Order placed</h2><p style="margin:10px 0">Your order number is <b>${esc(no)}</b>. Keep it to track your delivery.</p><div class="pay"><b>Cash on Delivery</b><p>Pay <b>${rs(i.S.tot)}</b> in cash when your parcel arrives.</p></div><a class="primary" target="_blank" rel="noopener noreferrer" href="${wa(msg)}">Send order on WhatsApp</a><button class="primary ghost" id="tr">Track this order</button>`;
    $("cp").querySelector(".x").onclick=()=>$("cov").classList.remove("show");$("tr").onclick=()=>{$("cov").classList.remove("show");track(no)};
  };

  /* texts: footer, product-page trust box */
  const ft=document.querySelector(".ftag");if(ft)ft.textContent="Cash on Delivery · Delivery PKR 250";
  const pp=document.getElementById("pp");
  if(pp)new MutationObserver(()=>{const t=pp.querySelectorAll(".trust div");
    if(t.length>2&&!/Size exchange/.test(t[2].textContent)){t[0].innerHTML="<b>Cash on Delivery</b>Across Pakistan";t[1].innerHTML="<b>Delivery in 3\u20135 working days</b>Delivery PKR 250";t[2].innerHTML="<b>Size exchange</b>Available via WhatsApp"}
  }).observe(pp,{childList:true,subtree:true});

  /* whatsapp floating button */
  const w=document.getElementById("waBtn");
  if(w&&!document.querySelector(".fab")){const a=document.createElement("a");a.className="fab";a.href=w.href;a.target="_blank";a.rel="noopener noreferrer";a.setAttribute("aria-label","WhatsApp");a.innerHTML=w.innerHTML;document.body.appendChild(a)}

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
  const L1=window.list;window.list=function(){L1();const T0=document.getElementById("title");if(T0)T0.textContent=st.cat=="All Products"?"Featured this winter":st.cat;try{if(P.length)localStorage.setItem(CK,JSON.stringify(P))}catch(e){}};

  /* hero like the reference site */
  const hero=document.querySelector(".hero");
  if(hero){hero.onclick=null;hero.innerHTML='<div class="hx"><small>WINTER COLLECTION</small><h1>Warmth, tailored for Pakistani winters</h1><div class="hb"><a class="hbtn" href="#shopTop">Order Now</a><a class="hbtn ghost" target="_blank" rel="noopener noreferrer" href="https://wa.me/923189250877?text='+encodeURIComponent("Hello Maazi, I would like to place an order.")+'">Order on WhatsApp</a></div></div><div class="hph" id="hph"></div>'}

  /* shop bar: search + sort on one row, count under the title */
  const bar=document.querySelector(".bar"),so=document.getElementById("sort"),cn=document.getElementById("count");
  if(bar){if(cn)bar.before(cn);if(so)bar.appendChild(so)}

  /* footer: Shop / Contact / Follow */
  const foot=document.querySelector("footer");let rf=null;
  const buildRf=()=>{if(!foot)return;if(!rf){rf=document.createElement("div");rf.className="rf";foot.appendChild(rf)}
    const cs=(typeof cats=="function"?cats():[]).filter(c=>c!="All Products"&&c!="Sale");
    const ig=(document.querySelector('.social a[href*="instagram"]')||{}).href||"https://www.instagram.com/winter_collection_27";
    rf.innerHTML='<h4>SHOP</h4>'+(cs.map(c=>`<a href="#shopTop" data-fc="${esc(c)}">${esc(c)}</a>`).join("")||'<a href="#shopTop">All Products</a>')+'<h4>CONTACT</h4><a target="_blank" rel="noopener noreferrer" href="https://wa.me/923189250877">+92 318 9250877</a><a href="#" data-tr>Track your order</a><h4>FOLLOW</h4><a target="_blank" rel="noopener noreferrer" href="'+esc(ig)+'">Instagram</a><p class="dl">Cash on Delivery \u00b7 Delivery PKR 250</p><p class="cp">\u00a9 2026 Winter Collection by Maazi</p>'};
  const cEl=document.getElementById("cats");if(cEl)new MutationObserver(buildRf).observe(cEl,{childList:true});buildRf();

  drawNav();list();drawCart();
})();
