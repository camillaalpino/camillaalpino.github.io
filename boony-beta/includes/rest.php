<?php
/* Punti di accesso pubblici. Rispondono solo con numeri ed esiti, mai con dati di altri iscritti. */
defined( 'ABSPATH' ) || exit;

function boony_beta_timbro( $ora = 0 ) {
	$ora = $ora ? $ora : time();
	return $ora . '.' . substr( hash_hmac( 'sha256', 'boony-timbro|' . $ora, wp_salt( 'nonce' ) ), 0, 32 );
}
function boony_beta_risposta( $dati, $stato = 200 ) {
	$r = new WP_REST_Response( $dati, $stato );
	$r->header( 'Cache-Control', 'no-store, no-cache, must-revalidate, private' );
	return $r;
}

add_action( 'rest_api_init', function () {
	$tutti = array( 'permission_callback' => '__return_true' );
	register_rest_route( 'boony/v1', '/posti', $tutti + array(
		'methods'  => 'GET',
		'callback' => function () {
			return boony_beta_risposta( boony_beta_situazione() + array( 'timbro' => boony_beta_timbro() ) );
		},
	) );
	register_rest_route( 'boony/v1', '/iscrizione', $tutti + array( 'methods' => 'POST', 'callback' => 'boony_beta_rest_iscrizione' ) );
	register_rest_route( 'boony/v1', '/evento', $tutti + array(
		'methods'  => 'POST',
		'callback' => function ( $q ) {
			$e = (string) $q->get_param( 'evento' );
			/* iscrizioni, duplicati e beta completa li registra solo il server */
			if ( in_array( $e, array( 'visita', 'click_cta', 'inizio_form', 'click_app' ), true ) && boony_beta_limite( 'evento', 200, 600 ) ) {
				boony_beta_evento( $e, boony_beta_provenienza( $q->get_params() ) );
			}
			return boony_beta_risposta( null, 204 );
		},
	) );
} );

function boony_beta_controlla( $q ) {
	$testo = function ( $k, $max, $righe = false ) use ( $q ) {
		$v = $q->get_param( $k );
		$v = is_scalar( $v ) ? (string) $v : '';
		return trim( mb_substr( $righe ? sanitize_textarea_field( $v ) : sanitize_text_field( $v ), 0, $max ) );
	};
	$si  = function ( $k ) use ( $q ) {
		return in_array( $q->get_param( $k ), array( true, 1, '1', 'on', 'true' ), true );
	};
	$err  = array();
	$ora  = boony_beta_ora();
	/* l’indirizzo si controlla com’è arrivato: ripulirlo prima farebbe passare indirizzi scritti male */
	$mail = $q->get_param( 'email' );
	$mail = is_string( $mail ) ? strtolower( trim( $mail ) ) : '';
	if ( '' === $mail ) {
		$err['email'] = 'Scrivi il tuo indirizzo email.';
	} elseif ( strlen( $mail ) > 190 || ! is_email( $mail ) ) {
		$err['email'] = 'Controlla l’indirizzo: sembra incompleto o scritto male.';
	}
	$d = array( 'email' => $mail, 'nome' => $testo( 'nome', 80 ) );
	foreach ( boony_beta_elenchi() as $k => $voci ) {
		$d[ $k ] = $testo( $k, 20 );
		if ( '' !== $d[ $k ] && ! isset( $voci[ $d[ $k ] ] ) ) {
			$err[ $k ] = 'Scegli una delle risposte proposte.';
		}
	}
	$ev = $testo( 'evitare', 500, true );
	if ( '' !== $ev && ! $si( 'evitare_consenso' ) ) {
		$err['evitare_consenso'] = 'Per salvare questa informazione serve il tuo consenso. In alternativa svuota il campo.';
	}
	$d['evitare']             = '' === $ev ? null : $ev;
	$d['evitare_consenso_il'] = '' === $ev ? null : $ora;
	if ( ! $si( 'privacy' ) ) {
		$err['privacy'] = 'Per iscriverti devi accettare l’informativa privacy.';
	}
	$d['privacy_il']       = $ora;
	$d['privacy_versione'] = boony_beta_opz( 'privacy_versione' );
	$d['marketing']        = $si( 'marketing' ) ? 1 : 0;
	$d['marketing_il']     = $d['marketing'] ? $ora : null;
	return array( $d + boony_beta_provenienza( $q->get_params() ), $err );
}

function boony_beta_rest_iscrizione( $q ) {
	/* campo trappola: chi lo compila è un programma, e riceve una risposta che non gli dice nulla */
	if ( '' !== trim( (string) $q->get_param( 'sito_web' ) ) ) {
		return boony_beta_risposta( array( 'esito' => 'ricevuta' ) );
	}
	$tim = (string) $q->get_param( 'timbro' );
	$ora = (int) strtok( $tim, '.' );
	$eta = time() - $ora;
	if ( ! hash_equals( boony_beta_timbro( $ora ? $ora : 1 ), $tim ) || $eta > DAY_IN_SECONDS || $eta < 2 ) {
		return boony_beta_risposta( array( 'esito' => 'errore', 'messaggio' => 'La pagina è rimasta aperta troppo a lungo. Premi di nuovo il pulsante.', 'timbro' => boony_beta_timbro() ), 409 );
	}
	if ( ! boony_beta_limite( 'iscrizione', (int) apply_filters( 'boony_beta_max_tentativi', 15 ), 600 ) ) {
		return boony_beta_risposta( array( 'esito' => 'errore', 'messaggio' => 'Troppi tentativi da questa connessione. Riprova tra dieci minuti.' ), 429 );
	}
	list( $d, $err ) = boony_beta_controlla( $q );
	if ( $err ) {
		return boony_beta_risposta( array( 'esito' => 'errori', 'errori' => $err ), 422 );
	}
	$r = boony_beta_iscrivi( $d );
	if ( is_wp_error( $r ) ) {
		return boony_beta_risposta( array( 'esito' => 'errore', 'messaggio' => $r->get_error_message() ), $r->get_error_data()['status'] );
	}
	$x = array( 'esito' => $r['esito'], 'posti' => boony_beta_situazione() );
	if ( 'waitlist' === $r['esito'] ) {
		$x['posizione'] = boony_beta_fila( boony_beta_iscritto( $r['id'] ) );
	}
	return boony_beta_risposta( $x );
}
