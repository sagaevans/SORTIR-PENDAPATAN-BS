const defaultRules = [
    // 1. KATA KUNCI SPESIFIK (Tidak akan tabrakan)
    { keyword: "CTL ULIR", kategori: "CTL", jenis: "UTAMA" },
    { keyword: "CTL POLOS", kategori: "CTL", jenis: "UTAMA" },
    { keyword: "BESI ULIR", kategori: "BESI ULIR", jenis: "UTAMA" },
    { keyword: "BESI POLOS", kategori: "BESI POLOS", jenis: "UTAMA" },
    { keyword: "BESI TUA COLDSHEAR", kategori: "BESI TUA", jenis: "UTAMA" },
    { keyword: "BESI TUA CROPSHEAR", kategori: "BESI TUA", jenis: "UTAMA" },
    { keyword: "BESI TUA", kategori: "BESI TUA", jenis: "UTAMA" },
    { keyword: "CTL", kategori: "CTL", jenis: "UTAMA" },
    
    // 2. KATEGORI PENDAPATAN LAIN-LAIN
    { keyword: "MILLSCALE", kategori: "MILLSCALE", jenis: "LAIN" },
    { keyword: "BESI GRAM", kategori: "BESI GRAM", jenis: "LAIN" },
    
    // 3. PRODUK LAINNYA SESUAI SCREENSHOT
    { keyword: "AFVALAN", kategori: "AFVALAN", jenis: "UTAMA" },
    { keyword: "BRONJONG", kategori: "BRONJONG", jenis: "UTAMA" },
    { keyword: "BSS", kategori: "BSS", jenis: "UTAMA" },
    { keyword: "DECK DRAIN", kategori: "DECK DRAIN", jenis: "UTAMA" },
    { keyword: "JASA POTONG", kategori: "JASA POTONG", jenis: "UTAMA" },
    { keyword: "MISSROLL", kategori: "MISSROLL", jenis: "UTAMA" },
    { keyword: "ONGKOS ANGKUT", kategori: "ONGKOS ANGKUT", jenis: "UTAMA" },
    
    // 4. TRADING
    { keyword: "IWF", kategori: "TRADING", jenis: "UTAMA" },
    { keyword: "H-BEAM", kategori: "TRADING", jenis: "UTAMA" },
    { keyword: "WIREMESH", kategori: "TRADING", jenis: "UTAMA" },
    { keyword: "PIPA", kategori: "TRADING", jenis: "UTAMA" },
    { keyword: "PLAT", kategori: "TRADING", jenis: "UTAMA" },
    { keyword: "SIKU", kategori: "TRADING", jenis: "UTAMA" },
    { keyword: "UNP", kategori: "TRADING", jenis: "UTAMA" }
];

let rules = JSON.parse(localStorage.getItem('databaseKategori')) || defaultRules;

function saveAndRender() {
    localStorage.setItem('databaseKategori', JSON.stringify(rules));
    const tbody = document.getElementById('tableBody');
    tbody.innerHTML = '';
    
    rules.forEach((rule, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><b>${rule.keyword}</b></td>
            <td>${rule.kategori}</td>
            <td><span style="color: ${rule.jenis === 'UTAMA' ? 'green' : 'blue'}">${rule.jenis === 'UTAMA' ? 'Pendapatan Utama' : 'Pendapatan Lain-lain'}</span></td>
            <td><button class="btn-delete" onclick="deleteRule(${index})">Hapus</button></td>
        `;
        tbody.appendChild(tr);
    });
}

function deleteRule(index) {
    rules.splice(index, 1);
    saveAndRender();
}

document.getElementById('btnAdd').addEventListener('click', () => {
    const keyword = document.getElementById('inputKeyword').value.trim().toUpperCase();
    const kategori = document.getElementById('inputKategori').value.trim().toUpperCase();
    const jenis = document.getElementById('inputJenis').value;

    if (keyword && kategori) {
        rules.push({ keyword, kategori, jenis });
        document.getElementById('inputKeyword').value = '';
        document.getElementById('inputKategori').value = '';
        saveAndRender();
    } else {
        alert("Kata Kunci dan Kategori tidak boleh kosong!");
    }
});

document.getElementById('btnReset').addEventListener('click', () => {
    if (confirm("Apakah Anda yakin ingin mereset database ke pengaturan Default?")) {
        rules = [...defaultRules];
        saveAndRender();
        alert("Database berhasil di-reset dengan aturan kata kunci spesifik!");
    }
});

saveAndRender();