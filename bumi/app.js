// --- DATABASE LOKAL (LocalStorage) INITIALIZATION ---
const DEFAULT_KRISIS_DATA = [
    { nama: "Deforestasi", nilai: 78, warna: "#a01e1e" },
    { nama: "Polusi Udara", nilai: 82, warna: "#aa2828" },
    { nama: "Kepunahan", nilai: 65, warna: "#c26c2c" },
    { nama: "Suhu Global", nilai: 71, warna: "#cd7632" },
    { nama: "Sampah Laut", nilai: 55, warna: "#d2af46" }
];

const DEFAULT_STAT_CARDS = [
    { value: "6.9rb", unit: "HEKTAR", label: "Hutan hilang hari ini", color: "#ff5a5a" },
    { value: "72", unit: "%", label: "Spesies terancam", color: "#ffa63c" },
    { value: "2.1°C", unit: "", label: "Kenaikan suhu global", color: "#ff7878" },
    { value: "8.7jt", unit: "TON", label: "Sampah plastik ke laut", color: "#78c8ff" },
    { value: "420", unit: "PPM", label: "CO2 di atmosfer", color: "#78ff96" }
];

// PAKSA RESET JIKA DATA TERDETEKSI KOSONG ATAU EROR
try {
    const existingKrisis = localStorage.getItem('krisisData');
    if (!existingKrisis || existingKrisis === "[]" || JSON.parse(existingKrisis).length === 0) {
        localStorage.setItem('krisisData', JSON.stringify(DEFAULT_KRISIS_DATA));
    }
    
    const existingStats = localStorage.getItem('statCards');
    if (!existingStats || existingStats === "[]" || JSON.parse(existingStats).length === 0) {
        localStorage.setItem('statCards', JSON.stringify(DEFAULT_STAT_CARDS));
    }
} catch (e) {
    // Jika ada eror JSON parse, bersihkan dan set ulang
    localStorage.clear();
    localStorage.setItem('krisisData', JSON.stringify(DEFAULT_KRISIS_DATA));
    localStorage.setItem('statCards', JSON.stringify(DEFAULT_STAT_CARDS));
}

// AMBIL ELEMEN HTML DOM
const crudForm = document.getElementById('crudForm');
const formIndex = document.getElementById('formIndex');
const namaIndikator = document.getElementById('namaIndikator');
const nilaiIndikator = document.getElementById('nilaiIndikator');
const warnaIndikator = document.getElementById('warnaIndikator');
const btnSubmit = document.getElementById('btnSubmit');
const btnBatal = document.getElementById('btnBatal');
const crudTableBody = document.getElementById('crudTableBody');

// ================= FUNGSI UTAMA RENDER UI =================
function renderUI() {
    const krisisData = JSON.parse(localStorage.getItem('krisisData')) || DEFAULT_KRISIS_DATA;
    const statCards = JSON.parse(localStorage.getItem('statCards')) || DEFAULT_STAT_CARDS;

    // 1. Render Progress Bar di Panel Kanan Dashboard
    const container = document.getElementById('progressContainer');
    if (container) {
        container.innerHTML = '';
        krisisData.forEach(item => {
            const row = document.createElement('div');
            row.className = 'progress-row';
            row.innerHTML = `
                <div class="progress-label">${item.nama}</div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width: ${item.nilai}%; background-color: ${item.warna};"></div>
                </div>
                <div class="progress-percent">${item.nilai}%</div>
            `;
            container.appendChild(row);
        });
    }

    // 2. Render Kartu Statistik Global di Bagian Bawah Dashboard
    const grid = document.getElementById('statsGrid');
    if (grid) {
        grid.innerHTML = '';
        statCards.forEach(card => {
            const cardEl = document.createElement('div');
            cardEl.className = 'stat-card';
            cardEl.style.border = `1px solid ${card.color}44`;
            cardEl.innerHTML = `
                <div class="stat-value" style="color: ${card.color};">${card.value} ${card.unit}</div>
                <div class="stat-label">${card.label}</div>
            `;
            grid.appendChild(cardEl);
        });
    }

    // 3. Render Tabel Panel CRUD
    if (crudTableBody) {
        crudTableBody.innerHTML = '';
        krisisData.forEach((item, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${index + 1}</td>
                <td><b>${item.nama}</b></td>
                <td>${item.nilai}%</td>
                <td>
                    <span class="color-preview" style="background-color: ${item.warna}; display: inline-block; width: 15px; height: 15px; border-radius: 3px; margin-right: 5px;"></span>
                    <code>${item.warna}</code>
                </td>
                <td>
                    <button type="button" class="btn-action btn-edit" onclick="prepareUpdate(${index})">Edit</button>
                    <button type="button" class="btn-action btn-delete" onclick="deleteData(${index})">Hapus</button>
                </td>
            `;
            crudTableBody.appendChild(tr);
        });
    }
}

// ================= LOGIKA EVENT OPERATIONS (CRUD) =================

function handleCrudSubmit(e) {
    if (e) e.preventDefault();

    let krisisData = JSON.parse(localStorage.getItem('krisisData')) || [];
    const index = formIndex.value;

    const dataBaru = {
        nama: namaIndikator.value.trim(),
        nilai: parseInt(nilaiIndikator.value, 10),
        warna: warnaIndikator.value
    };

    if (!dataBaru.nama) {
        alert('Nama indikator tidak boleh kosong.');
        return;
    }

    if (Number.isNaN(dataBaru.nilai)) {
        alert('Nilai indikator harus berupa angka.');
        return;
    }

    if (index === "") {
        krisisData.push(dataBaru);
    } else {
        krisisData[index] = dataBaru;
    }

    localStorage.setItem('krisisData', JSON.stringify(krisisData));
    resetForm();
    renderUI();
}

// CREATE & UPDATE HANDLER
if (crudForm) {
    crudForm.addEventListener('submit', handleCrudSubmit);
}

if (btnSubmit) {
    btnSubmit.addEventListener('click', function (e) {
        if (crudForm) {
            e.preventDefault();
            crudForm.requestSubmit();
        }
    });
}

// PREPARE UPDATE
function prepareUpdate(index) {
    const krisisData = JSON.parse(localStorage.getItem('krisisData'));
    const item = krisisData[index];

    formIndex.value = index;
    namaIndikator.value = item.nama;
    nilaiIndikator.value = item.nilai;
    warnaIndikator.value = item.warna;

    btnSubmit.innerText = "Simpan Perubahan";
    btnSubmit.style.backgroundColor = "#ffc107";
    btnSubmit.style.color = "#333";
    btnBatal.style.display = "inline-block";
}

// DELETE OPERATION
function deleteData(index) {
    if (confirm("Apakah Anda yakin ingin menghapus indikator krisis ini?")) {
        let krisisData = JSON.parse(localStorage.getItem('krisisData'));
        krisisData.splice(index, 1);
        localStorage.setItem('krisisData', JSON.stringify(krisisData));
        resetForm();
        renderUI();
    }
}

// RESET FORM CONTROL
function resetForm() {
    formIndex.value = "";
    if (crudForm) crudForm.reset();
    btnSubmit.innerText = "Tambah Indikator";
    btnSubmit.style.backgroundColor = "#218838";
    btnSubmit.style.color = "white";
    btnBatal.style.display = "none";
}

// ================= AKSI INTERAKTIF DASHBOARD =================
function simulasiTambahKerusakan() {
    let krisisData = JSON.parse(localStorage.getItem('krisisData')) || [];
    krisisData = krisisData.map(item => {
        if(item.nilai < 98) item.nilai += 2;
        return item;
    });
    localStorage.setItem('krisisData', JSON.stringify(krisisData));
    
    let indeksElement = document.getElementById('indeksVal');
    if (indeksElement) {
        let currentIndeks = parseInt(indeksElement.innerText);
        if (currentIndeks > 1) indeksElement.innerText = currentIndeks - 1;
    }

    renderUI();
}

function hitungJejakKarbonSimulasi() {
    const emisi = prompt("Masukkan estimasi penggunaan listrik bulanan Anda (dalam kWh):", "150");
    if (emisi != null && !isNaN(emisi)) {
        const hasil = (parseFloat(emisi) * 0.85).toFixed(2);
        alert(`Estimasi Jejak Karbon Anda adalah: ${hasil} kg CO2 per bulan.`);
        
        let statCards = JSON.parse(localStorage.getItem('statCards')) || [];
        let co2Card = statCards.find(c => c.unit === "PPM");
        if(co2Card) {
            co2Card.value = (parseInt(co2Card.value) + 1).toString();
            localStorage.setItem('statCards', JSON.stringify(statCards));
            renderUI();
        }
    }
}

// Jalankan fungsi render saat halaman selesai dimuat
window.onload = renderUI;