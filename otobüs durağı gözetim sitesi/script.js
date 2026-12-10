// 1. DURAK AĞI (Lineer olmayan, kuzey-güney ve doğu-batı yönünde sapan koordinatlar)
const STOPS = {
    "BEY": { id: "BEY", name: "Beylikdüzü Sondurak", district: "Beylikdüzü", x: 70, y: 390, hub: false, features: "Kapalı Bekleme Alanı, Biletmatik" },
    "AVC": { id: "AVC", name: "Avcılar Merkez", district: "Avcılar", x: 165, y: 340, hub: true, features: "Metrobüs Aktarma, Asansör" },
    "ISP": { id: "ISP", name: "Ispartakule / Bahçeşehir", district: "Başakşehir", x: 140, y: 155, hub: false, features: "Akıllı Durak Panosu" },
    "IKT": { id: "IKT", name: "İkitelli Sanayi", district: "Başakşehir", x: 255, y: 120, hub: true, features: "Metro M3 / M9 Aktarma" },
    "KCK": { id: "KCK", name: "Küçükçekmece", district: "Küçükçekmece", x: 250, y: 375, hub: false, features: "Marmaray Aktarma" },
    "SIR": { id: "SIR", name: "Şirinevler", district: "Bahçelievler", x: 345, y: 315, hub: false, features: "M1A Metro & Metrobüs" },
    "CEV": { id: "CEV", name: "Cevizlibağ", district: "Zeytinburnu", x: 430, y: 330, hub: true, features: "T1 Tramvay & Metrobüs Merkezi" },
    "TAK": { id: "TAK", name: "Taksim Meydan", district: "Beyoğlu", x: 505, y: 245, hub: true, features: "M2 Metro & Füniküler" },
    "MEC": { id: "MEC", name: "Mecidiyeköy", district: "Şişli", x: 470, y: 165, hub: true, features: "M2 / M7 Metro & Metrobüs" },
    "LEV": { id: "LEV", name: "4. Levent", district: "Kağıthane", x: 495, y: 80, hub: false, features: "M2 Metro Aktarma" },
    "KAV": { id: "KAV", name: "Kavacık Köprüsü", district: "Beykoz", x: 645, y: 115, hub: false, features: "Kuzey Çevreyolu Bağlantısı" },
    "KOZ": { id: "KOZ", name: "Kozyatağı", district: "Kadıköy", x: 705, y: 270, hub: true, features: "M4 / M8 Metro Aktarma" },
    "KAD": { id: "KAD", name: "Kadıköy Rıhtım", district: "Kadıköy", x: 635, y: 355, hub: true, features: "Şehir Hatları Vapur & M4 Metro" },
    "KRT": { id: "KRT", name: "Kartal Köprüsü", district: "Kartal", x: 810, y: 340, hub: false, features: "M4 Metro & YHT Bağlantısı" },
    "TUZ": { id: "TUZ", name: "Tuzla Tersane", district: "Tuzla", x: 875, y: 400, hub: false, features: "Marmaray & Peron Alanı" }
};

// 2. OTOBÜS HATLARI (Farklı kollara sapan, keskin dönüşler ve köprü geçişleri içeren rotalar)
const BUS_LINES = [
    {
        code: "34AS",
        name: "Avcılar - Kadıköy (Metrobüs Hattı)",
        color: "#b91c1c", // Koyu Kırmızı
        avgMinPerSegment: 5,
        fare: "Tam: 27.00 TL / Öğrenci: 13.18 TL",
        route: ["AVC", "KCK", "SIR", "CEV", "MEC", "KAD"]
    },
    {
        code: "146T",
        name: "Bahçeşehir - İkitelli - Taksim",
        color: "#1d4ed8", // Kurumsal Lacivert
        avgMinPerSegment: 7,
        fare: "Tam: 20.00 TL / Öğrenci: 9.76 TL",
        route: ["ISP", "IKT", "SIR", "CEV", "TAK"]
    },
    {
        code: "500T",
        name: "Tuzla - Kavacık - Cevizlibağ",
        color: "#15803d", // Koyu Orman Yeşili
        avgMinPerSegment: 8,
        fare: "Çift Bilet (Tam: 40.00 TL)",
        route: ["TUZ", "KRT", "KOZ", "KAV", "LEV", "MEC", "CEV"]
    },
    {
        code: "145T",
        name: "Beylikdüzü - Taksim Ekspres",
        color: "#b45309", // Kehribar / Kahve
        avgMinPerSegment: 6,
        fare: "Tam: 20.00 TL / Öğrenci: 9.76 TL",
        route: ["BEY", "AVC", "KCK", "CEV", "TAK"]
    },
    {
        code: "129T",
        name: "Kozyatağı - Mecidiyeköy - Taksim",
        color: "#4338ca", // İndigo
        avgMinPerSegment: 6,
        fare: "Tam: 20.00 TL / Öğrenci: 9.76 TL",
        route: ["KOZ", "KAD", "MEC", "TAK"]
    }
];

// 3. AKTİF FİLO VERİLERİ
let FLEET = [
    { id: "A-104", plate: "34 HO 1923", lineCode: "34AS", segmentIndex: 0, progress: 0.45, occupancy: 82, model: "Mercedes Capacity (Körüklü)" },
    { id: "A-118", plate: "34 HO 4412", lineCode: "34AS", segmentIndex: 2, progress: 0.70, occupancy: 55, model: "Mercedes Capacity (Körüklü)" },
    { id: "A-125", plate: "34 HO 8801", lineCode: "34AS", segmentIndex: 4, progress: 0.20, occupancy: 40, model: "Otokar Kent XL" },
    { id: "B-209", plate: "34 TP 3310", lineCode: "146T", segmentIndex: 0, progress: 0.60, occupancy: 65, model: "Otokar Kent LF" },
    { id: "B-214", plate: "34 TP 7105", lineCode: "146T", segmentIndex: 2, progress: 0.35, occupancy: 48, model: "BMC Procity" },
    { id: "C-501", plate: "34 TN 5001", lineCode: "500T", segmentIndex: 1, progress: 0.50, occupancy: 91, model: "Mercedes Conecto" },
    { id: "C-508", plate: "34 TN 5042", lineCode: "500T", segmentIndex: 3, progress: 0.80, occupancy: 74, model: "Mercedes Conecto" },
    { id: "C-512", plate: "34 TN 5089", lineCode: "500T", segmentIndex: 5, progress: 0.15, occupancy: 35, model: "Otokar Kent LF" },
    { id: "D-402", plate: "34 BL 1453", lineCode: "145T", segmentIndex: 1, progress: 0.30, occupancy: 60, model: "BMC Procity" },
    { id: "E-129", plate: "34 KD 1290", lineCode: "129T", segmentIndex: 0, progress: 0.55, occupancy: 50, model: "Mercedes Conecto" }
];

let selectedLineFilter = "ALL";
let simSpeed = 1;
let totalMinutes = 840; // 14:00 başlangıç
let trafficMultiplier = 1.1; // 1.0 = Akıcı, 1.2 = Orta, 1.5 = Yoğun

window.onload = () => {
    initDropdowns();
    renderFilterButtons();
    drawStaticNetwork();
    updateAllViews();

    setInterval(() => {
        stepSimulation();
        updateAllViews();
    }, 1000);
};

function initDropdowns() {
    const stopList = Object.values(STOPS).sort((a, b) => a.name.localeCompare(b.name, 'tr'));
    const optionsHTML = stopList.map(s => `<option value="${s.id}">${s.name} (${s.district})</option>`).join("");

    document.getElementById("startStop").innerHTML = optionsHTML;
    document.getElementById("endStop").innerHTML = optionsHTML;
    document.getElementById("inspectStop").innerHTML = optionsHTML;

    // Başlangıç örnek değerleri
    document.getElementById("startStop").value = "ISP";
    document.getElementById("endStop").value = "KAD";
    document.getElementById("inspectStop").value = "CEV";
}

function swapStops() {
    const startEl = document.getElementById("startStop");
    const endEl = document.getElementById("endStop");
    const temp = startEl.value;
    startEl.value = endEl.value;
    endEl.value = temp;
    calculateRoute();
}

function toggleSpeed() {
    simSpeed = simSpeed === 1 ? 2 : (simSpeed === 2 ? 5 : 1);
    document.getElementById("speedBtn").innerText = `Simülasyon Hızı: ${simSpeed}x`;
}

// Simülasyon Adımı
function stepSimulation() {
    totalMinutes += 0.25 * simSpeed;
    const hrs = Math.floor(totalMinutes / 60) % 24;
    const mins = Math.floor(totalMinutes % 60);
    document.getElementById("clock").innerText = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;

    FLEET.forEach(bus => {
        const line = BUS_LINES.find(l => l.code === bus.lineCode);
        const speedStep = (0.07 * simSpeed) / trafficMultiplier;
        bus.progress += speedStep;

        if (bus.progress >= 1) {
            bus.progress -= 1;
            bus.segmentIndex++;

            // Yolcu iniş-biniş doluluk değişimi
            const change = Math.floor(Math.random() * 15) - 7;
            bus.occupancy = Math.min(98, Math.max(15, bus.occupancy + change));

            // Son durağa ulaşıldıysa sefer başına dön
            if (bus.segmentIndex >= line.route.length - 1) {
                bus.segmentIndex = 0;
            }
        }
    });
}

// SVG Harita Üzerine Yolları ve Durakları Çiz
function drawStaticNetwork() {
    const routesLayer = document.getElementById("routesLayer");
    const stopsLayer = document.getElementById("stopsLayer");
    routesLayer.innerHTML = "";
    stopsLayer.innerHTML = "";

    // Hat güzergahlarını çiz (paralel hatların üst üste binmemesi için hafif ofset uygulanır)
    BUS_LINES.forEach((line, lineIdx) => {
        if (selectedLineFilter !== "ALL" && selectedLineFilter !== line.code) return;

        const offset = (lineIdx - 2) * 3.5;
        let pathData = "";

        line.route.forEach((stopId, idx) => {
            const stop = STOPS[stopId];
            const x = stop.x + offset;
            const y = stop.y + offset;
            pathData += (idx === 0 ? `M ${x} ${y} ` : `L ${x} ${y} `);
        });

        const pathEl = document.createElementNS("http://www.w3.org/2000/svg", "path");
        pathEl.setAttribute("d", pathData);
        pathEl.setAttribute("fill", "none");
        pathEl.setAttribute("stroke", line.color);
        pathEl.setAttribute("stroke-width", selectedLineFilter === line.code ? "4.5" : "3");
        pathEl.setAttribute("stroke-linejoin", "round");
        pathEl.setAttribute("stroke-linecap", "round");
        pathEl.setAttribute("opacity", selectedLineFilter === "ALL" ? "0.75" : "1");
        routesLayer.appendChild(pathEl);
    });

    // Durak noktalarını ve etiketlerini çiz
    Object.values(STOPS).forEach(stop => {
        const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
        g.setAttribute("class", "stop-group");
        g.setAttribute("onclick", `selectStopFromMap('${stop.id}')`);

        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("cx", stop.x);
        circle.setAttribute("cy", stop.y);
        circle.setAttribute("r", stop.hub ? "7" : "5");
        circle.setAttribute("fill", stop.hub ? "#0f172a" : "#ffffff");
        circle.setAttribute("stroke", "#0f172a");
        circle.setAttribute("stroke-width", "2.5");

        const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
        label.setAttribute("x", stop.x);
        label.setAttribute("y", stop.y - 11);
        label.setAttribute("text-anchor", "middle");
        label.setAttribute("font-size", stop.hub ? "11.5" : "10.5");
        label.setAttribute("font-weight", stop.hub ? "700" : "600");
        label.setAttribute("fill", "#1e293b");
        label.textContent = stop.name.split(" ")[0];

        g.appendChild(circle);
        g.appendChild(label);
        stopsLayer.appendChild(g);
    });
}

// Hareketli Otobüsleri SVG Üzerinde Güncelle
function updateMapBuses() {
    const busesLayer = document.getElementById("busesLayer");
    busesLayer.innerHTML = "";

    FLEET.forEach(bus => {
        if (selectedLineFilter !== "ALL" && selectedLineFilter !== bus.lineCode) return;

        const line = BUS_LINES.find(l => l.code === bus.lineCode);
        const startStop = STOPS[line.route[bus.segmentIndex]];
        const endStop = STOPS[line.route[bus.segmentIndex + 1]];

        const currentX = startStop.x + (endStop.x - startStop.x) * bus.progress;
        const currentY = startStop.y + (endStop.y - startStop.y) * bus.progress;

        const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
        g.setAttribute("transform", `translate(${currentX - 18}, ${currentY - 9})`);

        const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        rect.setAttribute("width", "36");
        rect.setAttribute("height", "18");
        rect.setAttribute("rx", "3");
        rect.setAttribute("fill", line.color);
        rect.setAttribute("stroke", "#ffffff");
        rect.setAttribute("stroke-width", "1.5");

        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", "18");
        text.setAttribute("y", "12.5");
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("fill", "#ffffff");
        text.setAttribute("font-size", "9.5");
        text.setAttribute("font-weight", "700");
        text.textContent = line.code;

        g.appendChild(rect);
        g.appendChild(text);
        busesLayer.appendChild(g);
    });
}

// ROTA VE AKTARMA HESAPLAMA ALGORİTMASI
function calculateRoute() {
    const startId = document.getElementById("startStop").value;
    const endId = document.getElementById("endStop").value;
    const resultBox = document.getElementById("routeResult");
    resultBox.classList.remove("hidden");

    if (startId === endId) {
        resultBox.innerHTML = `<p style="color:var(--warning); font-weight:600;">Başlangıç ve hedef durak aynı seçildi.</p>`;
        return;
    }

    let directRoutes = [];

    // 1. Adım: Direkt Hat Kontrolü
    BUS_LINES.forEach(line => {
        const sIdx = line.route.indexOf(startId);
        const eIdx = line.route.indexOf(endId);

        if (sIdx !== -1 && eIdx !== -1 && sIdx < eIdx) {
            const stopsCount = eIdx - sIdx;
            const travelMinutes = Math.round(stopsCount * line.avgMinPerSegment * trafficMultiplier);
            const waitMinutes = getNextBusETA(line.code, sIdx);

            directRoutes.push({
                line,
                stopsCount,
                travelMinutes,
                waitMinutes,
                totalMinutes: travelMinutes + (waitMinutes || 5)
            });
        }
    });

    if (directRoutes.length > 0) {
        let html = `<div style="font-weight:700; margin-bottom:8px; color:var(--success);">Direkt Ulaşım Seçenekleri (${directRoutes.length} Hat)</div>`;
        directRoutes.forEach(r => {
            const waitInfo = r.waitMinutes !== null ? `${r.waitMinutes} dk sonra durakta` : `Sefer bekleniyor`;
            html += `
                <div class="route-card">
                    <div>
                        <span class="line-badge" style="background:${r.line.color}">${r.line.code}</span>
                        <strong>${r.line.name}</strong>
                    </div>
                    <div style="font-size:12.5px; color:var(--text-secondary); margin-top:5px;">
                        • Durak Sayısı: <strong>${r.stopsCount} durak</strong> (${r.travelMinutes} dk yolculuk)<br>
                        • Araç Bekleme: <strong>${waitInfo}</strong><br>
                        • Toplam Tahmini Süre: <strong style="color:var(--primary)">${r.totalMinutes} dakika</strong><br>
                        • Ücret Tarifesi: ${r.line.fare}
                    </div>
                </div>
            `;
        });
        resultBox.innerHTML = html;
        return;
    }

    // 2. Adım: Tek Aktarmalı Rota Arama
    let transferOptions = [];
    BUS_LINES.forEach(firstLine => {
        const sIdx = firstLine.route.indexOf(startId);
        if (sIdx === -1) return;

        // İlk hattın sonraki duraklarını olası aktarma noktası olarak kontrol et
        for (let i = sIdx + 1; i < firstLine.route.length; i++) {
            const transferStopId = firstLine.route[i];

            BUS_LINES.forEach(secondLine => {
                if (firstLine.code === secondLine.code) return;
                const tIdx = secondLine.route.indexOf(transferStopId);
                const eIdx = secondLine.route.indexOf(endId);

                if (tIdx !== -1 && eIdx !== -1 && tIdx < eIdx) {
                    const leg1Time = Math.round((i - sIdx) * firstLine.avgMinPerSegment * trafficMultiplier);
                    const leg2Time = Math.round((eIdx - tIdx) * secondLine.avgMinPerSegment * trafficMultiplier);
                    const transferWait = 4; // Ortalama aktarma yürüme/bekleme süresi

                    transferOptions.push({
                        firstLine,
                        secondLine,
                        transferStop: STOPS[transferStopId],
                        leg1Stops: i - sIdx,
                        leg2Stops: eIdx - tIdx,
                        totalTime: leg1Time + leg2Time + transferWait
                    });
                }
            });
        }
    });

    if (transferOptions.length > 0) {
        transferOptions.sort((a, b) => a.totalTime - b.totalTime);
        const best = transferOptions[0];
        resultBox.innerHTML = `
            <div style="font-weight:700; margin-bottom:8px; color:var(--primary);">1 Aktarmalı En Hızlı Güzergah</div>
            <div class="route-card">
                <div style="font-size:12.5px; color:var(--text-main);">
                    <strong>1. Aşama:</strong> <span class="line-badge" style="background:${best.firstLine.color}">${best.firstLine.code}</span> hattına binin (${best.leg1Stops} durak).<br>
                    <strong>2. Aktarma Noktası:</strong> <u>${best.transferStop.name}</u> durağında inin.<br>
                    <strong>3. Aşama:</strong> <span class="line-badge" style="background:${best.secondLine.color}">${best.secondLine.code}</span> hattına aktarma yapın (${best.leg2Stops} durak).<br>
                    <div style="margin-top:6px; padding-top:6px; border-top:1px dashed var(--border-strong);">
                        Toplam Tahmini Yolculuk Süresi: <strong style="color:var(--primary)">${best.totalTime} dakika</strong>
                    </div>
                </div>
            </div>
        `;
    } else {
        resultBox.innerHTML = `<p style="color:var(--danger); font-size:12.5px;">Seçilen iki durak arasında aktif yönlü güzergah bağlantısı bulunamadı (Ters yön kontrolü yapınız).</p>`;
    }
}

// Belirli durağa yaklaşan en yakın otobüsün süresini bul
function getNextBusETA(lineCode, targetStopIdx) {
    const line = BUS_LINES.find(l => l.code === lineCode);
    const approaching = FLEET.filter(b => b.lineCode === lineCode && b.segmentIndex < targetStopIdx);

    if (approaching.length === 0) return null;

    approaching.sort((a, b) => (b.segmentIndex + b.progress) - (a.segmentIndex + a.progress));
    const nearest = approaching[0];
    const remainingSegments = targetStopIdx - (nearest.segmentIndex + nearest.progress);
    return Math.max(1, Math.round(remainingSegments * line.avgMinPerSegment * trafficMultiplier));
}

// Durak Detayları ve Yaklaşan Araçlar Listesi
function updateStopDetails() {
    const stopId = document.getElementById("inspectStop").value;
    const stop = STOPS[stopId];

    // Duraktan geçen hatları listele
    const passingLines = BUS_LINES.filter(l => l.route.includes(stopId));
    const linesBadges = passingLines.map(l => `<span class="line-badge" style="background:${l.color}">${l.code}</span>`).join("");

    document.getElementById("stopMetaInfo").innerHTML = `
        <strong>${stop.name}</strong> (${stop.district})<br>
        Donanım: ${stop.features}<br>
        <div style="margin-top:6px;">Geçen Hatlar: ${linesBadges}</div>
    `;

    const arrivalsContainer = document.getElementById("arrivalsList");
    let arrivals = [];

    passingLines.forEach(line => {
        const targetIdx = line.route.indexOf(stopId);
        FLEET.filter(b => b.lineCode === line.code && b.segmentIndex < targetIdx).forEach(bus => {
            const remSegments = targetIdx - (bus.segmentIndex + bus.progress);
            const eta = Math.max(1, Math.round(remSegments * line.avgMinPerSegment * trafficMultiplier));
            arrivals.push({
                line,
                bus,
                eta,
                stopsLeft: Math.ceil(remSegments)
            });
        });
    });

    arrivals.sort((a, b) => a.eta - b.eta);

    if (arrivals.length === 0) {
        arrivalsContainer.innerHTML = `<p class="muted-text">Bu durağa şu an yaklaşmakta olan araç bulunmuyor.</p>`;
        return;
    }

    arrivalsContainer.innerHTML = arrivals.map(item => `
        <div class="arrival-row">
            <div>
                <span class="line-badge" style="background:${item.line.color}">${item.line.code}</span>
                <strong>${item.bus.plate}</strong>
                <div class="muted-text">${item.stopsLeft} durak kaldı • Doluluk: %${item.bus.occupancy}</div>
            </div>
            <div class="arrival-eta ${item.eta <= 2 ? 'urgent' : ''}">
                ${item.eta} dk
            </div>
        </div>
    `).join("");
}

// Hat Filtreleme Butonları
function renderFilterButtons() {
    const container = document.getElementById("lineFilters");
    let html = `<button class="filter-btn ${selectedLineFilter === 'ALL' ? 'active' : ''}" onclick="setLineFilter('ALL')">Tüm Hatlar</button>`;
    BUS_LINES.forEach(line => {
        html += `<button class="filter-btn ${selectedLineFilter === line.code ? 'active' : ''}" onclick="setLineFilter('${line.code}')">${line.code}</button>`;
    });
    container.innerHTML = html;
}

function setLineFilter(code) {
    selectedLineFilter = code;
    renderFilterButtons();
    drawStaticNetwork();
    updateAllViews();

    const summary = document.getElementById("activeLineSummary");
    if (code === "ALL") {
        summary.innerText = "Tüm hatlar gösteriliyor. Detay için haritadaki duraklara tıklayın.";
    } else {
        const line = BUS_LINES.find(l => l.code === code);
        summary.innerText = `${line.code} (${line.name}) • ${line.fare}`;
    }
}

function selectStopFromMap(stopId) {
    document.getElementById("inspectStop").value = stopId;
    updateStopDetails();
}

// Alt Operasyon Tablosunu Güncelle
function updateFleetTable() {
    const tbody = document.getElementById("fleetTableBody");
    const visibleFleet = selectedLineFilter === "ALL" 
        ? FLEET 
        : FLEET.filter(b => b.lineCode === selectedLineFilter);

    document.getElementById("busCountTag").innerText = `${visibleFleet.length} Aktif Araç`;

    tbody.innerHTML = visibleFleet.map(bus => {
        const line = BUS_LINES.find(l => l.code === bus.lineCode);
        const currentStop = STOPS[line.route[bus.segmentIndex]];
        const nextStop = STOPS[line.route[bus.segmentIndex + 1]];
        const remMin = Math.max(1, Math.round((1 - bus.progress) * line.avgMinPerSegment * trafficMultiplier));

        return `
            <tr>
                <td><span class="line-badge" style="background:${line.color}">${line.code}</span></td>
                <td><strong>${bus.id}</strong> <span class="muted-text">(${bus.plate})</span></td>
                <td>${currentStop.name} çıkışı</td>
                <td><strong>${nextStop.name}</strong></td>
                <td style="color:var(--primary); font-weight:700;">${remMin} dk</td>
                <td>%${bus.occupancy}</td>
                <td class="muted-text">${bus.model}</td>
            </tr>
        `;
    }).join("");
}

function updateAllViews() {
    updateMapBuses();
    updateStopDetails();
    updateFleetTable();
}