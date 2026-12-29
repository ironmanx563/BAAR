const items=[["Espresso","Short and strong",90],["Cappuccino","Espresso, steamed milk, foam",140],["Butter croissant","Flaky, baked fresh",120],["Blueberry muffin","Soft, with juicy blueberries",110],["Veg sandwich","Grilled, with cheese",160],["Mocha","Chocolate coffee with cream",180],["Iced latte","Chilled milk coffee over ice",170]];
const photo={
  "Espresso": "images/espresso.jpg",
  "Cappuccino": "images/cappuccino.jpg",
  "Butter croissant": "images/butter-croissant.jpg",
  "Blueberry muffin": "images/blueberry-muffin.jpg",
  "Veg sandwich": "images/veg-sandwich.jpg",
  "Mocha": "images/mocha.jpg",
  "Iced latte": "images/iced-latte.jpg"
};
const cart={},notes={};
const note=i=>notes[i]?`<small>Add-ons: ${notes[i].replace(/&/g,"&amp;").replace(/</g,"&lt;")}</small>`:"";
document.addEventListener("input",e=>{if(e.target.type==="text")notes[e.target.dataset.i]=e.target.value.trim();});
const $=id=>document.getElementById(id);
const money=n=>"₹"+n.toFixed(2);
const box=$("box");
let shown="cart",view="cart",method="",order="",tip=0;

$("menu").innerHTML=items.map(([n,d,p],i)=>`<div class="item"><div class="left"><img src="${photo[n]}" alt="${n}"><div><b>${n}</b><small>${d}</small><input data-i="${i}" maxlength="60" placeholder="Add-ons? e.g. extra shot" aria-label="Add-ons for ${n}"></div></div><div class="right">${money(p)}<button data-a="less" data-i="${i}" aria-label="Remove one ${n}">−</button><span id="q${i}">0</span><button data-a="add" data-i="${i}" aria-label="Add one ${n}">+</button></div></div>`).join("");

function sums(){
  const sub=Object.entries(cart).reduce((s,[i,q])=>s+items[i][2]*q,0);
  const gst=Math.round(sub*5)/100;
  return{sub,gst,total:sub+gst};
}
const row=(a,b,c="")=>`<div class="row ${c}"><span>${a}</span><span>${b}</span></div>`;
function bill(){
  const s=sums();
  return Object.entries(cart).map(([i,q])=>row(`${items[i][0]} × ${q}${note(i)}`,money(items[i][2]*q))).join("")+row("Subtotal",money(s.sub),"total")+row("GST (5%)",money(s.gst))+row("Grand total",money(s.total),"total")+(tip?row("Tip",money(tip))+row("To pay",money(s.total+tip),"total"):"");
}
function render(){
  const count=Object.values(cart).reduce((a,b)=>a+b,0);
  $("cartBtn").textContent=`Cart (${count})`;
  items.forEach((_,i)=>$("q"+i).textContent=cart[i]||0);
  const act=(back,label,next,off="")=>`<div class="actions"><button data-a="${back[1]}">${back[0]}</button><button class="main" data-a="${next}" ${off}>${label}</button></div>`;
  let h;
  if(view==="cart"){
    const list=Object.entries(cart).map(([i,q])=>`<div class="item"><span>${items[i][0]}${note(i)}</span><div class="right"><button data-a="less" data-i="${i}" aria-label="Remove one">−</button>${q}<button data-a="add" data-i="${i}" aria-label="Add one">+</button></div></div>`).join("");
    h=`<h2>Your cart</h2>${list||"<p>Your cart is empty. Add something from the menu.</p>"}${row("Total",money(sums().sub),"total")}${act(["Close","close"],"View bill","bill",count?"":"disabled")}`;
  }else if(view==="bill"){
    h=`<h2>Your bill</h2><p>${order}</p>${bill()}${act(["Back","cart"],"Choose payment","pay")}`;
  }else if(view==="pay"){
    h=`<h2>Payment</h2><p>Demo only. No money is taken.</p>${["UPI","Card","Cash at counter"].map(m=>`<label><input type="radio" name="m" value="${m}" ${m===method?"checked":""}> ${m}</label>`).join("")}<p>Add a tip for the team (optional)</p>${[0,20,50,100].map(t=>`<label><input type="radio" name="t" value="${t}" ${t===tip?"checked":""}> ${t?"₹"+t:"No tip"}</label>`).join("")}${row("To pay",money(sums().total+tip),"total")}${act(["Back","bill"],"Place demo order","done",method?"":"disabled")}`;
  }else{
    h=`<div class="burst"><div class="tick">✓</div></div><h2 style="text-align:center">Order placed</h2><p>${order}, paying by ${method} (demo).</p>${bill()}<div class="actions"><button class="main" data-a="new">Start new order</button></div>`;
  }
  box.innerHTML=h;
  if(view!==shown&&box.open&&!matchMedia("(prefers-reduced-motion:reduce)").matches)box.animate([{opacity:0,transform:"translateX(40px)"},{opacity:1,transform:"none"}],{duration:300,easing:"ease-out"});
  if(view==="done"&&shown!=="done"&&!matchMedia("(prefers-reduced-motion:reduce)").matches){
    for(let k=0;k<30;k++){
      const s=box.querySelector(".burst").appendChild(document.createElement("i")),a=k/30*6.28,r=60+Math.random()*120;
      s.style.background=["#f4b400","#e0567a","#2f9e55","#2f74c0"][k%4];
      s.animate([{transform:"none",opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r*.6}px) rotate(${r*4}deg)`,opacity:0}],{duration:1200,easing:"ease-out",fill:"forwards"});
    }
  }
  shown=view;
}
document.addEventListener("click",e=>{
  const b=e.target.closest("button");
  if(!b)return;
  const a=b.dataset.a,i=b.dataset.i;
  if(b.id==="cartBtn"){if(view!=="done")view="cart";render();box.showModal();return;}
  if(a==="add")cart[i]=(cart[i]||0)+1;
  else if(a==="less"){if(!--cart[i])delete cart[i];}
  else if(a==="close"){box.close();return;}
  else if(a==="new"){for(const k in cart)delete cart[k];for(const k in notes)delete notes[k];document.querySelectorAll("#menu input").forEach(x=>x.value="");view="cart";method="";tip=0;box.close();}
  else if(a){view=a;if(a==="bill")order="Order GB-"+Date.now().toString().slice(-6);}
  render();
});
box.addEventListener("change",e=>{const t=e.target;if(t.name==="t")tip=Number(t.value);else method=t.value;render();});
const info={"Espresso":"Ground coffee, water","Cappuccino":"Espresso, milk, milk foam (contains milk)","Butter croissant":"Wheat flour, butter, milk, sugar, yeast, salt (contains gluten and milk)","Blueberry muffin":"Wheat flour, blueberries, sugar, butter, egg, milk, baking powder (contains gluten, egg and milk)","Veg sandwich":"Bread, zucchini, red pepper, onion, cheese, tomato spread (contains gluten and milk)","Mocha":"Espresso, milk, chocolate, whipped cream (contains milk)","Iced latte":"Espresso, chilled milk, ice (contains milk)"};
const pop=document.body.appendChild(document.createElement("dialog"));
pop.className="detail";
function details(card){
  const i=card.querySelector("[data-i]").dataset.i,[n,d,p]=items[i];
  pop.setAttribute("aria-label",n);
  pop.innerHTML=`<img src="${photo[n]}" alt="${n}" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px"><h2>${n}</h2><p>${d} · ${money(p)}</p><p><b>Ingredients:</b> ${info[n]}</p><p>Please tell us about any allergy before ordering.</p><button class="main">Close</button>`;
  pop.querySelector("button").onclick=()=>pop.close();
  pop.showModal();
}
$("menu").addEventListener("click",e=>{const c=e.target.closest(".item");if(c&&!e.target.closest("button,input"))details(c);});
document.querySelectorAll("#menu .left img").forEach(m=>{m.tabIndex=0;m.setAttribute("role","button");m.style.cursor="pointer";m.onkeydown=e=>{if(e.key==="Enter")details(m.closest(".item"));};});