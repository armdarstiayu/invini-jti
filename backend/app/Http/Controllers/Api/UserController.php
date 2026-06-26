<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class UserController extends Controller
{
    /**
     * Display a listing of the users.
     */
    public function index()
    {
        $users = User::orderBy('created_at', 'desc')->get();

        return response()->json([
            'status' => true,
            'message' => 'Berhasil mengambil data pengguna',
            'data' => $users->map(function ($user) {
                return [
                    'id' => $user->id,
                    'nama' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'status' => $user->status,
                    'terakhirLogin' => $user->last_login_at ? \Carbon\Carbon::parse($user->last_login_at)->format('Y-m-d H:i') : '-',
                ];
            })
        ]);
    }

    /**
     * Store a newly created user in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nama' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:6',
            'role' => 'required|string|in:admin,kajur,kalab,pic,teknisi,Admin,Kajur,Kalab,PIC_Lab,Teknisi',
            'status' => 'required|string|in:Aktif,Nonaktif',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        // Normalize role
        $roleMap = [
            'Admin' => 'admin',
            'Kajur' => 'kajur',
            'Kalab' => 'kalab',
            'PIC_Lab' => 'pic',
            'Teknisi' => 'teknisi'
        ];

        $role = $request->role;
        if (isset($roleMap[$role])) {
            $role = $roleMap[$role];
        }

        $user = User::create([
            'name' => $request->nama,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $role,
            'status' => $request->status,
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Pengguna berhasil ditambahkan',
            'data' => $user
        ], 201);
    }

    /**
     * Update the specified user in storage.
     */
    public function update(Request $request, $id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'status' => false,
                'message' => 'Pengguna tidak ditemukan'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'nama' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
            'role' => 'required|string|in:admin,kajur,kalab,pic,teknisi,Admin,Kajur,Kalab,PIC_Lab,Teknisi',
            'status' => 'required|string|in:Aktif,Nonaktif',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        // Normalize role
        $roleMap = [
            'Admin' => 'admin',
            'Kajur' => 'kajur',
            'Kalab' => 'kalab',
            'PIC_Lab' => 'pic',
            'Teknisi' => 'teknisi'
        ];

        $role = $request->role;
        if (isset($roleMap[$role])) {
            $role = $roleMap[$role];
        }

        $user->name = $request->nama;
        $user->email = $request->email;
        $user->role = $role;
        $user->status = $request->status;

        // If password is provided, update it
        if ($request->filled('password')) {
            $user->password = Hash::make($request->password);
        }

        $user->save();

        return response()->json([
            'status' => true,
            'message' => 'Pengguna berhasil diperbarui',
            'data' => $user
        ]);
    }

    /**
     * Remove the specified user from storage.
     */
    public function destroy($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'status' => false,
                'message' => 'Pengguna tidak ditemukan'
            ], 404);
        }

        // Don't allow deleting yourself
        if (auth()->id() == $id) {
            return response()->json([
                'status' => false,
                'message' => 'Tidak dapat menghapus akun sendiri'
            ], 400);
        }

        $user->delete();

        return response()->json([
            'status' => true,
            'message' => 'Pengguna berhasil dihapus'
        ]);
    }
}
