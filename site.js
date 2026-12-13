const $=s=>document.querySelector(s);
function setupList({items,fields,render,searchId,chipsId,listId,chipKey}){
  let q="",tag="All";
  const tags=["All",...new Set(items.flatMap(chipKey))];
  $(chipsId).innerHTML=tags.map(t=>`<button class="chip${t==="All"?" on":""}" data-t="${t}">${t}</button>`).join("");
  function draw(){
    const r=items.filter(i=>(tag==="All"||chipKey(i).includes(tag))&&fields(i).join(" ").toLowerCase().includes(q));
    $(listId).innerHTML=r.length?r.map(render).join(""):'<div class="empty">Nothing found.</div>';
  }
  $(searchId).oninput=e=>{q=e.target.value.toLowerCase().trim();draw()};
  $(chipsId).onclick=e=>{const b=e.target.closest(".chip");if(!b)return;tag=b.dataset.t;
    document.querySelectorAll(chipsId+" .chip").forEach(c=>c.classList.toggle("on",c===b));draw()};
  draw();
}
const tagHtml=a=>a.map(t=>`<span class="tag">#${t}</span>`).join("");
if($("#appList")) setupList({
  items:APPS, searchId:"#q", chipsId:"#chips", listId:"#appList",
  chipKey:a=>[a.platform,...a.tags],
  fields:a=>[a.name,a.desc,a.platform,...a.tags],
  render:a=>`<div class="card"><div class="card-top">
    ${a.icon.startsWith("fa-")?`<div class="icon"><i class="${a.icon}"></i></div>`:`<img class="icon" src="${a.icon}" alt="">`}
    <div><h3>${a.name}</h3><div class="meta">${a.platform} · v${a.version} · ${a.size}</div></div></div>
    <p>${a.desc}</p><div class="tags">${tagHtml([a.platform.toLowerCase(),...a.tags])}</div>
    <a class="btn" href="${a.link}" target="_blank" rel="noopener">${a.label||"Get"}</a></div>`
});
if($("#blogList")) {
  setupList({
    items:BLOGS, searchId:"#q", chipsId:"#chips", listId:"#blogList",
    chipKey:b=>b.tags, fields:b=>[b.title,b.summary,...b.tags],
    render:b=>`<div class="card" style="cursor:pointer" onclick="openPost(${BLOGS.indexOf(b)})">
      ${b.cover?`<img class="cover" src="${b.cover}" alt="">`:""}<div class="meta">${b.date}</div>
      <h3>${b.title}</h3><p>${b.summary}</p><div class="tags">${tagHtml(b.tags)}</div></div>`
  });
  window.openPost=i=>{const b=BLOGS[i];$("#post").innerHTML=`<div class="post"><div class="meta">${b.date}</div><h1>${b.title}</h1><div class="tags">${tagHtml(b.tags)}</div><div class="body">${b.body}</div></div>`;
    $("#postModal").style.display="block";document.body.style.overflow="hidden"};
  window.closePost=()=>{$("#postModal").style.display="none";document.body.style.overflow=""};
}
