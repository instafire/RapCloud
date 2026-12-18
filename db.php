<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

// Database credentials come from the environment only — never hardcode
// them here. This repository is public, and a password committed in the
// past must be treated as exposed (rotate it on the server).
//
// Expected variables (same names db.js uses, see .env.example):
//   DB_HOST (default: localhost), DB_NAME, DB_USER, DB_PASS,
//   DB_CHARSET (default: utf8mb4)
//
// Hosts that cannot set real environment variables may keep a .env file
// next to this script; .env is git-ignored and must never be committed.

$envFile = __DIR__ . '/.env';
if (is_readable($envFile)) {
    foreach (file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        $line = trim($line);
        if ($line === '' || $line[0] === '#' || strpos($line, '=') === false) {
            continue;
        }
        [$name, $value] = array_map('trim', explode('=', $line, 2));
        if ($name !== '' && getenv($name) === false) {
            putenv($name . '=' . $value);
            $_ENV[$name] = $value;
        }
    }
}

$host    = getenv('DB_HOST') ?: 'localhost';
$db      = getenv('DB_NAME');
$user    = getenv('DB_USER');
$pass    = getenv('DB_PASS');
$charset = getenv('DB_CHARSET') ?: 'utf8mb4';

if (!$db || !$user || $pass === false) {
    // Fail closed: no credential defaults exist anymore.
    http_response_code(500);
    echo json_encode(['error' => true, 'message' => 'Database is not configured']);
    exit;
}

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    // Return standard JSON error
    echo json_encode(['error' => true, 'message' => 'Database connection failed']);
    exit;
}
?>
