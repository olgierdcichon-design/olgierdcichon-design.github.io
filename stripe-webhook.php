<?php
/**
 * Webhook Stripe dla Payment Linków SLOY (6.12.2026).
 *
 * Po każdej opłaconej sesji z Payment Linka (checkout.session.completed):
 *  1. liczba sztuk: link z kilkoma sztukami ma w metadanych "sztuk" = ile zostało (ustawia stworz_linki.py);
 *     skrypt odejmuje kupioną liczbę: 0 -> link wyłączony, 1 -> 1 sztuka bez wyboru, 2+ -> wybór 1..zostało.
 *     Linki jednosztukowe zamyka sam Stripe (limit 1 płatności).
 *  2. mail SLOY do klienta (TEKST DO AKCEPTACJI WŁAŚCICIELA) + kopia zamówienia na hello@sloy.pl.
 *     Mail nie jest warunkiem płatności: gdy SMTP zawiedzie, klient ma potwierdzenie Stripe i stronę „Dziękujemy”.
 *
 * Konfiguracja: sloy-config.php NAD public_html (ten sam co formularzy). Dochodzą 2 pola, wpisuje właściciel:
 *   'stripe_key'            => 'rk_live_...'  klucz ograniczony: Payment Links = zapis, Checkout Sessions = odczyt
 *   'stripe_webhook_secret' => 'whsec_...'    Stripe → Programiści → Webhooki → endpoint https://sloy.pl/stripe-webhook.php
 */
declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;

function done(int $status, string $msg): never
{
    http_response_code($status);
    header('Content-Type: text/plain; charset=utf-8');
    echo $msg;
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') done(405, 'POST only');

$cfgFile = dirname((string) $_SERVER['DOCUMENT_ROOT']) . '/sloy-config.php';
$cfg = is_file($cfgFile) ? require $cfgFile : [];
if (!is_array($cfg)) done(500, 'config');
$cfg += ['phpmailer_dir' => __DIR__ . '/sloy-lib/phpmailer/src', 'data_dir' => dirname($cfgFile) . '/sloy-dane'];
foreach (['stripe_key', 'stripe_webhook_secret'] as $k) {
    if (empty($cfg[$k]) || str_contains((string) $cfg[$k], 'UZUPELNIJ')) { error_log("stripe-webhook: brak $k"); done(500, 'config'); }
}

/* ---------- 1. podpis Stripe (HMAC SHA-256 z "t.payload", tolerancja 5 min) ---------- */
$payload = (string) file_get_contents('php://input');
$t = null; $v1 = [];
foreach (explode(',', (string) ($_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '')) as $part) {
    [$k, $v] = array_pad(explode('=', trim($part), 2), 2, '');
    if ($k === 't') $t = $v;
    if ($k === 'v1') $v1[] = $v;
}
if (!$t || !ctype_digit($t) || abs(time() - (int) $t) > 300) done(400, 'timestamp');
$expected = hash_hmac('sha256', $t . '.' . $payload, (string) $cfg['stripe_webhook_secret']);
$ok = false;
foreach ($v1 as $s) $ok = $ok || hash_equals($expected, $s);
if (!$ok) done(400, 'signature');

$event = json_decode($payload, true);
if (!is_array($event) || ($event['type'] ?? '') !== 'checkout.session.completed') done(200, 'ignored');
$sessionId = (string) ($event['data']['object']['id'] ?? '');
$linkId = (string) ($event['data']['object']['payment_link'] ?? '');
if ($sessionId === '' || $linkId === '' || ($event['data']['object']['payment_status'] ?? '') !== 'paid') done(200, 'not a paid link session');

function stripe(array $cfg, string $method, string $path, array $data = []): array
{
    $ch = curl_init('https://api.stripe.com/v1' . $path . ($method === 'GET' && $data ? '?' . http_build_query($data) : ''));
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $cfg['stripe_key'], 'Stripe-Version: 2024-06-20'],
    ]);
    if ($method === 'POST') {
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($data));
    }
    $body = (string) curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    $json = json_decode($body, true) ?: [];
    if ($code >= 300 || $code === 0) {
        error_log('stripe-webhook: ' . $method . ' ' . $path . ' ' . $code . ' ' . ($json['error']['message'] ?? ''));
        done(500, 'stripe api');  // Stripe ponowi zdarzenie
    }
    return $json;
}

/* ---------- 2. jedno zdarzenie = jedno odjęcie i jeden mail (Stripe może je powtórzyć) ---------- */
if (!is_dir($cfg['data_dir']) && !mkdir($cfg['data_dir'], 0700, true) && !is_dir($cfg['data_dir'])) done(500, 'data_dir');
$fh = fopen($cfg['data_dir'] . '/stripe-zdarzenia.json', 'c+');
if (!$fh || !flock($fh, LOCK_EX)) done(500, 'lock');
$seen = json_decode((string) stream_get_contents($fh), true) ?: [];
$eventId = (string) ($event['id'] ?? '');
if (isset($seen[$eventId])) { flock($fh, LOCK_UN); done(200, 'already done'); }

$s = stripe($cfg, 'GET', '/checkout/sessions/' . rawurlencode($sessionId),
    ['expand' => ['line_items', 'shipping_cost.shipping_rate']]);
$bought = 0; $items = [];
foreach ($s['line_items']['data'] ?? [] as $li) {
    $bought += (int) ($li['quantity'] ?? 0);
    $items[] = [(string) ($li['description'] ?? ''), (int) ($li['quantity'] ?? 1), (int) ($li['amount_total'] ?? 0)];
}

/* ---------- 3. liczba sztuk ---------- */
$link = stripe($cfg, 'GET', '/payment_links/' . rawurlencode($linkId));
$left = (string) ($link['metadata']['sztuk'] ?? '');
$stock = '';
if ($left !== '' && ctype_digit($left)) {
    $new = max(0, (int) $left - max(1, $bought));
    if ($new === 0) {
        stripe($cfg, 'POST', '/payment_links/' . rawurlencode($linkId), ['active' => 'false', 'metadata' => ['sztuk' => '0']]);
    } else {
        $lis = stripe($cfg, 'GET', '/payment_links/' . rawurlencode($linkId) . '/line_items', ['limit' => 1]);
        $line = ['id' => (string) ($lis['data'][0]['id'] ?? ''), 'quantity' => 1, 'adjustable_quantity' => $new > 1
            ? ['enabled' => 'true', 'minimum' => 1, 'maximum' => $new]
            : ['enabled' => 'false']];
        stripe($cfg, 'POST', '/payment_links/' . rawurlencode($linkId), ['line_items' => [$line], 'metadata' => ['sztuk' => (string) $new]]);
    }
    $stock = "Zostało sztuk: $new (było $left)";
}

$seen[$eventId] = time();
$seen = array_filter($seen, fn($ts) => $ts > time() - 30 * 86400);
ftruncate($fh, 0); rewind($fh);
fwrite($fh, (string) json_encode($seen));
flock($fh, LOCK_UN);

/* ---------- 4. maile (błąd maila nie cofa niczego, tylko log) ---------- */
$zl = fn(int $gr) => number_format($gr / 100, 2, ',', "\u{00A0}") . "\u{00A0}zł";
$cust = $s['customer_details'] ?? [];
$email = (string) ($cust['email'] ?? '');
$imie = trim(explode(' ', trim((string) ($cust['name'] ?? '')))[0] ?? '');
$rate = (string) ($s['shipping_cost']['shipping_rate']['display_name'] ?? '');
$shipGr = (int) ($s['shipping_cost']['amount_total'] ?? 0);
$krakow = str_starts_with($rate, 'Kraków');
$nazwa = $items[0][0] ?? 'przedmiot';
$sku = (string) ($link['metadata']['sku'] ?? '');

$lista = '';
foreach ($items as [$n, $q, $gr]) $lista .= "– $n" . ($q > 1 ? " × $q" : '') . ': ' . $zl($gr) . "\n";
if ($rate !== '') $lista .= "– Dostawa: $rate: " . $zl($shipGr) . "\n";
$lista .= 'Razem: ' . $zl((int) ($s['amount_total'] ?? 0)) . "\n";

// ROBOCZY TEKST, czeka na akceptację właściciela (6.12)
$body = "Dzień dobry" . ($imie !== '' ? ", $imie" : '') . "!\n\n"
    . "Dziękujemy za zakup w SLOY. Płatność dotarła, a $nazwa szykuje się do przeprowadzki.\n\n"
    . "Zamówienie:\n$lista\n"
    . "Co dalej:\n"
    . ($krakow ? "1. Odezwiemy się średnio do 24 godzin, żeby umówić odbiór albo dowóz w Krakowie.\n"
               . "2. Dzień i godzinę ustalimy tak, żeby pasowały obu stronom.\n"
               : "1. Wysyłamy w ciągu 2–7 dni roboczych od zaksięgowania wpłaty.\n"
               . "2. Gdy paczka wyjdzie, wyślemy mail z numerem przesyłki. O odbiorze powiadomi InPost.\n")
    . "3. Fakturę VAT marża prześlemy mailem.\n\n"
    . "Przedmiot można zwrócić w ciągu 14 dni od otrzymania. W załącznikach są karta produktu, regulamin i formularze odstąpienia od umowy oraz reklamacji. Zwrot zgłosisz też na https://sloy.pl/zwroty/\n\n"
    . "Pytania? Wystarczy odpowiedzieć na tę wiadomość.\n\n"
    . "Do usłyszenia!\nOlgierd i SLOY\nhello@sloy.pl · sloy.pl\n";

$smtpOk = true;
foreach (['smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass', 'recipient'] as $k) $smtpOk = $smtpOk && !empty($cfg[$k]);
foreach (['Exception', 'PHPMailer', 'SMTP'] as $class) {
    $p = rtrim((string) $cfg['phpmailer_dir'], '/') . "/$class.php";
    if (is_file($p)) require_once $p; else $smtpOk = false;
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
    $m->setFrom($cfg['smtp_user'], 'SLOY');
    $m->isHTML(false);
    return $m;
}

if ($smtpOk) {
    if (filter_var($email, FILTER_VALIDATE_EMAIL)) {
        try {
            $m = mailer($cfg);
            $m->addAddress($email);
            $m->addReplyTo($cfg['recipient']);
            $m->addBCC($cfg['recipient']); // 15.12: ukryta kopia dla właściciela, żeby widział, co dostaje klient
            $m->Subject = 'SLOY: dziękujemy za zakup';
            $m->Body = $body;
            // trwały nośnik (ustawa o prawach konsumenta): regulamin + wzory formularzy, PDF z build (dokumenty/)
            foreach (['SLOY-regulamin.pdf', 'SLOY-odstapienie-i-reklamacje.pdf'] as $pdf) {
                if (is_file(__DIR__ . "/dokumenty/$pdf")) $m->addAttachment(__DIR__ . "/dokumenty/$pdf", $pdf);
                else error_log("stripe-webhook: brak załącznika $pdf");
            }
            // 6.12: karta produktu w chwili zakupu (build: prototypy/stripe/karty_pdf.py)
            $karta = preg_replace('/[^A-Z0-9-]/', '', $sku);
            if ($karta !== '' && is_file(__DIR__ . "/dokumenty/karty/$karta.pdf")) {
                $m->addAttachment(__DIR__ . "/dokumenty/karty/$karta.pdf", "SLOY-karta-produktu-$karta.pdf");
            }
            $m->send();
        } catch (\Throwable $e) {
            error_log("stripe-webhook: mail do klienta nieudany, sesja $sessionId (wyślij ręcznie)");
        }
    }
    // kopia dla SLOY: dane do wysyłki w jednym miejscu
    $addr = $s['shipping_details']['address'] ?? ($cust['address'] ?? []);
    $firma = '';
    foreach ($cust['tax_ids'] ?? [] as $tid) $firma .= ($tid['value'] ?? '') . ' ';
    $internal = "Nowe zamówienie przez Stripe\n\nSKU: $sku\n$lista\n"
        . ($stock !== '' ? "$stock\n\n" : "\n")
        . 'Klient: ' . ($s['shipping_details']['name'] ?? ($cust['name'] ?? '')) . "\n"
        . "E-mail: $email\nTelefon: " . ($cust['phone'] ?? '') . "\n"
        . 'Adres: ' . trim(($addr['line1'] ?? '') . ' ' . ($addr['line2'] ?? '') . ', ' . ($addr['postal_code'] ?? '') . ' ' . ($addr['city'] ?? '')) . "\n"
        . ($firma !== '' ? 'Firma: ' . ($cust['business_name'] ?? $cust['name'] ?? '') . ", NIP: $firma\n" : '')
        . "\nSesja Stripe: $sessionId\n";
    try {
        $m = mailer($cfg);
        $m->addAddress($cfg['recipient']);
        if (filter_var($email, FILTER_VALIDATE_EMAIL)) $m->addReplyTo($email);
        $m->Subject = '[sloy.pl] Zamówienie Stripe ' . preg_replace('/[^A-Z0-9-]/', '', $sku);
        $m->Body = $internal;
        $m->send();
    } catch (\Throwable $e) {
        error_log("stripe-webhook: kopia zamówienia nieudana, sesja $sessionId");
    }
}

done(200, 'ok' . ($stock !== '' ? " $left -> " . ($new ?? '') : ''));
