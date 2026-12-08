# PBF APJ CONTROL CENTER — starter frontend

Kerangka awal React + TypeScript + Vite dengan Supabase Auth. Ini belum merupakan sistem operasional tervalidasi.

## 1. Siapkan konfigurasi
1. Salin `.env.example` menjadi `.env`.
2. Isi `VITE_SUPABASE_URL` dengan Project URL Supabase.
3. Isi `VITE_SUPABASE_PUBLISHABLE_KEY` dengan Publishable Key.
4. Jangan pernah memasukkan `service_role` key atau database password.

## 2. Jalankan
```bash
npm install
npm run dev
```

## 3. Build
```bash
npm run build
```

## Status implementasi
- Kerangka React/Vite: tersedia.
- UI dashboard awal: tersedia; tidak menampilkan angka monitoring palsu.
- Form monitoring: antarmuka awal, belum menyimpan data.
- Supabase client dan login Auth: disiapkan.
- Query database, upload Storage, RLS, dan penyimpanan monitoring: sengaja belum diaktifkan sampai skema audit lengkap diverifikasi.

## Peringatan
Jangan gunakan untuk pencatatan resmi sebelum skema, batas penerimaan berdasarkan SOP/produk, RLS, Storage, validasi, dan alur deviasi diuji.
