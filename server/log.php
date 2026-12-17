<?php
// Hostingga yuklang (masalan public_html/api/log.php). Pastdagi 4 qatorni o'zgartiring.
$DB_HOST = 'localhost';
$DB_NAME = 'baza_nomi';
$DB_USER = 'baza_foydalanuvchi';
$DB_PASS = 'baza_parol';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit; }

$d = json_decode(file_get_contents('php://input'), true);
if (!$d || !isset($d['questionId'])) { http_response_code(400); exit; }

$pdo = new PDO("mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4", $DB_USER, $DB_PASS);
$st = $pdo->prepare('INSERT INTO responses (participant_id, subject, question_id, level, selected, correct, is_correct, time_ms, step, ts) VALUES (?,?,?,?,?,?,?,?,?,?)');
$st->execute([
  substr($d['participantId'], 0, 20), substr($d['subject'], 0, 100), substr($d['questionId'], 0, 50),
  (int)$d['level'], (int)$d['selected'], (int)$d['correct'], (int)$d['isCorrect'],
  (int)$d['timeMs'], (int)$d['step'], date('Y-m-d H:i:s', strtotime($d['ts'])),
]);
echo 'ok';
