/* ============================================================
   PELAJAR PINTAR — script.js
   Vanilla JS + LocalStorage. No framework.
   ============================================================ */

// ---------- STORAGE ----------
const LS_KEY = "pelajarPintar_v1";
const defaultData = () => ({
  profile: null,
  tasks: [], notes: [], schedules: [], habits: [], goals: [], exams: [],
  budget: { items: [] },
  habitLogs: {}, // {habitId: { 'YYYY-MM-DD': true }}
  pomodoro: { sessions: [], today: 0, totalMin: 0 },
  studyMin: 0,
  xp: 0,
  backups: [],
  settings: { theme: "dark" },
  achievements: {},
  activity: [], // recent activity log
});
let DB = loadDB();

function loadDB(){
  try{
    const raw = localStorage.getItem(LS_KEY);
    if(!raw) return defaultData();
    return Object.assign(defaultData(), JSON.parse(raw));
  }catch(e){ return defaultData(); }
}
function saveDB(skipBackup){
  localStorage.setItem(LS_KEY, JSON.stringify(DB));
  if(!skipBackup){
    DB.backups.push({ at: Date.now(), data: JSON.stringify(stripBackups(DB)) });
    if(DB.backups.length > 10) DB.backups = DB.backups.slice(-10);
    localStorage.setItem(LS_KEY, JSON.stringify(DB));
  }
}
function stripBackups(d){ const c = {...d}; delete c.backups; return c; }
function uid(){ return Math.random().toString(36).slice(2,10) + Date.now().toString(36); }
function todayStr(d=new Date()){ return d.toISOString().slice(0,10); }
function fmtDate(s){ if(!s) return "-"; const d=new Date(s); return d.toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"}); }
function fmtIDR(n){ return "Rp " + (n||0).toLocaleString("id-ID"); }
function logActivity(text){
  DB.activity.unshift({ at: Date.now(), text });
  DB.activity = DB.activity.slice(0,30);
}

// ---------- TOAST ----------
const toastEl = document.getElementById("toast");
let toastTimer;
function toast(msg){
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toastEl.classList.remove("show"), 2200);
}

// ---------- MOTIVATION / AFFIRMATION ----------
const MOTIVATIONS = [
  "Belajar hari ini, sukses esok hari.","Konsistensi mengalahkan motivasi.","Mulai dari yang kecil, lakukan setiap hari.",
  "Kamu tidak perlu sempurna, kamu perlu memulai.","Disiplin adalah jembatan antara mimpi dan kenyataan.",
  "Satu langkah kecil tetap lebih baik dari diam.","Fokus pada proses, hasil akan mengikuti.",
  "Yang sulit hari ini akan menjadi mudah besok.","Investasi terbaik adalah pada diri sendiri.",
  "Jangan bandingkan progresmu dengan orang lain.","Kemarin sudah lewat, hari ini adalah kesempatan.",
  "Setiap ahli pernah menjadi pemula.","Belajar tanpa berpikir adalah sia-sia.","Pikiran terbuka adalah kunci pemahaman.",
  "Tidak ada usaha yang sia-sia.","Cara terbaik memprediksi masa depan adalah menciptakannya.",
  "Pendidikan adalah senjata paling ampuh.","Kebiasaan baik dibentuk satu hari setiap waktu.",
  "Jangan menunda apa yang bisa dilakukan sekarang.","Setiap kesalahan adalah pelajaran.","Bertumbuh setiap hari walau sedikit.",
  "Otakmu adalah otot — latih terus.","Kerja keras kalahkan bakat saat bakat tidak bekerja.","Jadilah lebih baik dari dirimu kemarin.",
  "Sukses adalah jumlah usaha kecil yang berulang.","Belajar adalah hadiah seumur hidup.","Anggap setiap tantangan sebagai pelatihan.",
  "Jangan takut gagal, takutlah berhenti mencoba.","Bermimpi besar, mulai sekarang.","Kamu kuat melebihi yang kamu pikirkan.",
  "Waktu adalah aset paling berharga.","Tetap rendah hati saat berhasil, tetap kuat saat gagal.",
  "Ketekunan mengalahkan kepintaran.","Belajar bukan tentang nilai, tetapi pemahaman.","Setiap hari adalah halaman baru.",
  "Tegakkan punggung, lanjutkan belajar.","Mulai sekarang, bukan nanti.","Hari ini sulit, besok lebih baik.",
  "Kesempatan datang pada yang siap.","Berusaha terus walau pelan.","Bangkit setelah jatuh adalah kekuatan sejati.",
  "Tindakan mengalahkan rencana sempurna.","Kamu adalah arsitek masa depanmu.","Jangan menyerah pada hari yang buruk.",
  "Belajar dari kesalahan, jangan dari penyesalan.","Rajin pangkal pandai.","Buku adalah jendela dunia.",
  "Hari ini akan kamu syukuri di masa depan.","Tidak ada jalan pintas menuju tempat bermakna.","Lakukan yang terbaik, biarkan sisanya.",
  "Setiap menit fokus adalah investasi.","Belajar membuatmu bebas.","Sukses tidak final, gagal tidak fatal.",
  "Lebih baik terlambat daripada tidak sama sekali.","Bekerja diam-diam, kejutkan hasilnya.","Jadilah versi terbaikmu setiap hari.",
  "Tidak ada yang mustahil bagi yang gigih.","Pendidikan mengubah nasib.","Berilmu sebelum berbicara.",
  "Tetap lapar belajar, tetap rendah hati.","Pikirkan besar, mulai kecil, bergerak cepat.","Mimpi tanpa aksi hanya angan.",
  "Hari yang produktif dimulai dengan niat yang jelas.","Tidak ada kegagalan, hanya umpan balik.","Disiplin = kebebasan masa depan.",
  "Jangan bandingkan bab 1-mu dengan bab 10 orang lain.","Tetap fokus, hasil pasti datang.","Belajar adalah perjalanan, bukan tujuan.",
  "Kamu bisa lebih dari yang kamu kira.","Berhenti menunggu, mulai bertindak.","Jangan bosan menjadi orang yang konsisten.",
  "Sebuah ide besar dimulai dari satu paragraf.","Pelajar terbaik bukan yang paling pintar, tetapi paling tekun.",
  "Berlatih membuat pelajaran menempel.","Tidak ada yang lebih kuat dari pikiran yang tenang.","Tetap penasaran.",
  "Bertanya adalah awal dari memahami.","Bangkit lebih cepat dari kegagalanmu.","Catat, ulangi, kuasai.",
  "Tidak ada kata terlambat untuk belajar.","Energi mengikuti perhatian.","Aksi kecil setiap hari = transformasi besar.",
  "Tetap sederhana, tetap fokus.","Berani memulai, sabar menyelesaikan.","Kerja diam-diam, hasil bicara.",
  "Hari ini lebih baik dari kemarin.","Tetap belajar walau tidak ada yang melihat.","Lakukan sekarang, sempurnakan nanti.",
  "Pikirkan hasil saat lelah, lupakan saat semangat.","Tidak ada yang menyesali belajar.","Kerjakan satu hal sampai selesai.",
  "Jangan menyerah pada masalah, ia juga akan menyerah.","Pikiran tenang menghasilkan keputusan terbaik.",
  "Kerjakan dengan cinta, bukan paksaan.","Tetap fokus, dunia menunggu hasilmu.","Belajar adalah cinta seumur hidup.",
  "Aksi mengalahkan informasi.","Pelajar pintar bukan yang tahu segalanya, tetapi yang terus mencari tahu.",
  "Setiap hari adalah hari baik untuk belajar.","Tidak apa-apa istirahat, asal jangan berhenti.","Kamu bisa."
];
const AFFIRMATIONS = [
  "Aku mampu mencapai targetku.","Aku belajar setiap hari dengan tekun.","Aku fokus dan tenang.","Aku layak untuk sukses.",
  "Aku menerima diriku apa adanya.","Aku terus bertumbuh dan berkembang.","Aku percaya pada prosesku sendiri.",
  "Aku mengubah usaha menjadi hasil.","Aku menjadi versi terbaikku.","Aku menghargai setiap kemajuan.",
  "Aku punya kekuatan untuk memulai.","Aku menyelesaikan apa yang aku mulai.","Aku tetap tenang di bawah tekanan.",
  "Aku belajar dari setiap pengalaman.","Aku menjadi semakin pintar setiap hari.","Aku berdamai dengan masa lalu.",
  "Aku menatap masa depan dengan optimis.","Aku menerima tantangan sebagai pelatihan.","Aku menjaga kebiasaan baikku.",
  "Aku konsisten dan disiplin.","Aku tahu apa yang penting bagiku.","Aku percaya diri pada kemampuanku.",
  "Aku menguasai materi yang aku pelajari.","Aku mengubah ketakutan menjadi keberanian.","Aku menarik energi positif.",
  "Aku bertanggung jawab atas hidupku.","Aku berani mengambil langkah pertama.","Aku menjaga pikiranku tetap jernih.",
  "Aku menghargai waktuku.","Aku produktif dan terorganisir.","Aku menjadi pelajar yang luar biasa.",
  "Aku pantas mendapatkan hasil terbaik.","Aku merangkul kesalahan sebagai guru.","Aku tetap sabar dalam proses.",
  "Aku terus melangkah maju.","Aku bersyukur atas kesempatan belajar.","Aku siap menerima ilmu baru.",
  "Aku mengubah kebiasaan kecil menjadi pencapaian besar.","Aku punya kontrol atas fokusku.","Aku berhak istirahat saat perlu.",
  "Aku tidak menyerah pada hari yang sulit.","Aku selalu menemukan jalan.","Aku jujur pada diriku sendiri.",
  "Aku bisa menyelesaikan satu hal saat ini.","Aku tetap rendah hati.","Aku belajar menikmati prosesnya.",
  "Aku menetapkan batas yang sehat.","Aku menarik orang-orang baik.","Aku berhak bahagia hari ini.",
  "Aku menggali potensi tak terbatas.","Aku menyelesaikan tugas tepat waktu.","Aku menjadi inspirasi bagi orang lain.",
  "Aku mengisi pikiranku dengan hal positif.","Aku menjaga kesehatan tubuh dan pikiran.","Aku menghargai usahaku.",
  "Aku menyukai diriku saat belajar.","Aku tahu nilai dari ketekunan.","Aku siap menghadapi ujian dengan tenang.",
  "Aku merencanakan dan melaksanakan.","Aku menjadi semakin fokus setiap menit.","Aku belajar dengan rasa ingin tahu.",
  "Aku menemukan kekuatan dari dalam.","Aku terus berlatih sampai mahir.","Aku bertumbuh bahkan saat lelah.",
  "Aku tidak butuh sempurna untuk maju.","Aku menerima pujian dengan tulus.","Aku menghormati waktu orang lain.",
  "Aku percaya pada waktu Tuhan.","Aku tetap bersyukur.","Aku punya tujuan yang jelas.","Aku menyelesaikan satu langkah dulu.",
  "Aku merencanakan hariku dengan baik.","Aku siap belajar hal baru.","Aku mengubah masalah menjadi peluang.",
  "Aku berhak atas masa depan cerah.","Aku menjaga semangatku tetap menyala.","Aku tahu kapan harus berhenti dan beristirahat.",
  "Aku bersemangat menyambut hari ini.","Aku menjaga catatanku rapi.","Aku bangga atas progresku.",
  "Aku menghormati diriku.","Aku tidak takut pada kesalahan.","Aku berani bertanya saat tidak tahu.",
  "Aku terbuka pada perspektif baru.","Aku percaya pada perjalanan ini.","Aku menjaga komitmenku.",
  "Aku punya cukup waktu untuk yang penting.","Aku menjaga energi untuk yang utama.","Aku menjadi pelajar pintar.",
  "Aku menyederhanakan yang rumit.","Aku menjadi tenang saat menghadapi soal sulit.","Aku menghargai pelajaranku.",
  "Aku menerima bantuan saat butuh.","Aku menjaga keseimbangan.","Aku mengubah niat menjadi tindakan.",
  "Aku berhak bermimpi besar.","Aku tetap rendah hati saat berhasil.","Aku bangkit lebih kuat.","Aku terus melaju.","Aku siap bersinar."
];

// ---------- COACH TIPS ----------
function coachTips(){
  const tips = [];
  const due = DB.tasks.filter(t=>!t.done && t.due && t.due < todayStr());
  if(due.length) tips.push(`Kamu punya ${due.length} tugas yang terlewat dari deadline. Selesaikan satu hari ini.`);
  const today = DB.tasks.filter(t=>!t.done && t.due === todayStr());
  if(today.length) tips.push(`Hari ini ada ${today.length} tugas. Mulai dari yang prioritas tinggi.`);
  if(DB.pomodoro.today < 2) tips.push("Coba minimal 2 sesi Pomodoro hari ini untuk membangun ritme fokus.");
  if(DB.habits.length===0) tips.push("Tambahkan minimal 1 habit (mis. baca 10 menit) untuk membangun konsistensi.");
  if(DB.notes.length<3) tips.push("Catatan membantu retensi. Tulis ringkasan singkat dari yang kamu pelajari hari ini.");
  if(DB.goals.length===0) tips.push("Tetapkan minimal 1 target jangka pendek (1-2 minggu).");
  const upcomingExam = DB.exams.find(e=>e.date >= todayStr());
  if(upcomingExam){
    const days = Math.ceil((new Date(upcomingExam.date) - new Date())/86400000);
    if(days <= 7) tips.push(`Ujian "${upcomingExam.name}" tinggal ${days} hari. Tingkatkan jam belajar materinya.`);
  }
  if(DB.studyMin >= 60) tips.push("Hebat! Kamu sudah belajar lebih dari 1 jam. Pastikan minum air dan istirahat sejenak.");
  // Generic encouragements (100+ pool by combining)
  const generics = [
    "Ulangi materi setiap 2 hari untuk retensi jangka panjang.",
    "Coba metode Feynman: jelaskan ulang materi dengan kata-kata sendiri.",
    "Belajar 25 menit, istirahat 5 menit, ulangi.",
    "Beresin tugas paling sulit di pagi hari saat energi penuh.",
    "Tutup notifikasi saat belajar. Fokus 1 hal saja.",
    "Buat ringkasan satu halaman per bab.",
    "Tidur cukup adalah bagian dari belajar.",
    "Jangan multitask saat memahami materi baru.",
    "Buat catatan dengan kata kunci, bukan salin penuh.",
    "Ajarkan teman = mempercepat penguasaan.",
    "Tinjau ulang materi sebelum tidur singkat tapi efektif.",
    "Batasi sosial media 30 menit/hari saat masa belajar intens.",
    "Cek ulang kalender akademik untuk deadline tersembunyi.",
    "Latihan soal lebih efektif dari sekedar membaca.",
    "Hidrasi: minum 8 gelas air per hari.",
    "Pisahkan ruang belajar dan ruang istirahat.",
    "Pakai timer untuk semua tugas, batasi waktu.",
    "Atur target mingguan, evaluasi tiap Minggu sore.",
    "Buat checklist sebelum tidur untuk besok pagi.",
    "Konsisten lebih penting daripada durasi.",
    "Cobalah mind map untuk topik kompleks.",
    "Belajar pagi 5 menit > tidak belajar.",
    "Buat reward kecil setelah satu sesi fokus.",
    "Catat hal yang belum dimengerti untuk ditanyakan.",
    "Olahraga ringan meningkatkan fokus.",
    "Setel target ujian sebelum tanggal datang.",
    "Print rumus utama, tempel di meja.",
    "Gunakan warna berbeda di catatan untuk kategori.",
    "Hindari belajar di kasur, otak kira waktunya tidur.",
    "Mulai tugas paling kecil dulu untuk membangun momentum.",
  ];
  generics.forEach(t => tips.push(t));
  return tips;
}

// ---------- ACHIEVEMENTS ----------
const ACHIEVEMENT_DEFS = [
  { id:"first_task", ic:"🏆", nm:"First Task", ds:"Selesaikan tugas pertama", check:()=>DB.tasks.some(t=>t.done) },
  { id:"task_10", ic:"📚", nm:"Study Warrior", ds:"Selesaikan 10 tugas", check:()=>DB.tasks.filter(t=>t.done).length>=10 },
  { id:"task_50", ic:"🛡️", nm:"Task Master", ds:"Selesaikan 50 tugas", check:()=>DB.tasks.filter(t=>t.done).length>=50 },
  { id:"streak_7", ic:"🔥", nm:"7 Days Streak", ds:"Habit streak 7 hari", check:()=>maxHabitStreak()>=7 },
  { id:"streak_30", ic:"🌟", nm:"30 Days Streak", ds:"Habit streak 30 hari", check:()=>maxHabitStreak()>=30 },
  { id:"focus_master", ic:"⚡", nm:"Focus Master", ds:"10 sesi Pomodoro", check:()=>DB.pomodoro.sessions.length>=10 },
  { id:"focus_pro", ic:"💎", nm:"Focus Pro", ds:"50 sesi Pomodoro", check:()=>DB.pomodoro.sessions.length>=50 },
  { id:"goal_hunter", ic:"🎯", nm:"Goal Hunter", ds:"Selesaikan 1 target", check:()=>DB.goals.some(g=>g.status==="done") },
  { id:"note_taker", ic:"📝", nm:"Note Taker", ds:"Tulis 10 catatan", check:()=>DB.notes.length>=10 },
  { id:"budgeter", ic:"💰", nm:"Smart Budgeter", ds:"Catat 10 transaksi", check:()=>DB.budget.items.length>=10 },
  { id:"exam_ready", ic:"🎓", nm:"Exam Ready", ds:"Tambah ujian pertama", check:()=>DB.exams.length>=1 },
  { id:"planner", ic:"🗓️", nm:"Planner", ds:"Tambah 5 jadwal", check:()=>DB.schedules.length>=5 },
];
function maxHabitStreak(){
  let mx = 0;
  DB.habits.forEach(h=>{ mx = Math.max(mx, habitStreak(h.id)); });
  return mx;
}
function habitStreak(id){
  const logs = DB.habitLogs[id] || {};
  let s = 0, d = new Date();
  while(true){
    const k = todayStr(d);
    if(logs[k]){ s++; d.setDate(d.getDate()-1); } else break;
  }
  return s;
}
function checkAchievements(){
  ACHIEVEMENT_DEFS.forEach(a=>{
    if(!DB.achievements[a.id] && a.check()){
      DB.achievements[a.id] = Date.now();
      toast(`🏆 Achievement: ${a.nm}`);
    }
  });
}

// ---------- LEVEL ----------
const LEVELS = [
  { lv:1, name:"Pemula", min:0 },
  { lv:2, name:"Konsisten", min:100 },
  { lv:3, name:"Produktif", min:300 },
  { lv:4, name:"Fokus Tinggi", min:600 },
  { lv:5, name:"Pelajar Elite", min:1000 },
  { lv:6, name:"Master Pelajar", min:1500 },
];
function currentLevel(){
  const xp = DB.xp;
  let cur = LEVELS[0], next = LEVELS[1];
  for(let i=0;i<LEVELS.length;i++){
    if(xp >= LEVELS[i].min){ cur = LEVELS[i]; next = LEVELS[i+1]||null; }
  }
  const min = cur.min, max = next? next.min : (cur.min + 500);
  const pct = Math.min(100, Math.round(((xp-min)/(max-min))*100));
  return { cur, next, pct, xp, min, max };
}
function addXP(n, reason){
  DB.xp += n;
  logActivity(`+${n} XP — ${reason}`);
}

// ---------- ONBOARDING ----------
function startOnboarding(){
  document.getElementById("onboarding").classList.remove("hidden");
  document.getElementById("app").classList.add("hidden");
  let step = 1;
  const bar = document.getElementById("onbBar");
  const showStep = (s)=>{
    document.querySelectorAll(".onb-step").forEach(el=>el.classList.add("hidden"));
    document.querySelector(`.onb-step[data-step="${s}"]`).classList.remove("hidden");
    bar.style.width = (s/5*100)+"%";
  };
  document.querySelectorAll(".onb-next").forEach(b=>b.onclick=()=>{
    if(step===2){
      const name = document.getElementById("onbName").value.trim();
      if(!name) return toast("Nama lengkap wajib diisi");
    }
    if(step===3){
      const j = document.getElementById("onbJenjang").value;
      if(!j) return toast("Pilih jenjang dulu");
    }
    step++; showStep(step);
  });
  document.querySelectorAll(".onb-prev").forEach(b=>b.onclick=()=>{ step--; showStep(step); });
  document.getElementById("onbAvatar").onchange = (e)=>{
    const f = e.target.files[0]; if(!f) return;
    const r = new FileReader();
    r.onload = ()=>{ tmpAvatar = r.result; };
    r.readAsDataURL(f);
  };
  let tmpAvatar = null;
  document.getElementById("onbFinish").onclick = ()=>{
    DB.profile = {
      name: document.getElementById("onbName").value.trim(),
      nick: document.getElementById("onbNick").value.trim() || document.getElementById("onbName").value.trim().split(" ")[0],
      jenjang: document.getElementById("onbJenjang").value,
      school: document.getElementById("onbSchool").value.trim(),
      class: document.getElementById("onbClass").value.trim(),
      major: document.getElementById("onbMajor").value.trim(),
      target: document.getElementById("onbTarget").value.trim(),
      avatar: tmpAvatar,
    };
    saveDB();
    document.getElementById("onboarding").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");
    bootApp();
  };
  showStep(1);
}

// ---------- VIEW ROUTER ----------
const views = {};
let currentView = "dashboard";
function navigate(name){
  currentView = name;
  document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("active", n.dataset.view===name));
  const host = document.getElementById("viewHost");
  host.innerHTML = "";
  if(views[name]) views[name](host);
  else host.innerHTML = `<div class="card">View not found</div>`;
  document.getElementById("sidebar").classList.remove("open");
  window.scrollTo({top:0, behavior:"smooth"});
}

// ===========================================================
// VIEW: DASHBOARD
// ===========================================================
views.dashboard = (host)=>{
  const p = DB.profile;
  const completedTasks = DB.tasks.filter(t=>t.done).length;
  const totalHabitsToday = DB.habits.length;
  const doneHabitsToday = DB.habits.filter(h => (DB.habitLogs[h.id]||{})[todayStr()]).length;
  const score = computeProductivity();
  const lv = currentLevel();

  host.innerHTML = `
    <div class="page-head">
      <div>
        <h1>Halo, ${p?.nick||"Pelajar"} 👋</h1>
        <div class="sub">${new Date().toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</div>
      </div>
      <button class="btn btn-primary" id="dashQuickTask">＋ Tambah Tugas</button>
    </div>

    <div class="grid grid-2" style="margin-bottom:1rem">
      <div class="card hero-card">
        <div class="hello">Semangat belajar, ${p?.nick||"Pelajar"}!</div>
        <div class="motiv" id="motivText"></div>
        <div class="affirm" id="affirmText"></div>
      </div>
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:.6rem">
          <div>
            <div class="muted" style="font-size:.78rem; letter-spacing:.06em; text-transform:uppercase">Productivity Score</div>
            <div style="font-size:.85rem; color:var(--muted); margin-top:.4rem" id="prodInsight">Memuat insight…</div>
          </div>
          <div class="ring" style="--p:${score}"><span>${score}</span></div>
        </div>
      </div>
    </div>

    <div class="grid grid-4" style="margin-bottom:1rem">
      ${statCard("Total Tugas", DB.tasks.length, `${completedTasks} selesai`, "✓")}
      ${statCard("Total Catatan", DB.notes.length, "Catatan tersimpan", "✎")}
      ${statCard("Jadwal Aktif", DB.schedules.length, "Mingguan", "⏱")}
      ${statCard("Habit Streak", maxHabitStreak(), `${doneHabitsToday}/${totalHabitsToday} hari ini`, "🔥")}
      ${statCard("Jam Belajar", Math.floor(DB.studyMin/60)+"j "+(DB.studyMin%60)+"m", "Total", "📚")}
      ${statCard("Target Aktif", DB.goals.filter(g=>g.status!=="done").length, `${DB.goals.filter(g=>g.status==="done").length} selesai`, "◎")}
      ${statCard("Sisa Uang", fmtIDR(budgetBalance()), "Saldo saat ini", "$")}
      ${statCard("Pomodoro", DB.pomodoro.sessions.length, `${DB.pomodoro.today} hari ini`, "◐")}
    </div>

    <div class="grid grid-2">
      <div class="card">
        <h3 style="margin:0 0 .8rem">Produktivitas Mingguan</h3>
        <canvas id="weekChart" height="160"></canvas>
      </div>
      <div class="card">
        <h3 style="margin:0 0 .8rem">Aktivitas Terbaru</h3>
        <div class="list" id="activityList"></div>
      </div>
    </div>

    <div class="card" style="margin-top:1rem">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:.7rem">
        <h3 style="margin:0">Achievement</h3>
        <div class="muted" style="font-size:.8rem">${Object.keys(DB.achievements).length}/${ACHIEVEMENT_DEFS.length}</div>
      </div>
      <div class="badges">
        ${ACHIEVEMENT_DEFS.map(a=>`
          <div class="badge ${DB.achievements[a.id]?"":"locked"}">
            <div class="ic">${a.ic}</div>
            <div class="nm">${a.nm}</div>
            <div class="ds">${a.ds}</div>
          </div>`).join("")}
      </div>
    </div>
  `;

  // Activity list
  const al = document.getElementById("activityList");
  if(DB.activity.length===0){
    al.innerHTML = `<div class="empty"><div class="ic">📭</div>Belum ada aktivitas. Mulai dengan menambah tugas pertamamu.</div>`;
  } else {
    al.innerHTML = DB.activity.slice(0,8).map(a=>`
      <div class="row"><div class="grow"><h4>${escapeHTML(a.text)}</h4><div class="meta">${timeAgo(a.at)}</div></div></div>
    `).join("");
  }

  document.getElementById("dashQuickTask").onclick = ()=>openTaskModal();

  // Typing animation for motivation
  startTypingAnim();

  // Insight
  document.getElementById("prodInsight").textContent = buildInsight(score);

  // Chart
  if(window.Chart){ renderWeekChart(); } else { window.addEventListener("load",()=>renderWeekChart()); }
};

function statCard(label, value, foot, icon){
  return `<div class="card card-hover stat-card">
    <div class="stat-icon">${icon}</div>
    <div class="stat-label">${label}</div>
    <div class="stat-value">${value}</div>
    <div class="stat-foot">${foot}</div>
  </div>`;
}

function computeProductivity(){
  const t = DB.tasks;
  const taskRate = t.length? (t.filter(x=>x.done).length / t.length) : 0;
  const habitRate = DB.habits.length? (DB.habits.filter(h=>(DB.habitLogs[h.id]||{})[todayStr()]).length / DB.habits.length) : 0;
  const goalRate = DB.goals.length? (DB.goals.filter(g=>g.status==="done").length / DB.goals.length) : 0;
  const focusRate = Math.min(1, DB.pomodoro.today / 4);
  const studyRate = Math.min(1, DB.studyMin / 120);
  const score = Math.round((taskRate*25 + habitRate*20 + goalRate*15 + focusRate*20 + studyRate*20));
  return Math.max(0, Math.min(100, score));
}
function buildInsight(score){
  if(score >= 80) return "Luar biasa! Pertahankan ritmemu hari ini.";
  if(score >= 60) return "Performamu solid. Selesaikan 1-2 tugas lagi untuk capai 80+.";
  if(score >= 40) return "Cukup baik. Coba 1 sesi Pomodoro untuk meningkatkan fokus.";
  if(score >= 20) return "Mulai dari yang kecil — checklist 1 habit sekarang.";
  return "Hari baru, mulai dengan menambah 1 tugas dan kerjakan langsung.";
}

let typingInt;
function startTypingAnim(){
  clearInterval(typingInt);
  const mEl = document.getElementById("motivText");
  const aEl = document.getElementById("affirmText");
  if(!mEl) return;
  const motiv = MOTIVATIONS[Math.floor(Math.random()*MOTIVATIONS.length)];
  const affirm = AFFIRMATIONS[Math.floor(Math.random()*AFFIRMATIONS.length)];
  typeText(mEl, motiv, ()=>typeText(aEl, affirm));
}
function typeText(el, text, cb){
  el.innerHTML = '<span class="cursor">&nbsp;</span>';
  let i = 0;
  const cur = el.querySelector(".cursor");
  const tick = ()=>{
    if(i <= text.length){
      el.textContent = text.slice(0,i);
      el.appendChild(cur);
      i++;
      setTimeout(tick, 22);
    } else if(cb) cb();
  };
  tick();
}

function renderWeekChart(){
  const ctx = document.getElementById("weekChart"); if(!ctx || !window.Chart) return;
  const labels = []; const data = [];
  for(let i=6;i>=0;i--){
    const d = new Date(); d.setDate(d.getDate()-i);
    const k = todayStr(d);
    labels.push(d.toLocaleDateString("id-ID",{weekday:"short"}));
    const tasksDone = DB.tasks.filter(t=>t.done && t.completedAt && todayStr(new Date(t.completedAt))===k).length;
    const habitsDone = DB.habits.filter(h=>(DB.habitLogs[h.id]||{})[k]).length;
    const pom = DB.pomodoro.sessions.filter(s=>todayStr(new Date(s.at))===k).length;
    data.push(tasksDone*3 + habitsDone*2 + pom*4);
  }
  new Chart(ctx,{ type:"line", data:{ labels, datasets:[{ label:"Skor", data, borderColor:"#0EA5A4", backgroundColor:"rgba(14,165,164,.15)", fill:true, tension:.35, pointBackgroundColor:"#0EA5A4" }]},
    options:{ responsive:true, plugins:{ legend:{display:false}}, scales:{ x:{grid:{color:"rgba(148,163,184,.1)"}, ticks:{color:"#94A3B8"}}, y:{grid:{color:"rgba(148,163,184,.1)"}, ticks:{color:"#94A3B8"}}}}});
}

// ===========================================================
// VIEW: TO DO LIST
// ===========================================================
views.todo = (host)=>{
  host.innerHTML = `
    <div class="page-head">
      <div><h1>To Do List</h1><div class="sub">Kelola tugas harianmu</div></div>
      <button class="btn btn-primary" id="addTaskBtn">＋ Tambah Tugas</button>
    </div>
    <div class="toolbar">
      <input id="taskSearch" placeholder="🔍 Cari tugas…" />
      <select id="taskFilter">
        <option value="all">Semua</option><option value="active">Aktif</option><option value="done">Selesai</option>
      </select>
      <select id="taskSort">
        <option value="due">Sort: Deadline</option><option value="priority">Sort: Prioritas</option><option value="created">Sort: Terbaru</option>
      </select>
    </div>
    <div class="list" id="taskList"></div>
  `;
  document.getElementById("addTaskBtn").onclick = ()=>openTaskModal();
  document.getElementById("taskSearch").oninput = renderTasks;
  document.getElementById("taskFilter").onchange = renderTasks;
  document.getElementById("taskSort").onchange = renderTasks;
  renderTasks();
};
function renderTasks(){
  const list = document.getElementById("taskList"); if(!list) return;
  const q = (document.getElementById("taskSearch").value||"").toLowerCase();
  const f = document.getElementById("taskFilter").value;
  const s = document.getElementById("taskSort").value;
  let items = [...DB.tasks];
  if(q) items = items.filter(t=>t.title.toLowerCase().includes(q));
  if(f==="active") items = items.filter(t=>!t.done);
  if(f==="done") items = items.filter(t=>t.done);
  const priOrder = {high:0,medium:1,low:2};
  if(s==="due") items.sort((a,b)=>(a.due||"9999").localeCompare(b.due||"9999"));
  else if(s==="priority") items.sort((a,b)=>priOrder[a.priority]-priOrder[b.priority]);
  else items.sort((a,b)=>b.createdAt-a.createdAt);

  if(items.length===0){
    list.innerHTML = `<div class="empty"><div class="ic">📝</div>Belum ada tugas. Tambahkan tugas pertamamu!</div>`;
    return;
  }
  list.innerHTML = items.map(t=>`
    <div class="row ${t.done?"completed":""}">
      <div class="checkbox ${t.done?"checked":""}" data-toggle="${t.id}"></div>
      <div class="grow">
        <h4>${escapeHTML(t.title)}</h4>
        <div class="meta">
          ${t.due?`<span>📅 ${fmtDate(t.due)}</span>`:""}
          <span class="chip pri-${t.priority==='high'?'high':t.priority==='medium'?'med':'low'}">${t.priority}</span>
          ${t.subject?`<span class="chip">${escapeHTML(t.subject)}</span>`:""}
        </div>
      </div>
      <button class="btn btn-ghost btn-sm" data-edit="${t.id}">Edit</button>
      <button class="btn btn-danger btn-sm" data-del="${t.id}">Hapus</button>
    </div>
  `).join("");
  list.querySelectorAll("[data-toggle]").forEach(el=>el.onclick=()=>{
    const id = el.dataset.toggle;
    const t = DB.tasks.find(x=>x.id===id); if(!t) return;
    t.done = !t.done;
    if(t.done){ t.completedAt = Date.now(); addXP(10,"Selesaikan tugas: "+t.title); }
    else t.completedAt = null;
    saveDB(); checkAchievements(); renderTasks();
  });
  list.querySelectorAll("[data-edit]").forEach(el=>el.onclick=()=>openTaskModal(el.dataset.edit));
  list.querySelectorAll("[data-del]").forEach(el=>el.onclick=()=>confirmDelete("Hapus tugas ini?",()=>{
    DB.tasks = DB.tasks.filter(x=>x.id!==el.dataset.del); saveDB(); renderTasks();
  }));
}
function openTaskModal(id){
  const t = id? DB.tasks.find(x=>x.id===id) : { title:"", priority:"medium", due:"", subject:"" };
  openModal(`
    <h3>${id?"Edit":"Tambah"} Tugas</h3>
    <label>Judul tugas</label><input id="m_title" value="${escapeAttr(t.title)}" placeholder="Contoh: Kerjakan PR Matematika"/>
    <label>Mata pelajaran</label><input id="m_subject" value="${escapeAttr(t.subject||"")}" placeholder="Contoh: Matematika"/>
    <label>Deadline</label><input type="date" id="m_due" value="${t.due||""}"/>
    <label>Prioritas</label>
    <select id="m_pri">
      <option value="low" ${t.priority==='low'?'selected':''}>Rendah</option>
      <option value="medium" ${t.priority==='medium'?'selected':''}>Sedang</option>
      <option value="high" ${t.priority==='high'?'selected':''}>Tinggi</option>
    </select>
    <div class="modal-actions">
      <button class="btn btn-ghost" id="m_cancel">Batal</button>
      <button class="btn btn-primary" id="m_save">Simpan</button>
    </div>
  `,()=>{
    document.getElementById("m_save").onclick = ()=>{
      const title = document.getElementById("m_title").value.trim();
      if(!title) return toast("Judul wajib diisi");
      const due = document.getElementById("m_due").value;
      if(!due) return toast("Deadline wajib diisi");
      const data = { title, subject:document.getElementById("m_subject").value.trim(),
        due, priority:document.getElementById("m_pri").value };
      if(id){ Object.assign(t,data); logActivity("Edit tugas: "+title); }
      else { DB.tasks.push({ id:uid(), ...data, done:false, createdAt:Date.now() }); logActivity("Tambah tugas: "+title); }
      saveDB(); closeModal(); renderTasks();
    };
  });
}

// ===========================================================
// VIEW: SCHEDULE
// ===========================================================
views.schedule = (host)=>{
  host.innerHTML = `
    <div class="page-head">
      <div><h1>Jadwal Belajar</h1><div class="sub">Atur rutinitas belajar mingguanmu</div></div>
      <button class="btn btn-primary" id="addSch">＋ Tambah Jadwal</button>
    </div>
    <div id="schView"></div>
  `;
  document.getElementById("addSch").onclick = ()=>openScheduleModal();
  renderSchedule();
};
function renderSchedule(){
  const v = document.getElementById("schView");
  const days = ["Senin","Selasa","Rabu","Kamis","Jumat","Sabtu","Minggu"];
  if(DB.schedules.length===0){
    v.innerHTML = `<div class="empty"><div class="ic">📅</div>Belum ada jadwal. Tambahkan jadwal belajarmu!</div>`;
    return;
  }
  v.innerHTML = `<div class="grid grid-3">${days.map(d=>{
    const items = DB.schedules.filter(s=>s.day===d).sort((a,b)=>a.start.localeCompare(b.start));
    return `<div class="card">
      <h3 style="margin:0 0 .6rem">${d}</h3>
      ${items.length? items.map(s=>`
        <div class="row" style="margin-bottom:.4rem">
          <div class="grow">
            <h4>${escapeHTML(s.subject)}</h4>
            <div class="meta">⏱ ${s.start} – ${s.end}${s.note?` • ${escapeHTML(s.note)}`:""}</div>
          </div>
          <button class="btn btn-ghost btn-sm" data-edit-s="${s.id}">✎</button>
          <button class="btn btn-danger btn-sm" data-del-s="${s.id}">✕</button>
        </div>`).join("") : `<div class="muted" style="font-size:.8rem">Kosong</div>`}
    </div>`;
  }).join("")}</div>`;
  v.querySelectorAll("[data-edit-s]").forEach(b=>b.onclick=()=>openScheduleModal(b.dataset.editS));
  v.querySelectorAll("[data-del-s]").forEach(b=>b.onclick=()=>confirmDelete("Hapus jadwal?",()=>{
    DB.schedules = DB.schedules.filter(x=>x.id!==b.dataset.delS); saveDB(); renderSchedule();
  }));
}
function openScheduleModal(id){
  const s = id? DB.schedules.find(x=>x.id===id) : { subject:"", day:"Senin", start:"07:00", end:"08:30", note:"" };
  const days = ["Senin","Selasa","Rabu","Kamis","Jumat","Sabtu","Minggu"];
  openModal(`
    <h3>${id?"Edit":"Tambah"} Jadwal</h3>
    <label>Mata Pelajaran</label><input id="s_sub" value="${escapeAttr(s.subject)}"/>
    <label>Hari</label><select id="s_day">${days.map(d=>`<option ${s.day===d?'selected':''}>${d}</option>`).join("")}</select>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:.5rem">
      <div><label>Mulai</label><input type="time" id="s_st" value="${s.start}"/></div>
      <div><label>Selesai</label><input type="time" id="s_en" value="${s.end}"/></div>
    </div>
    <label>Catatan</label><input id="s_no" value="${escapeAttr(s.note||"")}"/>
    <div class="modal-actions">
      <button class="btn btn-ghost" id="m_cancel">Batal</button>
      <button class="btn btn-primary" id="m_save">Simpan</button>
    </div>
  `,()=>{
    document.getElementById("m_save").onclick=()=>{
      const sub = document.getElementById("s_sub").value.trim();
      if(!sub) return toast("Mata pelajaran wajib diisi");
      const data = { subject:sub, day:document.getElementById("s_day").value,
        start:document.getElementById("s_st").value, end:document.getElementById("s_en").value,
        note:document.getElementById("s_no").value.trim() };
      if(id) Object.assign(s,data);
      else DB.schedules.push({ id:uid(), ...data, createdAt:Date.now() });
      logActivity((id?"Edit":"Tambah")+" jadwal: "+sub);
      saveDB(); closeModal(); checkAchievements(); renderSchedule();
    };
  });
}

// ===========================================================
// VIEW: NOTES
// ===========================================================
views.notes = (host)=>{
  host.innerHTML = `
    <div class="page-head">
      <div><h1>Catatan Pintar</h1><div class="sub">Tulis dan kelola catatanmu</div></div>
      <button class="btn btn-primary" id="addNote">＋ Catatan Baru</button>
    </div>
    <div class="toolbar"><input id="noteSearch" placeholder="🔍 Cari catatan / tag…"/></div>
    <div class="notes-grid" id="notesGrid"></div>
  `;
  document.getElementById("addNote").onclick = ()=>openNoteModal();
  document.getElementById("noteSearch").oninput = renderNotes;
  renderNotes();
};
function renderNotes(){
  const g = document.getElementById("notesGrid"); if(!g) return;
  const q = (document.getElementById("noteSearch").value||"").toLowerCase();
  let items = [...DB.notes];
  if(q) items = items.filter(n => (n.title+" "+n.content+" "+(n.tags||[]).join(" ")).toLowerCase().includes(q));
  items.sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0) || b.updatedAt-a.updatedAt);
  if(items.length===0){
    g.innerHTML = `<div class="empty" style="grid-column:1/-1"><div class="ic">📒</div>Belum ada catatan.</div>`;
    return;
  }
  g.innerHTML = items.map(n=>`
    <div class="note ${n.pinned?'pinned':''}" data-open="${n.id}">
      <div class="pin">${n.pinned?'📌':''}</div>
      <h4>${escapeHTML(n.title||"Tanpa Judul")}</h4>
      <p>${escapeHTML(n.content||"")}</p>
      <div class="note-foot">
        ${(n.tags||[]).map(t=>`<span class="chip">#${escapeHTML(t)}</span>`).join("")}
        ${n.favorite?'<span class="chip" style="color:var(--accent)">★</span>':''}
      </div>
    </div>
  `).join("");
  g.querySelectorAll("[data-open]").forEach(el=>el.onclick=()=>openNoteModal(el.dataset.open));
}
function openNoteModal(id){
  const n = id? DB.notes.find(x=>x.id===id) : { title:"", content:"", tags:[], pinned:false, favorite:false };
  openModal(`
    <h3>${id?"Edit":"Catatan Baru"}</h3>
    <label>Judul</label><input id="n_t" value="${escapeAttr(n.title||"")}" placeholder="Judul catatan"/>
    <label>Isi</label><textarea id="n_c" style="min-height:180px" placeholder="Tulis di sini…">${escapeHTML(n.content||"")}</textarea>
    <label>Tag (pisah koma)</label><input id="n_tag" value="${escapeAttr((n.tags||[]).join(", "))}" placeholder="matematika, ujian"/>
    <div style="display:flex; gap:.5rem; margin-top:.6rem">
      <label style="display:flex; align-items:center; gap:.4rem; margin:0"><input type="checkbox" id="n_pin" ${n.pinned?'checked':''} style="width:auto"/> Pin</label>
      <label style="display:flex; align-items:center; gap:.4rem; margin:0"><input type="checkbox" id="n_fav" ${n.favorite?'checked':''} style="width:auto"/> Favorit</label>
    </div>
    <div class="modal-actions">
      ${id?'<button class="btn btn-danger" id="n_del">Hapus</button>':''}
      <button class="btn btn-ghost" id="m_cancel">Batal</button>
      <button class="btn btn-primary" id="m_save">Simpan</button>
    </div>
  `,()=>{
    const save = ()=>{
      const data = {
        title:document.getElementById("n_t").value.trim(),
        content:document.getElementById("n_c").value,
        tags:document.getElementById("n_tag").value.split(",").map(s=>s.trim()).filter(Boolean),
        pinned:document.getElementById("n_pin").checked,
        favorite:document.getElementById("n_fav").checked,
        updatedAt:Date.now()
      };
      if(!data.title && !data.content){ toast("Catatan kosong"); return; }
      if(id) Object.assign(n,data);
      else DB.notes.push({ id:uid(), ...data, createdAt:Date.now() });
      saveDB(); checkAchievements(); closeModal(); renderNotes();
    };
    document.getElementById("m_save").onclick = save;
    // Auto save
    let t;
    ["n_t","n_c","n_tag"].forEach(i=>document.getElementById(i).oninput=()=>{ clearTimeout(t); t=setTimeout(save,800); });
    if(id) document.getElementById("n_del").onclick = ()=>confirmDelete("Hapus catatan?",()=>{
      DB.notes = DB.notes.filter(x=>x.id!==id); saveDB(); closeModal(); renderNotes();
    });
  });
}

// ===========================================================
// VIEW: HABIT TRACKER
// ===========================================================
views.habit = (host)=>{
  host.innerHTML = `
    <div class="page-head">
      <div><h1>Habit Tracker</h1><div class="sub">Bangun kebiasaan baik setiap hari</div></div>
      <button class="btn btn-primary" id="addHabit">＋ Tambah Habit</button>
    </div>
    <div id="habitWrap"></div>
  `;
  document.getElementById("addHabit").onclick = ()=>{
    openModal(`
      <h3>Tambah Habit</h3>
      <label>Nama Habit</label><input id="h_n" placeholder="Contoh: Baca 10 menit"/>
      <label>Icon (opsional)</label><input id="h_i" placeholder="📖" maxlength="2"/>
      <div class="modal-actions"><button class="btn btn-ghost" id="m_cancel">Batal</button><button class="btn btn-primary" id="m_save">Simpan</button></div>
    `,()=>{
      document.getElementById("m_save").onclick=()=>{
        const name = document.getElementById("h_n").value.trim(); if(!name) return toast("Nama habit wajib");
        DB.habits.push({ id:uid(), name, icon:document.getElementById("h_i").value||"✓", createdAt:Date.now() });
        logActivity("Tambah habit: "+name);
        saveDB(); closeModal(); renderHabits();
      };
    });
  };
  renderHabits();
};
function renderHabits(){
  const w = document.getElementById("habitWrap"); if(!w) return;
  if(DB.habits.length===0){ w.innerHTML = `<div class="empty"><div class="ic">🌱</div>Belum ada habit. Mulai dari 1 habit kecil!</div>`; return; }
  const today = todayStr();
  w.innerHTML = `<div class="grid grid-2">${DB.habits.map(h=>{
    const logs = DB.habitLogs[h.id] || {};
    const streak = habitStreak(h.id);
    const checked = !!logs[today];
    // last 30 days heatmap
    const cells = [];
    for(let i=29;i>=0;i--){
      const d = new Date(); d.setDate(d.getDate()-i);
      const k = todayStr(d);
      cells.push(`<div class="heat ${logs[k]?'l4':''}" title="${k}"></div>`);
    }
    const total = Object.keys(logs).length;
    return `<div class="card">
      <div style="display:flex; align-items:center; gap:.7rem">
        <div style="font-size:1.4rem">${h.icon}</div>
        <div style="flex:1">
          <h3 style="margin:0">${escapeHTML(h.name)}</h3>
          <div class="muted" style="font-size:.78rem">🔥 ${streak} hari streak • ${total} hari total</div>
        </div>
        <button class="checkbox ${checked?'checked':''}" data-habit="${h.id}"></button>
        <button class="btn btn-danger btn-sm" data-delh="${h.id}">✕</button>
      </div>
      <div class="heatmap">${cells.join("")}</div>
    </div>`;
  }).join("")}</div>`;
  w.querySelectorAll("[data-habit]").forEach(el=>el.onclick=()=>{
    const id = el.dataset.habit;
    const logs = DB.habitLogs[id] = DB.habitLogs[id] || {};
    if(logs[today]){ delete logs[today]; }
    else { logs[today] = true; addXP(5,"Checklist habit"); }
    saveDB(); checkAchievements(); renderHabits();
  });
  w.querySelectorAll("[data-delh]").forEach(el=>el.onclick=()=>confirmDelete("Hapus habit ini?",()=>{
    DB.habits = DB.habits.filter(x=>x.id!==el.dataset.delh);
    delete DB.habitLogs[el.dataset.delh];
    saveDB(); renderHabits();
  }));
}

// ===========================================================
// VIEW: GOALS
// ===========================================================
views.goal = (host)=>{
  host.innerHTML = `
    <div class="page-head">
      <div><h1>Target Belajar</h1><div class="sub">Tetapkan dan capai targetmu</div></div>
      <button class="btn btn-primary" id="addGoal">＋ Tambah Target</button>
    </div>
    <div id="goalList"></div>
  `;
  document.getElementById("addGoal").onclick = ()=>openGoalModal();
  renderGoals();
};
function renderGoals(){
  const w = document.getElementById("goalList"); if(!w) return;
  if(DB.goals.length===0){ w.innerHTML = `<div class="empty"><div class="ic">🎯</div>Belum ada target.</div>`; return; }
  w.innerHTML = `<div class="grid grid-2">${DB.goals.map(g=>{
    const done = (g.steps||[]).filter(s=>s.done).length;
    const total = (g.steps||[]).length;
    const pct = total? Math.round(done/total*100) : (g.status==="done"?100:0);
    const days = g.deadline? Math.ceil((new Date(g.deadline)-new Date())/86400000) : null;
    return `<div class="card">
      <div style="display:flex; justify-content:space-between; gap:.5rem; align-items:flex-start">
        <h3 style="margin:0">${escapeHTML(g.title)}</h3>
        <span class="chip ${g.status==='done'?'s-done':g.status==='in-progress'?'s-active':''}">${g.status}</span>
      </div>
      <div class="muted" style="font-size:.8rem; margin:.3rem 0 .5rem">
        ${g.deadline?`📅 ${fmtDate(g.deadline)} ${days>=0?`(${days} hari lagi)`:`(terlewat ${-days} hari)`}`:''}
      </div>
      <div class="pbar"><div class="pfill" style="width:${pct}%"></div></div>
      <div class="muted" style="font-size:.75rem; margin-top:.3rem">${done}/${total} langkah • ${pct}%</div>
      <div style="margin-top:.6rem">
        ${(g.steps||[]).map(s=>`
          <div style="display:flex; align-items:center; gap:.5rem; padding:.3rem 0">
            <div class="checkbox ${s.done?'checked':''}" data-gstep="${g.id}|${s.id}"></div>
            <span style="${s.done?'text-decoration:line-through;color:var(--muted)':''}">${escapeHTML(s.text)}</span>
          </div>`).join("")}
      </div>
      <div style="display:flex; gap:.4rem; margin-top:.7rem">
        <button class="btn btn-ghost btn-sm" data-editg="${g.id}">Edit</button>
        <button class="btn btn-danger btn-sm" data-delg="${g.id}">Hapus</button>
        ${g.status!=='done'?`<button class="btn btn-primary btn-sm" data-doneg="${g.id}">Tandai Selesai</button>`:''}
      </div>
    </div>`;
  }).join("")}</div>`;
  w.querySelectorAll("[data-gstep]").forEach(el=>el.onclick=()=>{
    const [gid, sid] = el.dataset.gstep.split("|");
    const g = DB.goals.find(x=>x.id===gid); const s = g.steps.find(x=>x.id===sid);
    s.done = !s.done; saveDB(); renderGoals();
  });
  w.querySelectorAll("[data-editg]").forEach(el=>el.onclick=()=>openGoalModal(el.dataset.editg));
  w.querySelectorAll("[data-delg]").forEach(el=>el.onclick=()=>confirmDelete("Hapus target?",()=>{
    DB.goals = DB.goals.filter(x=>x.id!==el.dataset.delg); saveDB(); renderGoals();
  }));
  w.querySelectorAll("[data-doneg]").forEach(el=>el.onclick=()=>{
    const g = DB.goals.find(x=>x.id===el.dataset.doneg);
    g.status = "done"; addXP(25,"Target tercapai: "+g.title);
    saveDB(); checkAchievements(); renderGoals();
  });
}
function openGoalModal(id){
  const g = id? DB.goals.find(x=>x.id===id) : { title:"", deadline:"", status:"not-started", steps:[] };
  openModal(`
    <h3>${id?"Edit":"Tambah"} Target</h3>
    <label>Judul Target</label><input id="g_t" value="${escapeAttr(g.title)}"/>
    <label>Deadline</label><input type="date" id="g_d" value="${g.deadline||""}"/>
    <label>Status</label>
    <select id="g_s">
      <option value="not-started" ${g.status==='not-started'?'selected':''}>Belum Mulai</option>
      <option value="in-progress" ${g.status==='in-progress'?'selected':''}>Proses</option>
      <option value="done" ${g.status==='done'?'selected':''}>Selesai</option>
    </select>
    <label>Langkah-langkah (satu per baris)</label>
    <textarea id="g_steps">${(g.steps||[]).map(s=>s.text).join("\n")}</textarea>
    <div class="modal-actions"><button class="btn btn-ghost" id="m_cancel">Batal</button><button class="btn btn-primary" id="m_save">Simpan</button></div>
  `,()=>{
    document.getElementById("m_save").onclick=()=>{
      const t = document.getElementById("g_t").value.trim(); if(!t) return toast("Judul wajib");
      const lines = document.getElementById("g_steps").value.split("\n").map(s=>s.trim()).filter(Boolean);
      const newSteps = lines.map(text=>{
        const ex = (g.steps||[]).find(s=>s.text===text);
        return ex || { id:uid(), text, done:false };
      });
      const data = { title:t, deadline:document.getElementById("g_d").value, status:document.getElementById("g_s").value, steps:newSteps };
      if(id) Object.assign(g,data);
      else DB.goals.push({ id:uid(), ...data, createdAt:Date.now() });
      logActivity((id?"Edit":"Tambah")+" target: "+t);
      saveDB(); closeModal(); renderGoals();
    };
  });
}

// ===========================================================
// VIEW: PROGRESS TRACKER
// ===========================================================
views.progress = (host)=>{
  const tDone = DB.tasks.filter(t=>t.done).length;
  const tTot = DB.tasks.length;
  const gDone = DB.goals.filter(g=>g.status==="done").length;
  const gTot = DB.goals.length;
  const habitPct = DB.habits.length? Math.round(DB.habits.filter(h=>(DB.habitLogs[h.id]||{})[todayStr()]).length / DB.habits.length * 100) : 0;
  const examReady = DB.exams.length? Math.round(DB.exams.reduce((a,e)=>a+(e.readiness||0),0)/DB.exams.length) : 0;
  const studyPct = Math.min(100, Math.round(DB.studyMin / 1200 * 100));
  host.innerHTML = `
    <div class="page-head"><div><h1>Progress Tracker</h1><div class="sub">Pantau perkembanganmu</div></div></div>
    <div class="grid grid-2">
      ${progBlock("Tugas", tDone, tTot, tTot?Math.round(tDone/tTot*100):0)}
      ${progBlock("Habit Hari Ini", DB.habits.filter(h=>(DB.habitLogs[h.id]||{})[todayStr()]).length, DB.habits.length, habitPct)}
      ${progBlock("Target", gDone, gTot, gTot?Math.round(gDone/gTot*100):0)}
      ${progBlock("Persiapan Ujian (rata-rata)", examReady, 100, examReady)}
      ${progBlock("Jam Belajar (target 20j)", DB.studyMin, 1200, studyPct)}
      ${progBlock("Pomodoro", DB.pomodoro.sessions.length, Math.max(DB.pomodoro.sessions.length,20), Math.min(100, Math.round(DB.pomodoro.sessions.length/20*100)))}
    </div>
  `;
};
function progBlock(label, cur, tot, pct){
  return `<div class="card">
    <div style="display:flex; justify-content:space-between; margin-bottom:.4rem"><strong>${label}</strong><span class="muted">${cur}/${tot}</span></div>
    <div class="pbar"><div class="pfill" style="width:${pct}%"></div></div>
    <div class="muted" style="font-size:.75rem; margin-top:.3rem">${pct}%</div>
  </div>`;
}

// ===========================================================
// VIEW: MONEY BUDGET
// ===========================================================
function budgetBalance(){ return DB.budget.items.reduce((a,x)=>a + (x.type==="in"?x.amount:-x.amount), 0); }
views.money = (host)=>{
  const items = DB.budget.items;
  const income = items.filter(i=>i.type==="in").reduce((a,x)=>a+x.amount,0);
  const expense = items.filter(i=>i.type==="out").reduce((a,x)=>a+x.amount,0);
  host.innerHTML = `
    <div class="page-head"><div><h1>Money Budget</h1><div class="sub">Kelola uang sakumu</div></div>
      <button class="btn btn-primary" id="addBudget">＋ Tambah Transaksi</button></div>
    <div class="grid grid-3" style="margin-bottom:1rem">
      ${statCard("Total Pemasukan", fmtIDR(income), "", "↑")}
      ${statCard("Total Pengeluaran", fmtIDR(expense), "", "↓")}
      ${statCard("Sisa Uang", fmtIDR(income-expense), "Saldo saat ini", "$")}
    </div>
    <div class="grid grid-2">
      <div class="card"><h3 style="margin:0 0 .6rem">Per Kategori</h3><canvas id="budgetChart" height="180"></canvas></div>
      <div class="card"><h3 style="margin:0 0 .6rem">Riwayat</h3><div class="list" id="budgetList"></div></div>
    </div>
  `;
  document.getElementById("addBudget").onclick = ()=>openBudgetModal();
  renderBudgetList();
  renderBudgetChart();
};
function renderBudgetList(){
  const list = document.getElementById("budgetList"); if(!list) return;
  const items = [...DB.budget.items].sort((a,b)=>b.at-a.at);
  if(items.length===0){ list.innerHTML = `<div class="empty"><div class="ic">💰</div>Belum ada transaksi</div>`; return; }
  list.innerHTML = items.slice(0,15).map(i=>`
    <div class="row">
      <div class="grow">
        <h4>${escapeHTML(i.title)}</h4>
        <div class="meta"><span class="chip">${i.category}</span><span>${new Date(i.at).toLocaleDateString("id-ID")}</span></div>
      </div>
      <div style="color:${i.type==='in'?'var(--success)':'var(--danger)'}; font-weight:600">${i.type==='in'?'+':'-'}${fmtIDR(i.amount)}</div>
      <button class="btn btn-danger btn-sm" data-delb="${i.id}">✕</button>
    </div>
  `).join("");
  list.querySelectorAll("[data-delb]").forEach(b=>b.onclick=()=>{
    DB.budget.items = DB.budget.items.filter(x=>x.id!==b.dataset.delb); saveDB(); views.money(document.getElementById("viewHost"));
  });
}
function renderBudgetChart(){
  const ctx = document.getElementById("budgetChart"); if(!ctx || !window.Chart) return;
  const cats = ["Jajan","Transport","Sekolah","Internet","Lainnya"];
  const data = cats.map(c => DB.budget.items.filter(i=>i.type==="out" && i.category===c).reduce((a,x)=>a+x.amount,0));
  new Chart(ctx,{type:"doughnut", data:{labels:cats, datasets:[{data, backgroundColor:["#0EA5A4","#D97706","#22C55E","#F59E0B","#EF4444"], borderColor:"#1E293B"}]}, options:{plugins:{legend:{position:"bottom", labels:{color:"#94A3B8"}}}}});
}
function openBudgetModal(){
  openModal(`
    <h3>Tambah Transaksi</h3>
    <label>Tipe</label>
    <select id="b_t"><option value="in">Pemasukan</option><option value="out" selected>Pengeluaran</option></select>
    <label>Judul</label><input id="b_n" placeholder="Mis: Beli buku"/>
    <label>Jumlah (Rp)</label><input type="number" id="b_a" min="0" placeholder="0"/>
    <label>Kategori</label>
    <select id="b_c"><option>Jajan</option><option>Transport</option><option>Sekolah</option><option>Internet</option><option>Lainnya</option></select>
    <div class="modal-actions"><button class="btn btn-ghost" id="m_cancel">Batal</button><button class="btn btn-primary" id="m_save">Simpan</button></div>
  `,()=>{
    document.getElementById("m_save").onclick=()=>{
      const title = document.getElementById("b_n").value.trim();
      const amt = parseInt(document.getElementById("b_a").value)||0;
      if(!title || !amt) return toast("Lengkapi judul dan jumlah");
      DB.budget.items.push({ id:uid(), type:document.getElementById("b_t").value, title, amount:amt, category:document.getElementById("b_c").value, at:Date.now() });
      logActivity("Transaksi: "+title);
      saveDB(); checkAchievements(); closeModal();
      views.money(document.getElementById("viewHost"));
    };
  });
}

// ===========================================================
// VIEW: FOCUS TIMER
// ===========================================================
const TIMER = { mode:"focus", duration:25*60, remain:25*60, running:false, interval:null };
views.focus = (host)=>{
  host.innerHTML = `
    <div class="page-head"><div><h1>Focus Timer</h1><div class="sub">Pomodoro 25/5</div></div></div>
    <div class="grid grid-2">
      <div class="card">
        <div class="timer-mode" style="justify-content:center; margin-bottom:1rem">
          <button class="mode-btn ${TIMER.mode==='focus'?'active':''}" data-mode="focus">Fokus 25 menit</button>
          <button class="mode-btn ${TIMER.mode==='break'?'active':''}" data-mode="break">Istirahat 5 menit</button>
        </div>
        <div class="timer-wrap">
          <div class="timer-ring" id="timerRing" style="--p:0"><div class="timer-time" id="timerTime">25:00</div></div>
          <div class="timer-controls">
            <button class="btn btn-primary" id="tStart">▶ Start</button>
            <button class="btn btn-ghost" id="tPause">⏸ Pause</button>
            <button class="btn btn-ghost" id="tReset">↻ Reset</button>
          </div>
        </div>
      </div>
      <div class="card">
        <h3 style="margin:0 0 .6rem">Statistik Fokus</h3>
        ${statCard("Total Sesi", DB.pomodoro.sessions.length, "Semua waktu", "◐")}
        ${statCard("Hari Ini", DB.pomodoro.today, "sesi", "🔥")}
        ${statCard("Total Menit", DB.pomodoro.totalMin, "menit fokus", "⏱")}
        <h3 style="margin:1rem 0 .5rem; font-size:1rem">Focus Music</h3>
        <div id="musicPlayer"></div>
      </div>
    </div>
  `;
  document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{
    TIMER.mode = b.dataset.mode;
    TIMER.duration = TIMER.mode==="focus" ? 25*60 : 5*60;
    TIMER.remain = TIMER.duration;
    TIMER.running = false;
    clearInterval(TIMER.interval);
    views.focus(host);
  });
  document.getElementById("tStart").onclick = startTimer;
  document.getElementById("tPause").onclick = ()=>{ TIMER.running=false; clearInterval(TIMER.interval); };
  document.getElementById("tReset").onclick = ()=>{
    TIMER.running=false; clearInterval(TIMER.interval);
    TIMER.remain = TIMER.duration; updateTimerUI();
  };
  updateTimerUI();
  renderMusicPlayer();
};
function startTimer(){
  if(TIMER.running) return;
  TIMER.running = true;
  TIMER.interval = setInterval(()=>{
    TIMER.remain--;
    if(TIMER.remain <= 0){
      TIMER.running=false; clearInterval(TIMER.interval);
      if(TIMER.mode==="focus"){
        DB.pomodoro.sessions.push({ at: Date.now() });
        DB.pomodoro.today++;
        DB.pomodoro.totalMin += 25;
        DB.studyMin += 25;
        addXP(15,"Sesi Pomodoro selesai");
        logActivity("Pomodoro 25 menit selesai");
        toast("🎉 Sesi fokus selesai! Istirahat dulu.");
      } else {
        toast("✨ Istirahat selesai! Lanjut fokus.");
      }
      saveDB(); checkAchievements();
      TIMER.remain = TIMER.duration;
    }
    updateTimerUI();
  },1000);
}
function updateTimerUI(){
  const t = document.getElementById("timerTime"); if(!t) return;
  const m = Math.floor(TIMER.remain/60), s = TIMER.remain%60;
  t.textContent = `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
  document.getElementById("timerRing").style.setProperty("--p", (1-TIMER.remain/TIMER.duration)*100);
}

// Focus Music — using royalty-free streams (best-effort)
const MUSIC_TRACKS = [
  { name:"LoFi Beats", emoji:"🎧", url:"https://stream.zeno.fm/0r0xa792kwzuv" },
  { name:"Rain", emoji:"🌧️", url:"https://stream.zeno.fm/f3wvbbqmdg8uv" },
  { name:"Forest", emoji:"🌲", url:"https://stream.zeno.fm/3w7tswmsx38uv" },
  { name:"Cafe", emoji:"☕", url:"https://stream.zeno.fm/4wvbbqxdg8uv" },
];
let audioEl = null, curTrack = -1;
function renderMusicPlayer(){
  const w = document.getElementById("musicPlayer"); if(!w) return;
  w.innerHTML = `
    <div style="display:grid; grid-template-columns:repeat(2,1fr); gap:.4rem">
      ${MUSIC_TRACKS.map((t,i)=>`<button class="btn btn-ghost btn-sm" data-track="${i}">${t.emoji} ${t.name}</button>`).join("")}
    </div>
    <div style="display:flex; gap:.5rem; margin-top:.6rem; align-items:center">
      <button class="btn btn-ghost btn-sm" id="musicStop">⏹ Stop</button>
      <input type="range" id="musicVol" min="0" max="100" value="60" style="flex:1"/>
    </div>
    <div class="muted" style="font-size:.75rem; margin-top:.4rem" id="musicStatus">Pilih trek untuk diputar</div>
  `;
  w.querySelectorAll("[data-track]").forEach(b=>b.onclick=()=>{
    const i = +b.dataset.track;
    if(!audioEl){ audioEl = new Audio(); audioEl.loop = true; }
    audioEl.src = MUSIC_TRACKS[i].url;
    audioEl.volume = (document.getElementById("musicVol").value||60)/100;
    audioEl.play().then(()=>document.getElementById("musicStatus").textContent=`▶ ${MUSIC_TRACKS[i].name}`)
      .catch(()=>document.getElementById("musicStatus").textContent="Stream tidak tersedia, coba trek lain");
    curTrack = i;
  });
  document.getElementById("musicStop").onclick = ()=>{ if(audioEl){ audioEl.pause(); document.getElementById("musicStatus").textContent="Dihentikan"; } };
  document.getElementById("musicVol").oninput = (e)=>{ if(audioEl) audioEl.volume = e.target.value/100; };
}

// ===========================================================
// VIEW: EXAM
// ===========================================================
views.exam = (host)=>{
  host.innerHTML = `
    <div class="page-head"><div><h1>Manajemen Ujian</h1><div class="sub">Persiapkan ujianmu dari jauh hari</div></div>
      <button class="btn btn-primary" id="addExam">＋ Tambah Ujian</button></div>
    <div id="examList"></div>
  `;
  document.getElementById("addExam").onclick = ()=>openExamModal();
  renderExams();
};
function renderExams(){
  const w = document.getElementById("examList"); if(!w) return;
  const items = [...DB.exams].sort((a,b)=>(a.date||"").localeCompare(b.date||""));
  if(items.length===0){ w.innerHTML = `<div class="empty"><div class="ic">📋</div>Belum ada ujian</div>`; return; }
  w.innerHTML = `<div class="grid grid-2">${items.map(e=>{
    const days = Math.ceil((new Date(e.date)-new Date())/86400000);
    return `<div class="card">
      <div style="display:flex; justify-content:space-between; align-items:flex-start">
        <h3 style="margin:0">${escapeHTML(e.name)}</h3>
        <span class="chip ${days<0?'pri-high':days<=7?'pri-med':'pri-low'}">${days>=0?days+' hari lagi':'terlewat'}</span>
      </div>
      <div class="muted" style="font-size:.8rem; margin:.3rem 0">${escapeHTML(e.subject||"-")} • ${fmtDate(e.date)}</div>
      <div class="muted" style="font-size:.8rem">Target nilai: <strong style="color:var(--text)">${e.target||"-"}</strong></div>
      <div style="margin-top:.5rem">
        <div style="display:flex; justify-content:space-between; font-size:.8rem; margin-bottom:.2rem"><span>Kesiapan</span><span>${e.readiness||0}%</span></div>
        <div class="pbar"><div class="pfill" style="width:${e.readiness||0}%"></div></div>
      </div>
      <div style="display:flex; gap:.4rem; margin-top:.6rem">
        <button class="btn btn-ghost btn-sm" data-edite="${e.id}">Edit</button>
        <button class="btn btn-danger btn-sm" data-dele="${e.id}">Hapus</button>
      </div>
    </div>`;
  }).join("")}</div>`;
  w.querySelectorAll("[data-edite]").forEach(b=>b.onclick=()=>openExamModal(b.dataset.edite));
  w.querySelectorAll("[data-dele]").forEach(b=>b.onclick=()=>confirmDelete("Hapus ujian?",()=>{
    DB.exams = DB.exams.filter(x=>x.id!==b.dataset.dele); saveDB(); renderExams();
  }));
}
function openExamModal(id){
  const e = id? DB.exams.find(x=>x.id===id) : { name:"", subject:"", target:"", readiness:0, date:"" };
  openModal(`
    <h3>${id?"Edit":"Tambah"} Ujian</h3>
    <label>Nama Ujian</label><input id="e_n" value="${escapeAttr(e.name)}"/>
    <label>Mata Pelajaran</label><input id="e_s" value="${escapeAttr(e.subject||"")}"/>
    <label>Target Nilai</label><input id="e_t" value="${escapeAttr(e.target||"")}" placeholder="Contoh: 90"/>
    <label>Tingkat Kesiapan (%)</label><input type="range" id="e_r" min="0" max="100" value="${e.readiness||0}" oninput="document.getElementById('e_rv').textContent=this.value+'%'"/>
    <div class="muted" id="e_rv">${e.readiness||0}%</div>
    <label>Tanggal Ujian</label><input type="date" id="e_d" value="${e.date||""}"/>
    <div class="modal-actions"><button class="btn btn-ghost" id="m_cancel">Batal</button><button class="btn btn-primary" id="m_save">Simpan</button></div>
  `,()=>{
    document.getElementById("m_save").onclick=()=>{
      const n = document.getElementById("e_n").value.trim();
      const d = document.getElementById("e_d").value;
      if(!n || !d) return toast("Nama & tanggal wajib");
      const data = { name:n, subject:document.getElementById("e_s").value.trim(),
        target:document.getElementById("e_t").value.trim(),
        readiness:+document.getElementById("e_r").value, date:d };
      if(id) Object.assign(e,data);
      else DB.exams.push({ id:uid(), ...data, createdAt:Date.now() });
      logActivity((id?"Edit":"Tambah")+" ujian: "+n);
      saveDB(); checkAchievements(); closeModal(); renderExams();
    };
  });
}

// ===========================================================
// VIEW: CALENDAR
// ===========================================================
let calRef = new Date();
views.calendar = (host)=>{
  host.innerHTML = `
    <div class="page-head"><div><h1>Kalender Akademik</h1><div class="sub">Lihat semua agenda dalam satu tempat</div></div></div>
    <div class="card">
      <div class="cal-head">
        <button class="btn btn-ghost btn-sm" id="calPrev">‹</button>
        <h3 id="calLabel" style="margin:0"></h3>
        <button class="btn btn-ghost btn-sm" id="calNext">›</button>
      </div>
      <div class="cal-grid" id="calGrid"></div>
      <div style="display:flex; gap:.7rem; margin-top:.7rem; flex-wrap:wrap; font-size:.75rem; color:var(--muted)">
        <span><span class="dot dot-tugas" style="width:8px; height:8px; border-radius:50%; display:inline-block; margin-right:.3rem"></span>Tugas</span>
        <span><span class="dot dot-jadwal" style="width:8px; height:8px; border-radius:50%; display:inline-block; margin-right:.3rem"></span>Jadwal</span>
        <span><span class="dot dot-ujian" style="width:8px; height:8px; border-radius:50%; display:inline-block; margin-right:.3rem"></span>Ujian</span>
        <span><span class="dot dot-target" style="width:8px; height:8px; border-radius:50%; display:inline-block; margin-right:.3rem"></span>Target</span>
      </div>
    </div>
  `;
  document.getElementById("calPrev").onclick = ()=>{ calRef.setMonth(calRef.getMonth()-1); drawCal(); };
  document.getElementById("calNext").onclick = ()=>{ calRef.setMonth(calRef.getMonth()+1); drawCal(); };
  drawCal();
};
function drawCal(){
  const lbl = document.getElementById("calLabel");
  lbl.textContent = calRef.toLocaleDateString("id-ID",{month:"long",year:"numeric"});
  const grid = document.getElementById("calGrid");
  const y = calRef.getFullYear(), m = calRef.getMonth();
  const first = new Date(y,m,1);
  const startDow = (first.getDay()+6)%7; // Mon=0
  const daysInMonth = new Date(y,m+1,0).getDate();
  const daysPrev = new Date(y,m,0).getDate();
  const dowLabels = ["Sen","Sel","Rab","Kam","Jum","Sab","Min"];
  let html = dowLabels.map(d=>`<div class="cal-dow">${d}</div>`).join("");
  const today = todayStr();
  for(let i=0;i<startDow;i++){
    const dn = daysPrev - startDow + i + 1;
    html += `<div class="cal-cell muted">${dn}</div>`;
  }
  for(let d=1; d<=daysInMonth; d++){
    const ds = `${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
    const tasks = DB.tasks.filter(t=>t.due===ds).length;
    const exams = DB.exams.filter(e=>e.date===ds).length;
    const goals = DB.goals.filter(g=>g.deadline===ds).length;
    const dow = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"][new Date(y,m,d).getDay()];
    const schedules = DB.schedules.filter(s=>s.day===dow).length;
    const dots = [];
    if(tasks) dots.push(`<span class="dot dot-tugas"></span>`);
    if(schedules) dots.push(`<span class="dot dot-jadwal"></span>`);
    if(exams) dots.push(`<span class="dot dot-ujian"></span>`);
    if(goals) dots.push(`<span class="dot dot-target"></span>`);
    html += `<div class="cal-cell ${ds===today?'today':''}" data-date="${ds}"><div>${d}</div><div class="dots">${dots.join("")}</div></div>`;
  }
  grid.innerHTML = html;
  grid.querySelectorAll("[data-date]").forEach(el=>el.onclick=()=>showDayDetail(el.dataset.date));
}
function showDayDetail(ds){
  const tasks = DB.tasks.filter(t=>t.due===ds);
  const exams = DB.exams.filter(e=>e.date===ds);
  const goals = DB.goals.filter(g=>g.deadline===ds);
  const dow = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"][new Date(ds).getDay()];
  const schedules = DB.schedules.filter(s=>s.day===dow);
  openModal(`
    <h3>${fmtDate(ds)}</h3>
    ${tasks.length?`<h4 style="margin:.6rem 0 .2rem">Tugas</h4>${tasks.map(t=>`<div class="row" style="margin:.3rem 0">${escapeHTML(t.title)}</div>`).join("")}`:""}
    ${schedules.length?`<h4 style="margin:.6rem 0 .2rem">Jadwal (${dow})</h4>${schedules.map(s=>`<div class="row" style="margin:.3rem 0">${s.start}–${s.end} ${escapeHTML(s.subject)}</div>`).join("")}`:""}
    ${exams.length?`<h4 style="margin:.6rem 0 .2rem">Ujian</h4>${exams.map(e=>`<div class="row" style="margin:.3rem 0">${escapeHTML(e.name)}</div>`).join("")}`:""}
    ${goals.length?`<h4 style="margin:.6rem 0 .2rem">Deadline Target</h4>${goals.map(g=>`<div class="row" style="margin:.3rem 0">${escapeHTML(g.title)}</div>`).join("")}`:""}
    ${!tasks.length && !schedules.length && !exams.length && !goals.length ? `<div class="muted">Tidak ada agenda hari ini.</div>`:""}
    <div class="modal-actions"><button class="btn btn-primary" id="m_cancel">Tutup</button></div>
  `);
}

// ===========================================================
// VIEW: TKJ TOOLKIT
// ===========================================================
views.tkj = (host)=>{
  host.innerHTML = `
    <div class="page-head"><div><h1>TKJ Toolkit</h1><div class="sub">Tools jaringan untuk pelajar TKJ/IT</div></div></div>
    <div class="grid grid-2">
      <div class="card">
        <h3 style="margin:0 0 .6rem">Subnet Calculator</h3>
        <label>IP Address</label><input id="snIp" placeholder="192.168.1.0"/>
        <label>CIDR (/0 - /32)</label><input type="number" id="snCidr" min="0" max="32" value="24"/>
        <button class="btn btn-primary btn-block" id="snBtn" style="margin-top:.6rem">Hitung</button>
        <div id="snResult" style="margin-top:.7rem"></div>
      </div>
      <div class="card">
        <h3 style="margin:0 0 .6rem">Binary Converter</h3>
        <label>Decimal → Binary</label>
        <input type="number" id="bcDec" placeholder="255"/>
        <div class="muted" id="bcDecOut" style="font-family:monospace; margin-top:.3rem"></div>
        <label style="margin-top:.7rem">Binary → Decimal</label>
        <input id="bcBin" placeholder="11111111"/>
        <div class="muted" id="bcBinOut" style="font-family:monospace; margin-top:.3rem"></div>
      </div>
      <div class="card">
        <h3 style="margin:0 0 .6rem">Port Cheatsheet</h3>
        <table class="table">
          <tr><th>Layanan</th><th>Port</th><th>Protokol</th></tr>
          <tr><td>FTP</td><td>20, 21</td><td>TCP</td></tr>
          <tr><td>SSH</td><td>22</td><td>TCP</td></tr>
          <tr><td>SMTP</td><td>25</td><td>TCP</td></tr>
          <tr><td>DNS</td><td>53</td><td>TCP/UDP</td></tr>
          <tr><td>DHCP</td><td>67, 68</td><td>UDP</td></tr>
          <tr><td>HTTP</td><td>80</td><td>TCP</td></tr>
          <tr><td>HTTPS</td><td>443</td><td>TCP</td></tr>
          <tr><td>SMB</td><td>445</td><td>TCP</td></tr>
          <tr><td>RDP</td><td>3389</td><td>TCP</td></tr>
        </table>
      </div>
      <div class="card">
        <h3 style="margin:0 0 .6rem">OSI Reference</h3>
        <table class="table">
          <tr><th>Layer</th><th>Fungsi</th><th>Protokol</th><th>Device</th></tr>
          <tr><td>7 Application</td><td>Antarmuka aplikasi</td><td>HTTP, FTP, DNS</td><td>Gateway</td></tr>
          <tr><td>6 Presentation</td><td>Enkripsi & format</td><td>SSL, TLS</td><td>-</td></tr>
          <tr><td>5 Session</td><td>Sesi komunikasi</td><td>NetBIOS, RPC</td><td>-</td></tr>
          <tr><td>4 Transport</td><td>Pengiriman end-to-end</td><td>TCP, UDP</td><td>-</td></tr>
          <tr><td>3 Network</td><td>Routing & IP</td><td>IP, ICMP</td><td>Router</td></tr>
          <tr><td>2 Data Link</td><td>Frame & MAC</td><td>Ethernet, PPP</td><td>Switch</td></tr>
          <tr><td>1 Physical</td><td>Media fisik</td><td>-</td><td>Hub, Kabel</td></tr>
        </table>
      </div>
    </div>
  `;
  document.getElementById("snBtn").onclick = doSubnet;
  document.getElementById("bcDec").oninput = (e)=>{
    const v = parseInt(e.target.value);
    document.getElementById("bcDecOut").textContent = isNaN(v)? "" : `Binary: ${v.toString(2)}\nHex: ${v.toString(16).toUpperCase()}\nOctal: ${v.toString(8)}`;
  };
  document.getElementById("bcBin").oninput = (e)=>{
    const v = e.target.value.trim();
    if(!/^[01]+$/.test(v)){ document.getElementById("bcBinOut").textContent = v?"Format tidak valid":""; return; }
    document.getElementById("bcBinOut").textContent = `Decimal: ${parseInt(v,2)}\nHex: ${parseInt(v,2).toString(16).toUpperCase()}`;
  };
};
function doSubnet(){
  const ip = document.getElementById("snIp").value.trim();
  const cidr = parseInt(document.getElementById("snCidr").value);
  const out = document.getElementById("snResult");
  const parts = ip.split(".").map(Number);
  if(parts.length!==4 || parts.some(p=>isNaN(p)||p<0||p>255)){ out.innerHTML = `<div class="chip pri-high">IP tidak valid</div>`; return; }
  if(isNaN(cidr)||cidr<0||cidr>32){ out.innerHTML = `<div class="chip pri-high">CIDR tidak valid</div>`; return; }
  const ipNum = (parts[0]<<24>>>0) + (parts[1]<<16) + (parts[2]<<8) + parts[3];
  const mask = cidr===0?0:(0xFFFFFFFF << (32-cidr))>>>0;
  const wildcard = (~mask)>>>0;
  const network = (ipNum & mask)>>>0;
  const broadcast = (network | wildcard)>>>0;
  const firstHost = cidr>=31? network : network+1;
  const lastHost = cidr>=31? broadcast : broadcast-1;
  const total = Math.pow(2, 32-cidr);
  const valid = cidr>=31? 0 : total-2;
  const first = parts[0];
  let cls = "A"; if(first>=128) cls="B"; if(first>=192) cls="C"; if(first>=224) cls="D"; if(first>=240) cls="E";
  const toIP = n => [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].join(".");
  out.innerHTML = `
    <table class="table">
      <tr><td>Class</td><td>${cls}</td></tr>
      <tr><td>CIDR</td><td>/${cidr}</td></tr>
      <tr><td>Subnet Mask</td><td>${toIP(mask)}</td></tr>
      <tr><td>Wildcard Mask</td><td>${toIP(wildcard)}</td></tr>
      <tr><td>Network ID</td><td>${toIP(network)}</td></tr>
      <tr><td>Broadcast</td><td>${toIP(broadcast)}</td></tr>
      <tr><td>First Host</td><td>${toIP(firstHost)}</td></tr>
      <tr><td>Last Host</td><td>${toIP(lastHost)}</td></tr>
      <tr><td>Range IP</td><td>${toIP(firstHost)} – ${toIP(lastHost)}</td></tr>
      <tr><td>Total IP</td><td>${total.toLocaleString()}</td></tr>
      <tr><td>Total Host Valid</td><td>${valid.toLocaleString()}</td></tr>
    </table>`;
}

// ===========================================================
// VIEW: STATS
// ===========================================================
views.stats = (host)=>{
  host.innerHTML = `
    <div class="page-head"><div><h1>Statistik</h1><div class="sub">Analitik aktivitas belajarmu</div></div></div>
    <div class="grid grid-2">
      <div class="card"><h3 style="margin:0 0 .6rem">Aktivitas 30 Hari</h3><canvas id="statsMonth" height="180"></canvas></div>
      <div class="card"><h3 style="margin:0 0 .6rem">Distribusi</h3><canvas id="statsDonut" height="180"></canvas></div>
    </div>
    <div class="card" style="margin-top:1rem"><h3 style="margin:0 0 .6rem">AI Study Coach</h3>
      <div id="coachList" class="list"></div>
    </div>
  `;
  const cl = document.getElementById("coachList");
  const tips = coachTips().slice(0,8);
  cl.innerHTML = tips.map(t=>`<div class="row"><div class="grow"><h4>💡 ${escapeHTML(t)}</h4></div></div>`).join("");
  if(window.Chart){ renderStatsCharts(); } else { window.addEventListener("load",renderStatsCharts); }
};
function renderStatsCharts(){
  const m = document.getElementById("statsMonth");
  if(m){
    const labels=[], data=[];
    for(let i=29;i>=0;i--){
      const d=new Date(); d.setDate(d.getDate()-i);
      const k = todayStr(d);
      labels.push(d.getDate());
      const tasks = DB.tasks.filter(t=>t.done && t.completedAt && todayStr(new Date(t.completedAt))===k).length;
      data.push(tasks);
    }
    new Chart(m,{type:"bar", data:{labels, datasets:[{label:"Tugas Selesai", data, backgroundColor:"#0EA5A4"}]},
      options:{plugins:{legend:{display:false}}, scales:{x:{ticks:{color:"#94A3B8"}, grid:{display:false}}, y:{ticks:{color:"#94A3B8"}, grid:{color:"rgba(148,163,184,.1)"}}}}});
  }
  const d = document.getElementById("statsDonut");
  if(d){
    new Chart(d,{type:"doughnut", data:{
      labels:["Tugas Selesai","Tugas Aktif","Habit Done Hari Ini","Goals Done","Pomodoro"],
      datasets:[{ data:[
        DB.tasks.filter(t=>t.done).length,
        DB.tasks.filter(t=>!t.done).length,
        DB.habits.filter(h=>(DB.habitLogs[h.id]||{})[todayStr()]).length,
        DB.goals.filter(g=>g.status==="done").length,
        DB.pomodoro.sessions.length
      ], backgroundColor:["#0EA5A4","#334155","#22C55E","#D97706","#F59E0B"], borderColor:"#1E293B"}]},
      options:{plugins:{legend:{position:"bottom", labels:{color:"#94A3B8"}}}}});
  }
}

// ===========================================================
// VIEW: PROFILE
// ===========================================================
views.profile = (host)=>{
  const p = DB.profile||{};
  host.innerHTML = `
    <div class="page-head"><div><h1>Profil</h1><div class="sub">Kelola identitasmu</div></div></div>
    <div class="card" style="max-width:560px">
      <div style="display:flex; align-items:center; gap:1rem; margin-bottom:1rem">
        <div class="avatar" style="width:64px; height:64px; font-size:1.4rem; ${p.avatar?`background-image:url(${p.avatar})`:""}">${p.avatar?'':((p.nick||p.name||'P')[0]||'P').toUpperCase()}</div>
        <div>
          <h3 style="margin:0">${escapeHTML(p.name||"-")}</h3>
          <div class="muted" style="font-size:.85rem">${escapeHTML(p.jenjang||"")} ${escapeHTML(p.school?"• "+p.school:"")}</div>
        </div>
      </div>
      <label>Nama Lengkap</label><input id="p_name" value="${escapeAttr(p.name||"")}"/>
      <label>Nama Panggilan</label><input id="p_nick" value="${escapeAttr(p.nick||"")}"/>
      <label>Jenjang</label>
      <select id="p_j">${["SMP","SMA","SMK","Mahasiswa"].map(j=>`<option ${p.jenjang===j?'selected':''}>${j}</option>`).join("")}</select>
      <label>Sekolah / Kampus</label><input id="p_sch" value="${escapeAttr(p.school||"")}"/>
      <label>Kelas / Semester</label><input id="p_cls" value="${escapeAttr(p.class||"")}"/>
      <label>Jurusan</label><input id="p_maj" value="${escapeAttr(p.major||"")}"/>
      <label>Target Belajar</label><textarea id="p_tg">${escapeHTML(p.target||"")}</textarea>
      <label>Foto Profil</label><input type="file" id="p_av" accept="image/*"/>
      <div class="modal-actions"><button class="btn btn-primary" id="p_save">Simpan</button></div>
    </div>
  `;
  let newAvatar = null;
  document.getElementById("p_av").onchange = (e)=>{
    const f = e.target.files[0]; if(!f) return;
    const r = new FileReader(); r.onload=()=>{ newAvatar = r.result; }; r.readAsDataURL(f);
  };
  document.getElementById("p_save").onclick = ()=>{
    DB.profile = {
      name: document.getElementById("p_name").value.trim(),
      nick: document.getElementById("p_nick").value.trim(),
      jenjang: document.getElementById("p_j").value,
      school: document.getElementById("p_sch").value.trim(),
      class: document.getElementById("p_cls").value.trim(),
      major: document.getElementById("p_maj").value.trim(),
      target: document.getElementById("p_tg").value.trim(),
      avatar: newAvatar || p.avatar || null,
    };
    saveDB(); updateTopAvatar(); toast("Profil disimpan");
    views.profile(host);
  };
};

// ===========================================================
// VIEW: SETTINGS
// ===========================================================
views.settings = (host)=>{
  host.innerHTML = `
    <div class="page-head"><div><h1>Settings</h1><div class="sub">Sesuaikan aplikasi</div></div></div>
    <div class="card" style="max-width:480px">
      <h3 style="margin:0 0 .7rem">Tampilan</h3>
      <div style="display:flex; gap:.5rem">
        <button class="btn btn-ghost" id="thDark">🌙 Dark Mode</button>
        <button class="btn btn-ghost" id="thLight">☀️ Light Mode</button>
      </div>
      <h3 style="margin:1.2rem 0 .5rem">Backup</h3>
      <div class="muted" style="font-size:.85rem; margin-bottom:.5rem">${DB.backups.length} snapshot tersimpan (otomatis, 10 terbaru)</div>
      <h3 style="margin:1.2rem 0 .5rem; color:var(--danger)">Zona Berbahaya</h3>
      <button class="btn btn-danger btn-block" id="resetData">Reset Semua Data</button>
    </div>
  `;
  document.getElementById("thDark").onclick = ()=>{ document.body.classList.remove("light"); DB.settings.theme="dark"; saveDB(true); };
  document.getElementById("thLight").onclick = ()=>{ document.body.classList.add("light"); DB.settings.theme="light"; saveDB(true); };
  document.getElementById("resetData").onclick = ()=>confirmDelete("Hapus SEMUA data dan mulai ulang onboarding?",()=>{
    localStorage.removeItem(LS_KEY); location.reload();
  });
};

// ===========================================================
// MODAL / CONFIRM
// ===========================================================
function openModal(html, cb){
  const m = document.getElementById("modal");
  document.getElementById("modalCard").innerHTML = html;
  m.classList.remove("hidden");
  const cancel = document.getElementById("m_cancel");
  if(cancel) cancel.onclick = closeModal;
  if(cb) cb();
}
function closeModal(){ document.getElementById("modal").classList.add("hidden"); }
function confirmDelete(msg, onYes){
  openModal(`<h3>Konfirmasi</h3><p class="muted">${msg}</p>
    <div class="modal-actions"><button class="btn btn-ghost" id="m_cancel">Batal</button><button class="btn btn-danger" id="m_yes">Hapus</button></div>`,
    ()=>{ document.getElementById("m_yes").onclick=()=>{ onYes(); closeModal(); }; });
}

// ===========================================================
// COMMAND PALETTE
// ===========================================================
const PALETTE_CMDS = [
  { ic:"▦", lbl:"Buka Dashboard", run:()=>navigate("dashboard") },
  { ic:"✓", lbl:"Buka To Do List", run:()=>navigate("todo") },
  { ic:"⏱", lbl:"Buka Jadwal Belajar", run:()=>navigate("schedule") },
  { ic:"✎", lbl:"Buka Catatan", run:()=>navigate("notes") },
  { ic:"♥", lbl:"Buka Habit Tracker", run:()=>navigate("habit") },
  { ic:"◎", lbl:"Buka Target", run:()=>navigate("goal") },
  { ic:"$", lbl:"Buka Money Budget", run:()=>navigate("money") },
  { ic:"◐", lbl:"Buka Focus Timer", run:()=>navigate("focus") },
  { ic:"▣", lbl:"Buka Ujian", run:()=>navigate("exam") },
  { ic:"▥", lbl:"Buka Kalender", run:()=>navigate("calendar") },
  { ic:"⌬", lbl:"Buka TKJ Toolkit", run:()=>navigate("tkj") },
  { ic:"▴", lbl:"Buka Statistik", run:()=>navigate("stats") },
  { ic:"◉", lbl:"Buka Profil", run:()=>navigate("profile") },
  { ic:"⚙", lbl:"Buka Settings", run:()=>navigate("settings") },
  { ic:"＋", lbl:"Tambah Tugas Baru", run:()=>{ navigate("todo"); openTaskModal(); } },
  { ic:"＋", lbl:"Tambah Catatan Baru", run:()=>{ navigate("notes"); openNoteModal(); } },
  { ic:"＋", lbl:"Tambah Habit", run:()=>{ navigate("habit"); document.getElementById("addHabit").click(); } },
  { ic:"＋", lbl:"Tambah Jadwal", run:()=>{ navigate("schedule"); openScheduleModal(); } },
  { ic:"＋", lbl:"Tambah Target", run:()=>{ navigate("goal"); openGoalModal(); } },
  { ic:"＋", lbl:"Tambah Ujian", run:()=>{ navigate("exam"); openExamModal(); } },
  { ic:"＋", lbl:"Tambah Transaksi", run:()=>{ navigate("money"); openBudgetModal(); } },
];
function openPalette(){
  const p = document.getElementById("palette");
  p.classList.remove("hidden");
  const inp = document.getElementById("paletteInput");
  inp.value = ""; renderPalette("");
  setTimeout(()=>inp.focus(), 50);
  inp.oninput = ()=>renderPalette(inp.value);
  inp.onkeydown = (e)=>{
    if(e.key==="Escape"){ closePalette(); }
    if(e.key==="Enter"){
      const sel = document.querySelector(".palette-item.sel");
      if(sel) sel.click();
    }
  };
}
function closePalette(){ document.getElementById("palette").classList.add("hidden"); }
function renderPalette(q){
  const list = document.getElementById("paletteList");
  const items = PALETTE_CMDS.filter(c=>!q || c.lbl.toLowerCase().includes(q.toLowerCase()));
  list.innerHTML = items.map((c,i)=>`<div class="palette-item ${i===0?'sel':''}" data-i="${PALETTE_CMDS.indexOf(c)}"><span class="ico">${c.ic}</span>${c.lbl}</div>`).join("")
    || `<div class="palette-item">Tidak ada hasil</div>`;
  list.querySelectorAll("[data-i]").forEach(el=>el.onclick=()=>{ closePalette(); PALETTE_CMDS[+el.dataset.i].run(); });
}

// ===========================================================
// HELPERS
// ===========================================================
function escapeHTML(s){ return (s==null?"":String(s)).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function escapeAttr(s){ return escapeHTML(s); }
function timeAgo(ts){
  const d = Date.now()-ts;
  if(d<60000) return "baru saja";
  if(d<3600000) return Math.floor(d/60000)+" menit lalu";
  if(d<86400000) return Math.floor(d/3600000)+" jam lalu";
  return Math.floor(d/86400000)+" hari lalu";
}
function updateTopAvatar(){
  const a = document.getElementById("topAvatar"); if(!a) return;
  const p = DB.profile||{};
  if(p.avatar){ a.style.backgroundImage = `url(${p.avatar})`; a.textContent=""; }
  else { a.style.backgroundImage = ""; a.textContent = ((p.nick||p.name||'P')[0]||'P').toUpperCase(); }
}
function updateLevelCard(){
  const lv = currentLevel();
  document.getElementById("levelCard").innerHTML = `
    <div class="lv">LEVEL ${lv.cur.lv}</div>
    <div class="lv-name">${lv.cur.name}</div>
    <div class="xp-bar"><div class="xp-fill" style="width:${lv.pct}%"></div></div>
    <div class="xp-text">${lv.xp} XP${lv.next?` • ${lv.max-lv.xp} XP ke ${lv.next.name}`:""}</div>
  `;
}

// ===========================================================
// BOOT
// ===========================================================
function bootApp(){
  // Theme
  if(DB.settings.theme==="light") document.body.classList.add("light");
  // Reset pomodoro daily counter
  const todayKey = todayStr();
  if(DB.pomodoro.lastDay !== todayKey){ DB.pomodoro.today = 0; DB.pomodoro.lastDay = todayKey; saveDB(true); }

  // Nav
  document.querySelectorAll(".nav-item").forEach(n=>n.onclick = ()=>navigate(n.dataset.view));
  document.getElementById("sidebarToggle").onclick = ()=>document.getElementById("sidebar").classList.toggle("open");
  document.getElementById("sidebarClose").onclick = ()=>document.getElementById("sidebar").classList.remove("open");
  document.getElementById("openPalette").onclick = openPalette;
  document.getElementById("quickAdd").onclick = ()=>{ navigate("todo"); openTaskModal(); };

  // Modal backdrop close
  document.getElementById("modal").onclick = (e)=>{ if(e.target.id==="modal") closeModal(); };
  document.getElementById("palette").onclick = (e)=>{ if(e.target.id==="palette") closePalette(); };

  // Shortcut
  document.addEventListener("keydown",(e)=>{
    if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==="k"){ e.preventDefault(); openPalette(); }
    if(e.key==="Escape"){ closeModal(); closePalette(); }
  });

  updateTopAvatar();
  updateLevelCard();
  checkAchievements();
  navigate("dashboard");

  // Periodic refresh of level card
  setInterval(updateLevelCard, 3000);
}

// ===========================================================
// START
// ===========================================================
if(!DB.profile){ startOnboarding(); }
else {
  document.getElementById("onboarding").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  bootApp();
}
