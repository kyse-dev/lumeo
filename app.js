const STORE_KEY = "lumeo_products_v1";
const CART_KEY = "lumeo_cart_v1";
const ADMIN_DEMO_CODE = "Hekiji_4"; // Démo uniquement : ne pas utiliser comme sécurité en production.
const starterProducts = [
 {id:"p1",name:"Chemise fluide",price:24.90,category:"Hauts",description:"Une pièce facile à associer.",image:""},
 {id:"p2",name:"Pull maille douce",price:29.90,category:"Hauts",description:"Un essentiel pour les journées fraîches.",image:""},
 {id:"p3",name:"Pantalon coupe droite",price:32.90,category:"Bas",description:"Une silhouette simple et intemporelle.",image:""},
 {id:"p4",name:"Sac quotidien",price:22.90,category:"Accessoires",description:"Le compagnon de tous les jours.",image:""}
];
let products = JSON.parse(localStorage.getItem(STORE_KEY) || "null") || starterProducts;
let cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
let activeFilter = "Tous";
let searchQuery = "";
const euro = n => new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(n);
const save = () => {localStorage.setItem(STORE_KEY,JSON.stringify(products));localStorage.setItem(CART_KEY,JSON.stringify(cart));};
function renderProducts(){
 const grid=document.getElementById("productGrid");
 const query=searchQuery.trim().toLocaleLowerCase("fr");
 const shown=products.filter(p=>{
  const matchesFilter=activeFilter==="Tous"||p.category===activeFilter;
  const searchable=[p.name,p.description,p.category].filter(Boolean).join(" ").toLocaleLowerCase("fr");
  return matchesFilter&&(!query||searchable.includes(query));
 });
 grid.innerHTML=shown.map(p=>`<article class="product-card"><button class="product-image product-image-button" type="button" data-view="${escapeAttr(p.id)}" aria-label="Voir ${escapeAttr(p.name)} en détail">${p.image?`<img src="${escapeAttr(p.image)}" alt="${escapeAttr(p.name)}" onerror="this.remove()">`:`<div class="image-placeholder">LUMÉO</div>`}<span class="zoom-hint">Voir en détail ↗</span></button><div class="product-info"><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||"Sélection LUMÉO")}</p><span class="product-price">${euro(p.price)}</span><button class="add-button" data-add="${escapeAttr(p.id)}">Ajouter +</button></div></article>`).join("");
 const emptyNote=document.getElementById("emptyNote");
 emptyNote.hidden=shown.length>0;
 emptyNote.textContent=query?`Aucun article ne correspond à « ${searchQuery.trim()} ».`:"Aucun article dans cette catégorie pour le moment.";
 const status=document.getElementById("searchStatus");
 status.textContent=query?`${shown.length} article${shown.length>1?"s":""} trouvé${shown.length>1?"s":""}`:"";
 grid.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>addToCart(b.dataset.add)));
 grid.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>openProductDetails(b.dataset.view)));
}

const productModal=document.getElementById("productModal");
function openProductDetails(id){
 const p=products.find(x=>x.id===id); if(!p)return;
 const media=document.getElementById("productModalMedia");
 media.innerHTML=p.image?`<img src="${escapeAttr(p.image)}" alt="${escapeAttr(p.name)}" onerror="this.outerHTML='<div class=\'image-placeholder\'>Photo indisponible</div>'">`:`<div class="image-placeholder">LUMÉO</div>`;
 document.getElementById("productModalName").textContent=p.name;
 document.getElementById("productModalDescription").textContent=p.description||"Sélection LUMÉO";
 document.getElementById("productModalPrice").textContent=euro(p.price);
 document.getElementById("productModalAdd").onclick=()=>{productModal.hidden=true;addToCart(id);};
 productModal.hidden=false;
}
document.getElementById("productModalClose").onclick=()=>productModal.hidden=true;
productModal.addEventListener("click",e=>{if(e.target===productModal)productModal.hidden=true;});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!productModal.hidden)productModal.hidden=true;});

function renderCart(){
 document.getElementById("cartCount").textContent=cart.reduce((s,x)=>s+x.qty,0);
 document.getElementById("cartTotal").textContent=euro(cart.reduce((s,x)=>s+x.price*x.qty,0));
 document.getElementById("cartItems").innerHTML=cart.length?cart.map(x=>`<div class="cart-row"><div><strong>${escapeHtml(x.name)}</strong><small>Quantité : ${x.qty} · ${euro(x.price)}</small></div><button class="remove" data-remove="${x.id}">Retirer</button></div>`).join(""):"<p class='muted'>Votre panier est encore vide.</p>";
 document.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{cart=cart.filter(x=>x.id!==b.dataset.remove);save();renderCart();}));
}
function addToCart(id){const p=products.find(x=>x.id===id);if(!p)return;const found=cart.find(x=>x.id===id);found?found.qty++:cart.push({...p,qty:1});save();renderCart();document.getElementById("cartOverlay").hidden=false;}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function escapeAttr(s=""){return escapeHtml(s);}
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));b.classList.add("active");activeFilter=b.dataset.filter;renderProducts();}));
const searchInput=document.getElementById("productSearch");
const clearSearch=document.getElementById("clearSearch");
searchInput.addEventListener("input",()=>{
 searchQuery=searchInput.value;
 clearSearch.hidden=!searchQuery;
 renderProducts();
});
clearSearch.addEventListener("click",()=>{
 searchInput.value="";
 searchQuery="";
 clearSearch.hidden=true;
 renderProducts();
 searchInput.focus();
});
document.getElementById("cartOpen").onclick=()=>document.getElementById("cartOverlay").hidden=false;
document.getElementById("cartClose").onclick=()=>document.getElementById("cartOverlay").hidden=true;
document.getElementById("cartOverlay").addEventListener("click",e=>{if(e.target.id==="cartOverlay")e.currentTarget.hidden=true;});
document.getElementById("checkoutBtn").onclick=()=>{document.getElementById("checkoutMessage").textContent="Prototype : aucun paiement n'est activé. Connectez un backend et PayPal Checkout avant toute vente.";};
const adminModal=document.getElementById("adminModal");
document.getElementById("adminOpen").onclick=()=>{adminModal.hidden=false;};
document.getElementById("adminClose").onclick=()=>adminModal.hidden=true;
adminModal.addEventListener("click",e=>{if(e.target===adminModal)adminModal.hidden=true;});
document.getElementById("loginBtn").onclick=()=>{if(document.getElementById("adminPassword").value===ADMIN_DEMO_CODE){document.getElementById("adminLogin").hidden=true;document.getElementById("adminPanel").hidden=false;renderAdmin();}else alert("Code incorrect.");};
document.getElementById("logoutBtn").onclick=()=>{document.getElementById("adminPanel").hidden=true;document.getElementById("adminLogin").hidden=false;document.getElementById("adminPassword").value="";};
function renderAdmin(){document.getElementById("adminProducts").innerHTML=products.map(p=>`<div class="admin-product-row"><span>${escapeHtml(p.name)} — ${euro(p.price)}</span><button data-delete="${p.id}">Supprimer</button></div>`).join("")||"<p class='muted'>Aucun article.</p>";document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{products=products.filter(p=>p.id!==b.dataset.delete);save();renderAdmin();renderProducts();});}
document.getElementById("productForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.currentTarget);products.unshift({id:"p"+Date.now(),name:f.get("name").trim(),price:Number(f.get("price")),category:f.get("category"),image:f.get("image").trim(),description:f.get("description").trim()});save();renderAdmin();renderProducts();e.currentTarget.reset();});
document.getElementById("year").textContent=new Date().getFullYear();
renderProducts();renderCart();
