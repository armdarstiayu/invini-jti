<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Chat;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ChatController extends Controller
{
    /**
     * Get all group chat messages.
     */
    public function getGroupMessages()
    {
        $messages = Chat::with('pengirim:id,name,role')->orderBy('created_at', 'asc')->get();

        return response()->json([
            'status' => true,
            'message' => 'Berhasil mengambil pesan',
            'data' => $messages->map(function ($msg) {
                return [
                    'id' => $msg->id_chat,
                    'text' => $msg->pesan,
                    'sender' => $msg->id_pengirim == auth()->id() ? 'me' : 'them',
                    'sender_name' => $msg->pengirim ? $msg->pengirim->name : 'Unknown',
                    'sender_role' => $msg->pengirim ? $msg->pengirim->role : '',
                    'time' => $msg->created_at->format('H:i')
                ];
            })
        ]);
    }

    /**
     * Send a new message to the group.
     */
    public function sendMessage(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'pesan' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        $chat = Chat::create([
            'id_pengirim' => auth()->id(),
            'id_penerima' => null,
            'pesan' => $request->pesan,
            'is_read' => false
        ]);

        // Load the sender relationship before broadcasting so the listener gets the user data
        $chat->load('pengirim:id,name,role');

        broadcast(new \App\Events\MessageSent($chat));

        return response()->json([
            'status' => true,
            'message' => 'Pesan terkirim',
            'data' => [
                'id' => $chat->id_chat,
                'text' => $chat->pesan,
                'sender' => 'me',
                'sender_name' => auth()->user()->name,
                'sender_role' => auth()->user()->role,
                'time' => $chat->created_at->format('H:i')
            ]
        ], 201);
    }
}
