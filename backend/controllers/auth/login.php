<?php

header("Content-Type: application/json");

include "../../config/database.php";

$data = json_decode(file_get_contents("php://input"));

$email = $data->email;
$password = $data->password;

$query = mysqli_query($conn, "SELECT * FROM users WHERE email='$email'");

$user = mysqli_fetch_assoc($query);

if ($user) {

    if (password_verify($password, $user['password'])) {

        echo json_encode([
            "status" => true,
            "message" => "Login berhasil",
            "user" => [
                "id" => $user['id'],
                "name" => $user['name'],
                "role" => $user['role']
            ]
        ]);

    } else {

        echo json_encode([
            "status" => false,
            "message" => "Password salah"
        ]);
    }

} else {

    echo json_encode([
        "status" => false,
        "message" => "Email tidak ditemukan"
    ]);
}