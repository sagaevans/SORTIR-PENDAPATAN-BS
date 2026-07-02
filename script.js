let finalProcessedData = [];
const namaBulanIndo = ["JANUARI", "FEBRUARI", "MARET", "APRIL", "MEI", "JUNI", "JULI", "AGUSTUS", "SEPTEMBER", "OKTOBER", "NOVEMBER", "DESEMBER"];

document.getElementById('fileUpload').addEventListener('change', function() {
    document.getElementById('processBtn').disabled = this.files.length === 0;
});

document.getElementById('processBtn').addEventListener('click', function() {
    const fileInput = document.getElementById('fileUpload');
    const file = fileInput.files[0];
    const statusDiv = document.getElementById('status');
    const resultSection = document.getElementById('resultSection');
    
    if (!file) return;

    const storedRules = JSON.parse(localStorage.getItem('databaseKategori'));
    if (!storedRules || storedRules.length === 0) {
        alert("Database Kategori kosong! Silakan masuk ke 'Edit Database Kategori' terlebih dahulu.");
        return;
    }

    statusDiv.innerText = "Sedang memproses data... Mohon tunggu.";
    statusDiv.style.color = "#0066cc";
    resultSection.style.display = 'none'; 

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, {type: 'array', cellDates: true});
            const worksheet = workbook.Sheets[workbook.SheetNames[0]];
            const rawData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

            finalProcessedData = processSalesData(rawData, storedRules);
            renderTable(finalProcessedData, document.getElementById('tableContainer'));

            statusDiv.innerText = "Berhasil! Silakan cek pratinjau di bawah dan klik Download.";
            statusDiv.style.color = "green";
            resultSection.style.display = 'block';
        } catch (error) {
            console.error(error);
            statusDiv.innerText = "Terjadi kesalahan. Pastikan format file benar.";
            statusDiv.style.color = "red";
        }
    };
    reader.readAsArrayBuffer(file);
});

document.getElementById('downloadBtn').addEventListener('click', function() {
    if (finalProcessedData.length === 0) return;
    const newWorksheet = XLSX.utils.json_to_sheet(finalProcessedData);
    const newWorkbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(newWorkbook, newWorksheet, "Data Olahan");
    XLSX.writeFile(newWorkbook, "Hasil_Rekap_Sesuai_Format.xlsx");
});

function processSalesData(data, rules) {
    let rawItems = [];

    // PENGURUTAN PINTAR: Urutkan database dari kata kunci yang PALING PANJANG ke yang pendek.
    // Trik ini menjamin "CTL ULIR" akan dicek lebih dulu daripada "ULIR". Logika jadi 100% aman!
    const sortedRules = [...rules].sort((a, b) => b.keyword.length - a.keyword.length);

    data.forEach(originalRow => {
        const row = {};
        for (let k in originalRow) {
            row[k.trim().replace(/\s+/g, ' ')] = originalRow[k];
        }

        let nota = row["Nota"] || row["Invoice"] || "";
        if (!nota) return; 

        let rawTgl = row["Tgl Nota"] || "";
        let bulanStr = "";
        if (rawTgl instanceof Date) {
            bulanStr = namaBulanIndo[rawTgl.getMonth()];
        } else if (typeof rawTgl === 'string' && rawTgl.includes('-')) {
            let parts = rawTgl.split('-');
            let mIndex = parseInt(parts[1]) - 1;
            if (mIndex >= 0 && mIndex <= 11) bulanStr = namaBulanIndo[mIndex];
        }

        let kodeCustomer = row["Customer"] || row["Kode customer"] || "";
        let namaCustomer = row["Customer Description"] || row["CustName"] || row["Nama customer"] || ""; 
        let deskripsiProduk = row["Material Description"] || row["Jenis produk"] || "";
        let totalPendapatan = parseFloat(row["Amount Local Cur (DPP)"]) || parseFloat(row["Total pendapatan sesuai tycode marketing"]) || 0; 
        let totalKG = parseFloat(row["KG(KSI)"]) || parseFloat(row["KG (KSI)"]) || 0;

        let descUpper = deskripsiProduk.toUpperCase();
        
        let kategoriProduk = "MATERIAL LAIN"; 
        let jenisPendapatan = "UTAMA"; 
        
        // Cek dengan rules yang sudah diurutkan (Trik Spesifik)
        for (let i = 0; i < sortedRules.length; i++) {
            if (descUpper.includes(sortedRules[i].keyword.toUpperCase())) {
                kategoriProduk = sortedRules[i].kategori;
                jenisPendapatan = sortedRules[i].jenis;
                break; 
            }
        }

        rawItems.push({
            _jenisData: jenisPendapatan,
            "Invoice": nota,
            "Bulan": bulanStr,
            "Term of Delivery": "",
            "Kode customer": kodeCustomer,
            "Nama customer": namaCustomer,
            "KATEGORI PRODUK": kategoriProduk,
            "Jenis produk": deskripsiProduk,
            "Total pendapatan sesuai tycode marketing": totalPendapatan,
            "KG (KSI)": totalKG
        });
    });

    // Urutkan data untuk Tabel Excel
    rawItems.sort((a, b) => {
        if (a._jenisData !== b._jenisData) return b._jenisData.localeCompare(a._jenisData);
        if (a["KATEGORI PRODUK"] !== b["KATEGORI PRODUK"]) return a["KATEGORI PRODUK"].localeCompare(b["KATEGORI PRODUK"]);
        if (a["Jenis produk"] !== b["Jenis produk"]) return a["Jenis produk"].localeCompare(b["Jenis produk"]);
        return String(a["Invoice"]).localeCompare(String(b["Invoice"]));
    });

    let finalArray = [];
    let currentJenis = null;
    let currentProduk = null;
    
    let subtotalPendapatan = 0;
    let subtotalKG = 0;
    let grandTotalPendapatan = 0;
    let grandTotalKG = 0;

    for (let i = 0; i < rawItems.length; i++) {
        let item = rawItems[i];
        let type = item._jenisData;
        let produk = item["Jenis produk"];

        if (currentJenis !== null && currentJenis !== type) {
            finalArray.push(createEmptyRow(subtotalPendapatan, subtotalKG));
            finalArray.push(createGrandTotalRow(`PENDAPATAN ${currentJenis === 'UTAMA' ? 'UTAMA' : 'LAIN - LAIN'}`, grandTotalPendapatan, grandTotalKG));
            
            subtotalPendapatan = 0; subtotalKG = 0;
            grandTotalPendapatan = 0; grandTotalKG = 0;
            currentProduk = produk;
        } 
        else if (currentProduk !== null && currentProduk !== produk) {
            finalArray.push(createEmptyRow(subtotalPendapatan, subtotalKG));
            subtotalPendapatan = 0; subtotalKG = 0;
        }

        currentJenis = type;
        currentProduk = produk;

        subtotalPendapatan += item["Total pendapatan sesuai tycode marketing"];
        subtotalKG += item["KG (KSI)"];
        grandTotalPendapatan += item["Total pendapatan sesuai tycode marketing"];
        grandTotalKG += item["KG (KSI)"];

        delete item._jenisData;
        finalArray.push(item);
    }

    if (rawItems.length > 0) {
        finalArray.push(createEmptyRow(subtotalPendapatan, subtotalKG));
        finalArray.push(createGrandTotalRow(`PENDAPATAN ${currentJenis === 'UTAMA' ? 'UTAMA' : 'LAIN - LAIN'}`, grandTotalPendapatan, grandTotalKG));
    }

    return finalArray;
}

function createEmptyRow(valPendapatan, valKG) {
    return {
        "Invoice": "", "Bulan": "", "Term of Delivery": "", "Kode customer": "", 
        "Nama customer": "", "KATEGORI PRODUK": "", "Jenis produk": "",
        "Total pendapatan sesuai tycode marketing": valPendapatan, "KG (KSI)": valKG
    };
}

function createGrandTotalRow(judul, valPendapatan, valKG) {
    return {
        "Invoice": "", "Bulan": "", "Term of Delivery": "", "Kode customer": "", 
        "Nama customer": "", "KATEGORI PRODUK": "", "Jenis produk": judul,
        "Total pendapatan sesuai tycode marketing": valPendapatan, "KG (KSI)": valKG
    };
}

function renderTable(dataArray, container) {
    if (dataArray.length === 0) {
        container.innerHTML = "<p>Tidak ada data.</p>"; return;
    }
    let html = "<table><thead><tr>";
    let headers = Object.keys(dataArray[0]);
    headers.forEach(h => html += `<th>${h}</th>`);
    html += "</tr></thead><tbody>";

    dataArray.forEach(row => {
        let isSubtotal = row["Invoice"] === "" && row["Jenis produk"] === "";
        let isGrandTotal = row["Jenis produk"].includes("PENDAPATAN");
        
        let rowClass = isGrandTotal ? "row-grandtotal" : (isSubtotal ? "row-subtotal" : "");
        html += `<tr class="${rowClass}">`;
        
        headers.forEach(h => {
            let val = row[h] !== undefined ? row[h] : "";
            if (typeof val === 'number') val = val.toLocaleString('id-ID', { maximumFractionDigits: 2 });
            html += `<td>${val}</td>`;
        });
        html += "</tr>";
    });
    html += "</tbody></table>";
    container.innerHTML = html;
}