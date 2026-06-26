<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::routes(['middleware' => ['auth:sanctum'], 'prefix' => 'api']);

Broadcast::channel('group.chat', function ($user) {
    // Only 'pic' and 'teknisi' are allowed to join group chat
    if (in_array($user->role, ['pic', 'teknisi'])) {
        return ['id' => $user->id, 'name' => $user->name];
    }
    return false;
});
