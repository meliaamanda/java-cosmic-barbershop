JAVA COSMIC BARBERSHOP — CRUD + DATABASE MYSQL

FITUR BARU
- Barber Management: Create, Read, Update, Delete (CRUD).
- Service Management: Create, Read, Update, Delete (CRUD).
- Data barber dan layanan disimpan ke database MySQL, bukan lagi array statis.
- Halaman customer mengambil layanan aktif dan barber yang tersedia dari database.
- Validasi input dilakukan di frontend dan backend.

PERSIAPAN
1. Install Node.js (disarankan Node.js LTS) dan MySQL Server / XAMPP.
2. Extract folder project ini.
3. Buka folder project di VS Code.
4. Jalankan MySQL melalui XAMPP atau MySQL Server.
5. Buka phpMyAdmin (biasanya http://localhost/phpmyadmin) atau MySQL Workbench.
6. Import file database.sql. File ini membuat database java_cosmic_barbershop, tabel barbers dan services, serta data awal.
7. Duplikat file .env.example lalu ubah nama salinannya menjadi .env.
8. Sesuaikan DB_USER dan DB_PASSWORD pada .env dengan akun MySQL milikmu.
   Contoh XAMPP default: DB_USER=root dan DB_PASSWORD kosong.
9. Buka terminal VS Code pada folder project, lalu jalankan:

   npm install
   npm start

10. Buka website dari alamat berikut (jangan buka file HTML langsung):
    Customer: http://localhost:3000/customer.html
    Admin:    http://localhost:3000/admin.html

LOGIN ADMIN DEMO
Username: admin
Password: admin123

CARA CRUD
BARBER MANAGEMENT
- Klik + Add Barber untuk menambah barber.
- Klik Edit untuk mengubah nama, rating, pengalaman, foto, dan status.
- Klik Hapus untuk menghapus barber.
- Status Available akan ditampilkan di halaman customer.

SERVICE MANAGEMENT
- Klik + Add Service untuk menambah layanan.
- Klik Edit untuk mengubah nama, harga, ikon, deskripsi, dan status.
- Klik Hapus untuk menghapus layanan.
- Status Active akan ditampilkan di halaman customer.

STRUKTUR DATABASE
Database: java_cosmic_barbershop
1. barbers
   id, name, rating, experience_years, photo_url, status, created_at, updated_at
2. services
   id, name, price, icon, description, status, created_at, updated_at

API YANG DIGUNAKAN
GET     /api/barbers
POST    /api/barbers
PUT     /api/barbers/:id
DELETE  /api/barbers/:id
GET     /api/services
POST    /api/services
PUT     /api/services/:id
DELETE  /api/services/:id
GET     /api/health

CATATAN PENTING
- CRUD barber dan layanan sudah menggunakan MySQL melalui backend Node.js/Express.
- Fitur booking pada versi project asal masih menggunakan LocalStorage browser. Tabel booking dan integrasi booking ke MySQL belum dibuat pada versi ini.
- Login admin yang berasal dari project awal masih login demo di sisi frontend (admin/admin123), belum autentikasi server-side. Jangan gunakan untuk website produksi.
- Jalankan website melalui http://localhost:3000 agar request API dapat terhubung.
