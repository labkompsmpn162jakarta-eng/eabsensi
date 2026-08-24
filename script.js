// =========================================================
// 1. KONFIGURASI SUPABASE
// =========================================================
const SUPABASE_URL = "https://mrkgfefgeiyduoxiswpx.supabase.co";
const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ya2dmZWZnZWl5ZHVveGlzd3B4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY1NzUzMTYsImV4cCI6MjEwMjE1MTMxNn0.3D4stEqhR505d0q0hGGn3olmd1m5NZB3E-D65xakCO0";
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// State Aplikasi
let currentRole = "admin";
let currentUser = null;

let dataGuru = [];
let dataSiswa = [];
let dataAbsensi = [];

let html5QrAdmin = null;
let html5QrGuru = null;
let adminFacingMode = "environment"; 
let guruFacingMode = "environment";

// Variabel untuk mencegah scan dobel berdekatan (Cooldown lokal)
let lastScannedNISN = null;
let lastScannedTime = null;

// Init App - Cek Sesi Login di LocalStorage saat Halaman Dimuat
window.onload = async () => {
  await loadDataFromSupabase();

  // Memeriksa apakah ada sesi login yang tersimpan sebelumnya
  const savedSession = localStorage.getItem("smp162_session");
  if (savedSession) {
    try {
      const sessionData = JSON.parse(savedSession);
      currentRole = sessionData.role;
      currentUser = sessionData.user;
      
      // Pulihkan tampilan dashboard sesuai role yang tersimpan
      restoreUIAfterRefresh(currentRole, currentUser);
    } catch (e) {
      console.error("Gagal memulihkan sesi login:", e);
      localStorage.removeItem("smp162_session");
    }
  }
};

async function loadDataFromSupabase() {
  try {
    const { data: guru, error: errGuru } = await _supabase.from("data_guru").select("*");
    const { data: siswa, error: errSiswa } = await _supabase.from("data_siswa").select("*");
    const { data: absensi, error: errAbsensi } = await _supabase
      .from("data_absensi")
      .select("*")
      .order("waktu", { ascending: false });

    if (guru) dataGuru = guru;
    if (siswa) dataSiswa = siswa;
    if (absensi) dataAbsensi = absensi;

    console.log("Data Supabase berhasil dimuat");
  } catch (error) {
    console.error("Gagal memuat data dari Supabase:", error);
  }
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

function handleLogin(e) {
  if (e) e.preventDefault();
  const role = document.getElementById("login-role").value;
  const val1 = document.getElementById("login-field1").value.trim();
  const val2 = document.getElementById("login-field2").value.trim();

  currentRole = role;

  if (role === "admin") {
    if (val1.toLowerCase() === "admin" && val2 === "12345") {
      currentUser = {
        nama: "Administrator",
        sub: "rismawan.193@guru.smp.belajar.id",
      };
    } else {
      alert("Username/Password Admin salah! (Gunakan: admin / 12345)");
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

  // Simpan Sesi Login ke LocalStorage
  localStorage.setItem(
    "smp162_session",
    JSON.stringify({ role: currentRole, user: currentUser })
  );

  restoreUIAfterRefresh(currentRole, currentUser);
}

// Fungsi Mengembalikan Tampilan UI saat Refresh Berhasil
function restoreUIAfterRefresh(role, user) {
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
      `GURU / ${user.kelas}`;
    document.getElementById("guru-assigned-class").innerText =
      user.kelas;
    document.getElementById("nav-guru").classList.remove("hidden");
    document.getElementById("view-guru").classList.remove("hidden");
    switchTabGuru("dashboard");
  } else if (role === "siswa") {
    document.getElementById("user-role-badge").innerText =
      `SISWA / ${user.kelas}`;
    document.getElementById("nav-siswa").classList.remove("hidden");
    document.getElementById("view-siswa").classList.remove("hidden");
    switchTabSiswa("kartu");
  }

  document.getElementById("user-display-name").innerText = user.nama;
  document.getElementById("user-sub-text").innerText =
    user.sub || user.nisn;
}

function logout() {
  stopScanners();
  localStorage.removeItem("smp162_session");

  document.getElementById("page-dashboard").classList.add("hidden");
  document.getElementById("page-login").classList.remove("hidden");
  document.getElementById("form-login").reset();
}

function stopScanners() {
  if (html5QrAdmin && html5QrAdmin.isScanning) {
    html5QrAdmin.stop().catch((err) => console.log(err));
  }
  if (html5QrGuru && html5QrGuru.isScanning) {
    html5QrGuru.stop().catch((err) => console.log(err));
  }
}

// ================= TAB NAVIGATION FIX (ADMIN & GURU) =================
function switchTabAdmin(tabId) {
  stopScanners();
  document.querySelectorAll(".admin-tab").forEach((el) => el.classList.add("hidden"));
  document.querySelectorAll(".nav-admin-btn").forEach((el) => {
    el.classList.remove("bg-indigo-600", "text-white");
    el.classList.add("text-slate-400");
  });

  const targetTab = document.getElementById(`admin-tab-${tabId}`);
  if (targetTab) targetTab.classList.remove("hidden");

  const btn = document.getElementById(`btn-admin-${tabId}`);
  if (btn) {
    btn.classList.add("bg-indigo-600", "text-white");
    btn.classList.remove("text-slate-400");
  }

  if (tabId === "dashboard") renderAdminDashboard();
  if (tabId === "guru") renderGuruTable();
  if (tabId === "siswa") renderSiswaCards();
  if (tabId === "rekap") renderRekapAdmin();
  if (tabId === "scanner") {
    setTimeout(() => {
      startAdminCamera(adminFacingMode);
    }, 250);
  }
}

function switchTabGuru(tabId) {
  stopScanners();
  document.querySelectorAll(".guru-tab").forEach((el) => el.classList.add("hidden"));
  document.querySelectorAll(".nav-guru-btn").forEach((el) => {
    el.classList.remove("bg-indigo-600", "text-white");
    el.classList.add("text-slate-400");
  });

  const targetTab = document.getElementById(`guru-tab-${tabId}`);
  if (targetTab) targetTab.classList.remove("hidden");

  const btn = document.getElementById(`btn-guru-${tabId}`);
  if (btn) {
    btn.classList.add("bg-indigo-600", "text-white");
    btn.classList.remove("text-slate-400");
  }

  if (tabId === "dashboard") renderGuruDashboard();
  if (tabId === "rekap") renderGuruRekap();
  if (tabId === "scanner") {
    setTimeout(() => {
      startGuruCamera(guruFacingMode);
    }, 250);
  }
}

function switchTabSiswa(tabId) {
  stopScanners();
  document.querySelectorAll(".siswa-tab").forEach((el) => el.classList.add("hidden"));
  document.querySelectorAll(".nav-siswa-btn").forEach((el) => {
    el.classList.remove("bg-indigo-600", "text-white");
    el.classList.add("text-slate-400");
  });

  const targetTab = document.getElementById(`siswa-tab-${tabId}`);
  if (targetTab) targetTab.classList.remove("hidden");

  const btn = document.getElementById(`btn-siswa-${tabId}`);
  if (btn) {
    btn.classList.add("bg-indigo-600", "text-white");
    btn.classList.remove("text-slate-400");
  }

  if (tabId === "kartu") renderSiswaCardView();
  if (tabId === "riwayat") renderSiswaRiwayat();
  if (tabId === "rekap") renderSiswaRekap();
}

// ================= CAMERA & SCANNER FUNCTIONS =================
function startAdminCamera(facingMode) {
  if (!html5QrAdmin) {
    html5QrAdmin = new Html5Qrcode("admin-qr-reader");
  }
  if (!html5QrAdmin.isScanning) {
    html5QrAdmin
      .start(
        { facingMode: facingMode },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        onScanSuccess
      )
      .catch((err) => {
        console.error("Gagal membuka kamera admin:", err);
      });
  }
}

function startGuruCamera(facingMode) {
  if (!html5QrGuru) {
    html5QrGuru = new Html5Qrcode("guru-qr-reader");
  }
  if (!html5QrGuru.isScanning) {
    html5QrGuru
      .start(
        { facingMode: facingMode },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (text) => {
          onScanSuccess(text);
          alert("Presensi berhasil dicatat!");
        }
      )
      .catch((err) => {
        console.error("Gagal membuka kamera guru:", err);
      });
  }
}

function toggleAdminCameraMode(mode) {
  adminFacingMode = mode;
  if (html5QrAdmin && html5QrAdmin.isScanning) {
    html5QrAdmin.stop().then(() => {
      startAdminCamera(mode);
    });
  } else {
    startAdminCamera(mode);
  }
}

function toggleGuruCameraMode(mode) {
  guruFacingMode = mode;
  if (html5QrGuru && html5QrGuru.isScanning) {
    html5QrGuru.stop().then(() => {
      startGuruCamera(mode);
    });
  } else {
    startGuruCamera(mode);
  }
}

function onScanSuccess(decodedText) {
  try {
    const parsed = JSON.parse(decodedText);
    
    if (parsed.nisn && parsed.nama) {
      const now = new Date().getTime();
      
      // Mencegah scan berulang (SPAM) dalam waktu kurang dari 5 detik untuk orang yang sama
      if (lastScannedNISN === parsed.nisn && (now - lastScannedTime) < 5000) {
        console.log("Mohon tunggu sebentar sebelum scan lagi (Cooldown).");
        return;
      }
      
      lastScannedNISN = parsed.nisn;
      lastScannedTime = now;
      
      recordAttendance(parsed);
    }
  } catch (e) {
    console.log("QR Code tidak dapat diproses (Bukan format JSON yang benar).");
  }
}

// Simpan Presensi ke Supabase dengan Pengecekan Hari Ini
async function recordAttendance(siswa, status = "Hadir") {
  const now = new Date();
  
  const todayStr =
    now.getFullYear() +
    "-" +
    String(now.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(now.getDate()).padStart(2, "0");

  const existingRecord = dataAbsensi.find(
    (a) => a.nisn === siswa.nisn && a.waktu.startsWith(todayStr)
  );

  if (existingRecord) {
      console.log(`Siswa ${siswa.nama} sudah melakukan presensi hari ini.`);
      alert(`Siswa ${siswa.nama} sudah tercatat absen hari ini!`);
      return; 
  }

  const timeStr =
    todayStr +
    " " +
    String(now.getHours()).padStart(2, "0") +
    ":" +
    String(now.getMinutes()).padStart(2, "0");

  const { error } = await _supabase.from("data_absensi").insert([
    {
      waktu: timeStr,
      nisn: siswa.nisn,
      nama: siswa.nama,
      kelas: siswa.kelas,
      status: status,
    },
  ]);

  if (!error) {
    await loadDataFromSupabase();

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
  } else {
    console.error("Gagal mencatat absensi:", error.message);
    alert("Terjadi kesalahan saat mencatat absensi: " + error.message);
  }
}
