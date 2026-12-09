<?php
/** Delivery texts in the 7 languages of bleusim.com. The language comes from the buy link (?lang=) and is kept in the order. */

defined('ABSPATH') || exit;

const BLEUSIM_LANGS = ['en', 'fr', 'es', 'de', 'ar', 'pt', 'it'];

function bleusim_t(string $lang, string $key, array $vars = []): string
{
    static $s = null;
    if ($s === null) {
        $s = [
            'en' => [
                'subject' => 'Your BleuSIM eSIM is ready – order #{n}',
                'heading' => 'Your eSIM is ready',
                'intro' => 'Install it before you leave, on Wi-Fi. Your data starts counting when you first connect at your destination.',
                'scan' => 'On another screen? Scan this QR code with your phone: Settings › Mobile service › Add eSIM.',
                'iphone' => 'Install on this iPhone',
                'android' => 'Install on this Android phone',
                'manual' => 'Or enter this activation code manually:',
                'window' => 'You have {days} days after purchase to install it.',
                'help' => 'Questions? Write to contact@bleusim.com.',
                'menu' => 'My eSIMs',
                'online' => 'See your eSIM online',
                'credits_line' => 'BleuSIM credits',
                'none' => 'You have no eSIM yet.',
                'preparing' => 'Your eSIM is being prepared. You will receive it by e-mail within a few minutes.',
                'order' => 'Order #{n}',
            ],
            'fr' => [
                'subject' => 'Votre eSIM BleuSIM est prête – commande n° {n}',
                'heading' => 'Votre eSIM est prête',
                'intro' => 'Installez-la avant de partir, en Wi-Fi. Vos données sont décomptées à partir de la première connexion à destination.',
                'scan' => 'Sur un autre écran ? Scannez ce QR code avec votre téléphone : Réglages › Données cellulaires › Ajouter une eSIM.',
                'iphone' => 'Installer sur cet iPhone',
                'android' => 'Installer sur ce téléphone Android',
                'manual' => 'Ou saisissez ce code d\'activation manuellement :',
                'window' => 'Vous avez {days} jours après l\'achat pour l\'installer.',
                'help' => 'Une question ? Écrivez à contact@bleusim.com.',
                'menu' => 'Mes eSIM',
                'online' => 'Voir votre eSIM en ligne',
                'credits_line' => 'Crédits BleuSIM',
                'none' => 'Vous n\'avez pas encore d\'eSIM.',
                'preparing' => 'Votre eSIM est en préparation. Vous la recevrez par e-mail d\'ici quelques minutes.',
                'order' => 'Commande n° {n}',
            ],
            'es' => [
                'subject' => 'Tu eSIM de BleuSIM está lista – pedido n.º {n}',
                'heading' => 'Tu eSIM está lista',
                'intro' => 'Instálala antes de salir, con Wi-Fi. Los datos empiezan a contar cuando te conectas por primera vez en tu destino.',
                'scan' => '¿En otra pantalla? Escanea este código QR con tu teléfono: Ajustes › Datos móviles › Añadir eSIM.',
                'iphone' => 'Instalar en este iPhone',
                'android' => 'Instalar en este teléfono Android',
                'manual' => 'O introduce este código de activación manualmente:',
                'window' => 'Tienes {days} días desde la compra para instalarla.',
                'help' => '¿Dudas? Escribe a contact@bleusim.com.',
                'menu' => 'Mis eSIM',
                'online' => 'Ver tu eSIM en línea',
                'credits_line' => 'Créditos BleuSIM',
                'none' => 'Todavía no tienes ninguna eSIM.',
                'preparing' => 'Estamos preparando tu eSIM. La recibirás por correo en unos minutos.',
                'order' => 'Pedido n.º {n}',
            ],
            'de' => [
                'subject' => 'Deine BleuSIM-eSIM ist bereit – Bestellung Nr. {n}',
                'heading' => 'Deine eSIM ist bereit',
                'intro' => 'Installiere sie vor der Abreise im WLAN. Dein Datenvolumen zählt ab der ersten Verbindung am Reiseziel.',
                'scan' => 'Auf einem anderen Bildschirm? Scanne diesen QR-Code mit deinem Handy: Einstellungen › Mobilfunk › eSIM hinzufügen.',
                'iphone' => 'Auf diesem iPhone installieren',
                'android' => 'Auf diesem Android-Handy installieren',
                'manual' => 'Oder gib diesen Aktivierungscode manuell ein:',
                'window' => 'Du hast nach dem Kauf {days} Tage Zeit, sie zu installieren.',
                'help' => 'Fragen? Schreib an contact@bleusim.com.',
                'menu' => 'Meine eSIMs',
                'online' => 'Ihre eSIM online ansehen',
                'credits_line' => 'BleuSIM-Guthaben',
                'none' => 'Du hast noch keine eSIM.',
                'preparing' => 'Deine eSIM wird vorbereitet. Du erhältst sie in wenigen Minuten per E-Mail.',
                'order' => 'Bestellung Nr. {n}',
            ],
            'ar' => [
                'subject' => 'شريحة BleuSIM الإلكترونية جاهزة – الطلب رقم {n}',
                'heading' => 'شريحتك الإلكترونية جاهزة',
                'intro' => 'ثبّتها قبل السفر عبر شبكة Wi-Fi. يبدأ احتساب البيانات عند أول اتصال في وجهتك.',
                'scan' => 'على شاشة أخرى؟ امسح رمز QR هذا بهاتفك: الإعدادات › الخدمة الخلوية › إضافة eSIM.',
                'iphone' => 'التثبيت على هذا الآيفون',
                'android' => 'التثبيت على هذا الهاتف (أندرويد)',
                'manual' => 'أو أدخل رمز التفعيل هذا يدويًا:',
                'window' => 'لديك {days} يومًا بعد الشراء لتثبيتها.',
                'help' => 'لديك سؤال؟ راسلنا على contact@bleusim.com.',
                'menu' => 'شرائحي الإلكترونية',
                'online' => 'عرض شريحتك الإلكترونية عبر الإنترنت',
                'credits_line' => 'رصيد BleuSIM',
                'none' => 'لا توجد لديك شريحة إلكترونية بعد.',
                'preparing' => 'جارٍ تجهيز شريحتك الإلكترونية. ستصلك عبر البريد الإلكتروني خلال دقائق.',
                'order' => 'الطلب رقم {n}',
            ],
            'pt' => [
                'subject' => 'O seu eSIM BleuSIM está pronto – encomenda n.º {n}',
                'heading' => 'O seu eSIM está pronto',
                'intro' => 'Instale-o antes de partir, com Wi-Fi. Os dados começam a contar na primeira ligação no destino.',
                'scan' => 'Noutro ecrã? Leia este código QR com o seu telemóvel: Definições › Dados móveis › Adicionar eSIM.',
                'iphone' => 'Instalar neste iPhone',
                'android' => 'Instalar neste telemóvel Android',
                'manual' => 'Ou introduza este código de ativação manualmente:',
                'window' => 'Tem {days} dias após a compra para o instalar.',
                'help' => 'Dúvidas? Escreva para contact@bleusim.com.',
                'menu' => 'Os meus eSIM',
                'online' => 'Ver o seu eSIM online',
                'credits_line' => 'Créditos BleuSIM',
                'none' => 'Ainda não tem nenhum eSIM.',
                'preparing' => 'O seu eSIM está a ser preparado. Vai recebê-lo por e-mail dentro de minutos.',
                'order' => 'Encomenda n.º {n}',
            ],
            'it' => [
                'subject' => 'La tua eSIM BleuSIM è pronta – ordine n. {n}',
                'heading' => 'La tua eSIM è pronta',
                'intro' => 'Installala prima di partire, con il Wi-Fi. I dati iniziano a scalare dalla prima connessione a destinazione.',
                'scan' => 'Su un altro schermo? Inquadra questo QR code con il telefono: Impostazioni › Cellulare › Aggiungi eSIM.',
                'iphone' => 'Installa su questo iPhone',
                'android' => 'Installa su questo telefono Android',
                'manual' => 'Oppure inserisci questo codice di attivazione manualmente:',
                'window' => 'Hai {days} giorni dall\'acquisto per installarla.',
                'help' => 'Domande? Scrivi a contact@bleusim.com.',
                'menu' => 'Le mie eSIM',
                'online' => 'Vedi la tua eSIM online',
                'credits_line' => 'Crediti BleuSIM',
                'none' => 'Non hai ancora nessuna eSIM.',
                'preparing' => 'Stiamo preparando la tua eSIM. La riceverai via e-mail entro pochi minuti.',
                'order' => 'Ordine n. {n}',
            ],
        ];
    }
    $lang = in_array($lang, BLEUSIM_LANGS, true) ? $lang : 'en';
    $text = $s[$lang][$key] ?? $s['en'][$key] ?? $key;
    foreach ($vars as $k => $v) {
        $text = str_replace('{' . $k . '}', (string) $v, $text);
    }
    return $text;
}

/** The order's language, else the site visitor's. */
function bleusim_order_lang(?WC_Order $order): string
{
    $l = $order ? (string) $order->get_meta('_bleusim_lang') : '';
    if ($l === '' && function_exists('WC') && WC()->session) {
        $l = (string) WC()->session->get('bleusim_lang');
    }
    return in_array($l, BLEUSIM_LANGS, true) ? $l : 'en';
}
