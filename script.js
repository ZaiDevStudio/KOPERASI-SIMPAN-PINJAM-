// --- KONFIGURASI UMUM ---
const hamburger = document.getElementById('hamburger');
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');
const closeBtn = document.getElementById('closeBtn');

if(hamburger) {
    hamburger.addEventListener('click', () => {
        sidebar.style.width = "250px"; overlay.style.display = "block";
    });
}
function closeSidebar() { sidebar.style.width = "0"; overlay.style.display = "none"; }
if(closeBtn) closeBtn.addEventListener('click', closeSidebar);
if(overlay) overlay.addEventListener('click', closeSidebar);

const formatRupiah = (angka) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(angka);
const generateId = () => '_' + Math.random().toString(36).substr(2, 9);

// --- LOGIKA HALAMAN ---

// 1. TAMBAH NASABAH
const formNasabah = document.getElementById('formNasabah');
if(formNasabah) {
    formNasabah.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = {
            id: generateId(),
            nama: document.getElementById('nama').value,
            usaha: document.getElementById('usaha').value,
            tempat: document.getElementById('tempat').value,
            alamat: document.getElementById('alamat').value,
            hp: document.getElementById('hp').value
        };
        let nasabah = JSON.parse(localStorage.getItem('ksp_nasabah')) || [];
        nasabah.push(data);
        localStorage.setItem('ksp_nasabah', JSON.stringify(nasabah));
        alert('Nasabah berhasil ditambahkan!');
        window.location.href = 'index.html';
    });
}

// 2. DATA NASABAH (INDEX)
const tabelNasabah = document.getElementById('tabelNasabahBody');
if(tabelNasabah) {
    const renderNasabah = (keyword = '') => {
        let nasabah = JSON.parse(localStorage.getItem('ksp_nasabah')) || [];
        tabelNasabah.innerHTML = '';
        let filtered = nasabah.filter(n => n.nama.toLowerCase().includes(keyword.toLowerCase()));
        filtered.forEach((n, index) => {
            tabelNasabah.innerHTML += `
                <tr>
                    <td>${index + 1}</td><td>${n.nama}</td><td>${n.usaha}</td><td>${n.hp}</td><td>${n.alamat}</td>
                    <td><button class="btn-danger" onclick="hapusNasabah('${n.id}')" style="padding:5px; width:auto;">Hapus</button></td>
                </tr>`;
        });
    };
    renderNasabah();
    document.getElementById('searchNasabah').addEventListener('input', (e) => renderNasabah(e.target.value));
}
window.hapusNasabah = (id) => {
    if(confirm('Hapus nasabah ini?')) {
        let nasabah = JSON.parse(localStorage.getItem('ksp_nasabah')) || [];
        nasabah = nasabah.filter(n => n.id !== id);
        localStorage.setItem('ksp_nasabah', JSON.stringify(nasabah));
        location.reload();
    }
}

// 3. TAMBAH PINJAMAN
const formPinjaman = document.getElementById('formPinjaman');
if(formPinjaman) {
    let nasabah = JSON.parse(localStorage.getItem('ksp_nasabah')) || [];
    const selectNama = document.getElementById('namaNasabah');
    nasabah.forEach(n => { let opt = document.createElement('option'); opt.value = n.nama; opt.text = n.nama; selectNama.add(opt); });

    const hitung = () => {
        let pokok = parseFloat(document.getElementById('pokok').value) || 0;
        let jasaPersen = parseFloat(document.getElementById('jasaPersen').value) || 0;
        let jumlahAngsuran = parseFloat(document.getElementById('jumlahAngsuran').value) || 1;
        let tabunganPersen = parseFloat(document.getElementById('tabunganPersen').value) || 0;
        let adminPersen = parseFloat(document.getElementById('adminPersen').value) || 0;

        let jasaNominal = pokok * (jasaPersen / 100);
        let totalBayar = pokok + jasaNominal;
        let nominalCicilan = totalBayar / jumlahAngsuran;
        let tabunganNominal = pokok * (tabunganPersen / 100);
        let adminNominal = pokok * (adminPersen / 100);
        let uangDiterima = pokok - tabunganNominal - adminNominal;

        document.getElementById('totalBayar').value = totalBayar;
        document.getElementById('nominalCicilan').value = nominalCicilan;
        document.getElementById('uangDiterima').value = uangDiterima;
        document.getElementById('tabunganNominal').value = tabunganNominal;
    };
    ['pokok', 'jasaPersen', 'jumlahAngsuran', 'tabunganPersen', 'adminPersen'].forEach(id => document.getElementById(id).addEventListener('input', hitung));

    formPinjaman.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = {
            id: generateId(),
            tanggal: document.getElementById('tanggal').value,
            nama: document.getElementById('namaNasabah').value,
            pinjamanKe: document.getElementById('pinjamanKe').value,
            pokok: parseFloat(document.getElementById('pokok').value),
            totalHutang: parseFloat(document.getElementById('totalBayar').value),
            sisaHutang: parseFloat(document.getElementById('totalBayar').value),
            jumlahAngsuran: parseInt(document.getElementById('jumlahAngsuran').value),
            sisaAngsuran: parseInt(document.getElementById('jumlahAngsuran').value),
            nominalCicilan: parseFloat(document.getElementById('nominalCicilan').value),
            cicilanType: document.getElementById('cicilanType').value,
            tabunganAwal: parseFloat(document.getElementById('tabunganNominal').value),
            status: 'Belum Lunas'
        };
        
        let pinjaman = JSON.parse(localStorage.getItem('ksp_pinjaman')) || [];
        pinjaman.push(data);
        localStorage.setItem('ksp_pinjaman', JSON.stringify(pinjaman));

        // Update Tabungan
        let tabunganDB = JSON.parse(localStorage.getItem('ksp_tabungan')) || [];
        let existingTab = tabunganDB.find(t => t.nama === data.nama);
        if(existingTab) { existingTab.saldo += data.tabunganAwal; } 
        else { tabunganDB.push({ nama: data.nama, saldo: data.tabunganAwal }); }
        localStorage.setItem('ksp_tabungan', JSON.stringify(tabunganDB));

        alert('Pinjaman berhasil diproses!');
        window.location.href = 'pinjaman.html';
    });
}

// 4. DATA PINJAMAN
const containerPinjaman = document.getElementById('containerPinjaman');
if(containerPinjaman) {
    const renderPinjaman = (keyword = '') => {
        let pinjaman = JSON.parse(localStorage.getItem('ksp_pinjaman')) || [];
        containerPinjaman.innerHTML = '';
        let filtered = pinjaman.filter(p => p.nama.toLowerCase().includes(keyword.toLowerCase()));
        if(filtered.length === 0) containerPinjaman.innerHTML = '<p>Data tidak ditemukan</p>';
        
        filtered.forEach(p => {
            let statusClass = p.sisaHutang <= 100 ? 'lunas' : 'belum'; // Toleransi pembulatan
            let statusText = p.sisaHutang <= 100 ? 'LUNAS' : 'BELUM LUNAS';
            
            let history = JSON.parse(localStorage.getItem('ksp_history')) || [];
            let myHistory = history.filter(h => h.pinjamanId === p.id);
            let historyHtml = myHistory.map(h => `<li>Ke-${h.angsuranKe}: ${formatRupiah(h.bayar)} (${h.waktu})</li>`).join('');

            containerPinjaman.innerHTML += `
                <div class="card">
                    <div style="display:flex; justify-content:space-between;"><h3>${p.nama}</h3><span class="status-badge ${statusClass}">${statusText}</span></div>
                    <p><strong>Sisa Saldo:</strong> ${formatRupiah(p.sisaHutang)}</p>
                    <p><strong>Sisa Angsuran:</strong> ${p.sisaAngsuran} x</p>
                    <p><strong>Cicilan:</strong> ${formatRupiah(p.nominalCicilan)} / ${p.cicilanType}</p>
                    <hr style="margin:10px 0"><p><strong>Riwayat:</strong></p><ul style="font-size:12px; padding-left:20px;">${historyHtml}</ul>
                    ${statusText === 'LUNAS' ? `<button class="btn-danger" onclick="hapusPinjaman('${p.id}')">Hapus Data Lunas</button>` : ''}
                </div>`;
        });
    };
    renderPinjaman();
    document.getElementById('searchPinjaman').addEventListener('input', (e) => renderPinjaman(e.target.value));
}
window.hapusPinjaman = (id) => {
    if(confirm('Hapus data lunas ini?')) {
        let pinjaman = JSON.parse(localStorage.getItem('ksp_pinjaman')) || [];
        pinjaman = pinjaman.filter(p => p.id !== id);
        localStorage.setItem('ksp_pinjaman', JSON.stringify(pinjaman));
        location.reload();
    }
}

// 5. PEMBAYARAN
const searchBayar = document.getElementById('cariBayarBtn');
if(searchBayar) {
    searchBayar.addEventListener('click', () => {
        let nama = document.getElementById('cariNamaBayar').value;
        let pinjaman = JSON.parse(localStorage.getItem('ksp_pinjaman')) || [];
        // Cari yang namanya mirip dan belum lunas
        let target = pinjaman.find(p => p.nama.toLowerCase().includes(nama.toLowerCase()) && p.sisaHutang > 100);

        const area = document.getElementById('areaBayar');
        if(target) {
            area.innerHTML = `
                <div class="card">
                    <h3>${target.nama}</h3>
                    <p>Tagihan: <strong>${formatRupiah(target.nominalCicilan)}</strong></p>
                    <p>Sisa Hutang: ${formatRupiah(target.sisaHutang)}</p>
                    <p>Angsuran ke: ${target.jumlahAngsuran - target.sisaAngsuran + 1}</p>
                    <button class="btn" onclick="prosesBayar('${target.id}')">Bayar Sekarang</button>
                </div>`;
        } else { area.innerHTML = '<p style="color:red">Nasabah tidak ditemukan atau Hutang Lunas.</p>'; }
    });
}
window.prosesBayar = (id) => {
    if(confirm('Konfirmasi pembayaran?')) {
        let pinjaman = JSON.parse(localStorage.getItem('ksp_pinjaman')) || [];
        let index = pinjaman.findIndex(p => p.id === id);
        let p = pinjaman[index];

        p.sisaHutang -= p.nominalCicilan;
        if(p.sisaHutang < 0) p.sisaHutang = 0;
        p.sisaAngsuran -= 1;
        
        let now = new Date();
        let historyData = {
            pinjamanId: p.id, nama: p.nama, bayar: p.nominalCicilan,
            angsuranKe: p.jumlahAngsuran - p.sisaAngsuran,
            waktu: `${now.getDate()}/${now.getMonth()+1}/${now.getFullYear()} ${now.getHours()}:${now.getMinutes()}`
        };
        let history = JSON.parse(localStorage.getItem('ksp_history')) || [];
        history.push(historyData);

        pinjaman[index] = p;
        localStorage.setItem('ksp_pinjaman', JSON.stringify(pinjaman));
        localStorage.setItem('ksp_history', JSON.stringify(history));
        alert('Pembayaran Berhasil!');
        window.location.reload();
    }
}

// 6. TABUNGAN NASABAH (REVISI)
const tabelTabungan = document.getElementById('tabelTabungan');
if(tabelTabungan) {
    let tabs = JSON.parse(localStorage.getItem('ksp_tabungan')) || [];
    if(tabs.length === 0) tabelTabungan.innerHTML = '<tr><td colspan="4" style="text-align:center">Belum ada data tabungan</td></tr>';
    else {
        tabs.forEach((t, i) => {
            tabelTabungan.innerHTML += `
                <tr>
                    <td>${i+1}</td>
                    <td>${t.nama}</td>
                    <td>${formatRupiah(t.saldo)}</td>
                    <td><button class="btn-danger" style="width:auto; padding:5px" onclick="hapusTabungan('${t.nama}')">Hapus</button></td>
                </tr>`;
        });
    }
}
window.hapusTabungan = (nama) => {
    if(confirm('Hapus data tabungan ini?')) {
        let tabs = JSON.parse(localStorage.getItem('ksp_tabungan')) || [];
        tabs = tabs.filter(t => t.nama !== nama);
        localStorage.setItem('ksp_tabungan', JSON.stringify(tabs));
        location.reload();
    }
}

// 7. REKAPAN SALDO
if(document.getElementById('totalPinjaman')) {
    let pinjaman = JSON.parse(localStorage.getItem('ksp_pinjaman')) || [];
    let tabungan = JSON.parse(localStorage.getItem('ksp_tabungan')) || [];

    let totalPiutang = pinjaman.reduce((a, b) => a + b.totalHutang, 0);
    let sisaPiutang = pinjaman.reduce((a, b) => a + b.sisaHutang, 0);
    let sudahDibayar = totalPiutang - sisaPiutang;
    let totalTabungan = tabungan.reduce((a, b) => a + b.saldo, 0);

    document.getElementById('totalPinjaman').innerText = formatRupiah(totalPiutang);
    document.getElementById('totalDibayar').innerText = formatRupiah(sudahDibayar);
    document.getElementById('sisaTagihan').innerText = formatRupiah(sisaPiutang);
    document.getElementById('totalTabungan').innerText = formatRupiah(totalTabungan);
}

// 8. BUKTI PEMBAYARAN (REVISI - KWITANSI)
const containerBukti = document.getElementById('containerBukti');
if(containerBukti) {
    const renderBukti = (keyword = '') => {
        let history = JSON.parse(localStorage.getItem('ksp_history')) || [];
        containerBukti.innerHTML = '';
        let filtered = history.filter(h => h.nama.toLowerCase().includes(keyword.toLowerCase()));

        if(filtered.length === 0) {
            containerBukti.innerHTML = '<p style="text-align:center">Belum ada data pembayaran.</p>';
            return;
        }

        filtered.reverse().forEach((h, index) => {
            let uniqueId = `kwitansi-${index}`;
            containerBukti.innerHTML += `
                <div class="kwitansi-wrapper">
                    <div id="${uniqueId}" class="kwitansi-card">
                        <div class="k-header">
                            <div style="display:flex; align-items:center; justify-content:center; gap:10px; margin-bottom:5px;">
                                <img src="KSP.png" style="height:30px;">
                                <h3>KWITANSI</h3>
                            </div>
                            <p>Koperasi Simpan Pinjam Online</p>
                        </div>
                        <div class="k-body">
                            <table>
                                <tr><td width="35%">No. Transaksi</td><td width="5%">:</td><td>#TRX-${Math.floor(Math.random() * 10000)}</td></tr>
                                <tr><td>Tanggal</td><td>:</td><td>${h.waktu}</td></tr>
                                <tr><td>Terima Dari</td><td>:</td><td><strong>${h.nama}</strong></td></tr>
                                <tr><td>Guna Bayar</td><td>:</td><td>Angsuran Ke-${h.angsuranKe}</td></tr>
                            </table>
                        </div>
                        <div class="k-total">${formatRupiah(h.bayar)}</div>
                        <div class="k-footer">
                            <div style="width: 40%;"><p>Penyetor</p><div class="ttd-area"></div><p>(${h.nama})</p></div>
                            <div style="width: 40%;"><p>Penerima</p><div class="ttd-area"><img src="KSP.png" style="height:40px; opacity:0.5; margin-top:5px;"></div><p>KSP Staff</p></div>
                        </div>
                        <div style="font-size:10px; text-align:center; margin-top:10px; color:#888;">Dicetak otomatis oleh Sistem KSP</div>
                    </div>
                    <button class="btn-download" onclick="unduhKwitansi('${uniqueId}', '${h.nama}')">📥 Unduh Kwitansi</button>
                </div>`;
        });
    };
    renderBukti();
    document.getElementById('searchBukti').addEventListener('input', (e) => renderBukti(e.target.value));
}

window.unduhKwitansi = (elementId, namaNasabah) => {
    const element = document.getElementById(elementId);
    const btn = element.nextElementSibling;
    const originalText = btn.innerHTML;
    btn.innerHTML = '⏳ Memproses...';
    
    html2canvas(element, { scale: 2 }).then(canvas => {
        const link = document.createElement('a');
        link.download = `Kwitansi_${namaNasabah}_${new Date().getTime()}.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
        btn.innerHTML = originalText;
    }).catch(err => {
        console.error(err);
        alert('Gagal mengunduh kwitansi.');
        btn.innerHTML = originalText;
    });
};
