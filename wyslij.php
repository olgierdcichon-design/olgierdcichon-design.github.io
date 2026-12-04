<?php
/**
 * SLOY: obsługa formularzy (szkic, do przetestowania na Hostingerze przed użyciem).
 * Docelowo: public_html/wyslij.php. Wymaga PHP 8.1+ (mbstring, fileinfo) i PHPMailera.
 * Konfiguracja i hasło: sloy-config.php POZA public_html (wzór: config.example.php).
 * Nic nie zapisuje poza licznikiem limitu (skrót HMAC adresu IP + czas). Nie łączy się
 * z żadną zewnętrzną usługą poza serwerem SMTP z konfiguracji.
 */
declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

const MAX_FILES = 10;
const MAX_FILE_BYTES = 8 * 1024 * 1024;
// po base64 ok. 20,5 MB: mieści się w limicie wiadomości wychodzącej Hostinger Mail (patrz README)
const MAX_TOTAL_BYTES = 15 * 1024 * 1024;
const MAX_REQUEST_BYTES = MAX_TOTAL_BYTES + 512 * 1024;
const MIN_FILL_MS = 3000;

function out(int $status, array $body): never
{
    http_response_code($status);
    echo json_encode($body);
    exit;
}

function fail(int $status, string $code, ?string $field = null): never
{
    // bez array_filter: wyrzuciłby też 'ok' => false
    out($status, ['ok' => false, 'error' => $code] + ($field !== null ? ['field' => $field] : []));
}

/* ---------- żądanie i konfiguracja ---------- */

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    fail(405, 'method');
}

$configFile = dirname((string) $_SERVER['DOCUMENT_ROOT']) . '/sloy-config.php';
$cfg = is_file($configFile) ? require $configFile : null;
if (!is_array($cfg)) {
    error_log('wyslij.php: brak pliku konfiguracji');
    fail(500, 'config');
}
// 4.12: PHPMailer jedzie ze stroną (public_html/sloy-lib, zablokowane .htaccess), licznik obok konfiguracji
$cfg += ['phpmailer_dir' => __DIR__ . '/sloy-lib/phpmailer/src', 'data_dir' => dirname($configFile) . '/sloy-dane'];
foreach (['recipient', 'smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass', 'allowed_origins', 'secret', 'data_dir', 'phpmailer_dir'] as $key) {
    if (empty($cfg[$key]) || str_contains((string) json_encode($cfg[$key]), 'UZUPELNIJ')) {
        error_log("wyslij.php: nieuzupełnione pole konfiguracji: $key");
        fail(500, 'config');
    }
}

// ochrona przed wysyłką z obcych stron, bez cookies (przeglądarka dodaje Origin do POST z fetch/formularza)
if (!in_array($_SERVER['HTTP_ORIGIN'] ?? '', $cfg['allowed_origins'], true)) {
    fail(403, 'origin');
}

$length = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
// przekroczone post_max_size = puste $_POST i $_FILES
if ($length > MAX_REQUEST_BYTES || ($length > 0 && !$_POST && !$_FILES)) {
    fail(413, 'too_large');
}

/* ---------- walidacja ---------- */

function clean(string $value, bool $multiline): ?string
{
    if (!mb_check_encoding($value, 'UTF-8')) {
        return null;
    }
    if ($multiline) {
        $value = str_replace(["\r\n", "\r"], "\n", $value);
        return trim((string) preg_replace('/[^\P{Cc}\n\t]/u', '', $value));
    }
    // jedna linia: żadnych CR, LF ani innych znaków sterujących i separatorów linii (wstrzykiwanie nagłówków)
    return trim((string) preg_replace('/[\p{Cc}\x{2028}\x{2029}]+/u', ' ', $value));
}

function text(string $key, int $max, bool $required = false, bool $multiline = false): string
{
    $raw = $_POST[$key] ?? '';
    if (!is_string($raw)) {
        fail(422, 'invalid', $key);
    }
    $value = clean($raw, $multiline);
    if ($value === null || mb_strlen($value) > $max) {
        fail(422, 'invalid', $key);
    }
    if ($required && $value === '') {
        fail(422, 'required', $key);
    }
    return $value;
}

function pattern(string $key, string $regex, bool $required = false): string
{
    $value = text($key, 200, $required);
    if ($value !== '' && !preg_match($regex, $value)) {
        fail(422, 'invalid', $key);
    }
    return $value;
}

function choice(string $key, array $allowed, bool $required = false): string
{
    $value = text($key, 100, $required);
    if ($value !== '' && !in_array($value, $allowed, true)) {
        fail(422, 'invalid', $key);
    }
    return $value;
}

function choices(string $key, array $allowed): array
{
    $raw = $_POST[$key] ?? [];
    if (!is_array($raw) || count($raw) > count($allowed)) {
        fail(422, 'invalid', $key);
    }
    foreach ($raw as $v) {
        if (!is_string($v) || !in_array($v, $allowed, true)) {
            fail(422, 'invalid', $key);
        }
    }
    return array_values(array_unique($raw));
}

// nazwy pól = atrybuty name w HTML; wyjątki: period[], serv[], files[] (skrypt dodaje nawiasy)
$FIELDS = [
    'kontakt' => ['name', 'email', 'phone', 'message'],
    'pytanie' => ['name', 'email', 'phone', 'message'],
    'produkt' => ['name', 'email', 'phone', 'message', 'sku', 'item'],
    'firma'   => ['type', 'company', 'name', 'email', 'phone', 'budget', 'nobudget', 'when', 'scope'],
    'zwrot'   => ['document', 'email', 'name', 'phone', 'items'],
    'brief'   => ['cat', 'period', 'designer', 'model', 'material', 'dims', 'grade', 'budget', 'plus20', 'when', 'zip',
                  'links', 'avoid', 'serv', 'name', 'email', 'phone', 'company', 'accept', 'similar'],
];
$SUBJECTS = [
    'kontakt' => 'Wiadomość ze strony głównej',
    'pytanie' => 'Pytanie ze strony Pytania',
    'produkt' => 'Pytanie o przedmiot',
    'firma'   => 'Zapytanie dla firm',
    'zwrot'   => 'ZGŁOSZENIE ZWROTU / odstąpienie od umowy',
    'brief'   => 'Brief: zamówienie indywidualne',
];

$form = choice('_form', array_keys($FIELDS), true);
$lang = choice('_lang', ['pl', 'en'], true);

if (array_diff(array_keys($_POST), $FIELDS[$form], ['_form', '_lang', '_elapsed', 'website'])) {
    fail(422, 'unknown_field');
}
if ($_FILES && ($form !== 'brief' || array_keys($_FILES) !== ['files'])) {
    fail(422, 'unknown_field', 'files');
}

// pułapka na boty: udajemy sukces, nic nie wysyłamy
if (($_POST['website'] ?? '') !== '') {
    out(200, ['ok' => true]);
}
// drugi prosty filtr: człowiek nie wypełnia formularza w mniej niż 3 s (wartość z przeglądarki, da się podrobić)
if ((int) text('_elapsed', 12, true) < MIN_FILL_MS) {
    fail(429, 'too_fast');
}

$email = text('email', 254, true);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fail(422, 'invalid', 'email');
}

$rows = ['E-mail' => $email]; // etykieta => wartość, trafia do treści wiadomości
$sku = '';

if (in_array($form, ['kontakt', 'pytanie', 'produkt'], true)) {
    $rows += [
        'Imię' => text('name', 100),
        'Telefon' => pattern('phone', '/^[0-9+ ().\/-]{5,30}$/'),
        'Wiadomość' => text('message', 5000, $form === 'pytanie', true),
    ];
    if ($form === 'produkt') {
        $sku = pattern('sku', '/^[A-Z0-9-]{3,30}$/');
        $rows = ['SKU' => $sku, 'Przedmiot' => text('item', 200, true)] + $rows;
    }
} elseif ($form === 'firma') {
    $rows = ['Rodzaj' => choice('type', ['architekci', 'firmy', 'horeca', 'wypozyczenie', 'media', 'sztuka', 'reklama'], true)] + $rows + [
        'Firma' => text('company', 200),
        'Imię i nazwisko' => text('name', 150),
        'Telefon' => pattern('phone', '/^[0-9+ ().\/-]{5,30}$/'),
        'Budżet netto (zł)' => pattern('budget', '/^\d{1,9}$/'),
        'Budżet nieznany' => choice('nobudget', ['on']) ? 'tak' : '',
        'Na kiedy' => text('when', 200),
        'Zakres' => text('scope', 5000, false, true),
    ];
} elseif ($form === 'zwrot') {
    $rows = ['Numer dokumentu księgowego' => text('document', 100, true)] + $rows + [
        'Imię i nazwisko' => text('name', 150),
        'Telefon' => pattern('phone', '/^[0-9+ ().\/-]{5,30}$/'),
        'Co zwraca (puste = całość)' => text('items', 2000, false, true),
    ];
} else { // brief
    choice('accept', ['on'], true);
    $links = text('links', 5000, false, true);
    $similar = pattern('similar', '/^[a-z0-9-]{1,120}$/');
    $zip = pattern('zip', $lang === 'pl' ? '/^\d{2}-\d{3}$/' : '/^[A-Za-z0-9][A-Za-z0-9 -]{1,9}$/');
    $rows += [
        'Imię' => text('name', 100),
        'Telefon' => pattern('phone', '/^[0-9+ ().\/-]{5,30}$/'),
        'Firma i NIP' => text('company', 200),
        'Kategoria' => choice('cat', ['Meble', 'Oświetlenie', 'Dodatki'], true),
        'Okres' => implode(', ', choices('period', ['any', '1960', '1970', '1980', '1990', '2000'])),
        'Projektant lub producent' => text('designer', 200),
        'Model' => text('model', 200),
        'Kolor, materiał' => text('material', 300),
        'Wymiary maksymalne' => text('dims', 300),
        'Stan' => choice('grade', ['A', 'B', 'C', '?'], true),
        'Budżet za przedmiot (zł)' => pattern('budget', '/^\d{1,9}$/', true),
        'Może dołożyć do 20%' => choice('plus20', ['on']) ? 'tak' : '',
        'Na kiedy' => choice('when', [
            'Bez pośpiechu, do 3 miesięcy', 'Do 6 tygodni', 'Pilne, do 2 tygodni',
            'No rush, within 3 months', 'Within 6 weeks', 'Urgent, within 2 weeks',
        ]),
        'Kod pocztowy' => $zip,
        'Linki (od klienta, otwieraj ostrożnie)' => $links,
        'Podobne do sprzedanego' => $similar,
        'Czego nie chce' => text('avoid', 500),
        'Usługi' => implode(', ', choices('serv', [
            'Zakup przedmiotu', 'Nowa tapicerka', 'Odbiór osobisty w Krakowie', 'Dowóz z wniesieniem',
            'Buying the piece', 'New upholstery', 'Collection in Kraków', 'Delivery and carry-in',
        ])),
        'Akceptacja warunków' => 'tak',
    ];
}

/* ---------- pliki (tylko brief); nic nie trafia do public_html ---------- */

function attachments(): array
{
    $f = $_FILES['files'] ?? null;
    if ($f === null) {
        return [];
    }
    if (!is_array($f['error'])) { // pole musi się nazywać files[]
        fail(422, 'invalid', 'files');
    }
    $types = ['jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'pdf' => 'application/pdf'];
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $list = [];
    $total = 0;
    foreach ($f['error'] as $i => $error) {
        if ($error === UPLOAD_ERR_NO_FILE) {
            continue;
        }
        if ($error === UPLOAD_ERR_INI_SIZE || $error === UPLOAD_ERR_FORM_SIZE) {
            fail(413, 'too_large', 'files');
        }
        $tmp = $f['tmp_name'][$i] ?? '';
        if ($error !== UPLOAD_ERR_OK || !is_string($tmp) || !is_uploaded_file($tmp)) {
            fail(422, 'upload', 'files');
        }
        $size = (int) filesize($tmp);
        $total += $size;
        if (count($list) >= MAX_FILES || $size < 1 || $size > MAX_FILE_BYTES || $total > MAX_TOTAL_BYTES) {
            fail(413, 'too_large', 'files');
        }
        $ext = strtolower(pathinfo((string) $f['name'][$i], PATHINFO_EXTENSION));
        $mime = $finfo->file($tmp);
        if (!isset($types[$ext]) || $types[$ext] !== $mime) {
            fail(422, 'file_type', 'files');
        }
        $looksRight = $mime === 'application/pdf'
            ? file_get_contents($tmp, false, null, 0, 5) === '%PDF-'
            : getimagesize($tmp) !== false;
        if (!$looksRight) {
            fail(422, 'file_type', 'files');
        }
        // nazwa od klienta nie jest nigdzie używana
        $list[] = [$tmp, 'wzor-' . (count($list) + 1) . '.' . ($ext === 'jpeg' ? 'jpg' : $ext), $mime];
    }
    return $list;
}

$files = attachments();
if ($form === 'brief' && !$files && $links === '' && $similar === '') {
    fail(422, 'required', 'links');
}

/* ---------- limit wysyłek (bez cookies) ---------- */

function within_limit(array $cfg, string $bucket): bool
{
    // trzeci warunek: równoległe żądanie mogło właśnie utworzyć folder
    if (!is_dir($cfg['data_dir']) && !mkdir($cfg['data_dir'], 0700, true) && !is_dir($cfg['data_dir'])) {
        error_log('wyslij.php: nie można utworzyć data_dir');
        fail(500, 'config');
    }
    $handle = fopen($cfg['data_dir'] . '/rate.json', 'c+');
    if (!$handle || !flock($handle, LOCK_EX)) {
        error_log('wyslij.php: brak dostępu do rate.json');
        fail(500, 'config');
    }
    $now = time();
    $log = json_decode((string) stream_get_contents($handle), true);
    // uszkodzony plik = czysty licznik zamiast błędu 500 przy każdej wysyłce
    $log = array_values(array_filter(is_array($log) ? $log : [], fn($e) => is_array($e) && isset($e[0], $e[1]) && $e[0] > $now - 86400));
    // surowego IP nie zapisujemy; skrót to nadal dana pseudonimowa, kasowana po 24 h przy kolejnym zgłoszeniu
    // IPv6 liczymy po /64; IPv4 zapisane jako IPv6 (::ffff:a.b.c.d) w całości, inaczej wszyscy mieliby jeden licznik
    $bin = inet_pton((string) ($_SERVER['REMOTE_ADDR'] ?? '')) ?: '';
    if (strlen($bin) === 16 && substr($bin, 0, 12) !== str_repeat("\0", 10) . "\xff\xff") {
        $bin = substr($bin, 0, 8);
    }
    $who = hash_hmac('sha256', $bin, $cfg['secret']);
    // zwroty mają osobne liczniki: spam z pozostałych formularzy ich nie blokuje
    $same = array_filter($log, fn($e) => ($e[2] ?? 'inne') === $bucket);
    $mine = array_filter($same, fn($e) => $e[1] === $who && $e[0] > $now - 3600);
    $dayFull = count($same) >= (int) ($cfg['per_day'] ?? 100);
    if ($dayFull) {
        error_log("wyslij.php: wyczerpany limit dobowy, licznik=$bucket");
    }
    $ok = !$dayFull && count($mine) < (int) ($cfg['per_ip_hour'] ?? 5);
    if ($ok) {
        $log[] = [$now, $who, $bucket];
    }
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, json_encode($log));
    fclose($handle);
    return $ok;
}

if (!within_limit($cfg, $form === 'zwrot' ? 'zwrot' : 'inne')) {
    fail(429, 'rate_limit');
}

/* ---------- wysyłka ---------- */

foreach (['Exception', 'PHPMailer', 'SMTP'] as $class) {
    $path = rtrim($cfg['phpmailer_dir'], '/') . "/$class.php";
    if (!is_file($path)) {
        error_log('wyslij.php: brak PHPMailera');
        fail(500, 'config');
    }
    require $path;
}

function mailer(array $cfg): PHPMailer
{
    $m = new PHPMailer(true);
    $m->isSMTP();
    $m->Host = $cfg['smtp_host'];
    $m->Port = (int) $cfg['smtp_port'];
    $m->SMTPAuth = true;
    $m->Username = $cfg['smtp_user'];
    $m->Password = $cfg['smtp_pass'];
    $m->SMTPSecure = (int) $cfg['smtp_port'] === 465 ? PHPMailer::ENCRYPTION_SMTPS : PHPMailer::ENCRYPTION_STARTTLS;
    $m->Timeout = 15;
    $m->CharSet = PHPMailer::CHARSET_UTF8;
    $m->Encoding = PHPMailer::ENCODING_QUOTED_PRINTABLE;
    $m->XMailer = ' ';
    $m->setFrom($cfg['smtp_user'], 'SLOY'); // zawsze nasza skrzynka; adres klienta tylko w Reply-To
    $m->isHTML(false);
    return $m;
}

$when = (new DateTimeImmutable('now', new DateTimeZone('Europe/Warsaw')))->format('d.m.Y H:i:s T');
$ref = strtoupper(bin2hex(random_bytes(4)));
$body = "{$SUBJECTS[$form]}\nWysłano: $when\nNr zgłoszenia: $ref\nJęzyk strony: $lang\n\n";
foreach ($rows as $label => $value) {
    if ($value !== '') {
        $body .= "$label:" . (str_contains($value, "\n") ? "\n" : ' ') . "$value\n\n";
    }
}

try {
    $m = mailer($cfg);
    $m->addAddress($cfg['recipient']);
    $m->addReplyTo($email);
    // w temacie tylko stałe teksty i dane sprawdzone wyrażeniem regularnym
    $m->Subject = "[sloy.pl] {$SUBJECTS[$form]}" . ($sku !== '' ? " $sku" : '') . " #$ref";
    $m->Body = $body;
    foreach ($files as [$tmp, $name, $mime]) {
        $m->addAttachment($tmp, $name, PHPMailer::ENCODING_BASE64, $mime);
    }
    $m->send();
} catch (\Throwable $e) {
    error_log("wyslij.php: wysyłka nieudana, form=$form ref=$ref"); // bez danych osobowych w logu
    fail(502, 'send');
}

/* ---------- potwierdzenie dla klienta: tylko zwrot (data, godzina, numer) ---------- */
// ROBOCZY tekst, do akceptacji właściciela i prawnika. Idzie na adres wpisany w formularzu, więc nie może
// zawierać ŻADNEGO tekstu od nadawcy (inaczej formularzem da się rozsyłać cudze treści).

$confirmed = null;
if ($form === 'zwrot' && ($cfg['confirm_returns'] ?? true)) {
    $pl = $lang === 'pl';
    $copy = ($pl ? "Otrzymaliśmy Twoje zgłoszenie zwrotu.\nData i godzina: " : "We have received your return request.\nDate and time: ")
        . "$when\n" . ($pl ? 'Nr zgłoszenia: ' : 'Reference: ') . "$ref\n\n"
        . ($pl ? 'To nie Twoje zgłoszenie? Napisz na ' : 'Not your request? Write to ') . $cfg['recipient'] . "\n\nSLOY\n";
    try {
        $c = mailer($cfg);
        $c->addAddress($email);
        $c->addReplyTo($cfg['recipient']);
        $c->Subject = ($pl ? 'SLOY: potwierdzenie zgłoszenia zwrotu #' : 'SLOY: return request received #') . $ref;
        $c->Body = $copy;
        $c->send();
        $confirmed = true;
    } catch (\Throwable $e) {
        error_log("wyslij.php: potwierdzenie nieudane, ref=$ref (wyślij ręcznie)");
        $confirmed = false;
    }
}

out(200, array_filter(['ok' => true, 'ref' => $ref, 'when' => $form === 'zwrot' ? $when : null, 'confirmed' => $confirmed], fn($v) => $v !== null));
