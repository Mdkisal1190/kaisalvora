const SUPABASE_URL="https://sdwukvpgblwlnwhbibic.supabase.co",KEY="sb_publishable_H6WRi8GEb67MLbnYFCCtYA_UESFF6zs",db=window.supabase.createClient(SUPABASE_URL,KEY),$=id=>document.getElementById(id);let user=null;
const msg=(id,t)=>$(id).textContent=t,esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),slug=s=>s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)||"item";
function show(id,on){$(id).classList.toggle("hidden",!on)}
// Attach the login handler immediately so later dashboard setup cannot block sign-in.
const loginForm=$("loginForm");
if(!loginForm)throw new Error("Owner login form is missing from admin.html");
loginForm.addEventListener("submit",async e=>{
  e.preventDefault();
  const b=$("loginButton");
  b.disabled=true;
  msg("loginMessage","Signing in…");
  try{
    const email=$("email").value.trim(),password=$("password").value;
    if(!email||!password)throw Error("Email aur password dono bharo.");
    const{data,error}=await db.auth.signInWithPassword({email,password});
    if(error)throw error;
    if(!data.session)throw Error("Login session create nahi hua. Dobara try karo.");
    await check();
  }catch(err){
    show("loginPanel",true);show("deniedPanel",false);show("dashboard",false);
    msg("loginMessage","Login failed: "+(err.message||"Please try again."));
  }finally{b.disabled=false}
});
loginForm.dataset.handlerReady="true";
async function check(){
  try{
    const{data:{user:u},error:authError}=await db.auth.getUser();
    if(authError)throw authError;
    user=u;
    if(!u){
      show("loginPanel",true);show("deniedPanel",false);show("dashboard",false);show("logout",false);
      return;
    }
    const{data:p,error}=await db.from("profiles").select("role").eq("id",u.id).maybeSingle();
    if(error)throw Error("Login hua, lekin owner permission check nahi ho saka: "+error.message);
    if(p?.role!=="admin"){
      show("loginPanel",true);show("deniedPanel",false);show("dashboard",false);show("logout",false);
      msg("loginMessage","Yeh account Owner Admin nahi hai. Owner email se login karein.");
      return;
    }
    show("logout",true);
    await refreshAll();
    show("deniedPanel",false);show("loginPanel",false);show("dashboard",true);
  }catch(err){
    show("loginPanel",true);show("deniedPanel",false);show("dashboard",false);show("logout",false);
    msg("loginMessage","Admin panel error: "+(err.message||String(err)));
  }
}
async function refreshAll(){await Promise.all([loadCategories(),loadProducts(),loadDeals(),loadGames(),loadOrders(),loadUsers(),loadSettings()])}
async function loadCategories(){const{data,error}=await db.from("categories").select("id,name,description,is_active,sort_order").order("sort_order");if(error){$("categoryList").textContent=error.message;return}const active=(data||[]).filter(x=>x.is_active);$("pCategory").innerHTML='<option value="">No category</option>'+active.map(x=>'<option value="'+x.id+'">'+esc(x.name)+'</option>').join("");$("categoryList").innerHTML=(data||[]).map(x=>'<div class="admin-row"><div><b>'+esc(x.name)+'</b><small>'+(x.is_active?"Active":"Hidden")+' · '+esc(x.description||"")+'</small></div><div class="row-actions"><button class="ghost" data-cat-edit="'+x.id+'">Edit</button><button class="ghost" data-cat-toggle="'+x.id+'" data-active="'+(!x.is_active)+'">'+(x.is_active?"Hide":"Activate")+'</button></div></div>').join("")||'<p class="muted">No categories yet.</p>'}
async function loadProducts(){const{data,error}=await db.from("products").select("id,title,short_description,description,price,currency,status,is_featured,category_id,created_at").order("created_at",{ascending:false});if(error){$("productList").textContent=error.message;return}const rows=data||[];$("productCount").textContent=rows.length;$("productList").innerHTML=rows.map(p=>'<div class="admin-row"><div><b>'+esc(p.title)+'</b><small>'+esc(p.currency)+' '+Number(p.price).toFixed(2)+' · '+esc(p.status)+(p.is_featured?" · Featured":"")+'</small></div><div class="row-actions"><button class="ghost" data-product-edit="'+p.id+'">Edit</button><button class="ghost" data-product-file="'+p.id+'">Replace file</button><button class="ghost" data-product-cover="'+p.id+'">Cover</button><button class="ghost" data-product-feature="'+p.id+'" data-feature="'+(!p.is_featured)+'">'+(p.is_featured?"Unfeature":"Feature")+'</button><button class="ghost" data-product-status="'+p.id+'" data-status="'+(p.status==="published"?"draft":"published")+'">'+(p.status==="published"?"Unpublish":"Publish")+'</button><button class="danger" data-product-delete="'+p.id+'">Delete</button></div></div>').join("")||'<p class="muted">No products yet.</p>'}
async function loadDeals(){const{data,error}=await db.from("deals").select("id,title,status").order("created_at",{ascending:false});if(error){$("dealList").textContent=error.message;return}const rows=data||[];$("dealCount").textContent=rows.length;$("dealList").innerHTML=rows.map(x=>'<div class="admin-row"><div><b>'+esc(x.title)+'</b><small>'+esc(x.status)+'</small></div><div class="row-actions"><button class="ghost" data-deal-edit="'+x.id+'">Edit</button><button class="ghost" data-deal-status="'+x.id+'" data-status="'+(x.status==="published"?"draft":"published")+'">'+(x.status==="published"?"Unpublish":"Publish")+'</button><button class="danger" data-deal-delete="'+x.id+'">Delete</button></div></div>').join("")||'<p class="muted">No deals yet.</p>'}
async function loadGames(){const{data,error}=await db.from("games").select("id,title,status").order("created_at",{ascending:false});if(error){$("gameList").textContent=error.message;return}const rows=data||[];$("gameCount").textContent=rows.length;$("gameList").innerHTML=rows.map(x=>'<div class="admin-row"><div><b>'+esc(x.title)+'</b><small>'+esc(x.status)+'</small></div><div class="row-actions"><button class="ghost" data-game-edit="'+x.id+'">Edit</button><button class="ghost" data-game-status="'+x.id+'" data-status="'+(x.status==="published"?"draft":"published")+'">'+(x.status==="published"?"Unpublish":"Publish")+'</button><button class="danger" data-game-delete="'+x.id+'">Delete</button></div></div>').join("")||'<p class="muted">No games yet.</p>'}
async function loadOrders(){const{data,error}=await db.from("orders").select("id,order_number,user_id,status,currency,total,created_at").order("created_at",{ascending:false}).limit(100);if(error){$("orderList").textContent=error.message;return}const rows=data||[];$("orderCount").textContent=rows.length;$("orderList").innerHTML=rows.map(o=>'<div class="admin-row"><div><b>'+esc(o.order_number)+'</b><small>'+esc(o.user_id)+' · '+esc(o.currency)+' '+Number(o.total).toFixed(2)+' · '+new Date(o.created_at).toLocaleDateString()+'</small></div><div class="row-actions"><select data-order-status="'+o.id+'" aria-label="Order status"><option '+(o.status==="pending"?"selected":"")+' value="pending">Pending</option><option '+(o.status==="completed"?"selected":"")+' value="completed">Completed</option><option '+(o.status==="cancelled"?"selected":"")+' value="cancelled">Cancelled</option><option '+(o.status==="refunded"?"selected":"")+' value="refunded">Refunded</option></select><button class="ghost" data-order-save="'+o.id+'">Save</button></div></div>').join("")||'<p class="muted">No orders yet.</p>'}
async function loadUsers(){const{data,error}=await db.from("profiles").select("id,display_name,role,created_at").order("created_at",{ascending:false}).limit(200);if(error){$("userList").textContent=error.message;return}const rows=data||[];$("userCount").textContent=rows.length;$("userList").innerHTML=rows.map(p=>'<div class="admin-row"><div><b>'+esc(p.display_name||"New account")+'</b><small>'+esc(p.id)+' · '+esc(p.role)+' · '+new Date(p.created_at).toLocaleDateString()+'</small></div><span class="muted">Read only</span></div>').join("")||'<p class="muted">No accounts yet.</p>'}
const settingIds={sEyebrow:"eyebrow",sHeadline:"headline",sDescription:"description",sNote:"hero_note",sMarketTitle:"marketplace_title",sMarketDescription:"marketplace_description",sGamingTitle:"gaming_title",sGamingDescription:"gaming_description",sDealsTitle:"deals_title",sDealsDescription:"deals_description",sAnnouncement:"announcement"};
async function loadSettings(){const{data,error}=await db.from("site_settings").select("setting_value").eq("setting_key","homepage").maybeSingle();if(error){msg("settingsMessage",error.message);return}const v=data?.setting_value||{};for(const[id,key]of Object.entries(settingIds))$(id).value=v[key]||""}

$("logout").onclick=$("signOutDenied").onclick=async()=>{await db.auth.signOut();await check()};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));["overview","products","categories","deals","games","orders","users","settings"].forEach(x=>show(x+"Tab",b.dataset.tab===x))});
$("productForm").onsubmit=async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;msg("productMessage","Saving product and uploading file…");try{const file=$("pFile").files[0];if(!file)throw Error("Choose the digital product file.");const title=$("pTitle").value.trim(),id=crypto.randomUUID(),base=user.id+"/"+id;let coverPath=null,filePath=base+"/"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_");const cover=$("pCover").files[0];if(cover){coverPath=user.id+"/covers/"+id+"-"+cover.name.replace(/[^a-zA-Z0-9._-]/g,"_");const up=await db.storage.from("kaisalvora-media").upload(coverPath,cover,{contentType:cover.type,upsert:false});if(up.error)throw up.error}const{error:pe}=await db.from("products").insert({id,owner_id:user.id,category_id:$("pCategory").value||null,title,slug:slug(title)+"-"+id.slice(0,6),short_description:$("pShort").value.trim(),description:$("pDescription").value.trim(),price:Number($("pPrice").value),currency:"BDT",cover_image_path:coverPath,status:$("pPublish").checked?"published":"draft",published_at:$("pPublish").checked?new Date().toISOString():null});if(pe)throw pe;const upf=await db.storage.from("kaisalvora-products").upload(filePath,file,{contentType:file.type||"application/octet-stream",upsert:false});if(upf.error){await db.from("products").delete().eq("id",id);throw upf.error}const{error:fe}=await db.from("product_files").insert({product_id:id,storage_path:filePath,file_name:file.name,file_size_bytes:file.size,mime_type:file.type||null});if(fe)throw fe;msg("productMessage","Product saved successfully.");$("productForm").reset();await Promise.all([loadProducts(),loadCategories()])}catch(err){msg("productMessage",err.message||"Could not save product.")}finally{b.disabled=false}};
$("categoryForm").onsubmit=async e=>{e.preventDefault();const name=$("cName").value.trim();const{error}=await db.from("categories").insert({name,slug:slug(name),description:$("cDescription").value.trim(),is_active:true,sort_order:Math.floor(Date.now()/1000)});msg("categoryMessage",error?error.message:"Category added.");if(!error){$("categoryForm").reset();loadCategories()}};
$("dealForm").onsubmit=async e=>{e.preventDefault();const{error}=await db.from("deals").insert({title:$("dTitle").value.trim(),description:$("dDescription").value.trim(),merchant_name:$("dMerchant").value.trim(),destination_url:$("dUrl").value.trim(),image_url:$("dImage").value.trim()||null,status:"published"});msg("dealMessage",error?error.message:"Deal published.");if(!error){$("dealForm").reset();loadDeals()}};
$("gameForm").onsubmit=async e=>{e.preventDefault();const title=$("gTitle").value.trim();const{error}=await db.from("games").insert({title,slug:slug(title)+"-"+crypto.randomUUID().slice(0,6),description:$("gDescription").value.trim(),thumbnail_url:$("gImage").value.trim()||null,game_url:$("gUrl").value.trim()||null,status:"published"});msg("gameMessage",error?error.message:"Game published.");if(!error){$("gameForm").reset();loadGames()}};
$("settingsForm").onsubmit=async e=>{e.preventDefault();const value={};for(const[id,key]of Object.entries(settingIds))value[key]=$(id).value.trim();const{error}=await db.from("site_settings").upsert({setting_key:"homepage",setting_value:value,updated_at:new Date().toISOString()},{onConflict:"setting_key"});msg("settingsMessage",error?error.message:"Homepage settings saved.");};
document.addEventListener("click",async e=>{const t=e.target;
if(t.dataset.productFile||t.dataset.productCover){
 const id=t.dataset.productFile||t.dataset.productCover,kind=t.dataset.productFile?"file":"cover";
 const input=document.createElement("input");input.type="file";input.accept=kind==="cover"?"image/png,image/jpeg,image/webp":"*/*";
 input.onchange=async()=>{
  const file=input.files&&input.files[0];if(!file)return;
  const bucket=kind==="cover"?"kaisalvora-media":"kaisalvora-products",limit=kind==="cover"?10*1024*1024:50*1024*1024;
  if(file.size>limit){msg("productMessage","File too large. Maximum "+(kind==="cover"?"10 MB for cover images.":"50 MB for product files."));return}
  if(kind==="cover"&&!["image/png","image/jpeg","image/webp"].includes(file.type)){msg("productMessage","Cover must be PNG, JPG or WEBP.");return}
  const clean=file.name.replace(/[^a-zA-Z0-9._-]/g,"_"),path=kind==="cover"?user.id+"/covers/"+id+"-"+crypto.randomUUID()+"-"+clean:user.id+"/"+id+"/"+crypto.randomUUID()+"-"+clean;
  msg("productMessage","Uploading replacement "+(kind==="cover"?"cover…":"file…"));
  const uploaded=await db.storage.from(bucket).upload(path,file,{contentType:file.type||"application/octet-stream",upsert:false});
  if(uploaded.error){msg("productMessage",uploaded.error.message);return}
  let oldPath=null,saveError=null;
  if(kind==="cover"){
   const{data:product,error}=await db.from("products").select("cover_image_path").eq("id",id).single();
   if(error)saveError=error;else{oldPath=product.cover_image_path;const{error:er}=await db.from("products").update({cover_image_path:path}).eq("id",id);saveError=er}
  }else{
   const{data:existing,error}=await db.from("product_files").select("id,storage_path").eq("product_id",id).limit(1).maybeSingle();
   if(error)saveError=error;else if(existing){oldPath=existing.storage_path;const{error:er}=await db.from("product_files").update({storage_path:path,file_name:file.name,file_size_bytes:file.size,mime_type:file.type||null}).eq("id",existing.id);saveError=er}
   else{const{error:er}=await db.from("product_files").insert({product_id:id,storage_path:path,file_name:file.name,file_size_bytes:file.size,mime_type:file.type||null});saveError=er}
  }
  if(saveError){await db.storage.from(bucket).remove([path]);msg("productMessage","Could not save replacement: "+saveError.message);return}
  if(oldPath)await db.storage.from(bucket).remove([oldPath]);
  msg("productMessage",kind==="cover"?"Cover image replaced successfully.":"Digital product file replaced successfully.");
  await loadProducts();
 };
 input.click();
}
if(t.dataset.productEdit){const{data:p,error}=await db.from("products").select("title,short_description,description,price").eq("id",t.dataset.productEdit).single();if(error)return alert(error.message);const title=prompt("Product title",p.title);if(title===null)return;const short_description=prompt("Short description",p.short_description||"");if(short_description===null)return;const description=prompt("Full description",p.description||"");if(description===null)return;const price=prompt("Price in BDT",p.price);if(price===null||!Number.isFinite(Number(price))||Number(price)<0)return alert("Enter a valid non-negative price.");const{error:er}=await db.from("products").update({title:title.trim(),slug:slug(title)+"-"+t.dataset.productEdit.slice(0,6),short_description,description,price:Number(price)}).eq("id",t.dataset.productEdit);if(er)alert(er.message);loadProducts()}
if(t.dataset.productFeature){const{error}=await db.from("products").update({is_featured:t.dataset.feature==="true"}).eq("id",t.dataset.productFeature);if(error)alert(error.message);loadProducts()}
if(t.dataset.productStatus){const{error}=await db.from("products").update({status:t.dataset.status,published_at:t.dataset.status==="published"?new Date().toISOString():null}).eq("id",t.dataset.productStatus);if(error)alert(error.message);loadProducts()}
if(t.dataset.productDelete&&confirm("Delete this product record? Its stored files may need separate cleanup.")){const{error}=await db.from("products").delete().eq("id",t.dataset.productDelete);if(error)alert(error.message);loadProducts()}
if(t.dataset.catEdit){const{data:c}=await db.from("categories").select("name,description").eq("id",t.dataset.catEdit).single();const name=prompt("Category name",c.name);if(name===null)return;const description=prompt("Description",c.description||"");if(description===null)return;const{error}=await db.from("categories").update({name:name.trim(),slug:slug(name),description}).eq("id",t.dataset.catEdit);if(error)alert(error.message);loadCategories()}
if(t.dataset.catToggle){const{error}=await db.from("categories").update({is_active:t.dataset.active==="true"}).eq("id",t.dataset.catToggle);if(error)alert(error.message);loadCategories()}
for(const kind of ["deal","game"]){if(t.dataset[kind+"Edit"]){const id=t.dataset[kind+"Edit"],table=kind==="deal"?"deals":"games",fields=kind==="deal"?["title","description","merchant_name","destination_url","image_url"]:["title","description","thumbnail_url","game_url"];const{data:item,error}=await db.from(table).select(fields.join(",")).eq("id",id).single();if(error){alert(error.message);continue}const patch={};for(const f of fields){const val=prompt(f.replaceAll("_"," "),item[f]||"");if(val===null){Object.keys(patch).length=0;break}patch[f]=val.trim()||null}if(!Object.keys(patch).length)continue;if(kind==="game")patch.slug=slug(patch.title)+"-"+id.slice(0,6);const{error:er}=await db.from(table).update(patch).eq("id",id);if(er)alert(er.message);kind==="deal"?loadDeals():loadGames()}
const status=t.dataset[kind+"Status"];if(status){const{error}=await db.from(kind==="deal"?"deals":"games").update({status:t.dataset.status}).eq("id",status);if(error)alert(error.message);kind==="deal"?loadDeals():loadGames()}const del=t.dataset[kind+"Delete"];if(del&&confirm("Delete this "+kind+"?")){const{error}=await db.from(kind==="deal"?"deals":"games").delete().eq("id",del);if(error)alert(error.message);kind==="deal"?loadDeals():loadGames()}}
if(t.dataset.orderSave){const sel=document.querySelector('[data-order-status="'+t.dataset.orderSave+'"]');const{error}=await db.from("orders").update({status:sel.value,updated_at:new Date().toISOString()}).eq("id",t.dataset.orderSave);if(error)alert(error.message);else alert("Order status saved.");loadOrders()}
});
check();