const $ = id => document.getElementById(id);
const FARE = "Tam: 20.00 TL / Öğrenci: 9.76 TL";
const TRAFFIC = 1.1;

const STOPS = Object.fromEntries([
  ["BEY","Beylikdüzü Sondurak","Beylikdüzü",70,390,0,"Kapalı Bekleme Alanı, Biletmatik"],
  ["AVC","Avcılar Merkez","Avcılar",165,340,1,"Metrobüs Aktarma, Asansör"],
  ["ISP","Ispartakule / Bahçeşehir","Başakşehir",140,155,0,"Akıllı Durak Panosu"],
  ["IKT","İkitelli Sanayi","Başakşehir",255,120,1,"Metro M3 / M9 Aktarma"],
  ["KCK","Küçükçekmece","Küçükçekmece",250,375,0,"Marmaray Aktarma"],
  ["SIR","Şirinevler","Bahçelievler",345,315,0,"M1A Metro & Metrobüs"],
  ["CEV","Cevizlibağ","Zeytinburnu",430,330,1,"T1 Tramvay & Metrobüs Merkezi"],
  ["TAK","Taksim Meydan","Beyoğlu",505,245,1,"M2 Metro & Füniküler"],
  ["MEC","Mecidiyeköy","Şişli",470,165,1,"M2 / M7 Metro & Metrobüs"],
  ["LEV","4. Levent","Kağıthane",495,80,0,"M2 Metro Aktarma"],
  ["KAV","Kavacık Köprüsü","Beykoz",645,115,0,"Kuzey Çevreyolu Bağlantısı"],
  ["KOZ","Kozyatağı","Kadıköy",705,270,1,"M4 / M8 Metro Aktarma"],
  ["KAD","Kadıköy Rıhtım","Kadıköy",635,355,1,"Şehir Hatları Vapur & M4 Metro"],
  ["KRT","Kartal Köprüsü","Kartal",810,340,0,"M4 Metro & YHT Bağlantısı"],
  ["TUZ","Tuzla Tersane","Tuzla",875,400,0,"Marmaray & Peron Alanı"]
].map(([id,name,district,x,y,hub,features]) => [id, { id, name, district, x, y, hub: !!hub, features }]));

const LINES = [
  ["34AS","Avcılar - Kadıköy (Metrobüs Hattı)","#b91c1c",5,"Tam: 27.00 TL / Öğrenci: 13.18 TL","AVC KCK SIR CEV MEC KAD"],
  ["146T","Bahçeşehir - İkitelli - Taksim","#1d4ed8",7,FARE,"ISP IKT SIR CEV TAK"],
  ["500T","Tuzla - Kavacık - Cevizlibağ","#15803d",8,"Çift Bilet (Tam: 40.00 TL)","TUZ KRT KOZ KAV LEV MEC CEV"],
  ["145T","Beylikdüzü - Taksim Ekspres","#b45309",6,FARE,"BEY AVC KCK CEV TAK"],
  ["129T","Kozyatağı - Mecidiyeköy - Taksim","#4338ca",6,FARE,"KOZ KAD MEC TAK"]
].map(([code,name,color,avg,fare,r]) => ({ code, name, color, avg, fare, route: r.split(" ") }));

const LINE_MAP = Object.fromEntries(LINES.map(l => [l.code, l]));

const FLEET = [
  ["A-104","34 HO 1923","34AS",0,.45,82,"Mercedes Capacity (Körüklü)"],
  ["A-118","34 HO 4412","34AS",2,.70,55,"Mercedes Capacity (Körüklü)"],
  ["A-125","34 HO 8801","34AS",4,.20,40,"Otokar Kent XL"],
  ["B-209","34 TP 3310","146T",0,.60,65,"Otokar Kent LF"],
  ["B-214","34 TP 7105","146T",2,.35,48,"BMC Procity"],
  ["C-501","34 TN 5001","500T",1,.50,91,"Mercedes Conecto"],
  ["C-508","34 TN 5042","500T",3,.80,74,"Mercedes Conecto"],
  ["C-512","34 TN 5089","500T",5,.15,35,"Otokar Kent LF"],
  ["D-402","34 BL 1453","145T",1,.30,60,"BMC Procity"],
  ["E-129","34 KD 1290","129T",0,.55,50,"Mercedes Conecto"]
].map(([id,plate,line,seg,prog,occ,model]) => ({ id, plate, line, seg, prog, occ, model }));

let filter = "ALL", simSpeed = 1, totalMin = 840;
const eta = (seg, l) => Math.max(1, Math.round(seg * l.avg * TRAFFIC));
const badge = l => `<span class="badge" style="background:${l.color}">${l.code}</span>`;

window.onload = () => {
  const opts = Object.values(STOPS).sort((a,b) => a.name.localeCompare(b.name,"tr"))
    .map(s => `<option value="${s.id}">${s.name} (${s.district})</option>`).join("");
  ["startStop","endStop","inspectStop"].forEach(id => $(id).innerHTML = opts);
  $("startStop").value = "ISP"; $("endStop").value = "KAD"; $("inspectStop").value = "CEV";
  renderFilters(); drawNetwork(); updateAll();
  setInterval(() => { stepSim(); updateAll(); }, 1000);
};

function swapStops() {
  [$("startStop").value, $("endStop").value] = [$("endStop").value, $("startStop").value];
  calculateRoute();
}

function toggleSpeed() {
  simSpeed = simSpeed === 1 ? 2 : simSpeed === 2 ? 5 : 1;
  $("speedBtn").textContent = `Simülasyon Hızı: ${simSpeed}x`;
}

function stepSim() {
  totalMin += 0.25 * simSpeed;
  const h = String(Math.floor(totalMin / 60) % 24).padStart(2, "0");
  const m = String(Math.floor(totalMin % 60)).padStart(2, "0");
  $("clock").textContent = `${h}:${m}`;
  FLEET.forEach(b => {
    b.prog += (0.07 * simSpeed) / TRAFFIC;
    if (b.prog >= 1) {
      b.prog -= 1;
      b.seg = (b.seg + 1) % (LINE_MAP[b.line].route.length - 1);
      b.occ = Math.min(98, Math.max(15, b.occ + Math.floor(Math.random() * 15) - 7));
    }
  });
}

function drawNetwork() {
  $("routesLayer").innerHTML = LINES.map((l, i) => {
    if (filter !== "ALL" && filter !== l.code) return "";
    const off = (i - 2) * 3.5;
    const d = l.route.map((id, k) => `${k ? "L" : "M"}${STOPS[id].x + off} ${STOPS[id].y + off}`).join(" ");
    return `<path d="${d}" fill="none" stroke="${l.color}" stroke-width="${filter === l.code ? 4.5 : 3}" stroke-linejoin="round" stroke-linecap="round" opacity="${filter === "ALL" ? .75 : 1}"/>`;
  }).join("");

  $("stopsLayer").innerHTML = Object.values(STOPS).map(s => `
    <g class="stop-group" onclick="selectStop('${s.id}')">
      <circle cx="${s.x}" cy="${s.y}" r="${s.hub ? 7 : 5}" fill="${s.hub ? "#0f172a" : "#fff"}" stroke="#0f172a" stroke-width="2.5"/>
      <text x="${s.x}" y="${s.y - 11}" text-anchor="middle" font-size="${s.hub ? 11.5 : 10.5}" font-weight="${s.hub ? 700 : 600}" fill="#1e293b">${s.name.split(" ")[0]}</text>
    </g>`).join("");
}

function updateBuses() {
  $("busesLayer").innerHTML = FLEET.filter(b => filter === "ALL" || filter === b.line).map(b => {
    const l = LINE_MAP[b.line], a = STOPS[l.route[b.seg]], c = STOPS[l.route[b.seg + 1]];
    const x = a.x + (c.x - a.x) * b.prog - 18, y = a.y + (c.y - a.y) * b.prog - 9;
    return `<g transform="translate(${x},${y})"><rect width="36" height="18" rx="3" fill="${l.color}" stroke="#fff" stroke-width="1.5"/><text x="18" y="12.5" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="700">${l.code}</text></g>`;
  }).join("");
}

function nextEta(code, idx) {
  const near = FLEET.filter(b => b.line === code && b.seg < idx).sort((a,b) => (b.seg + b.prog) - (a.seg + a.prog))[0];
  return near ? eta(idx - (near.seg + near.prog), LINE_MAP[code]) : null;
}

function calculateRoute() {
  const s = $("startStop").value, e = $("endStop").value, box = $("routeResult");
  box.classList.remove("hidden");
  if (s === e) return box.innerHTML = `<b class="warn">Başlangıç ve hedef durak aynı seçildi.</b>`;

  const direct = LINES.map(l => [l, l.route.indexOf(s), l.route.indexOf(e)]).filter(([,si,ei]) => si !== -1 && ei > si);
  if (direct.length) {
    return box.innerHTML = `<div style="font-weight:700;margin-bottom:6px;color:var(--ok)">Direkt Ulaşım (${direct.length} Hat)</div>` +
      direct.map(([l,si,ei]) => {
        const sc = ei - si, tr = Math.round(sc * l.avg * TRAFFIC), w = nextEta(l.code, si);
        return `<div class="route-card">${badge(l)}<b>${l.name}</b><br>• ${sc} durak (${tr} dk) • Bekleme: <b>${w ? w + " dk" : "Sefer bekleniyor"}</b><br>• Toplam: <b style="color:var(--pri)">${tr + (w || 5)} dk</b> • ${l.fare}</div>`;
      }).join("");
  }

  const transfers = [];
  LINES.forEach(l1 => {
    const si = l1.route.indexOf(s); if (si < 0) return;
    l1.route.slice(si + 1).forEach((tId, k) => LINES.forEach(l2 => {
      if (l1 === l2) return;
      const ti = l2.route.indexOf(tId), ei = l2.route.indexOf(e);
      if (ti >= 0 && ei > ti) transfers.push({
        l1, l2, stop: STOPS[tId], s1: k + 1, s2: ei - ti,
        total: Math.round((k + 1) * l1.avg * TRAFFIC) + Math.round((ei - ti) * l2.avg * TRAFFIC) + 4
      });
    }));
  });

  if (!transfers.length) return box.innerHTML = `<span style="color:var(--err)">Aktif yönlü güzergah bulunamadı (Ters yön kontrolü yapınız).</span>`;
  const best = transfers.sort((a,b) => a.total - b.total)[0];
  box.innerHTML = `<div style="font-weight:700;margin-bottom:6px;color:var(--pri)">1 Aktarmalı En Hızlı Güzergah</div>
    <div class="route-card"><b>1.</b> ${badge(best.l1)} (${best.s1} durak)<br><b>2. Aktarma:</b> <u>${best.stop.name}</u><br><b>3.</b> ${badge(best.l2)} (${best.s2} durak)<br>Toplam: <b style="color:var(--pri)">${best.total} dakika</b></div>`;
}

function updateStopDetails() {
  const id = $("inspectStop").value, stop = STOPS[id];
  const passing = LINES.filter(l => l.route.includes(id));
  $("stopMetaInfo").innerHTML = `<b>${stop.name}</b> (${stop.district})<br>Donanım: ${stop.features}<div style="margin-top:6px">Geçen Hatlar: ${passing.map(badge).join("")}</div>`;

  const arrivals = passing.flatMap(l => {
    const idx = l.route.indexOf(id);
    return FLEET.filter(b => b.line === l.code && b.seg < idx).map(b => {
      const rem = idx - (b.seg + b.prog);
      return { l, b, min: eta(rem, l), left: Math.ceil(rem) };
    });
  }).sort((a,b) => a.min - b.min);

  $("arrivalsList").innerHTML = arrivals.length
    ? arrivals.map(({l,b,min,left}) => `<div class="arrival-row"><div>${badge(l)}<b>${b.plate}</b><div class="muted">${left} durak kaldı • Doluluk: %${b.occ}</div></div><div class="eta ${min <= 2 ? "urgent" : ""}">${min} dk</div></div>`).join("")
    : `<p class="muted">Bu durağa şu an yaklaşmakta olan araç bulunmuyor.</p>`;
}

function renderFilters() {
  $("lineFilters").innerHTML = [["ALL","Tüm Hatlar"], ...LINES.map(l => [l.code, l.code])]
    .map(([c,t]) => `<button class="filter-btn ${filter === c ? "active" : ""}" onclick="setLineFilter('${c}')">${t}</button>`).join("");
}

function setLineFilter(c) {
  filter = c; renderFilters(); drawNetwork(); updateAll();
  const l = LINE_MAP[c];
  $("activeLineSummary").textContent = l ? `${l.code} (${l.name}) • ${l.fare}` : "Tüm hatlar gösteriliyor. Detay için haritadaki duraklara tıklayın.";
}

function selectStop(id) { $("inspectStop").value = id; updateStopDetails(); }

function updateTable() {
  const list = filter === "ALL" ? FLEET : FLEET.filter(b => b.line === filter);
  $("busCountTag").textContent = `${list.length} Aktif Araç`;
  $("fleetTableBody").innerHTML = list.map(b => {
    const l = LINE_MAP[b.line];
    return `<tr><td>${badge(l)}</td><td><b>${b.id}</b> <span class="muted">(${b.plate})</span></td><td>${STOPS[l.route[b.seg]].name} çıkışı</td><td><b>${STOPS[l.route[b.seg + 1]].name}</b></td><td style="color:var(--pri);font-weight:700">${eta(1 - b.prog, l)} dk</td><td>%${b.occ}</td><td class="muted">${b.model}</td></tr>`;
  }).join("");
}

function updateAll() { updateBuses(); updateStopDetails(); updateTable(); }
