<?php
// Emails enquiries from enquiry.html.
$to   = 'sales@alfajrglobal.com'; // Who receives the enquiries.
$from = 'sales@alfajrglobal.com'; // Sender. This mailbox must exist on this hosting account.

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
// @ keeps a PHP warning from being printed before the 500 status is set.
$sent = @mail($to, 'Website enquiry: ' . $v['area'], chunk_split(base64_encode($body)), [
  'From' => 'Website enquiry <' . $from . '>',
  'Reply-To' => $v['email'],
  'MIME-Version' => '1.0',
  'Content-Type' => 'text/plain; charset=utf-8',
  'Content-Transfer-Encoding' => 'base64',
], '-f' . $from);
if (!$sent) {
  error_log('Enquiry email failed: ' . (error_get_last()['message'] ?? 'unknown error'));
  stop(500, 'Could not send');
}
echo 'Sent';
