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

// Init App
window.onload = async () => {
  await loadDataFromSupabase();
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

// ... (Fungsi Login dan UI lainnya tetap sama seperti sebelumnya) ...
// Saya melompati bagian UI untuk fokus ke logika Scanner & Absensi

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
  
  // Format Tanggal (YYYY-MM-DD) untuk mengecek absensi hari ini
  const todayStr =
    now.getFullYear() +
    "-" +
    String(now.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(now.getDate()).padStart(2, "0");

  // Pengecekan apakah siswa sudah absen HARI INI
  const existingRecord = dataAbsensi.find(
    (a) => a.nisn === siswa.nisn && a.waktu.startsWith(todayStr)
  );

  if (existingRecord) {
      // Jika siswa sudah ada datanya hari ini, berikan peringatan atau perbarui status saja (jangan Insert baru)
      console.log(`Siswa ${siswa.nama} sudah melakukan presensi hari ini.`);
      alert(`Siswa ${siswa.nama} sudah tercatat absen hari ini!`);
      
      // Opsional: Jika ingin melakukan UPDATE status (misal dari Hadir -> Pulang, atau Izin -> Hadir)
      /* 
      const { error: updateErr } = await _supabase
        .from("data_absensi")
        .update({ status: status })
        .eq('nisn', siswa.nisn)
        .like('waktu', `${todayStr}%`); 
      */
      return; 
  }

  // Jika belum ada record hari ini, baru kita INSERT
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
    await loadDataFromSupabase(); // Reload data ke lokal memori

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
