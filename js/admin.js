import { seedProducts, seedOrders, seedCustomers, seedPromotions, categories as seedCategories } from "./data.js";

const store={
 get(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}},
 set(key,value){localStorage.setItem(key,JSON.stringify(value))}
};
let products=store.get("ql_products",seedProducts);
let orders=store.get("ql_orders",seedOrders);
let customers=store.get("ql_customers",seedCustomers);
let promotions=store.get("ql_promotions",seedPromotions);
let categories=store.get("ql_categories",seedCategories.map((c,i)=>({...c,id:`c${i+1}`,display:i+1})));
let brands=store.get("ql_brands",[...new Set(seedProducts.map(p=>p.brand))].map((name,i)=>({id:`b${i+1}`,name,logo:""})));
let settings=store.get("ql_settings",{name:"QUEEN LOVÉ",email:"hello@queenlovebeauty.com",phone:"+234 800 000 0000",delivery:2500,freeDelivery:50000,payments:["Payment on delivery"],social:"Instagram · TikTok · Pinterest"});

const main=document.querySelector("#admin-main");
const modal=document.querySelector("#modal");
const backdrop=document.querySelector("#modal-backdrop");
const money=n=>`₦${Number(n).toLocaleString("en-NG")}`;
const toast=message=>{const el=document.querySelector("#admin-toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)};
const statusClass=s=>String(s).replace(/\s/g," ");
function saveAll(){store.set("ql_products",products);store.set("ql_orders",orders);store.set("ql_customers",customers);store.set("ql_promotions",promotions);store.set("ql_categories",categories);store.set("ql_brands",brands);store.set("ql_settings",settings)}

function openModal(title,body,onSave){
 modal.innerHTML=`<div class="modal-head"><h2>${title}</h2><button class="modal-close">×</button></div>${body}<div class="modal-actions"><button class="secondary-btn" data-close>Cancel</button><button class="primary-btn" data-save>Save</button></div>`;
 backdrop.classList.add("open");
 modal.querySelector(".modal-close").onclick=closeModal;
 modal.querySelector("[data-close]").onclick=closeModal;
 modal.querySelector("[data-save]").onclick=()=>{if(onSave()!==false)closeModal()};
}
function closeModal(){backdrop.classList.remove("open")}
backdrop.onclick=e=>{if(e.target===backdrop)closeModal()};
function confirmAction(title,message,action){
 openModal(title,`<p>${message}</p>`,()=>{action();toast("Action completed");return true});
 modal.querySelector("[data-save]").textContent="Confirm";
 modal.querySelector("[data-save]").className="danger-btn";
}

function dashboard(){
 const sales=orders.reduce((n,o)=>n+o.total,0);
 main.innerHTML=`<div class="module-head"><div><h1>Dashboard</h1><p>Welcome back. Here is your store overview.</p></div><button class="secondary-btn" id="export-dashboard">Export report</button></div>
 <div class="stats-grid"><div class="stat-card"><small>Total products</small><strong>${products.length}</strong><span>Live catalogue records</span></div><div class="stat-card"><small>Total orders</small><strong>${orders.length}</strong><span>${orders.filter(o=>o.status==="Pending").length} awaiting action</span></div><div class="stat-card"><small>Total customers</small><strong>${customers.length}</strong><span>Demo customer records</span></div><div class="stat-card"><small>Total sales</small><strong>${money(sales)}</strong><span>All available orders</span></div></div>
 <div class="admin-grid"><div><div class="panel"><div class="panel-head"><h2>Sales overview</h2><select><option>Last 7 days</option><option>Last 30 days</option></select></div><div class="chart">${[42,68,54,82,76,93,88].map((h,i)=>`<div class="bar" style="height:${h}%"><span>${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}</span></div>`).join("")}</div></div><div class="panel"><div class="panel-head"><h2>Recent orders</h2><button class="secondary-btn" data-go="orders">View all</button></div>${ordersTable(orders.slice(0,5),false)}</div></div><div><div class="panel"><div class="panel-head"><h2>Order status</h2></div><div class="status-list">${["Pending","Processing","Dispatched","Delivered","Cancelled"].map(s=>{const n=orders.filter(o=>o.status===s).length;return `<div class="status-row"><span><i style="background:${{Pending:"#C6A36B",Processing:"#8B6655",Dispatched:"#6c8ba0",Delivered:"#7d9274",Cancelled:"#b77770"}[s]}"></i>${s}</span><span>${n}</span></div>`}).join("")}</div></div><div class="panel"><div class="panel-head"><h2>Low stock alerts</h2></div>${lowStock()}</div></div></div>`;
 document.querySelector("#export-dashboard").onclick=()=>exportCsv("queen-love-dashboard.csv",[["Metric","Value"],["Products",products.length],["Orders",orders.length],["Customers",customers.length],["Sales",sales]]);
 document.querySelector('[data-go="orders"]')?.addEventListener("click",()=>activate("orders"));
}
function ordersTable(rows,full=true){
 if(!rows.length)return `<div class="empty">No orders found</div>`;
 return `<div class="table-wrap"><table class="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th>${full?"<th>Actions</th>":""}</tr></thead><tbody>${rows.map(o=>`<tr><td><strong>${o.id}</strong></td><td>${o.customer}</td><td>${o.date}</td><td>${money(o.total)}</td><td><span class="status-badge ${statusClass(o.status)}">${o.status}</span></td>${full?`<td><button class="secondary-btn" data-order="${o.id}">View</button></td>`:""}</tr>`).join("")}</tbody></table></div>`;
}
function lowStock(){
 const rows=products.filter(p=>p.stock<=5).slice(0,5);
 if(!rows.length)return `<div class="empty">No low-stock items</div>`;
 return rows.map(p=>`<div class="status-row"><span>${p.name}</span><span class="${p.stock<1?"stock-low":""}">${p.stock} left</span></div>`).join("");
}

function productsModule(){
 main.innerHTML=`<div class="module-head"><div><h1>Products</h1><p>Add and manage your beauty catalogue.</p></div><button class="primary-btn" id="add-product">+ Add product</button></div><div class="panel"><div class="table-toolbar"><input id="product-search" placeholder="Search products or SKU"><select id="product-category"><option value="">All categories</option>${categories.map(c=>`<option>${c.name}</option>`).join("")}</select><select id="product-sort"><option value="name">Name</option><option value="price">Price</option><option value="stock">Stock</option></select></div><div id="product-table"></div></div>`;
 document.querySelector("#add-product").onclick=()=>productForm();
 function draw(){
  const q=document.querySelector("#product-search").value.toLowerCase(),cat=document.querySelector("#product-category").value,sort=document.querySelector("#product-sort").value;
  let rows=products.filter(p=>(!q||`${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q))&&(!cat||p.category===cat));
  if(sort==="price")rows.sort((a,b)=>a.price-b.price);if(sort==="stock")rows.sort((a,b)=>a.stock-b.stock);if(sort==="name")rows.sort((a,b)=>a.name.localeCompare(b.name));
  document.querySelector("#product-table").innerHTML=`<div class="table-wrap"><table class="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead><tbody>${rows.map(p=>`<tr><td><div class="table-product"><img src="${p.image}" alt=""><div><strong>${p.name}</strong><br><small>${p.brand}</small></div></div></td><td>${p.category}</td><td>${money(p.price)}</td><td class="${p.stock<=5?"stock-low":""}">${p.stock}</td><td><span class="status-badge">${p.status}</span></td><td><div class="row-actions"><button title="Edit" data-edit="${p.id}">✎</button><button title="Delete" data-delete="${p.id}">⌫</button></div></td></tr>`).join("")||'<tr><td colspan="6" class="empty">No products found</td></tr>'}</tbody></table></div>`;
  document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>productForm(products.find(p=>p.id===b.dataset.edit)));
  document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>confirmAction("Delete product","This product will be removed from the storefront.",()=>{products=products.filter(p=>p.id!==b.dataset.delete);saveAll();draw()}));
 }
 ["product-search","product-category","product-sort"].forEach(id=>document.querySelector("#"+id).addEventListener("input",draw));draw();
}
function productForm(product=null){
 const p=product||{id:`p${Date.now()}`,name:"",brand:"QUEEN LOVÉ",category:"Lips",subcategory:"",description:"",price:"",stock:"",status:"Active",featured:false,bestseller:false,newArrival:false,image:"",variants:[{name:"Standard",sku:"",price:"",stock:""}]};
 openModal(product?"Edit product":"Add product",`<form id="product-form"><div class="form-grid"><div class="field full"><label>Product name</label><input name="name" value="${p.name}" required></div><div class="field"><label>Brand</label><input name="brand" value="${p.brand}" required></div><div class="field"><label>Category</label><select name="category">${categories.map(c=>`<option ${c.name===p.category?"selected":""}>${c.name}</option>`).join("")}</select></div><div class="field"><label>Subcategory</label><input name="subcategory" value="${p.subcategory||""}"></div><div class="field"><label>Price (₦)</label><input name="price" type="number" min="0" value="${p.price}" required></div><div class="field"><label>Stock</label><input name="stock" type="number" min="0" value="${p.stock}" required></div><div class="field"><label>Product image URL</label><input name="image" value="${p.image}" placeholder="https://..."></div><div class="field"><label>Status</label><select name="status"><option ${p.status==="Active"?"selected":""}>Active</option><option ${p.status==="Draft"?"selected":""}>Draft</option></select></div><div class="field full"><label>Description</label><textarea name="description">${p.description||""}</textarea></div><div class="check-field"><input type="checkbox" name="featured" ${p.featured?"checked":""}> Featured</div><div class="check-field"><input type="checkbox" name="bestseller" ${p.bestseller?"checked":""}> Bestseller</div><div class="check-field"><input type="checkbox" name="newArrival" ${p.newArrival?"checked":""}> New arrival</div><div class="field full"><label>Variants</label><div class="variant-list" id="variant-list">${(p.variants||[]).map(v=>`<div class="variant-row"><input value="${v.name}" placeholder="Name"><input value="${v.sku||""}" placeholder="SKU"><input type="number" value="${v.price||p.price}" placeholder="Price"><input type="number" value="${v.stock||0}" placeholder="Stock"><button type="button" data-remove-variant>×</button></div>`).join("")}</div><button type="button" class="secondary-btn" id="add-variant" style="margin-top:8px">+ Add variant</button></div></div></form>`,()=>{
  const form=modal.querySelector("#product-form");if(!form.reportValidity())return false;
  const d=Object.fromEntries(new FormData(form));const variants=[...modal.querySelectorAll(".variant-row")].map(r=>{const x=r.querySelectorAll("input");return{name:x[0].value,sku:x[1].value,price:Number(x[2].value),stock:Number(x[3].value)}}).filter(v=>v.name);
  const saved={...p,...d,price:Number(d.price),stock:Number(d.stock),featured:!!d.featured,bestseller:!!d.bestseller,newArrival:!!d.newArrival,variants};
  if(variants.length) saved.price=variants[0].price,saved.stock=variants.reduce((n,v)=>n+v.stock,0);
  const i=products.findIndex(x=>x.id===p.id);if(i>=0)products[i]=saved;else products.push(saved);saveAll();productsModule();toast(product?"Product updated":"Product added");return true;
 });
 modal.querySelector("#add-variant").onclick=()=>{const row=document.createElement("div");row.className="variant-row";row.innerHTML='<input placeholder="Name"><input placeholder="SKU"><input type="number" placeholder="Price"><input type="number" placeholder="Stock"><button type="button" data-remove-variant>×</button>';modal.querySelector("#variant-list").append(row)};
 modal.querySelectorAll("[data-remove-variant]").forEach(b=>b.onclick=()=>b.closest(".variant-row").remove());
}

function simpleModule(type){
 if(type==="categories"){
  main.innerHTML=`<div class="module-head"><div><h1>Categories</h1><p>Organise storefront navigation.</p></div><button class="primary-btn" id="add-simple">+ Add category</button></div><div class="panel">${simpleTable(categories,"category")}</div>`;
  document.querySelector("#add-simple").onclick=()=>openSimpleCategory();
  bindSimpleActions("category");
 }
 if(type==="brands"){
  main.innerHTML=`<div class="module-head"><div><h1>Brands</h1><p>Manage product brand associations.</p></div><button class="primary-btn" id="add-simple">+ Add brand</button></div><div class="panel">${simpleTable(brands,"brand")}</div>`;
  document.querySelector("#add-simple").onclick=()=>openSimpleBrand();
  bindSimpleActions("brand");
 }
}
function simpleTable(rows,type){
 return `<div class="table-wrap"><table class="admin-table"><thead><tr><th>${type==="category"?"Category":"Brand"}</th><th>${type==="category"?"Display order":"Associated products"}</th><th>Actions</th></tr></thead><tbody>${rows.map(r=>`<tr><td><strong>${r.name}</strong></td><td>${type==="category"?r.display:products.filter(p=>p.brand===r.name).length}</td><td><div class="row-actions"><button data-edit-simple="${r.id}">✎</button><button data-delete-simple="${r.id}">⌫</button></div></td></tr>`).join("")}</tbody></table></div>`;
}
function bindSimpleActions(type){
 document.querySelectorAll("[data-edit-simple]").forEach(b=>b.onclick=()=>type==="category"?openSimpleCategory(categories.find(c=>c.id===b.dataset.editSimple)):openSimpleBrand(brands.find(x=>x.id===b.dataset.editSimple)));
 document.querySelectorAll("[data-delete-simple]").forEach(b=>b.onclick=()=>confirmAction(`Delete ${type}`,"Check whether products are currently associated before deleting.",()=>{if(type==="category"){const c=categories.find(x=>x.id===b.dataset.deleteSimple);if(c&&products.some(p=>p.category===c.name)){toast("Category contains products");return}categories=categories.filter(x=>x.id!==b.dataset.deleteSimple);simpleModule("categories")}else{brands=brands.filter(x=>x.id!==b.dataset.deleteSimple);simpleModule("brands")}saveAll()}));
}
function openSimpleCategory(c=null){
 openModal(c?"Edit category":"Add category",`<div class="form-grid"><div class="field full"><label>Name</label><input id="simple-name" value="${c?.name||""}" required></div><div class="field"><label>Image URL</label><input id="simple-image" value="${c?.image||""}"></div><div class="field"><label>Display order</label><input id="simple-order" type="number" min="1" value="${c?.display||categories.length+1}"></div></div>`,()=>{const name=document.querySelector("#simple-name").value.trim();if(!name)return false;const row={id:c?.id||`c${Date.now()}`,name,image:document.querySelector("#simple-image").value,display:Number(document.querySelector("#simple-order").value)};if(c)Object.assign(c,row);else categories.push(row);saveAll();simpleModule("categories");return true});
}
function openSimpleBrand(b=null){
 openModal(b?"Edit brand":"Add brand",`<div class="form-grid"><div class="field full"><label>Brand name</label><input id="simple-name" value="${b?.name||""}" required></div><div class="field full"><label>Logo URL</label><input id="simple-image" value="${b?.logo||""}" placeholder="https://..."></div></div>`,()=>{const name=document.querySelector("#simple-name").value.trim();if(!name)return false;const row={id:b?.id||`b${Date.now()}`,name,logo:document.querySelector("#simple-image").value};if(b)Object.assign(b,row);else brands.push(row);saveAll();simpleModule("brands");return true});
}

function inventoryModule(){
 main.innerHTML=`<div class="module-head"><div><h1>Inventory</h1><p>Stock levels and adjustment history.</p></div><button class="primary-btn" id="export-inventory">Export inventory</button></div><div class="panel"><div class="table-toolbar"><input id="inventory-search" placeholder="Search inventory"></div><div id="inventory-table"></div></div>`;
 document.querySelector("#export-inventory").onclick=()=>exportCsv("queen-love-inventory.csv",[["Product","SKU","Stock"],...products.flatMap(p=>(p.variants||[]).map(v=>[p.name,v.sku,v.stock]))]);
 function draw(){const q=document.querySelector("#inventory-search").value.toLowerCase();const rows=products.filter(p=>p.name.toLowerCase().includes(q));document.querySelector("#inventory-table").innerHTML=`<div class="table-wrap"><table class="admin-table"><thead><tr><th>Product</th><th>Variant</th><th>Stock</th><th>Status</th><th>Adjustment</th></tr></thead><tbody>${rows.flatMap(p=>(p.variants||[{name:"Standard",sku:"",stock:p.stock}]).map(v=>`<tr><td><strong>${p.name}</strong></td><td>${v.name}</td><td class="${v.stock<=5?"stock-low":""}" id="stock-${p.id}-${v.sku}">${v.stock}</td><td>${v.stock<1?"Out of stock":v.stock<=5?"Low stock":"In stock"}</td><td><button class="secondary-btn" data-adjust="${p.id}" data-sku="${v.sku||""}" data-variant="${v.name}">Adjust</button></td></tr>`)).join("")}</tbody></table></div>`;document.querySelectorAll("[data-adjust]").forEach(b=>b.onclick=()=>adjustStock(b.dataset.adjust,b.dataset.sku,b.dataset.variant));}document.querySelector("#inventory-search").oninput=draw;draw();
}
function adjustStock(productId,sku,variantName){
 openModal("Adjust stock",`<div class="form-grid"><div class="field"><label>Adjustment</label><input id="stock-adjust" type="number" value="0"></div><div class="field"><label>Reason</label><select id="stock-reason"><option>Stock received</option><option>Sale</option><option>Correction</option><option>Damaged</option></select></div></div>`,()=>{const delta=Number(document.querySelector("#stock-adjust").value);if(!Number.isFinite(delta)||delta===0)return false;const p=products.find(x=>x.id===productId);const v=p.variants?.find(x=>x.name===variantName);if(!v)return false;v.stock=Math.max(0,v.stock+delta);p.stock=p.variants.reduce((n,x)=>n+x.stock,0);saveAll();inventoryModule();toast("Stock updated");return true});
}

function ordersModule(){
 main.innerHTML=`<div class="module-head"><div><h1>Orders</h1><p>Review and update customer orders.</p></div><button class="primary-btn" id="export-orders">Export orders</button></div><div class="panel"><div class="table-toolbar"><input id="order-search" placeholder="Search order or customer"><select id="order-filter"><option value="">All statuses</option>${["Pending","Confirmed","Processing","Dispatched","Delivered","Cancelled"].map(s=>`<option>${s}</option>`).join("")}</select></div><div id="orders-table"></div></div>`;
 document.querySelector("#export-orders").onclick=()=>exportCsv("queen-love-orders.csv",[["Order","Customer","Date","Total","Status"],...orders.map(o=>[o.id,o.customer,o.date,o.total,o.status])]);
 function draw(){const q=document.querySelector("#order-search").value.toLowerCase(),status=document.querySelector("#order-filter").value;const rows=orders.filter(o=>(!q||`${o.id} ${o.customer}`.toLowerCase().includes(q))&&(!status||o.status===status));document.querySelector("#orders-table").innerHTML=ordersTable(rows,true);document.querySelectorAll("[data-order]").forEach(b=>b.onclick=()=>orderDetails(b.dataset.order));}["order-search","order-filter"].forEach(id=>document.querySelector("#"+id).oninput=draw);draw();
}
function orderDetails(id){
 const o=orders.find(x=>x.id===id);openModal(`Order ${o.id}`,`<div class="form-grid"><div class="field"><label>Customer</label><input value="${o.customer}" readonly></div><div class="field"><label>Contact</label><input value="${o.email||o.phone||""}" readonly></div><div class="field full"><label>Delivery address</label><textarea readonly>${o.address||""}, ${o.city||""}, ${o.state||""}</textarea></div><div class="field"><label>Payment status</label><input value="${o.payment||"Unpaid"}" readonly></div><div class="field"><label>Order status</label><select id="order-status">${["Pending","Confirmed","Processing","Dispatched","Delivered","Cancelled"].map(s=>`<option ${o.status===s?"selected":""}>${s}</option>`).join("")}</select></div></div><h3>Items</h3>${o.items.map(i=>`<div class="status-row"><span>${i.quantity} × ${i.name}<br><small>${i.variant||""}</small></span><strong>${money(i.price*i.quantity)}</strong></div>`).join("")}<div class="status-row" style="margin-top:12px;border-top:1px solid #eee;padding-top:12px"><strong>Total</strong><strong>${money(o.total)}</strong></div>`,()=>{o.status=document.querySelector("#order-status").value;saveAll();ordersModule();toast("Order status updated");return true});
}

function customersModule(){
 main.innerHTML=`<div class="module-head"><div><h1>Customers</h1><p>Customer information and order relationships.</p></div></div><div class="panel"><div class="table-toolbar"><input id="customer-search" placeholder="Search customers"></div><div id="customer-table"></div></div>`;
 function draw(){const q=document.querySelector("#customer-search").value.toLowerCase();const rows=customers.filter(c=>`${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q));document.querySelector("#customer-table").innerHTML=`<div class="table-wrap"><table class="admin-table"><thead><tr><th>Customer</th><th>Email</th><th>Phone</th><th>Orders</th><th>Status</th></tr></thead><tbody>${rows.map(c=>`<tr><td><strong>${c.name}</strong></td><td>${c.email}</td><td>${c.phone}</td><td>${c.orders||0}</td><td><span class="status-badge">${c.status||"Active"}</span></td></tr>`).join("")||'<tr><td colspan="5" class="empty">No customers found</td></tr>'}</tbody></table></div>`;}document.querySelector("#customer-search").oninput=draw;draw();
}

function promotionsModule(){
 main.innerHTML=`<div class="module-head"><div><h1>Promotions</h1><p>Create discount codes and campaigns.</p></div><button class="primary-btn" id="add-promo">+ Add promotion</button></div><div class="panel"><div class="table-wrap"><table class="admin-table"><thead><tr><th>Code</th><th>Type</th><th>Value</th><th>Dates</th><th>Status</th><th>Actions</th></tr></thead><tbody>${promotions.map(p=>`<tr><td><strong>${p.code}</strong></td><td>${p.type==="percentage"?"Percentage":"Fixed"}</td><td>${p.type==="percentage"?p.value+"%":money(p.value)}</td><td>${p.start} — ${p.end}</td><td><span class="status-badge">${p.enabled?"Enabled":"Disabled"}</span></td><td><div class="row-actions"><button data-toggle-promo="${p.id}">◉</button><button data-delete-promo="${p.id}">⌫</button></div></td></tr>`).join("")}</tbody></table></div></div>`;
 document.querySelector("#add-promo").onclick=promoForm;
 document.querySelectorAll("[data-toggle-promo]").forEach(b=>b.onclick=()=>{const p=promotions.find(x=>x.id===b.dataset.togglePromo);p.enabled=!p.enabled;saveAll();promotionsModule();toast("Promotion updated")});
 document.querySelectorAll("[data-delete-promo]").forEach(b=>b.onclick=()=>confirmAction("Delete promotion","This discount code will stop applying.",()=>{promotions=promotions.filter(p=>p.id!==b.dataset.deletePromo);saveAll();promotionsModule()}));
}
function promoForm(){
 openModal("Add promotion",`<div class="form-grid"><div class="field"><label>Discount code</label><input id="promo-code" required></div><div class="field"><label>Type</label><select id="promo-type"><option value="percentage">Percentage</option><option value="fixed">Fixed amount</option></select></div><div class="field"><label>Value</label><input id="promo-value" type="number" min="1" required></div><div class="field"><label>Start date</label><input id="promo-start" type="date" required></div><div class="field"><label>Expiry date</label><input id="promo-end" type="date" required></div></div>`,()=>{const code=document.querySelector("#promo-code").value.trim().toUpperCase(),value=Number(document.querySelector("#promo-value").value),start=document.querySelector("#promo-start").value,end=document.querySelector("#promo-end").value;if(!code||value<1||!start||!end||end<start)return false;promotions.push({id:`pr${Date.now()}`,code,type:document.querySelector("#promo-type").value,value,start,end,enabled:true});saveAll();promotionsModule();toast("Promotion created");return true});
}

function reportsModule(){
 const sales=orders.reduce((n,o)=>n+o.total,0);
 main.innerHTML=`<div class="module-head"><div><h1>Reports & Analytics</h1><p>Performance summaries from available records.</p></div><button class="primary-btn" id="export-report">Export CSV</button></div><div class="stats-grid"><div class="stat-card"><small>Gross sales</small><strong>${money(sales)}</strong></div><div class="stat-card"><small>Average order</small><strong>${money(orders.length?sales/orders.length:0)}</strong></div><div class="stat-card"><small>Units in stock</small><strong>${products.reduce((n,p)=>n+p.stock,0)}</strong></div><div class="stat-card"><small>Delivered</small><strong>${orders.filter(o=>o.status==="Delivered").length}</strong></div></div><div class="admin-grid"><div class="panel"><div class="panel-head"><h2>Product performance</h2></div>${products.map(p=>`<div class="status-row"><span>${p.name}</span><strong>${p.bestseller?"Bestseller":p.featured?"Featured":"Standard"}</strong></div>`).join("")}</div><div class="panel"><div class="panel-head"><h2>Customer activity</h2></div>${customers.map(c=>`<div class="status-row"><span>${c.name}</span><strong>${c.orders||0} orders</strong></div>`).join("")}</div></div>`;
 document.querySelector("#export-report").onclick=()=>exportCsv("queen-love-report.csv",[["Metric","Value"],["Gross sales",sales],["Orders",orders.length],["Customers",customers.length],["Units in stock",products.reduce((n,p)=>n+p.stock,0)]]);
}
function settingsModule(){
 main.innerHTML=`<div class="module-head"><div><h1>Store Settings</h1><p>Brand, contact and delivery configuration.</p></div></div><div class="panel"><form id="settings-form" class="form-grid"><div class="field"><label>Store name</label><input name="name" value="${settings.name}" required></div><div class="field"><label>Store email</label><input name="email" type="email" value="${settings.email}" required></div><div class="field"><label>Phone</label><input name="phone" value="${settings.phone}" required></div><div class="field"><label>Standard delivery fee (₦)</label><input name="delivery" type="number" min="0" value="${settings.delivery}" required></div><div class="field"><label>Free delivery threshold (₦)</label><input name="freeDelivery" type="number" min="0" value="${settings.freeDelivery}" required></div><div class="field"><label>Payment displays</label><input name="payments" value="${settings.payments.join(", ")}"></div><div class="field full"><label>Social media</label><input name="social" value="${settings.social}"></div></form><div class="modal-actions"><button class="primary-btn" id="save-settings">Save settings</button></div></div>`;
 document.querySelector("#save-settings").onclick=()=>{const form=document.querySelector("#settings-form");if(!form.reportValidity())return;const d=Object.fromEntries(new FormData(form));settings={...d,delivery:Number(d.delivery),freeDelivery:Number(d.freeDelivery),payments:d.payments.split(",").map(x=>x.trim()).filter(Boolean)};saveAll();toast("Settings saved")};
}
function exportCsv(filename,rows){
 const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download=filename;a.click();URL.revokeObjectURL(a.href);toast("Export prepared");
}
function activate(module){
 document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.module===module));
 ({dashboard,products,categories:()=>simpleModule("categories"),brands:()=>simpleModule("brands"),inventory:inventoryModule,orders:ordersModule,customers:customersModule,promotions:promotionsModule,reports:reportsModule,settings:settingsModule}[module])();
}

document.querySelectorAll(".nav-item").forEach(b=>b.onclick=()=>activate(b.dataset.module));
document.querySelector("#admin-menu").onclick=()=>document.querySelector("#sidebar").classList.toggle("open");
document.querySelector("#global-search").onkeydown=e=>{if(e.key==="Enter"){const q=e.target.value.toLowerCase();if(q.includes("order"))activate("orders");else if(q.includes("customer"))activate("customers");else activate("products")}};

if(sessionStorage.getItem("ql_admin_demo")!=="true"){
 openModal("Administrator sign in",`<p style="color:#81766f;font-size:12px">Frontend demonstration access only. No real credentials are required.</p><div class="form-grid"><div class="field full"><label>Email</label><input id="admin-email" type="email" value="admin@queenlovebeauty.com"></div><div class="field full"><label>Password</label><input id="admin-password" type="password" value="demo"></div></div>`,()=>{const email=document.querySelector("#admin-email").value,password=document.querySelector("#admin-password").value;if(!email||!password)return false;sessionStorage.setItem("ql_admin_demo","true");dashboard();modal.querySelector("[data-save]").textContent="Sign in";return true});
 modal.querySelector("[data-save]").textContent="Sign in";
 modal.querySelector("[data-close]").style.display="none";
}else activate("dashboard");
