export const categories = [
  { name:"Lips", image:"https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=700&q=80" },
  { name:"Makeup", image:"https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=700&q=80" },
  { name:"Skincare", image:"https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=700&q=80" },
  { name:"Fragrance", image:"https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=700&q=80" },
  { name:"Body Care", image:"https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=700&q=80" },
  { name:"Hair & Beauty Accessories", image:"https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=700&q=80" }
];

export const seedProducts = [
  {id:"p1",name:"Velvet Satin Lipstick",brand:"QUEEN LOVÉ",category:"Lips",subcategory:"Lipstick",price:18500,stock:24,status:"Active",featured:true,bestseller:true,newArrival:false,description:"A rich satin lipstick with full colour and comfortable all-day wear.",image:"https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=85",variants:[{name:"Rosewood",sku:"QL-LIP-01",price:18500,stock:8},{name:"Nude Glow",sku:"QL-LIP-02",price:18500,stock:10},{name:"Berry Muse",sku:"QL-LIP-03",price:18500,stock:6}]},
  {id:"p2",name:"Glow Skin Tint",brand:"Radiant Co.",category:"Makeup",subcategory:"Face",price:24500,stock:18,status:"Active",featured:true,bestseller:true,newArrival:true,description:"A light, luminous skin tint for a natural, buildable finish.",image:"https://images.unsplash.com/photo-1631214540242-3a2a7d6df9a3?auto=format&fit=crop&w=900&q=85",variants:[{name:"Warm 01",sku:"QL-TINT-01",price:24500,stock:6},{name:"Warm 03",sku:"QL-TINT-03",price:24500,stock:7},{name:"Deep 05",sku:"QL-TINT-05",price:24500,stock:5}]},
  {id:"p3",name:"Barrier Repair Serum",brand:"Eau Skin",category:"Skincare",subcategory:"Serums",price:32000,stock:12,status:"Active",featured:true,bestseller:false,newArrival:true,description:"A calming daily serum designed to replenish moisture and support the skin barrier.",image:"https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=85",variants:[{name:"30 ml",sku:"QL-SERUM-30",price:32000,stock:7},{name:"50 ml",sku:"QL-SERUM-50",price:46000,stock:5}]},
  {id:"p4",name:"Nude Petals Eau de Parfum",brand:"Maison Lové",category:"Fragrance",subcategory:"Eau de Parfum",price:52000,stock:9,status:"Active",featured:true,bestseller:true,newArrival:false,description:"A soft floral fragrance with rose, vanilla and warm sandalwood.",image:"https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=900&q=85",variants:[{name:"50 ml",sku:"QL-PERF-50",price:52000,stock:5},{name:"100 ml",sku:"QL-PERF-100",price:78000,stock:4}]},
  {id:"p5",name:"Silken Body Oil",brand:"Eau Skin",category:"Body Care",subcategory:"Body Oil",price:28000,stock:16,status:"Active",featured:false,bestseller:true,newArrival:false,description:"A nourishing botanical body oil that leaves skin glowing and softly scented.",image:"https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=900&q=85",variants:[{name:"100 ml",sku:"QL-BODY-100",price:28000,stock:16}]},
  {id:"p6",name:"Crystal Hair Clip Set",brand:"QUEEN LOVÉ",category:"Hair & Beauty Accessories",subcategory:"Hair Accessories",price:14500,stock:30,status:"Active",featured:false,bestseller:false,newArrival:true,description:"A polished set of crystal-accented clips for effortless styling.",image:"https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?auto=format&fit=crop&w=900&q=85",variants:[{name:"Gold Set",sku:"QL-ACC-GOLD",price:14500,stock:15},{name:"Pearl Set",sku:"QL-ACC-PEARL",price:14500,stock:15}]},
  {id:"p7",name:"Soft Focus Powder",brand:"Radiant Co.",category:"Makeup",subcategory:"Face",price:22000,stock:3,status:"Active",featured:false,bestseller:false,newArrival:true,description:"An ultra-fine setting powder for a smooth, breathable finish.",image:"https://images.unsplash.com/photo-1599733589046-10c005739ef2?auto=format&fit=crop&w=900&q=85",variants:[{name:"Translucent",sku:"QL-POWDER-T",price:22000,stock:3}]},
  {id:"p8",name:"Glossing Lip Oil",brand:"QUEEN LOVÉ",category:"Lips",subcategory:"Lip Gloss",price:16000,stock:0,status:"Active",featured:false,bestseller:true,newArrival:true,description:"A cushiony lip oil with high shine and a comfortable, non-sticky finish.",image:"https://images.unsplash.com/photo-1583241800698-4a4b6e7ef2d4?auto=format&fit=crop&w=900&q=85",variants:[{name:"Honey",sku:"QL-OIL-H",price:16000,stock:0},{name:"Rose",sku:"QL-OIL-R",price:16000,stock:0}]}
];

export const seedOrders = [
  {id:"QL-1048",customer:"Ada Okafor",email:"ada@example.com",phone:"08012345678",state:"Lagos",city:"Lekki",address:"12 Admiralty Way",date:"2027-01-01",status:"Processing",payment:"Unpaid",subtotal:42500,delivery:2500,total:45000,items:[{name:"Velvet Satin Lipstick",variant:"Rosewood",quantity:1,price:18500},{name:"Silken Body Oil",variant:"100 ml",quantity:1,price:28000}]},
  {id:"QL-1047",customer:"Zainab Bello",email:"zainab@example.com",phone:"08087654321",state:"FCT",city:"Abuja",address:"4 Gwarinpa Estate",date:"2026-12-30",status:"Delivered",payment:"Paid",subtotal:52000,delivery:3000,total:55000,items:[{name:"Nude Petals Eau de Parfum",variant:"50 ml",quantity:1,price:52000}]},
  {id:"QL-1046",customer:"Mariam Yusuf",email:"mariam@example.com",phone:"08123456789",state:"Oyo",city:"Ibadan",address:"18 Ring Road",date:"2026-12-29",status:"Dispatched",payment:"Paid",subtotal:32000,delivery:3500,total:35500,items:[{name:"Barrier Repair Serum",variant:"30 ml",quantity:1,price:32000}]}
];

export const seedCustomers = [
  {id:"c1",name:"Ada Okafor",email:"ada@example.com",phone:"08012345678",orders:3,status:"Active"},
  {id:"c2",name:"Zainab Bello",email:"zainab@example.com",phone:"08087654321",orders:5,status:"Active"},
  {id:"c3",name:"Mariam Yusuf",email:"mariam@example.com",phone:"08123456789",orders:2,status:"Active"}
];

export const seedPromotions = [
  {id:"pr1",code:"BEAUTY10",type:"percentage",value:10,start:"2027-01-01",end:"2027-01-31",enabled:true},
  {id:"pr2",code:"FREEDROP",type:"fixed",value:2500,start:"2027-01-01",end:"2027-02-15",enabled:true}
];
