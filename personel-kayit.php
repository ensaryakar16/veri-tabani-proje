<?php
$baglanti = new mysqli("localhost", "root", "", "tcdd");

$p_id = $_POST["p_id"];
$ad = $_POST["ad"];
$soyad = $_POST["soyad"];

$sql = "INSERT INTO personel (p_id, ad, soyad)
        VALUES ('$p_id', '$ad', '$soyad')";

$baglanti->query($sql);

echo "Kayıt başarılı";
?>