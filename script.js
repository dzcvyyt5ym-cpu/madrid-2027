async function loadPortal(){
  try{
    const response = await fetch("data.json");
    if(!response.ok) throw new Error("Não foi possível carregar data.json");
    const data = await response.json();
    render(data);
  }catch(error){
    console.error(error);
    document.getElementById("itinerary").innerHTML = '<div class="empty-state">Não foi possível carregar o programa. Tenta atualizar a página.</div>';
  }
}
function render(data){
  const event = data.event || {};
  const dateLabel = document.getElementById("event-date-label");
  if(event.date){
    const date = new Date(event.date + "T12:00:00");
    dateLabel.textContent = date.toLocaleDateString("pt-PT",{day:"numeric",month:"long",year:"numeric"}).toUpperCase();
    startCountdown(date);
  }else{
    dateLabel.textContent = `${event.year || 2027} · DATA A ANUNCIAR`;
    document.getElementById("countdown-note").textContent = "A data será anunciada em breve. Guarda energia. 🍻";
  }
  const itinerary = document.getElementById("itinerary");
  if(data.days && data.days.length){
    itinerary.innerHTML = data.days.map(day => `
      <article class="day-card">
        <div class="day-title"><h3>${escapeHTML(day.title)}</h3><span>${escapeHTML(day.dateLabel || "")}</span></div>
        ${(day.activities || []).map(activity => `
          <div class="activity">
            <div class="activity-time">${escapeHTML(activity.time || "A definir")}</div>
            <div><h4>${escapeHTML(activity.title)}</h4><p>${escapeHTML(activity.description || "")}</p></div>
            ${activity.mapsUrl ? `<a href="${safeUrl(activity.mapsUrl)}" target="_blank" rel="noopener">VER MAPA ↗</a>` : ""}
          </div>`).join("")}
      </article>`).join("");
  }
  const info = document.getElementById("info-cards");
  if(data.info && data.info.length){
    info.innerHTML = data.info.map(card => `<article class="info-card"><span class="card-icon">${escapeHTML(card.icon || "✦")}</span><h3>${escapeHTML(card.title || "")}</h3><p>${escapeHTML(card.text || "")}</p></article>`).join("");
  }
  document.getElementById("organizers").innerHTML = (data.organizers || []).map(name => `<span class="organizer-pill">${escapeHTML(name)}</span>`).join("");
  document.getElementById("updated-at").textContent = event.updatedAt || "a anunciar";
}
function startCountdown(date){
  const target = date.getTime();
  function tick(){
    let distance = target - Date.now();
    if(distance < 0){document.getElementById("countdown-note").textContent="Chegou a hora! Madrid, aqui vamos nós. 🍻";return;}
    const units=[Math.floor(distance/86400000),Math.floor(distance/3600000)%24,Math.floor(distance/60000)%60,Math.floor(distance/1000)%60];
    document.querySelectorAll("#countdown strong").forEach((el,i)=>el.textContent=String(units[i]).padStart(2,"0"));
    document.getElementById("countdown-note").textContent="O relógio já está a contar. Prepara-te!";
    setTimeout(tick,1000);
  }
  tick();
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function safeUrl(value){try{const u=new URL(value);return ["https:","http:"].includes(u.protocol)?u.href:"#";}catch{return "#";}}
loadPortal();
