// Default Mock State
let currentRole = "admin";
let currentUser = null;

let dataGuru = [
  {
    nama: "Budi Santoso, M.Pd.",
    nip: "197805122005011002",
    kelas: "Kelas 9-B",
  },
  { nama: "Siti Rahma, S.Si.", nip: "198503202010012005", kelas: "Kelas 9-C" },
];

let dataSiswa = [
  { nama: "Andi Pratama", nisn: "0058912341", kelas: "Kelas 9-B" },
  { nama: "Siti Nurhaliza", nisn: "0061239872", kelas: "Kelas 9-B" },
  { nama: "Rizky Ramadhan", nisn: "0073216549", kelas: "Kelas 9-A" },
];

let dataAbsensi = [
  {
    waktu: "2026-08-12 06:45:10",
    nisn: "0058912341",
    nama: "Andi Pratama",
    kelas: "Kelas 9-B",
    status: "Hadir",
  },
  {
    waktu: "2026-08-11 06:50:12",
    nisn: "0058912341",
    nama: "Andi Pratama",
    kelas: "Kelas 9-B",
    status: "Hadir",
  },
  {
    waktu: "2026-08-10 07:05:00",
    nisn: "0058912341",
    nama: "Andi Pratama",
    kelas: "Kelas 9-B",
    status: "Izin",
  },
  {
    waktu: "2026-08-12 07:01:22",
    nisn: "0061239872",
    nama: "Siti Nurhaliza",
    kelas: "Kelas 9-B",
    status: "Izin",
  },
];

let html5QrAdmin = null;
let html5QrGuru = null;
let adminFacingMode = "environment"; // default kamera belakang
let guruFacingMode = "environment";

// Init App
window.onload = () => {
  if (localStorage.getItem("absensi_guru")) {
    dataGuru = JSON.parse(localStorage.getItem("absensi_guru"));
  }
  if (localStorage.getItem("absensi_siswa")) {
    dataSiswa = JSON.parse(localStorage.getItem("absensi_siswa"));
  }
  if (localStorage.getItem("absensi_rekap")) {
    dataAbsensi = JSON.parse(localStorage.getItem("absensi_rekap"));
  }

  // Otomatis mengonversi data lama jika masih tersimpan kelas 8 di localStorage
  dataGuru.forEach((g) => {
    if (g.kelas && g.kelas.includes("8")) g.kelas = g.kelas.replace("8", "9");
  });
  dataSiswa.forEach((s) => {
    if (s.kelas && s.kelas.includes("8")) s.kelas = s.kelas.replace("8", "9");
  });
  dataAbsensi.forEach((a) => {
    if (a.kelas && a.kelas.includes("8")) a.kelas = a.kelas.replace("8", "9");
  });

  saveDataToStorage();
};

function saveDataToStorage() {
  localStorage.setItem("absensi_guru", JSON.stringify(dataGuru));
  localStorage.setItem("absensi_siswa", JSON.stringify(dataSiswa));
  localStorage.setItem("absensi_rekap", JSON.stringify(dataAbsensi));
}

// Login Role Selector Logic
function setLoginRole(role) {
  document.querySelectorAll(".role-btn").forEach((btn) => {
    btn.classList.remove("bg-white", "text-indigo-600", "shadow-sm");
    btn.classList.add("text-slate-500");
  });

  const activeBtn = document.getElementById(`role-btn-${role}`);
  if (activeBtn) {
    activeBtn.classList.add("bg-white", "text-indigo-600", "shadow-sm");
    activeBtn.classList.remove("text-slate-500");
  }

  document.getElementById("login-role").value = role;

  const label1 = document.getElementById("label-field1");
  const label2 = document.getElementById("label-field2");
  const input1 = document.getElementById("login-field1");
  const input2 = document.getElementById("login-field2");
  const icon2 = document.getElementById("icon-field2");

  if (role === "admin") {
    label1.innerText = "Username Admin";
    input1.placeholder = "Masukkan Username";
    label2.innerText = "Password";
    input2.placeholder = "••••••••";
    input2.type = "password";
    icon2.innerHTML = '<i class="fa-solid fa-lock text-sm"></i>';
  } else if (role === "guru") {
    label1.innerText = "Nama Lengkap Guru";
    input1.placeholder = "cth: Budi Santoso";
    label2.innerText = "NIP Guru";
    input2.placeholder = "cth: 197805122005011002";
    input2.type = "text";
    icon2.innerHTML = '<i class="fa-solid fa-id-card text-sm"></i>';
  } else if (role === "siswa") {
    label1.innerText = "Nama Lengkap Siswa";
    input1.placeholder = "cth: Andi Pratama";
    label2.innerText = "NISN Siswa";
    input2.placeholder = "cth: 0058912341";
    input2.type = "text";
    icon2.innerHTML = '<i class="fa-solid fa-id-card text-sm"></i>';
  }
}

function quickLogin(role) {
  setLoginRole(role);
  if (role === "admin") {
    document.getElementById("login-field1").value = "admin";
    document.getElementById("login-field2").value = "12345";
  } else if (role === "guru") {
    document.getElementById("login-field1").value = "Budi Santoso";
    document.getElementById("login-field2").value = "197805122005011002";
  } else if (role === "siswa") {
    document.getElementById("login-field1").value = "Andi Pratama";
    document.getElementById("login-field2").value = "0058912341";
  }
  handleLogin(new Event("submit"));
}

function handleLogin(e) {
  if (e) e.preventDefault();
  const role = document.getElementById("login-role").value;
  const val1 = document.getElementById("login-field1").value.trim();
  const val2 = document.getElementById("login-field2").value.trim();

  currentRole = role;

  if (role === "admin") {
    if (val1.toLowerCase() === "admin" && val2 === "12345") {
      currentUser = { nama: "Administrator", sub: "admin@smpn162.sch.id" };
    } else {
      alert("Username/Password Admin salah! (Gunakan demo: admin / 12345)");
      return;
    }
  } else if (role === "guru") {
    const matchedGuru = dataGuru.find(
      (g) =>
        g.nama.toLowerCase().includes(val1.toLowerCase()) && g.nip === val2,
    );
    if (matchedGuru) {
      currentUser = {
        nama: matchedGuru.nama,
        sub: matchedGuru.nip,
        kelas: matchedGuru.kelas,
      };
    } else {
      alert("Nama atau NIP Guru tidak cocok dengan database!");
      return;
    }
  } else if (role === "siswa") {
    const matchedSiswa = dataSiswa.find(
      (s) =>
        s.nama.toLowerCase().includes(val1.toLowerCase()) && s.nisn === val2,
    );
    if (matchedSiswa) {
      currentUser = {
        nama: matchedSiswa.nama,
        nisn: matchedSiswa.nisn,
        kelas: matchedSiswa.kelas,
      };
    } else {
      alert("Nama atau NISN Siswa tidak cocok dengan database!");
      return;
    }
  }

  document.getElementById("page-login").classList.add("hidden");
  document.getElementById("page-dashboard").classList.remove("hidden");

  document.getElementById("nav-admin").classList.add("hidden");
  document.getElementById("nav-guru").classList.add("hidden");
  document.getElementById("nav-siswa").classList.add("hidden");

  document.getElementById("view-admin").classList.add("hidden");
  document.getElementById("view-guru").classList.add("hidden");
  document.getElementById("view-siswa").classList.add("hidden");

  if (role === "admin") {
    document.getElementById("user-role-badge").innerText = "ADMINISTRATOR";
    document.getElementById("nav-admin").classList.remove("hidden");
    document.getElementById("view-admin").classList.remove("hidden");
    switchTabAdmin("dashboard");
  } else if (role === "guru") {
    document.getElementById("user-role-badge").innerText =
      `GURU / ${currentUser.kelas}`;
    document.getElementById("guru-assigned-class").innerText =
      currentUser.kelas;
    document.getElementById("nav-guru").classList.remove("hidden");
    document.getElementById("view-guru").classList.remove("hidden");
    switchTabGuru("dashboard");
  } else if (role === "siswa") {
    document.getElementById("user-role-badge").innerText =
      `SISWA / ${currentUser.kelas}`;
    document.getElementById("nav-siswa").classList.remove("hidden");
    document.getElementById("view-siswa").classList.remove("hidden");
    switchTabSiswa("kartu");
  }

  document.getElementById("user-display-name").innerText = currentUser.nama;
  document.getElementById("user-sub-text").innerText =
    currentUser.sub || currentUser.nisn;
}

function stopScanners() {
  if (html5QrAdmin && html5QrAdmin.isScanning) {
    html5QrAdmin.stop().catch((err) => console.log(err));
  }
  if (html5QrGuru && html5QrGuru.isScanning) {
    html5QrGuru.stop().catch((err) => console.log(err));
  }
}

function logout() {
  stopScanners();
  document.getElementById("page-dashboard").classList.add("hidden");
  document.getElementById("page-login").classList.remove("hidden");
  document.getElementById("form-login").reset();
}

// ================= ADMIN FUNCTIONS =================
function switchTabAdmin(tabId) {
  stopScanners();
  document
    .querySelectorAll(".admin-tab")
    .forEach((el) => el.classList.add("hidden"));
  document.querySelectorAll(".nav-admin-btn").forEach((el) => {
    el.classList.remove("bg-indigo-600", "text-white");
    el.classList.add("text-slate-400");
  });

  document.getElementById(`admin-tab-${tabId}`).classList.remove("hidden");
  const btn = document.getElementById(`btn-admin-${tabId}`);
  if (btn) {
    btn.classList.add("bg-indigo-600", "text-white");
    btn.classList.remove("text-slate-400");
  }

  if (tabId === "dashboard") renderAdminDashboard();
  if (tabId === "guru") renderGuruTable();
  if (tabId === "siswa") renderSiswaCards();
  if (tabId === "rekap") renderRekapAdmin();
  if (tabId === "scanner") startAdminCamera(adminFacingMode);
}

function toggleAdminCameraMode(mode) {
  adminFacingMode = mode;
  const btnBack = document.getElementById("btn-cam-back-admin");
  const btnFront = document.getElementById("btn-cam-front-admin");

  if (mode === "environment") {
    btnBack.className =
      "px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 text-white transition flex items-center space-x-1";
    btnFront.className =
      "px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-600 hover:bg-slate-100 transition flex items-center space-x-1";
  } else {
    btnFront.className =
      "px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 text-white transition flex items-center space-x-1";
    btnBack.className =
      "px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-600 hover:bg-slate-100 transition flex items-center space-x-1";
  }

  startAdminCamera(mode);
}

function startAdminCamera(facingMode) {
  if (!html5QrAdmin) {
    html5QrAdmin = new Html5Qrcode("admin-qr-reader");
  }
  if (html5QrAdmin.isScanning) {
    html5QrAdmin.stop().then(() => {
      html5QrAdmin.start(
        { facingMode: facingMode },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        onScanSuccess,
      );
    });
  } else {
    html5QrAdmin
      .start(
        { facingMode: facingMode },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        onScanSuccess,
      )
      .catch((err) => {
        console.error("Gagal membuka kamera:", err);
      });
  }
}

function renderAdminDashboard() {
  document.getElementById("stat-total-siswa").innerText = dataSiswa.length;
  document.getElementById("stat-total-guru").innerText = dataGuru.length;

  const hadir = dataAbsensi.filter((a) => a.status === "Hadir").length;
  const izin = dataAbsensi.filter(
    (a) => a.status === "Izin" || a.status === "Sakit",
  ).length;

  document.getElementById("stat-hadir").innerText = hadir;
  document.getElementById("stat-izin").innerText = izin;

  const tbody = document.getElementById("admin-dash-rekap-body");
  tbody.innerHTML = dataAbsensi
    .slice(0, 5)
    .map(
      (a) => `
        <tr>
            <td class="p-4 text-slate-500">${a.waktu}</td>
            <td class="p-4 font-mono">${a.nisn}</td>
            <td class="p-4 font-semibold text-slate-900">${a.nama}</td>
            <td class="p-4">${a.kelas}</td>
            <td class="p-4"><span class="px-2 py-1 rounded-full text-[10px] font-bold ${a.status === "Hadir" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}">${a.status}</span></td>
        </tr>
    `,
    )
    .join("");
}

function renderGuruTable() {
  const tbody = document.getElementById("table-guru-body");
  tbody.innerHTML = dataGuru
    .map(
      (g, idx) => `
        <tr class="hover:bg-slate-50">
            <td class="p-4 font-semibold text-slate-900">${g.nama}</td>
            <td class="p-4 font-mono">${g.nip}</td>
            <td class="p-4"><span class="px-2.5 py-1 bg-indigo-50 text-indigo-700 font-semibold rounded-lg text-[11px]">${g.kelas}</span></td>
            <td class="p-4 text-center">
                <button onclick="deleteGuru(${idx})" class="text-rose-500 hover:text-rose-700 text-xs"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>
    `,
    )
    .join("");
}

function addGuru(e) {
  e.preventDefault();
  const nama = document.getElementById("guru-nama").value;
  const nip = document.getElementById("guru-nip").value;
  const kelas = document.getElementById("guru-kelas").value;

  dataGuru.push({ nama, nip, kelas });
  saveDataToStorage();
  renderGuruTable();
  document.getElementById("form-guru").reset();
}

function deleteGuru(idx) {
  dataGuru.splice(idx, 1);
  saveDataToStorage();
  renderGuruTable();
}

function renderSiswaCards() {
  const container = document.getElementById("printable-area");
  container.innerHTML = "";

  dataSiswa.forEach((s, idx) => {
    const card = document.createElement("div");
    card.className =
      "bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col items-center justify-between space-y-3 relative overflow-hidden";
    card.innerHTML = `
            <div class="w-full bg-indigo-800 text-white p-2 text-center text-[10px] font-bold rounded-xl tracking-wider flex items-center justify-center space-x-2">
                <img src="./image/onsit.jpeg" class="w-4 h-4 object-contain bg-white rounded p-0.5">
                <span>SMPN 162 JAKARTA</span>
            </div>
            <div class="text-center space-y-0.5">
                <h4 class="font-bold text-slate-900 text-sm">${s.nama}</h4>
                <p class="text-xs text-slate-500">NISN: ${s.nisn} | ${s.kelas}</p>
            </div>
            <div id="qrcode-admin-${idx}" class="p-2 bg-slate-50 border rounded-xl"></div>
            <button onclick="deleteSiswa(${idx})" class="no-print text-xs text-rose-500 hover:text-rose-700 font-medium">Hapus Siswa</button>
        `;
    container.appendChild(card);

    new QRCode(document.getElementById(`qrcode-admin-${idx}`), {
      text: JSON.stringify({ nisn: s.nisn, nama: s.nama, kelas: s.kelas }),
      width: 90,
      height: 90,
    });
  });
}

function addSiswa(e) {
  e.preventDefault();
  const nama = document.getElementById("siswa-nama").value;
  const nisn = document.getElementById("siswa-nisn").value;
  const kelas = document.getElementById("siswa-kelas").value;

  const existingIndex = dataSiswa.findIndex((s) => s.nisn === nisn);
  if (existingIndex !== -1) {
    dataSiswa[existingIndex] = { nama, nisn, kelas };
  } else {
    dataSiswa.push({ nama, nisn, kelas });
  }

  if (currentUser && currentUser.nisn === nisn) {
    currentUser.kelas = kelas;
  }

  saveDataToStorage();
  renderSiswaCards();
  document.getElementById("form-siswa").reset();
}

function deleteSiswa(idx) {
  dataSiswa.splice(idx, 1);
  saveDataToStorage();
  renderSiswaCards();
}

function renderRekapAdmin() {
  const tbody = document.getElementById("table-rekap-admin-body");
  const filterDate = document.getElementById("admin-filter-date")?.value;

  let filteredLogs = dataAbsensi;
  if (filterDate) {
    filteredLogs = dataAbsensi.filter((a) => a.waktu.startsWith(filterDate));
  }

  tbody.innerHTML = filteredLogs
    .map(
      (a) => `
        <tr class="hover:bg-slate-50">
            <td class="p-4 text-slate-500">${a.waktu}</td>
            <td class="p-4 font-mono">${a.nisn}</td>
            <td class="p-4 font-semibold text-slate-900">${a.nama}</td>
            <td class="p-4">${a.kelas}</td>
            <td class="p-4"><span class="px-2 py-1 rounded-full text-[10px] font-bold ${a.status === "Hadir" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}">${a.status}</span></td>
        </tr>
    `,
    )
    .join("");
}

function onScanSuccess(decodedText) {
  try {
    const parsed = JSON.parse(decodedText);
    if (parsed.nisn && parsed.nama) {
      recordAttendance(parsed);
    }
  } catch (e) {
    console.log("QR Code tidak dapat diproses.");
  }
}

function recordAttendance(siswa) {
  const now = new Date();
  const timeStr =
    now.getFullYear() +
    "-" +
    String(now.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(now.getDate()).padStart(2, "0") +
    " " +
    String(now.getHours()).padStart(2, "0") +
    ":" +
    String(now.getMinutes()).padStart(2, "0");

  dataAbsensi.unshift({
    waktu: timeStr,
    nisn: siswa.nisn,
    nama: siswa.nama,
    kelas: siswa.kelas,
    status: "Hadir",
  });

  saveDataToStorage();

  const emptyElem = document.getElementById("admin-scan-empty");
  const resElem = document.getElementById("admin-scan-result");
  if (emptyElem && resElem) {
    emptyElem.classList.add("hidden");
    resElem.classList.remove("hidden");
    document.getElementById("res-admin-nama").innerText = siswa.nama;
    document.getElementById("res-admin-nisn").innerText = siswa.nisn;
    document.getElementById("res-admin-kelas").innerText = siswa.kelas;
    document.getElementById("res-admin-waktu").innerText = timeStr;
  }
}

function exportToCSV() {
  let csv = "Waktu,NISN,Nama,Kelas,Status\n";
  dataAbsensi.forEach((a) => {
    csv += `"${a.waktu}","${a.nisn}","${a.nama}","${a.kelas}","${a.status}"\n`;
  });
  const blob = new Blob([csv], { type: "text/csv" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.setAttribute("href", url);
  a.setAttribute("download", "rekap_presensi.csv");
  a.click();
}

// ================= GURU FUNCTIONS =================
function switchTabGuru(tabId) {
  stopScanners();
  document
    .querySelectorAll(".guru-tab")
    .forEach((el) => el.classList.add("hidden"));
  document.querySelectorAll(".nav-guru-btn").forEach((el) => {
    el.classList.remove("bg-indigo-600", "text-white");
    el.classList.add("text-slate-400");
  });

  document.getElementById(`guru-tab-${tabId}`).classList.remove("hidden");
  const btn = document.getElementById(`btn-guru-${tabId}`);
  if (btn) {
    btn.classList.add("bg-indigo-600", "text-white");
    btn.classList.remove("text-slate-400");
  }

  if (tabId === "dashboard") renderGuruDashboard();
  if (tabId === "rekap") renderGuruRekap();
  if (tabId === "scanner") startGuruCamera(guruFacingMode);
}

function toggleGuruCameraMode(mode) {
  guruFacingMode = mode;
  const btnBack = document.getElementById("btn-cam-back-guru");
  const btnFront = document.getElementById("btn-cam-front-guru");

  if (mode === "environment") {
    btnBack.className =
      "px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 text-white transition flex items-center space-x-1";
    btnFront.className =
      "px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-600 hover:bg-slate-100 transition flex items-center space-x-1";
  } else {
    btnFront.className =
      "px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 text-white transition flex items-center space-x-1";
    btnBack.className =
      "px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-600 hover:bg-slate-100 transition flex items-center space-x-1";
  }

  startGuruCamera(mode);
}

function startGuruCamera(facingMode) {
  if (!html5QrGuru) {
    html5QrGuru = new Html5Qrcode("guru-qr-reader");
  }
  if (html5QrGuru.isScanning) {
    html5QrGuru.stop().then(() => {
      html5QrGuru.start(
        { facingMode: facingMode },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (text) => {
          onScanSuccess(text);
          alert("Presensi berhasil dicatat!");
        },
      );
    });
  } else {
    html5QrGuru
      .start(
        { facingMode: facingMode },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (text) => {
          onScanSuccess(text);
          alert("Presensi berhasil dicatat!");
        },
      )
      .catch((err) => {
        console.error("Gagal membuka kamera guru:", err);
      });
  }
}

function renderGuruDashboard() {
  const assignedClass = currentUser.kelas || "Kelas 9-B";
  const siswaKelas = dataSiswa.filter((s) => s.kelas === assignedClass);

  // Ambil tanggal hari ini (YYYY-MM-DD)
  const now = new Date();
  const todayStr =
    now.getFullYear() +
    "-" +
    String(now.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(now.getDate()).padStart(2, "0");

  // Hitung statistik hari ini
  const hadirCount = dataAbsensi.filter(
    (a) =>
      a.kelas === assignedClass &&
      a.status === "Hadir" &&
      a.waktu.startsWith(todayStr),
  ).length;

  const izinCount = dataAbsensi.filter(
    (a) =>
      a.kelas === assignedClass &&
      (a.status === "Izin" || a.status === "Sakit") &&
      a.waktu.startsWith(todayStr),
  ).length;

  const alpaCount = dataAbsensi.filter(
    (a) =>
      a.kelas === assignedClass &&
      a.status === "Alpa" &&
      a.waktu.startsWith(todayStr),
  ).length;

  document.getElementById("guru-stat-hadir").innerText = hadirCount;
  document.getElementById("guru-stat-izin").innerText = izinCount;
  document.getElementById("guru-stat-alpa").innerText = alpaCount;

  const tbody = document.getElementById("table-guru-siswa-body");
  tbody.innerHTML = siswaKelas
    .map((s) => {
      // Cari catatan absensi siswa untuk hari ini
      const todayLog = dataAbsensi.find(
        (a) => a.nisn === s.nisn && a.waktu.startsWith(todayStr),
      );

      const currentStatus = todayLog ? todayLog.status : "Belum Presensi";

      // Badge status warna
      let badgeClass = "bg-slate-100 text-slate-500";
      if (currentStatus === "Hadir")
        badgeClass = "bg-emerald-100 text-emerald-800";
      else if (currentStatus === "Izin")
        badgeClass = "bg-amber-100 text-amber-800";
      else if (currentStatus === "Sakit")
        badgeClass = "bg-blue-100 text-blue-800";
      else if (currentStatus === "Alpa")
        badgeClass = "bg-rose-100 text-rose-800";

      return `
            <tr class="hover:bg-slate-50">
                <td class="p-4 font-mono">${s.nisn}</td>
                <td class="p-4 font-semibold text-slate-900">${s.nama}</td>
                <td class="p-4">${s.kelas}</td>
                <td class="p-4 text-center">
                    <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${badgeClass}">
                        ${currentStatus}
                    </span>
                </td>
                <td class="p-4 text-center">
                    <select onchange="updateStatusSiswaByGuru('${s.nisn}', '${s.nama}', '${s.kelas}', this.value)" 
                            class="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm cursor-pointer">
                        <option value="" disabled selected>Ubah Status...</option>
                        <option value="Hadir" ${currentStatus === "Hadir" ? "disabled" : ""}>Hadir</option>
                        <option value="Izin" ${currentStatus === "Izin" ? "disabled" : ""}>Izin</option>
                        <option value="Sakit" ${currentStatus === "Sakit" ? "disabled" : ""}>Sakit</option>
                        <option value="Alpa" ${currentStatus === "Alpa" ? "disabled" : ""}>Alpa</option>
                    </select>
                </td>
            </tr>
        `;
    })
    .join("");
}

// Fungsi Edit Kehadiran oleh Guru / Wali Kelas
function updateStatusSiswaByGuru(nisn, nama, kelas, newStatus) {
  if (!newStatus) return;

  const now = new Date();
  const todayStr =
    now.getFullYear() +
    "-" +
    String(now.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(now.getDate()).padStart(2, "0");
  const timeStr =
    todayStr +
    " " +
    String(now.getHours()).padStart(2, "0") +
    ":" +
    String(now.getMinutes()).padStart(2, "0");

  // Cari catatan absensi siswa hari ini
  const existingIndex = dataAbsensi.findIndex(
    (a) => a.nisn === nisn && a.waktu.startsWith(todayStr),
  );

  if (existingIndex !== -1) {
    dataAbsensi[existingIndex].status = newStatus;
  } else {
    dataAbsensi.unshift({
      waktu: timeStr,
      nisn: nisn,
      nama: nama,
      kelas: kelas,
      status: newStatus,
    });
  }

  saveDataToStorage();
  renderGuruDashboard();
  renderGuruRekap();
}

function renderGuruRekap() {
  const assignedClass = currentUser.kelas || "Kelas 9-B";
  const classLogs = dataAbsensi.filter((a) => a.kelas === assignedClass);

  const tbody = document.getElementById("table-guru-rekap-body");
  tbody.innerHTML = classLogs
    .map(
      (a) => `
        <tr>
            <td class="p-4 text-slate-500">${a.waktu}</td>
            <td class="p-4 font-mono">${a.nisn}</td>
            <td class="p-4 font-semibold text-slate-900">${a.nama}</td>
            <td class="p-4"><span class="px-2 py-1 rounded-full text-[10px] font-bold ${a.status === "Hadir" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}">${a.status}</span></td>
        </tr>
    `,
    )
    .join("");
}

// ================= SISWA FUNCTIONS =================
function switchTabSiswa(tabId) {
  stopScanners();
  document
    .querySelectorAll(".siswa-tab")
    .forEach((el) => el.classList.add("hidden"));
  document.querySelectorAll(".nav-siswa-btn").forEach((el) => {
    el.classList.remove("bg-indigo-600", "text-white");
    el.classList.add("text-slate-400");
  });

  document.getElementById(`siswa-tab-${tabId}`).classList.remove("hidden");
  const btn = document.getElementById(`btn-siswa-${tabId}`);
  if (btn) {
    btn.classList.add("bg-indigo-600", "text-white");
    btn.classList.remove("text-slate-400");
  }

  if (tabId === "kartu") renderSiswaCardView();
  if (tabId === "riwayat") renderSiswaRiwayat();
  if (tabId === "rekap") renderSiswaRekap();
}

function renderSiswaCardView() {
  document.getElementById("siswa-card-nama").innerText = currentUser.nama;
  document.getElementById("siswa-card-nisn").innerText = currentUser.nisn;
  document.getElementById("siswa-card-kelas").innerText = currentUser.kelas;

  const qrContainer = document.getElementById("siswa-self-qrcode");
  qrContainer.innerHTML = "";

  new QRCode(qrContainer, {
    text: JSON.stringify({
      nisn: currentUser.nisn,
      nama: currentUser.nama,
      kelas: currentUser.kelas,
    }),
    width: 140,
    height: 140,
  });
}

function renderSiswaRiwayat() {
  const logs = dataAbsensi.filter((a) => a.nisn === currentUser.nisn);
  const tbody = document.getElementById("table-siswa-riwayat-body");

  if (logs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="2" class="p-4 text-center text-slate-400">Belum ada riwayat presensi.</td></tr>`;
    return;
  }

  tbody.innerHTML = logs
    .map(
      (a) => `
        <tr>
            <td class="p-4 text-slate-600 font-medium">${a.waktu}</td>
            <td class="p-4"><span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">${a.status}</span></td>
        </tr>
    `,
    )
    .join("");
}

function renderSiswaRekap() {
  const logs = dataAbsensi.filter((a) => a.nisn === currentUser.nisn);

  const totalHadir = logs.filter((a) => a.status === "Hadir").length;
  const totalIzin = logs.filter((a) => a.status === "Izin").length;
  const totalSakit = logs.filter((a) => a.status === "Sakit").length;
  const totalAlpa = logs.filter((a) => a.status === "Alpa").length;

  document.getElementById("siswa-stat-hadir").innerText = totalHadir;
  document.getElementById("siswa-stat-izin").innerText = totalIzin;
  document.getElementById("siswa-stat-sakit").innerText = totalSakit;
  document.getElementById("siswa-stat-alpa").innerText = totalAlpa;

  const totalPertemuan = logs.length || 1;
  const percentage = Math.round((totalHadir / totalPertemuan) * 100);

  document.getElementById("siswa-persentase-hadir").innerText =
    percentage + "%";
  document.getElementById("siswa-progress-bar").style.width = percentage + "%";
}

function downloadOrPrintSelfCard() {
  const printableArea = document.getElementById("printable-area");
  if (!printableArea) {
    window.print();
    return;
  }

  const originalContent = printableArea.innerHTML;
  const cardElement = document.querySelector("#siswa-tab-kartu .max-w-sm");

  if (cardElement) {
    printableArea.innerHTML = `<div class="flex justify-center p-4">${cardElement.outerHTML}</div>`;
    window.print();
    setTimeout(() => {
      printableArea.innerHTML = originalContent;
      renderSiswaCards();
    }, 500);
  } else {
    window.print();
  }
}
