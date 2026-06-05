<?php

$host = "localhost";
$user = "root";
$pass = "";
$db   = "invini-jti";

$conn = mysqli_connect($host, $user, $pass, $db);

if (!$conn) {
    die("Koneksi database gagal!");
}