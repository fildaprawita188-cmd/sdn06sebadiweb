
// ==========================================
// KONFIGURASI SUPABASE
// ==========================================
const SUPABASE_URL = 'https://ruxgtzbeloupkznclfqb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_U13ECI-WY9c82ntO2xmkgQ_o3oJf_IY';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Deteksi otomatis halaman mana yang sedang dibuka
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById('wadah-galeri')) {
    tampilkanGaleriPublik();
  }
  if (document.getElementById('daftar-admin')) {
    cekLoginAdmin();
  }
});

// 1. LOGIKA HALAMAN DEPAN (index.html)
async function tampilkanGaleriPublik() {
  const { data } = await supabaseClient
    .from('galeri')
    .select('*')
    .order('created_at', { ascending: false });

  const wadah = document.getElementById('wadah-galeri');
  if (data && wadah) {
    data.forEach(item => {
      wadah.innerHTML += `
        <div class="card">
          <img src="${item.gambar_url}" alt="${item.judul}">
          <p>${item.judul}</p>
        </div>
      `;
    });
  }
}

// 2. LOGIKA LOGIN ADMIN (login.html)
async function loginAdmin() {
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const pesanError = document.getElementById('pesan-error');

  const { error } = await supabaseClient.auth.signInWithPassword({
    email: email,
    password: password
  });

  if (error) {
    pesanError.innerText = "Login gagal: Email atau password salah!";
  } else {
    window.location.href = "admin.html";
  }
}

// 3. LOGIKA DASHBOARD ADMIN / CRUD (admin.html)
async function cekLoginAdmin() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) {
    window.location.href = "login.html";
  } else {
    muatDataAdmin();
  }
}

async function muatDataAdmin() {
  const { data } = await supabaseClient
    .from('galeri')
    .select('*')
    .order('created_at', { ascending: false });

  const tbody = document.getElementById('daftar-admin');
  tbody.innerHTML = '';

  if (!data || data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4">Belum ada data kegiatan.</td></tr>';
    return;
  }

  data.forEach((item, index) => {
    tbody.innerHTML += `
      <tr>
        <td>${index + 1}</td>
        <td><img src="${item.gambar_url}" alt="${item.judul}"></td>
        <td>${item.judul}</td>
        <td>
          <button class="btn-edit" onclick="modeEdit(${item.id}, '${item.judul.replace(/'/g, "\\'")}', '${item.gambar_url}')">Edit</button>
          <button class="btn-hapus" onclick="hapusKegiatan(${item.id})">Hapus</button>
        </td>
      </tr>
    `;
  });
}

async function simpanData() {
  const id = document.getElementById('edit-id').value;
  const judul = document.getElementById('judul').value;
  const fileInput = document.getElementById('file-foto');
  const file = fileInput.files[0];
  const btnSimpan = document.getElementById('btn-simpan');

  if (!judul) return alert("Nama kegiatan wajib diisi!");
  if (!id && !file) return alert("Pilih foto kegiatan terlebih dahulu!");

  btnSimpan.innerText = "Menyimpan...";
  btnSimpan.disabled = true;

  let finalUrl = document.getElementById('edit-gambar-lama').value;

  if (file) {
    const namaFile = Date.now() + '-' + file.name;
    const { error: uploadError } = await supabaseClient.storage
      .from('foto-kegiatan')
      .upload(namaFile, file);

    if (uploadError) {
      alert("Gagal upload foto: " + uploadError.message);
      resetTombol();
      return;
    }

    const { data: urlData } = supabaseClient.storage
      .from('foto-kegiatan')
      .getPublicUrl(namaFile);
    finalUrl = urlData.publicUrl;
  }

  if (id) {
    const { error } = await supabaseClient
      .from('galeri')
      .update({ judul: judul, gambar_url: finalUrl })
      .eq('id', id);
    if (error) alert("Gagal update: " + error.message);
  } else {
    const { error } = await supabaseClient
      .from('galeri')
      .insert([{ judul: judul, gambar_url: finalUrl }]);
    if (error) alert("Gagal simpan: " + error.message);
  }

  batalEdit();
  muatDataAdmin();
}

function modeEdit(id, judul, gambarUrl) {
  document.getElementById('form-judul').innerText = "Edit Data Kegiatan";
  document.getElementById('edit-id').value = id;
  document.getElementById('edit-gambar-lama').value = gambarUrl;
  document.getElementById('judul').value = judul;
  
  document.getElementById('btn-simpan').innerText = "Simpan Perubahan";
  document.getElementById('btn-batal').style.display = "inline-block";
  document.getElementById('catatan-edit').style.display = "block";
}

function batalEdit() {
  document.getElementById('form-judul').innerText = "Tambah Kegiatan Baru";
  document.getElementById('edit-id').value = "";
  document.getElementById('edit-gambar-lama').value = "";
  document.getElementById('judul').value = "";
  document.getElementById('file-foto').value = "";
  
  resetTombol();
  document.getElementById('btn-batal').style.display = "none";
  document.getElementById('catatan-edit').style.display = "none";
}

function resetTombol() {
  const btnSimpan = document.getElementById('btn-simpan');
  btnSimpan.innerText = document.getElementById('edit-id').value ? "Simpan Perubahan" : "Upload & Simpan";
  btnSimpan.disabled = false;
}

async function hapusKegiatan(id) {
  if (!confirm("Yakin ingin menghapus kegiatan ini?")) return;
  await supabaseClient.from('galeri').delete().eq('id', id);
  muatDataAdmin();
}

async function logout() {
  await supabaseClient.auth.signOut();
  window.location.href = "login.html";
}