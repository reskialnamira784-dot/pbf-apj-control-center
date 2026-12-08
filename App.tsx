import { useEffect, useState } from "react";
import {
  Activity, ClipboardCheck, FileText, Home, LogOut, Menu,
  PackageCheck, ShieldCheck, Thermometer, Users, Wifi, WifiOff
} from "lucide-react";
import { supabase, supabaseConfigured } from "./supabase";

type Page = "dashboard" | "monitoring" | "inspection" | "documents" | "operations";

const rooms = [
  { name: "Ruangan 1 — OOT", method: "Thermohygrometer", schedule: "08.00 · 13.00 · 16.00" },
  { name: "Ruangan 2 — Cold Chain", method: "Data logger kontinu", schedule: "Review 08.00 · 13.00 · 16.00" },
  { name: "Ruangan 3 — Obat Jadi", method: "Thermohygrometer", schedule: "08.00 · 13.00 · 16.00" },
  { name: "Ruangan 4 — Prekursor", method: "Thermohygrometer", schedule: "08.00 · 13.00 · 16.00" }
];

export default function App() {
  const [page, setPage] = useState<Page>("dashboard");
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [connection, setConnection] = useState<"checking" | "connected" | "offline" | "unconfigured">("checking");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!supabaseConfigured || !supabase) {
      setConnection("unconfigured");
      return;
    }
    let alive = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      setConnection(error ? "offline" : "connected");
      setSessionEmail(data.session?.user.email ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionEmail(session?.user.email ?? null);
    });
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true); setNotice("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setNotice("Login gagal: " + error.message);
    else setNotice("Login berhasil.");
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setNotice("Anda sudah keluar.");
  }

  const nav = [
    { id: "dashboard" as const, label: "Dashboard", icon: Home },
    { id: "monitoring" as const, label: "Monitoring", icon: Thermometer },
    { id: "inspection" as const, label: "Inspeksi", icon: ClipboardCheck },
    { id: "documents" as const, label: "Dokumen", icon: FileText },
    { id: "operations" as const, label: "Operasional", icon: PackageCheck }
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><ShieldCheck size={23} /></div>
          <div><strong>PBF APJ</strong><span>CONTROL CENTER</span></div>
        </div>
        <div className="nav-label">MENU UTAMA</div>
        {nav.map(item => {
          const Icon = item.icon;
          return <button key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`} onClick={() => setPage(item.id)}>
            <Icon size={18} /> {item.label}
          </button>;
        })}
        <div className="sidebar-bottom">
          <div className="connection"><span className={`dot ${connection}`} />{connectionText(connection)}</div>
          {sessionEmail && <button className="nav-item" onClick={signOut}><LogOut size={18}/> Keluar</button>}
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="mobile-brand"><Menu size={19}/><strong>PBF APJ CONTROL CENTER</strong></div>
          <div className="topbar-right">
            <span className="role-pill"><ShieldCheck size={14}/> ADMIN APJ</span>
            <span className="user-email">{sessionEmail ?? "Belum login"}</span>
          </div>
        </header>

        <div className="content">
          {notice && <div className="notice" role="status">{notice}</div>}
          {!sessionEmail && <section className="login-panel">
            <div>
              <span className="eyebrow">AKSES TERBATAS</span>
              <h2>Login APJ</h2>
              <p>Masuk menggunakan akun APJ Supabase yang sudah dibuat.</p>
            </div>
            <form onSubmit={signIn} className="login-form">
              <label>Email akun APJ<input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
              <label>Password<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required /></label>
              <button className="primary-btn" disabled={!supabaseConfigured || busy}>{busy ? "Memproses..." : "Masuk"}</button>
              {!supabaseConfigured && <small>Konfigurasi Supabase belum diisi. Ikuti README.</small>}
            </form>
          </section>}

          {page === "dashboard" && <Dashboard />}
          {page === "monitoring" && <Monitoring />}
          {page === "inspection" && <Placeholder title="Inspeksi PBF" detail="Modul jadwal dan checklist inspeksi akan dihubungkan setelah pemetaan skema database." icon={<ClipboardCheck/>}/>}
          {page === "documents" && <Placeholder title="Dokumen" detail="Modul dokumen, masa berlaku, dan bukti akan dibangun setelah modul monitoring diuji." icon={<FileText/>}/>}
          {page === "operations" && <Placeholder title="Operasional PBF" detail="Modul pemasok, pelanggan, transaksi, tugas staf, temuan audit, dan CAPA direncanakan bertahap." icon={<Users/>}/>}
          <footer> PBF APJ CONTROL CENTER <span>•</span> Kerangka awal — belum divalidasi untuk penggunaan operasional resmi.</footer>
        </div>
      </main>
    </div>
  );
}

function connectionText(c: string) {
  if (c === "connected") return "Supabase siap";
  if (c === "offline") return "Koneksi perlu diperiksa";
  if (c === "unconfigured") return "Supabase belum dikonfigurasi";
  return "Memeriksa koneksi...";
}

function Dashboard() {
  return <>
    <div className="page-heading"><div><span className="eyebrow">PUSAT PENGAWASAN</span><h1>Dashboard APJ</h1><p>Ringkasan pengawasan operasional PBF.</p></div><div className="date-chip">{new Date().toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</div></div>
    <div className="welcome-card"><div><span className="eyebrow light">PBF APJ CONTROL CENTER</span><h2>Selamat datang, APJ</h2><p>Pantau kondisi penyimpanan, jadwal monitoring, dan dokumentasi dalam satu tempat.</p></div><div className="welcome-icon"><Activity size={36}/></div></div>
    <div className="section-title"><h2>Area penyimpanan</h2><span>4 ruangan terdaftar dalam rancangan</span></div>
    <div className="room-grid">{rooms.map((room,i)=><article className="room-card" key={room.name}>
      <div className="room-top"><span className="room-number">0{i+1}</span><span className="status-tag neutral">Menunggu koneksi data</span></div>
      <h3>{room.name}</h3><p>{room.method}</p><div className="room-schedule"><Thermometer size={15}/>{room.schedule}</div>
    </article>)}</div>
    <div className="info-banner"><ShieldCheck size={19}/><div><strong>Dashboard belum menampilkan angka monitoring.</strong><p>Data aktual akan ditampilkan setelah skema database diverifikasi dan koneksi baca diuji. Tidak ada angka contoh atau data palsu.</p></div></div>
  </>;
}

function Monitoring() {
  const [room, setRoom] = useState("Ruangan 1 — OOT");
  const [slot, setSlot] = useState("1");
  const [staff, setStaff] = useState("");
  const [temperature, setTemperature] = useState("");
  const [humidity, setHumidity] = useState("");
  const [instrument, setInstrument] = useState("");
  const [method, setMethod] = useState("thermohygrometer");
  return <>
    <div className="page-heading"><div><span className="eyebrow">PENCATATAN LINGKUNGAN</span><h1>Monitoring Suhu & Kelembapan</h1><p>Form antarmuka awal. Penyimpanan akan diaktifkan setelah skema tabel diverifikasi.</p></div></div>
    <div className="form-card">
      <div className="form-head"><div className="form-icon"><Thermometer/></div><div><h2>Form monitoring</h2><p>Isi berdasarkan pengukuran aktual alat.</p></div></div>
      <div className="form-grid">
        <label>Ruangan<select value={room} onChange={e=>{setRoom(e.target.value);setMethod(e.target.value.includes("Cold Chain")?"data_logger":"thermohygrometer");}}>{rooms.map(r=><option key={r.name}>{r.name}</option>)}</select></label>
        <label>Jadwal pemeriksaan<select value={slot} onChange={e=>setSlot(e.target.value)}><option value="1">Slot 1 — 08:00</option><option value="2">Slot 2 — 13:00</option><option value="3">Slot 3 — 16:00</option></select></label>
        <label>Nama petugas<input value={staff} onChange={e=>setStaff(e.target.value)} placeholder="Nama petugas yang mengukur"/></label>
        <label>Kode alat<input value={instrument} onChange={e=>setInstrument(e.target.value)} placeholder="Kode alat sesuai inventaris"/></label>
        <label>Suhu (°C)<input inputMode="decimal" value={temperature} onChange={e=>setTemperature(e.target.value)} placeholder="Masukkan hasil aktual"/></label>
        <label>Kelembapan (% RH)<input inputMode="decimal" value={humidity} onChange={e=>setHumidity(e.target.value)} placeholder="Masukkan jika relevan"/></label>
      </div>
      {method === "data_logger" && <div className="info-banner compact"><Activity size={18}/><div><strong>Cold Chain — Data logger</strong><p>Form ini belum membaca perangkat secara otomatis. Catat hasil review logger dan lampirkan file ekspor setelah integrasi diverifikasi.</p></div></div>}
      <label className="upload-label">Bukti pengukuran<input type="file" accept="image/*,.pdf" disabled/><small>Upload akan diaktifkan setelah kebijakan Storage dan path diverifikasi.</small></label>
      <div className="info-banner compact"><ShieldCheck size={18}/><div><strong>Penyimpanan belum diaktifkan</strong><p>Kolom dan relasi tabel akan dipastikan dahulu agar data tidak salah masuk atau merusak catatan existing.</p></div></div>
      <button className="primary-btn" disabled>Simpan pengukuran — menunggu verifikasi skema</button>
    </div>
  </>;
}

function Placeholder({title,detail,icon}:{title:string;detail:string;icon:React.ReactNode}) {
  return <div className="placeholder"><div className="placeholder-icon">{icon}</div><span className="eyebrow">MODUL BERIKUTNYA</span><h1>{title}</h1><p>{detail}</p></div>;
}
