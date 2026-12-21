<?php
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$target = dirname(__DIR__) . '/api/config.local.php';
if (file_exists($target)) { fwrite(STDERR, "config.local.php existe déjà : conservez-le ou renommez-le avant de changer le mot de passe.\n"); exit(1); }
fwrite(STDOUT, "Choisissez le mot de passe MJ (12 caractères minimum ; saisie visible dans ce terminal) : ");
$password = rtrim(fgets(STDIN), "\r\n");
if (strlen($password) < 12) { fwrite(STDERR, "Mot de passe trop court.\n"); exit(1); }
$hash = password_hash($password, PASSWORD_DEFAULT);
$content = "<?php\nreturn ['admin_password_hash' => " . var_export($hash, true) . ", 'storage_dir' => __DIR__ . '/storage'];\n";
if (file_put_contents($target, $content, LOCK_EX) === false) { exit(1); }
@chmod($target, 0600);
fwrite(STDOUT, "Configuration créée. Transférez api/config.local.php par FTP sans le partager ni le versionner.\n");
