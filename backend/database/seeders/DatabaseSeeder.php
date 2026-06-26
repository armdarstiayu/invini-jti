<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Kategori;
use App\Models\Laboratorium;
use App\Models\Aset;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Seed Users
        $users = [
            ['name' => 'Admin Utama', 'email' => 'admin@pcr.ac.id', 'role' => 'admin'],
            ['name' => 'Kajur JTI', 'email' => 'kajur@pcr.ac.id', 'role' => 'kajur'],
            ['name' => 'Kalab Hardware', 'email' => 'kalab@pcr.ac.id', 'role' => 'kalab'],
            ['name' => 'PIC Lab', 'email' => 'piclab@pcr.ac.id', 'role' => 'pic'],
            ['name' => 'Teknisi Ahli', 'email' => 'teknisi@pcr.ac.id', 'role' => 'teknisi'],
        ];

        foreach ($users as $u) {
            User::firstOrCreate(
                ['email' => $u['email']],
                [
                    'name' => $u['name'],
                    'password' => Hash::make(explode('@', $u['email'])[0] . '123'),
                    'role' => $u['role']
                ]
            );
        }

        // 2. Seed Kategori
        $kategoris = [
            ['nama_kategori' => 'Komputer & PC', 'deskripsi' => 'Desktop, All-in-One, Workstation'],
            ['nama_kategori' => 'Periferal', 'deskripsi' => 'Keyboard, Mouse, Monitor'],
            ['nama_kategori' => 'Jaringan', 'deskripsi' => 'Router, Switch, Access Point'],
            ['nama_kategori' => 'Multimedia', 'deskripsi' => 'Proyektor, Kamera, Audio'],
        ];

        foreach ($kategoris as $k) {
            Kategori::firstOrCreate(['nama_kategori' => $k['nama_kategori']], ['deskripsi' => $k['deskripsi']]);
        }

        // 3. Seed Laboratorium
        $laboratoriums = [
            ['nama_lab' => 'Lab Komputer 1', 'lokasi' => 'Gedung A, Lantai 2'],
            ['nama_lab' => 'Lab Komputer 2', 'lokasi' => 'Gedung A, Lantai 2'],
            ['nama_lab' => 'Lab Jaringan', 'lokasi' => 'Gedung B, Lantai 1'],
            ['nama_lab' => 'Lab Hardware & IoT', 'lokasi' => 'Gedung B, Lantai 1'],
        ];

        foreach ($laboratoriums as $l) {
            Laboratorium::firstOrCreate(['nama_lab' => $l['nama_lab']], ['lokasi' => $l['lokasi']]);
        }

        // 4. Seed Aset
        $katKomputer = Kategori::where('nama_kategori', 'Komputer & PC')->first()->id_kategori;
        $katJaringan = Kategori::where('nama_kategori', 'Jaringan')->first()->id_kategori;
        $katMulti = Kategori::where('nama_kategori', 'Multimedia')->first()->id_kategori;

        $lab1 = Laboratorium::where('nama_lab', 'Lab Komputer 1')->first()->id_laboratorium;
        $labJaringan = Laboratorium::where('nama_lab', 'Lab Jaringan')->first()->id_laboratorium;

        $asets = [
            ['nama_aset' => 'PC Dell Optiplex 7090', 'kode_aset' => 'PC-D7090-001', 'status' => 'stok', 'id_kategori' => $katKomputer, 'id_laboratorium' => $lab1],
            ['nama_aset' => 'PC Dell Optiplex 7090', 'kode_aset' => 'PC-D7090-002', 'status' => 'digunakan', 'id_kategori' => $katKomputer, 'id_laboratorium' => $lab1],
            ['nama_aset' => 'PC Dell Optiplex 7090', 'kode_aset' => 'PC-D7090-003', 'status' => 'rusak', 'id_kategori' => $katKomputer, 'id_laboratorium' => $lab1],
            ['nama_aset' => 'Router Mikrotik RB450G', 'kode_aset' => 'RT-MK-001', 'status' => 'stok', 'id_kategori' => $katJaringan, 'id_laboratorium' => $labJaringan],
            ['nama_aset' => 'Switch Cisco Catalyst 2960', 'kode_aset' => 'SW-CS-001', 'status' => 'digunakan', 'id_kategori' => $katJaringan, 'id_laboratorium' => $labJaringan],
            ['nama_aset' => 'Proyektor Epson EB-X500', 'kode_aset' => 'PR-EP-001', 'status' => 'digunakan', 'id_kategori' => $katMulti, 'id_laboratorium' => $lab1],
        ];

        foreach ($asets as $a) {
            Aset::firstOrCreate(
                ['kode_aset' => $a['kode_aset']],
                [
                    'nama_aset' => $a['nama_aset'],
                    'status' => $a['status'],
                    'id_kategori' => $a['id_kategori'],
                    'id_laboratorium' => $a['id_laboratorium']
                ]
            );
        }
    }
}
