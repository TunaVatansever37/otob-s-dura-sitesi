// İstanbul Hatları ve Durak Verileri (Her durak arası ortalama dakika süresiyle)
const BUS_LINES = [
    {
        code: "34AS",
        name: "Avcılar - Söğütlüçeşme (Metrobüs)",
        color: "#ef4444",
        avgMinutesPerStop: 4,
        stops: ["Avcılar Merkez", "Küçükçekmece", "Şirinevler", "Cevizlibağ", "Mecidiyeköy", "Zincirlikuyu", "Söğütlüçeşme"]
    },
    {
        code: "500T",
        name: "Tuzla - Cevizlibağ",
        color: "#3b82f6",
        avgMinutesPerStop: 7,
        stops: ["Tuzla", "Pendik", "Kartal", "Kozyatağı", "Kavacık", "4. Levent", "Mecidiyeköy", "Cevizlibağ"]
    },
    {
        code: "145T",
        name: "Beylikdüzü - Taksim",
        color: "#10b981",
        avgMinutesPerStop: 6,
        stops: ["Beylikdüzü", "Avcılar Merkez", "Küçükçekmece", "Şirinevler", "Cevizlibağ", "Taksim"]
    }
];

// Simülasyondaki Aktif Otobüsler (position: durak indeksi, örn: 1.5 = 1. durak ile 2. durağın ortası)
let activeBuses = [
    { id: "34-AS-01", lineCode: "34AS", position: 0.4, occupancy: "Yoğun (%85)" },
    { id: "34-AS-02", lineCode: "34AS", position: 3.2, occupancy: "Orta (%55)" },
    { id: "34-AS-03", lineCode: "34AS", position: 5.1, occupancy: "Az (%30)" },
    { id: "500-T-01", lineCode: "500T", position: 1.5, occupancy: "Yoğun (%90)" },
    { id: "500-T-02", lineCode: "500T", position: 4.8, occupancy: "Orta (%60)" },
    { id: "145-T-01", lineCode: "145T", position: 0.8, occupancy: "Orta (%50)" },
    { id: "145-T-02", lineCode: "145T", position: 3.5, occupancy: "Az (%25)" }
];

let selectedLineCode = "34AS";
let simSpeed = 1;
let simMinutes = 840; // 14:00

// Başlangıç Kurulumu
window.onload = () => {
    populateStops();
    renderLineTabs();
    updateUI();

    // Her 1 saniyede bir simülasyonu ilerlet
    setInterval(() => {
        advanceSimulation();
        updateUI();
    }, 1000);
};

// Tüm benzersiz durakları dropdown menülere doldur
function populateStops() {
    const allStops = new Set();
    BUS_LINES.forEach(line => line.stops.forEach(s => allStops.add(s)));
    const sortedStops = Array.from(allStops);

    const selects = ["startStop", "endStop", "inspectStop"];
    selects.forEach(id => {
        const el = document.getElementById(id);
        el.innerHTML = sortedStops.map(stop => `<option value="${stop}">${stop}</option>`).join("");
    });

    // Varsayılan örnek seçimler
    document.getElementById("startStop").value = "Avcılar Merkez";
    document.getElementById("endStop").value = "Mecidiyeköy";
    document.getElementById("inspectStop").value = "Cevizlibağ";
}

// Simülasyon hızını değiştir (1x -> 2x -> 5x)
function toggleSpeed() {
    simSpeed = simSpeed === 1 ? 2 : (simSpeed === 2 ? 5 : 1);
    document.getElementById("speedBtn").innerText = `Hız: ${simSpeed}x`;
}

// Otobüsleri hareket ettir
function advanceSimulation() {
    simMinutes += 0.2 * simSpeed;
    const hours = Math.floor(simMinutes / 60) % 24;
    const mins = Math.floor(simMinutes % 60);
    document.getElementById("clock").innerText = 
        `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;

    activeBuses.forEach(bus => {
        const line = BUS_LINES.find(l => l.code === bus.lineCode);
        // Otobüsün hızı durak süresine göre ayarlanır
        const step = (0.08 * simSpeed);
        bus.position += step;

        // Son durağa geldiyse başa sar (yeni sefer)
        if (bus.position >= line.stops.length - 1) {
            bus.position = 0;
        }
    });
}

// 1. ÖZELLİK: Hangi duraktasın -> Hedef durağa hangi otobüs gider ve kaç dk sürer?
function calculateRoute() {
    const start = document.getElementById("startStop").value;
    const end = document.getElementById("endStop").value;
    const resultBox = document.getElementById("routeResult");
    resultBox.classList.remove("hidden");

    if (start === end) {
        resultBox.innerHTML = `<p style="color: var(--warning);">⚠️ Zaten <b>${start}</b> durağındasın!</p>`;
        return;
    }

    let directOptions = [];

    // Direkt giden hatları bul
    BUS_LINES.forEach(line => {
        const startIdx = line.stops.indexOf(start);
        const endIdx = line.stops.indexOf(end);

        if (startIdx !== -1 && endIdx !== -1 && startIdx < endIdx) {
            const stopCount = endIdx - startIdx;
            const travelTime = stopCount * line.avgMinutesPerStop;

            // Bu hatta başlangıç durağına en yakın otobüsü bul
            const waitTime = getNearestBusETA(line.code, startIdx);

            directOptions.push({
                line,
                stopCount,
                travelTime,
                waitTime,
                totalTime: travelTime + (waitTime !== null ? waitTime : 0)
            });
        }
    });

    if (directOptions.length > 0) {
        let html = `<h4>✅ Direkt Giden Hatlar (${start} ➔ ${end})</h4>`;
        directOptions.forEach(opt => {
            const waitText = opt.waitTime !== null 
                ? `Durağa gelmesine <b>${opt.waitTime} dk</b> var` 
                : `Şu an yaklaşan araç yok`;

            html += `
                <div class="route-option">
                    <div>
                        <span class="badge" style="background:${opt.line.color}">${opt.line.code}</span>
                        <strong>${opt.line.name}</strong>
                    </div>
                    <div style="font-size:0.88rem; margin-top:4px; color:#cbd5e1;">
                        • Yolculuk Süresi: <b>${opt.travelTime} dk</b> (${opt.stopCount} durak)<br>
                        • Bekleme: ${waitText}<br>
                        • Toplam Tahmini Varış: <b style="color:var(--accent)">~${opt.totalTime} dk</b>
                    </div>
                </div>
            `;
        });
        resultBox.innerHTML = html;
    } else {
        // Aktarma önerisi (Örn: Cevizlibağ üzerinden)
        resultBox.innerHTML = `
            <p style="color: var(--warning);">🔄 <b>${start}</b> ile <b>${end}</b> arasında tek vasıta yok.</p>
            <p style="font-size:0.85rem; margin-top:6px; color:#cbd5e1;">
                💡 <b>Aktarma Önerisi:</b> Önce <b>Cevizlibağ</b> veya <b>Mecidiyeköy</b> yönüne giden bir hatta binip oradan aktarma yapabilirsin.
            </p>
        `;
    }
}

// Belirli bir durağa en yakın otobüsün kaç dakikaya geleceğini hesapla
function getNearestBusETA(lineCode, targetStopIdx) {
    const line = BUS_LINES.find(l => l.code === lineCode);
    const busesOnLine = activeBuses.filter(b => b.lineCode === lineCode && b.position <= targetStopIdx);

    if (busesOnLine.length === 0) return null;

    // Durağa en yakın olanı seç (position değeri targetStopIdx'e en yakın olan)
    busesOnLine.sort((a, b) => b.position - a.position);
    const nearest = busesOnLine[0];
    const remainingStops = targetStopIdx - nearest.position;
    return Math.max(1, Math.round(remainingStops * line.avgMinutesPerStop));
}

// 2. ÖZELLİK: Seçili durağa yaklaşan tüm otobüsleri ve dakikalarını göster
function updateStopArrivals() {
    const selectedStop = document.getElementById("inspectStop").value;
    const container = document.getElementById("arrivalsList");
    let arrivals = [];

    BUS_LINES.forEach(line => {
        const stopIdx = line.stops.indexOf(selectedStop);
        if (stopIdx !== -1) {
            activeBuses
                .filter(b => b.lineCode === line.code && b.position <= stopIdx)
                .forEach(bus => {
                    const remainingStops = stopIdx - bus.position;
                    const etaMinutes = Math.max(1, Math.round(remainingStops * line.avgMinutesPerStop));
                    arrivals.push({
                        line,
                        bus,
                        etaMinutes,
                        stopsAway: Math.ceil(remainingStops)
                    });
                });
        }
    });

    arrivals.sort((a, b) => a.etaMinutes - b.etaMinutes);

    if (arrivals.length === 0) {
        container.innerHTML = `<p style="color:var(--text-muted); font-size:0.9rem;">Bu durağa şu an yaklaşan otobüs bulunmuyor.</p>`;
        return;
    }

    container.innerHTML = arrivals.map(item => {
        const isSoon = item.etaMinutes <= 2;
        return `
            <div class="arrival-item">
                <div>
                    <span class="badge" style="background:${item.line.color}">${item.line.code}</span>
                    <strong>${item.bus.id}</strong>
                    <div style="font-size:0.78rem; color:var(--text-muted); margin-top:2px;">
                        ${item.stopsAway === 0 ? "Durağa girmek üzere" : `${item.stopsAway} durak geride`} • ${item.bus.occupancy}
                    </div>
                </div>
                <div class="arrival-time ${isSoon ? 'soon' : ''}">
                    ${item.etaMinutes <= 1 ? "Geldi (1 dk)" : `${item.etaMinutes} dk`}
                </div>
            </div>
        `;
    }).join("");
}

// Sağ Panel: Hat Sekmeleri ve Görsel Harita
function renderLineTabs() {
    const tabsContainer = document.getElementById("lineTabs");
    tabsContainer.innerHTML = BUS_LINES.map(line => `
        <button class="tab-btn ${line.code === selectedLineCode ? 'active' : ''}" 
                style="${line.code === selectedLineCode ? `background:${line.color}; color:white;` : ''}"
                onclick="selectLine('${line.code}')">
            ${line.code}
        </button>
    `).join("");
}

function selectLine(code) {
    selectedLineCode = code;
    renderLineTabs();
    updateUI();
}

function updateUI() {
    updateStopArrivals();

    const line = BUS_LINES.find(l => l.code === selectedLineCode);
    document.getElementById("lineDescription").innerText = `${line.name} • Durak arası ort. ${line.avgMinutesPerStop} dk`;

    // Görsel hat çizgisini oluştur
    const track = document.getElementById("visualTrack");
    const totalSegments = line.stops.length - 1;

    let trackHTML = line.stops.map(stop => `
        <div class="stop-node" onclick="inspectSpecificStop('${stop}')" title="Durağa gelen otobüsleri gör">
            <div class="stop-dot" style="border-color:${line.color}"></div>
            <span class="stop-name">${stop}</span>
        </div>
    `).join("");

    // Bu hattaki otobüsleri çizgi üzerine yerleştir
    const lineBuses = activeBuses.filter(b => b.lineCode === line.code);
    lineBuses.forEach(bus => {
        const percent = (bus.position / totalSegments) * 100;
        // Kenarlardan taşmaması için 3% ile 97% arasına sabitle
        const clampedPercent = Math.min(96, Math.max(4, percent));
        trackHTML += `
            <div class="bus-marker" style="left: ${clampedPercent}%; background: ${line.color}; color: white;">
                🚌 ${bus.id.split('-').pop()}
            </div>
        `;
    });

    track.innerHTML = trackHTML;

    // Alt kısımdaki otobüs durum kartları
    const busesList = document.getElementById("activeBusesList");
    busesList.innerHTML = lineBuses.map(bus => {
        const currentStopIdx = Math.floor(bus.position);
        const nextStopIdx = Math.min(line.stops.length - 1, currentStopIdx + 1);
        const minsToNext = Math.max(1, Math.round((nextStopIdx - bus.position) * line.avgMinutesPerStop));

        return `
            <div class="bus-card">
                <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
                    <strong>🚌 ${bus.id}</strong>
                    <span style="color:var(--accent); font-weight:bold;">${minsToNext} dk</span>
                </div>
                <div style="color:var(--text-muted); font-size:0.8rem;">
                    Sonraki Durak: <b style="color:var(--text)">${line.stops[nextStopIdx]}</b><br>
                    Doluluk: ${bus.occupancy}
                </div>
            </div>
        `;
    }).join("");
}

// Görsel haritadaki bir durağa tıklayınca sol panelde o durağı seç
function inspectSpecificStop(stopName) {
    document.getElementById("inspectStop").value = stopName;
    updateStopArrivals();
}