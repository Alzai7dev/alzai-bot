
# Supabase Payment & Storage Setup Guide

### 1. Update Tabel Payments
Jalankan SQL ini di Editor Supabase untuk menambahkan kolom foto bukti:

```sql
-- Tambahkan kolom proof_url ke tabel payments
alter table public.payments add column if not exists proof_url text;

-- Pastikan tabel payments memiliki RLS yang tepat
alter table public.payments enable row level security;

create policy "Users can view their own payments." 
on public.payments for select 
using (auth.uid() = user_id);

create policy "Users can insert their own payments." 
on public.payments for insert 
with check (auth.uid() = user_id);
```

### 2. Setup Supabase Storage (PENTING)
Agar pengguna bisa mengunggah foto, kamu harus membuat **Bucket**:
1. Pergi ke menu **Storage** di dashboard Supabase.
2. Klik **New Bucket**.
3. Beri nama: `payment-proofs`.
4. Centang **Public Bucket** (agar admin bisa melihat foto tanpa login storage).
5. Klik **Save**.
6. Klik menu **Policies** di tab Storage.
7. Di bagian `payment-proofs`, tambahkan kebijakan:
   - **SELECT**: Allow for everyone (Public).
   - **INSERT**: Allow for authenticated users.

### 3. Logika Verifikasi Admin
Admin dapat memantau tabel `payments`. Jika `status` diubah menjadi `SUCCESS` di dashboard Supabase, user akan otomatis naik tier saat login berikutnya.
Jika user tidak mengunggah bukti (`proof_url` kosong), Admin berhak menghapus baris tersebut atau mengubah status menjadi `FAILED`.
