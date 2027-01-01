<?php
// Emails enquiries from enquiry.html through an authenticated mailbox (SMTP over SSL).
// Settings are in mail-config.php, one folder above public_html so that visitors cannot reach it:
//   <?php return ['host' => 'smtp.zoho.com', 'user' => 'sales@alfajrglobal.com', 'pass' => 'app password'];
// Optional settings: 'port' (default 465) and 'to' (a list that replaces $recipients).

$recipients = ['sales@alfajrglobal.com', 'althafa@gmail.com'];

$areas = ['Trade Equipment and Medical Devices', 'E-Commerce, IT Services & Fintech', 'Innovation & AI Research', 'General Trading', 'Travel', 'General enquiry'];

function stop($code, $message) { http_response_code($code); exit($message); }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') stop(405, 'Method not allowed');
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$host = $_SERVER['HTTP_HOST'] ?? '';
if ($origin !== 'https://' . $host && $origin !== 'http://' . $host) stop(403, 'Forbidden');

$v = [];
foreach (['name' => 120, 'company' => 150, 'email' => 200, 'phone' => 40, 'area' => 180, 'message' => 4000] as $field => $max) {
  $value = $_POST[$field] ?? '';
  if (!is_string($value)) stop(400, 'Invalid enquiry');
  $value = trim($value);
  if (mb_strlen($value, 'UTF-8') > $max) stop(400, 'Invalid enquiry');
  $v[$field] = $value;
}
// "website" is a hidden field that only bots fill in.
if (!empty($_POST['website']) || mb_strlen($v['name'], 'UTF-8') < 2 || mb_strlen($v['message'], 'UTF-8') < 10
  || !filter_var($v['email'], FILTER_VALIDATE_EMAIL) || !in_array($v['area'], $areas, true)) stop(400, 'Invalid enquiry');

$body = "Name: {$v['name']}\nCompany: " . ($v['company'] ?: '-') . "\nEmail: {$v['email']}\nPhone: " . ($v['phone'] ?: '-')
  . "\nBusiness area: {$v['area']}\n\n{$v['message']}\n";

function send_mail($config, $recipients, $replyTo, $subject, $body) {
  $user = $config['user'];
  $recipients = (array) ($config['to'] ?? $recipients);
  $socket = @stream_socket_client('ssl://' . $config['host'] . ':' . ($config['port'] ?? 465), $errno, $error, 15);
  if (!$socket) throw new Exception('Cannot connect to ' . $config['host'] . ': ' . ($error ?: 'SSL error'));
  stream_set_timeout($socket, 15);
  // Sends one command and checks the reply code. $name is logged instead of the command, which may hold the password.
  $command = function ($name, $line, $expected) use ($socket) {
    if ($line !== null) fwrite($socket, $line . "\r\n");
    do {
      $reply = fgets($socket, 1000);
    } while ($reply !== false && substr($reply, 3, 1) === '-');
    if ((int) $reply !== $expected) throw new Exception($name . ' failed: ' . ($reply === false ? 'no reply' : trim($reply)));
  };
  $command('Connect', null, 220);
  $command('EHLO', 'EHLO ' . substr(strrchr($user, '@'), 1), 250);
  $command('AUTH', 'AUTH LOGIN', 334);
  $command('Username', base64_encode($user), 334);
  $command('Password', base64_encode($config['pass']), 235);
  $command('MAIL FROM', "MAIL FROM:<$user>", 250);
  // One bad address must not stop the others from getting the enquiry.
  $accepted = 0;
  foreach ($recipients as $to) {
    try {
      $command("RCPT TO $to", "RCPT TO:<$to>", 250);
      $accepted++;
    } catch (Exception $e) {
      error_log('Enquiry recipient refused: ' . $e->getMessage());
    }
  }
  if (!$accepted) throw new Exception('No recipient was accepted');
  $command('DATA', 'DATA', 354);
  $command('Message', implode("\r\n", [
    'Date: ' . date(DATE_RFC2822),
    'Message-ID: <' . bin2hex(random_bytes(16)) . strrchr($user, '@') . '>',
    "From: Website enquiry <$user>",
    'To: ' . implode(', ', $recipients),
    "Reply-To: $replyTo",
    "Subject: $subject",
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    chunk_split(base64_encode(preg_replace('/\r\n|\r|\n/', "\r\n", $body))) . '.',
  ]), 250);
  fwrite($socket, "QUIT\r\n");
  fclose($socket);
}

try {
  $file = dirname(__DIR__) . '/mail-config.php';
  if (!is_file($file)) throw new Exception('mail-config.php not found in ' . dirname(__DIR__));
  send_mail(require $file, $recipients, $v['email'], 'Website enquiry: ' . $v['area'], $body);
} catch (Throwable $e) {
  error_log('Enquiry email failed: ' . $e->getMessage());
  stop(500, 'Could not send');
}
echo 'Sent';
