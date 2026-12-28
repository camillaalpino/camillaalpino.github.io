<?php
/* Pagina personale raggiungibile solo dai collegamenti nelle email: cancellarsi, eliminare i dati, aprire l’app. */
defined( 'ABSPATH' ) || exit;

add_action( 'template_redirect', function () {
	// phpcs:disable WordPress.Security.NonceVerification -- l’autorizzazione è la firma nel collegamento
	$az = isset( $_GET['boony_beta'] ) && is_string( $_GET['boony_beta'] ) ? $_GET['boony_beta'] : '';
	if ( ! in_array( $az, array( 'gestisci', 'via', 'app' ), true ) ) {
		return;
	}
	$t = isset( $_GET['t'] ) && is_string( $_GET['t'] ) ? sanitize_text_field( wp_unslash( $_GET['t'] ) ) : '';
	$r = boony_beta_da_firma( $t );
	$m = isset( $_SERVER['REQUEST_METHOD'] ) ? $_SERVER['REQUEST_METHOD'] : 'GET';
	nocache_headers();
	header( 'Referrer-Policy: no-referrer' );
	header( 'X-Robots-Tag: noindex, nofollow' );

	if ( 'app' === $az ) {
		if ( $r && 'GET' === $m ) {
			boony_beta_evento( 'click_app', (array) $r );
			if ( in_array( $r->stato, array( 'reserved', 'invited' ), true ) ) {
				boony_beta_cambia_stato( (int) $r->id, 'active' );
			}
		}
		wp_redirect( boony_beta_opz( 'app' ) ); // phpcs:ignore -- indirizzo scelto da chi gestisce il sito
		exit;
	}
	if ( ! $r || 'deleted' === $r->stato ) {
		boony_beta_foglio( 'Questo collegamento non è più valido', '<p>I dati sono già stati eliminati oppure il collegamento è incompleto. Per qualsiasi richiesta scrivi a ' . boony_beta_mailto() . '.</p>', $r ? 200 : 404 );
	}
	$ok = true;
	if ( 'POST' === $m ) {
		$cosa = 'via' === $az ? 'cancella' : ( isset( $_POST['cosa'] ) && is_string( $_POST['cosa'] ) ? $_POST['cosa'] : '' );
		if ( 'cancella' === $cosa ) {
			$ok = boony_beta_cambia_stato( (int) $r->id, 'unsubscribed' );
			if ( ! is_wp_error( $ok ) ) {
				boony_beta_foglio( 'Ti abbiamo cancellato', '<p>Non riceverai più email dalla beta di Boony. Se cambi idea puoi iscriverti di nuovo quando vuoi.</p>' . boony_beta_modulo_elimina( $r, $t ) );
			}
		} elseif ( 'elimina' === $cosa ) {
			$ok = boony_beta_elimina( (int) $r->id );
			if ( ! is_wp_error( $ok ) ) {
				boony_beta_foglio( 'I tuoi dati sono stati eliminati', '<p>Abbiamo eliminato email, nome e risposte. Non ti scriveremo più.</p>' );
			}
		}
	}
	$avviso = is_wp_error( $ok ) ? '<p class="avv">' . esc_html( $ok->get_error_message() ) . '</p>' : '';
	$via    = 'unsubscribed' === $r->stato ? '<p>Sei già cancellato dalla beta.</p>' : '<form method="post" action="' . esc_url( add_query_arg( array( 'boony_beta' => 'gestisci', 't' => $t ), home_url( '/' ) ) ) . '"><p>Lasci il tuo posto e smetti di ricevere le nostre email.</p><button name="cosa" value="cancella">Cancellami dalla beta</button></form>';
	boony_beta_foglio( 'La tua iscrizione a Boony', $avviso . '<p>Iscrizione di <strong>' . esc_html( $r->email ) . '</strong>.</p>' . $via . boony_beta_modulo_elimina( $r, $t ) );
	// phpcs:enable
} );

function boony_beta_mailto() {
	$a = boony_beta_opz( 'assistenza' );
	return '<a href="mailto:' . esc_attr( $a ) . '">' . esc_html( $a ) . '</a>';
}
function boony_beta_modulo_elimina( $r, $t ) {
	return '<form method="post" action="' . esc_url( add_query_arg( array( 'boony_beta' => 'gestisci', 't' => $t ), home_url( '/' ) ) ) . '"><p>Vuoi anche eliminare i dati che ci hai lasciato? È definitivo.</p><button class="due" name="cosa" value="elimina">Elimina i miei dati</button></form>';
}
function boony_beta_foglio( $titolo, $html, $stato = 200 ) {
	status_header( $stato );
	header( 'Content-Type: text/html; charset=utf-8' );
	echo '<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' . esc_html( $titolo ) . '</title><style>body{margin:0;background:#f8f7ee;color:#15261c;font:17px/1.5 Figtree,system-ui,sans-serif}main{max-width:560px;margin:0 auto;padding:48px 20px}.l{color:#1b6b3e;font:700 34px/1 Outfit,system-ui,sans-serif;letter-spacing:-.04em}h1{font:600 34px/1.1 Outfit,system-ui,sans-serif;margin:32px 0 16px}form{background:#fff;border-radius:24px;padding:20px 22px 24px;margin-top:16px}form p{margin:0 0 14px}button{min-height:54px;width:100%;border:0;border-radius:16px;background:#1b6b3e;color:#fff;font:600 17px/1 Outfit,system-ui,sans-serif;cursor:pointer}.due{background:#fff;color:#b0381c;box-shadow:inset 0 0 0 2px #b0381c}a{color:#1b6b3e}.avv{color:#b0381c;font-weight:600}</style></head><body><main><div class="l">boony</div><h1>' . esc_html( $titolo ) . '</h1>' . $html . '</main></body></html>'; // phpcs:ignore -- pezzi già ripuliti
	exit;
}
