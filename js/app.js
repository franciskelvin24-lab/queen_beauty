import { seedProducts, seedOrders, seedPromotions, categories } from "./data.js";

const store = {
  get(key, fallback){ try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } },
  set(key,value){ localStorage.setItem(key,JSON.stringify(value)) }
};
const products = store.get("ql_products",seedProducts);
const app = document.querySelector("#app");
let cart = store.get("ql_cart",[]);
let wishlist = store.get("ql_wishlist",[]);

const money = n => `₦${Number(n).toLocaleString("en-NG")}`;
const route = () => location.hash.slice(1) || "home";
const toast = message => { const el=document.querySelector("#toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2200) };
function saveCart(){ store.set("ql_cart",cart); updateCounts() }
function saveWishlist(){ store.set("ql_wishlist",wishlist); updateCounts() }
function updateCounts(){
  document.querySelector("#cart-count").textContent=cart.reduce((n,i)=>n+i.quantity,0);
  document.querySelector("#wishlist-count").textContent=wishlist.length;
}
function addToCart(product,variantName,quantity=1){
  if(!product.variants?.length) return;
  const variant=product.variants.find(v=>v.name===variantName)||product.variants[0];
  if(variant.stock < quantity){ toast("This variant is currently unavailable"); return }
  const key=`${product.id}:${variant.name}`;
  const item=cart.find(i=>i.key===key);
  if(item) item.quantity=Math.min(item.quantity+quantity,variant.stock);
  else cart.push({key,id:product.id,name:product.name,image:product.image,variant:variant.name,price:variant.price,quantity,stock:variant.stock});
  saveCart(); toast(`${product.name} added to bag`);
}
function productCard(p){
  const loved=wishlist.includes(p.id);
  return `<article class="product-card">
    <div class="product-media"><a href="#product/${p.id}"><img src="${p.image}" alt="${p.name}"></a><button class="wish-btn ${loved?"active":""}" data-wish="${p.id}" aria-label="Add ${p.name} to wishlist">${loved?"♥":"♡"}</button></div>
    <div class="product-info"><div class="product-brand">${p.brand}</div><a href="#product/${p.id}"><h3 class="product-name">${p.name}</h3></a><div class="product-price">${money(p.variants?.[0]?.price||p.price)}</div><div class="availability">${p.stock>0?"In stock":"Currently unavailable"}</div><div class="product-actions"><button class="btn btn-outline" data-view="${p.id}">View</button><button class="btn" data-add="${p.id}" ${p.stock<1?"disabled":""}>Add to bag</button></div></div>
  </article>`;
}
function renderHome(){
  app.innerHTML=`<section class="hero"><div class="hero-copy"><div class="eyebrow">The new beauty edit</div><h1>YOUR BEAUTY.<br>YOUR RULES.</h1><p>Discover beauty that celebrates you.</p><div class="hero-actions"><a class="btn" href="#shop">Shop the edit</a><a class="btn btn-outline" href="#category/Makeup">Explore makeup</a></div></div><div class="hero-image" role="img" aria-label="Premium beauty products"></div></section>
  <section class="section"><div class="section-head"><h2>Shop by Category</h2><a class="text-link" href="#shop">View all</a></div><div class="categories">${categories.map(c=>`<a class="category-card" href="#category/${encodeURIComponent(c.name)}"><img src="${c.image}" alt="${c.name}"><span>${c.name}</span></a>`).join("")}</div></section>
  <section class="section"><div class="section-head"><h2>Bestsellers</h2><a class="text-link" href="#shop">Shop bestsellers</a></div><div class="product-grid">${products.filter(p=>p.bestseller).slice(0,4).map(productCard).join("")}</div></section>
  <section class="campaign"><div class="campaign-copy"><div class="eyebrow">The summer edit</div><h2>A fresh kind of radiance</h2><p>Skin that glows. Lips that speak. Beauty at every angle.</p><a class="btn" href="#category/Makeup">Discover the collection</a></div></section>
  <section class="section"><div class="section-head"><h2>New Arrivals</h2><a class="text-link" href="#shop">Explore new in</a></div><div class="product-grid">${products.filter(p=>p.newArrival).slice(0,4).map(productCard).join("")}</div></section>
  <section class="section"><div class="section-head"><h2>The Lové Look</h2><span class="text-link">#QueenLoveBeauty</span></div><div class="love-grid">${["https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=700&q=80","https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=700&q=80"].map(src=>`<img src="${src}" alt="QUEEN LOVÉ beauty inspiration">`).join("")}</div></section>`;
}
function renderShop(filter=""){
  const routeName=route();
  let category="";
  if(routeName.startsWith("category/")) category=decodeURIComponent(routeName.split("/")[1]);
  const title=category||filter||"Shop All";
  app.innerHTML=`<section class="section shop-page"><div class="breadcrumbs">Home / ${title}</div><div class="section-head"><h2>${title}</h2><span>${products.length} products</span></div>
  <div class="shop-toolbar"><input id="shop-search" type="search" placeholder="Search products" value="${filter}"><select id="category-filter"><option value="">All categories</option>${categories.map(c=>`<option ${c.name===category?"selected":""}>${c.name}</option>`).join("")}</select><select id="brand-filter"><option value="">All brands</option>${[...new Set(products.map(p=>p.brand))].map(b=>`<option>${b}</option>`).join("")}</select><select id="sort-filter"><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="new">Newest</option></select></div><div class="product-grid" id="shop-grid"></div></section>`;
  const grid=document.querySelector("#shop-grid");
  function apply(){
    const q=document.querySelector("#shop-search").value.toLowerCase();
    const cat=document.querySelector("#category-filter").value;
    const brand=document.querySelector("#brand-filter").value;
    const sort=document.querySelector("#sort-filter").value;
    let list=products.filter(p=>{
      if(p.status!=="Active") return false;
      if(category&&p.category!==category) return false;
      if(cat&&p.category!==cat) return false;
      if(brand&&p.brand!==brand) return false;
      return `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q);
    });
    if(sort==="low") list.sort((a,b)=>(a.variants?.[0]?.price||a.price)-(b.variants?.[0]?.price||b.price));
    if(sort==="high") list.sort((a,b)=>(b.variants?.[0]?.price||b.price)-(a.variants?.[0]?.price||a.price));
    if(sort==="new") list.sort((a,b)=>Number(b.newArrival)-Number(a.newArrival));
    grid.innerHTML=list.length?list.map(productCard).join(""):`<div class="empty-state"><h2>No beauty found</h2><p>Try another search or category.</p></div>`;
  }
  ["shop-search","category-filter","brand-filter","sort-filter"].forEach(id=>document.querySelector("#"+id).addEventListener("input",apply));
  apply();
}
function renderProduct(id){
  const p=products.find(x=>x.id===id)||products[0];
  const variants=p.variants||[];
  app.innerHTML=`<section class="section"><div class="breadcrumbs"><a href="#home">Home</a> / <a href="#category/${encodeURIComponent(p.category)}">${p.category}</a> / ${p.name}</div><div class="product-detail"><div class="detail-gallery"><img src="${p.image}" alt="${p.name}"></div><div class="detail-copy"><div class="product-brand">${p.brand}</div><h1>${p.name}</h1><div class="price">${money(variants[0]?.price||p.price)}</div><p>${p.description}</p><strong>Choose variant</strong><div class="variants">${variants.map((v,i)=>`<button class="btn btn-outline variant-choice ${i===0?"active":""}" data-variant="${v.name}" data-price="${v.price}" data-stock="${v.stock}">${v.name}</button>`).join("")}</div><div class="availability">${p.stock>0?"In stock and ready to ship":"Out of stock"}</div><div class="quantity"><button data-qty="-1">−</button><span id="qty">1</span><button data-qty="1">+</button></div><button class="btn" id="detail-add" ${p.stock<1?"disabled":""}>Add to bag</button></div></div></section>`;
  let qty=1;
  document.querySelectorAll("[data-qty]").forEach(b=>b.onclick=()=>{qty=Math.max(1,qty+Number(b.dataset.qty));document.querySelector("#qty").textContent=qty});
  document.querySelectorAll(".variant-choice").forEach(b=>b.onclick=()=>{document.querySelectorAll(".variant-choice").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.querySelector(".detail-copy .price").textContent=money(Number(b.dataset.price));document.querySelector(".detail-copy .availability").textContent=Number(b.dataset.stock)>0?"In stock and ready to ship":"Out of stock";document.querySelector("#detail-add").disabled=Number(b.dataset.stock)<1});
  document.querySelector("#detail-add").onclick=()=>{const active=document.querySelector(".variant-choice.active");addToCart(p,active?.dataset.variant,qty)};
}
function renderCart(){
  const delivery=cart.length?2500:0;
  const subtotal=cart.reduce((n,i)=>n+i.price*i.quantity,0);
  app.innerHTML=`<section class="section"><div class="section-head"><h2>Your Bag</h2><span>${cart.length} item${cart.length===1?"":"s"}</span></div>${cart.length?`<div class="cart-layout"><div class="cart-items">${cart.map((i,n)=>`<div class="cart-row"><img src="${i.image}" alt="${i.name}"><div><h3>${i.name}</h3><p>${i.variant}</p><button class="remove" data-remove="${n}">Remove</button></div><div class="quantity"><button data-cartqty="${n}" data-delta="-1">−</button><span>${i.quantity}</span><button data-cartqty="${n}" data-delta="1">+</button></div><strong>${money(i.price*i.quantity)}</strong></div>`).join("")}</div><aside class="summary"><h3>Order summary</h3><div class="summary-row"><span>Subtotal</span><span>${money(subtotal)}</span></div><div class="summary-row"><span>Delivery</span><span>${money(delivery)}</span></div><div class="summary-row total"><span>Total</span><span>${money(subtotal+delivery)}</span></div><input id="promo" placeholder="Discount code"><button class="btn" id="promo-btn">Apply code</button><a class="btn" href="#checkout" style="margin-top:12px">Checkout securely</a></aside></div>`:`<div class="empty-state"><h2>Your bag is empty</h2><p>Discover your next beauty favourite.</p><a class="btn" href="#shop">Continue shopping</a></div>`}</section>`;
  document.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{cart.splice(Number(b.dataset.remove),1);saveCart();renderCart()});
  document.querySelectorAll("[data-cartqty]").forEach(b=>b.onclick=()=>{const i=cart[Number(b.dataset.cartqty)];i.quantity=Math.max(1,Math.min(i.stock,i.quantity+Number(b.dataset.delta)));saveCart();renderCart()});
  document.querySelector("#promo-btn")?.addEventListener("click",()=>{const code=document.querySelector("#promo").value.trim().toUpperCase();const promo=store.get("ql_promotions",seedPromotions).find(p=>p.enabled&&p.code===code);toast(promo?`Code ${code} is valid`:"This code is not valid")});
}
function renderWishlist(){
  const list=products.filter(p=>wishlist.includes(p.id));
  app.innerHTML=`<section class="section"><div class="section-head"><h2>Your Wishlist</h2><span>${list.length} saved</span></div><div class="product-grid">${list.length?list.map(productCard).join(""):`<div class="empty-state"><h2>Your wishlist is waiting</h2><p>Save the products you love.</p></div>`}</div></section>`;
}
function renderCheckout(){
  if(!cart.length){location.hash="#cart";return}
  const subtotal=cart.reduce((n,i)=>n+i.price*i.quantity,0),delivery=2500;
  app.innerHTML=`<section class="section"><div class="section-head"><h2>Checkout</h2><span>Guest checkout</span></div><div class="checkout-layout"><form class="checkout-form" id="checkout-form"><h3>Delivery details</h3><div class="form-grid"><div class="field"><label>Full name</label><input name="name" required></div><div class="field"><label>Email address</label><input name="email" type="email" required></div><div class="field"><label>Phone number</label><input name="phone" pattern="[0-9+ ]{11,14}" required></div><div class="field"><label>State</label><select name="state" required><option value="">Select state</option><option>Abuja (FCT)</option><option>Lagos</option><option>Oyo</option><option>Rivers</option><option>Kano</option></select></div><div class="field full"><label>Delivery address</label><textarea name="address" required></textarea></div><div class="field full"><label>Delivery instructions</label><textarea name="instructions"></textarea></div></div><h3 style="margin-top:30px">Payment method</h3><label style="display:block;padding:12px;border:1px solid #ddd"><input type="radio" name="payment" checked> Pay online — preparation for future payment integration</label></form><aside class="summary"><h3>Order summary</h3>${cart.map(i=>`<div class="summary-row"><span>${i.quantity} × ${i.name}</span><span>${money(i.price*i.quantity)}</span></div>`).join("")}<div class="summary-row"><span>Delivery</span><span>${money(delivery)}</span></div><div class="summary-row total"><span>Total</span><span>${money(subtotal+delivery)}</span></div><button class="btn" id="place-order">Place demo order</button></aside></div></section>`;
  document.querySelector("#place-order").onclick=()=>{const form=document.querySelector("#checkout-form");if(!form.reportValidity())return;const data=Object.fromEntries(new FormData(form));const orders=store.get("ql_orders",seedOrders);orders.unshift({id:`QL-${1049+orders.length}`,customer:data.name,email:data.email,phone:data.phone,state:data.state,city:"",address:data.address,status:"Pending",payment:"Unpaid",date:new Date().toISOString().slice(0,10),subtotal,delivery,total:subtotal+delivery,items:cart.map(i=>({name:i.name,variant:i.variant,quantity:i.quantity,price:i.price}))});store.set("ql_orders",orders);cart=[];saveCart();toast("Demo order saved — no payment was processed");location.hash="#account";};
}
function renderAccount(){
  const orders=store.get("ql_orders",seedOrders);
  app.innerHTML=`<section class="section"><div class="section-head"><h2>My Account</h2></div><div class="account-grid"><aside class="account-nav"><a class="active" href="#account">Overview</a><a href="#account/orders">Orders</a><a href="#track">Track Order</a><a href="#wishlist">Wishlist</a></aside><div class="account-panel"><h3>Recent orders</h3>${orders.slice(0,4).map(o=>`<div class="order-card"><strong>${o.id}</strong> · ${o.status}<br><small>${o.date} — ${money(o.total)}</small></div>`).join("")}</div></div></section>`;
}
function renderInfo(type){
  const pages={
    about:["Our Story","QUEEN LOVÉ is a modern beauty destination built around confidence, individuality and the freedom to define beauty for yourself."],
    contact:["Contact Us","Email hello@queenlovebeauty.com<br>Phone +234 800 000 0000<br>Monday–Friday, 9am–5pm"],
    faq:["Frequently Asked Questions","How long does delivery take?<br><p>Delivery timelines vary by location and are confirmed at checkout.</p><br>How do I return a product?<br><p>Unopened beauty products may be eligible for return within 7 days. Contact customer care first.</p>"],
    delivery:["Delivery Policy","Delivery charges are calculated by destination. Orders are prepared within 1–2 business days. This frontend demo does not create real shipments."],
    returns:["Returns & Refunds","For hygiene reasons, opened makeup and skincare cannot be returned unless faulty. Contact the store team before returning an item."],
    privacy:["Privacy Policy","Customer information entered in this demonstration is stored only in your browser. It is not sent to a backend or retained on a server."],
    terms:["Terms and Conditions","This website is a frontend demonstration. Orders, payments and deliveries are not processed as real transactions."]
  };
  const [title,body]=pages[type]||["QUEEN LOVÉ","Beauty, your way."];
  app.innerHTML=`<section class="section"><article class="info-page"><h1>${title}</h1><p>${body}</p></article></section>`;
}
function renderSearch(){
  const q=new URLSearchParams(location.hash.split("?")[1]||"").get("q")||"";
  renderShop(q);
  const input=document.querySelector("#shop-search"); if(input) input.value=q;
}
function renderTrack(){
  const orders=store.get("ql_orders",seedOrders);
  app.innerHTML=`<section class="section"><div class="info-page"><h1>Track your order</h1><p>This is a demonstration tracking view, not a live courier integration.</p><form id="track-form" class="shop-toolbar"><input id="track-id" placeholder="Order number, e.g. QL-1048"><button class="btn" type="submit">Track</button></form><div id="track-result"></div></div></section>`;
  document.querySelector("#track-form").onsubmit=e=>{e.preventDefault();const id=document.querySelector("#track-id").value.trim().toUpperCase();const o=orders.find(x=>x.id.toUpperCase()===id);document.querySelector("#track-result").innerHTML=o?`<div class="order-card"><strong>${o.id}</strong><p>Status: ${o.status}</p><p>Last updated: ${o.date}</p></div>`:`<p>No matching demonstration order was found.</p>`};
}
function render(){
  const r=route();
  if(r==="home") renderHome();
  else if(r==="shop"||r.startsWith("category/")) renderShop();
  else if(r.startsWith("product/")) renderProduct(r.split("/")[1]);
  else if(r==="wishlist") renderWishlist();
  else if(r==="cart") renderCart();
  else if(r==="checkout") renderCheckout();
  else if(r==="account"||r==="login"||r==="register") renderAccount();
  else if(r==="track") renderTrack();
  else if(r.startsWith("search")) renderSearch();
  else if(["about","contact","faq","delivery","returns","privacy","terms"].includes(r)) renderInfo(r);
  else renderHome();
  updateCounts();
  window.scrollTo({top:0,behavior:"instant"});
}
document.addEventListener("click",e=>{
  const wish=e.target.closest("[data-wish]");
  if(wish){const id=wish.dataset.wish;wishlist=wishlist.includes(id)?wishlist.filter(x=>x!==id):[...wishlist,id];saveWishlist();render();return}
  const add=e.target.closest("[data-add]");
  if(add){const p=products.find(x=>x.id===add.dataset.add);addToCart(p,p.variants?.[0]?.name);return}
  const view=e.target.closest("[data-view]");
  if(view){location.hash=`#product/${view.dataset.view}`;return}
  if(e.target.closest('[data-action="search"]')) document.querySelector("#search-panel").classList.toggle("open");
  if(e.target.closest('[data-action="menu"]')) document.querySelector("#main-nav").classList.toggle("open");
});
document.querySelector("#search-form").onsubmit=e=>{e.preventDefault();const q=document.querySelector("#search-input").value.trim();if(q){location.hash=`search?${new URLSearchParams({q})}`;document.querySelector("#search-panel").classList.remove("open")}};
document.querySelector("#newsletter-form").onsubmit=e=>{e.preventDefault();toast("Welcome to the Lové list")};
window.addEventListener("hashchange",render);
render();
