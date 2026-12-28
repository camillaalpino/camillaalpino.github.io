<?php
/* Email: ogni tentativo è registrato con il suo esito. Un invio fallito non tocca mai l’iscrizione. */
defined( 'ABSPATH' ) || exit;

/* collegamenti personali: firmati, senza niente da salvare nel database */
function boony_beta_firma( $id ) {
	return $id . '.' . substr( hash_hmac( 'sha256', 'boony-beta|' . $id, wp_salt( 'secure_auth' ) ), 0, 40 );
}
function boony_beta_da_firma( $t ) {
	$id = (int) strtok( (string) $t, '.' );
	return $id && hash_equals( boony_beta_firma( $id ), (string) $t ) ? boony_beta_iscritto( $id ) : null;
}
function boony_beta_link( $azione, $id ) {
	return add_query_arg( array( 'boony_beta' => $azione, 't' => boony_beta_firma( $id ) ), home_url( '/' ) );
}

const BOONY_BETA_TIPI = array( 'conferma' => 'Conferma iscrizione', 'attesa' => 'Lista d’attesa', 'promosso' => 'Posto liberato', 'invito' => 'Invito alla beta' );

function boony_beta_testo_email( $r, $tipo ) {
	$b    = boony_beta_opz( 'landing' );
	$ciao = $r->nome ? 'Ciao ' . $r->nome . ',' : 'Ciao,';
	switch ( $tipo ) {
		case 'attesa':
			return array( 'Sei in lista d’attesa per la beta di Boony', 'Sei in lista d’attesa.', array( $ciao, 'la prima beta è completa, ma la tua iscrizione è salvata: sei al numero ' . boony_beta_fila( $r ) . ' della lista d’attesa. Ti avviseremo appena si libera un posto.' ), 'Torna su Boony', $b );
		case 'promosso':
			return array( 'Si è liberato un posto nella beta di Boony', 'Sei dentro. Il tuo posto beta è riservato.', array( $ciao, 'si è liberato un posto e ora è tuo. Riceverai presto un’altra email con l’accesso a Boony.' ), 'Torna su Boony', $b );
		case 'invito':
			return array( 'Il tuo invito alla beta di Boony', 'Boony è pronto. Organizza la tua prima settimana.', array( $ciao, 'il tuo accesso alla beta è aperto. Rispondi a cinque domande e avrai menù, ricette e lista della spesa per sette giorni. Boony si usa dal browser del telefono, senza creare un account.', 'Quando l’hai provato, rispondi a questa email e raccontaci com’è andata: ci serve per migliorarlo.' ), 'Apri Boony', boony_beta_link( 'app', $r->id ) );
	}
	return array( 'Sei nella beta di Boony', 'Sei dentro. Il tuo posto beta è riservato.', array( $ciao, 'grazie per esserti iscritto alla beta gratuita di Boony. Ecco cosa succede adesso: ti scriveremo con l’accesso all’app, la proverai con calma e poi ti chiederemo cosa ne pensi.' ), 'Torna su Boony', $b );
}

function boony_beta_corpo_email( $r, $tipo ) {
	list( , $titolo, $par, $bottone, $url ) = boony_beta_testo_email( $r, $tipo );
	$el  = boony_beta_elenchi();
	$rie = array( 'Email' => $r->email, 'Stato' => boony_beta_stati()[ $r->stato ] );
	foreach ( array( 'persone' => 'Persone', 'spesa' => 'Spesa settimanale', 'problema' => 'Problema principale' ) as $k => $n ) {
		if ( isset( $el[ $k ][ $r->$k ] ) ) {
			$rie[ $n ] = $el[ $k ][ $r->$k ];
		}
	}
	/* allergie e intolleranze non si scrivono nell’email: sono dati delicati */
	$h = '';
	foreach ( $par as $p ) {
		$h .= '<p style="margin:0 0 16px">' . esc_html( $p ) . '</p>';
	}
	$righe = '';
	foreach ( $rie as $n => $v ) {
		$righe .= '<tr><td style="padding:6px 16px 6px 0;color:#576559">' . esc_html( $n ) . '</td><td style="padding:6px 0;font-weight:bold">' . esc_html( $v ) . '</td></tr>';
	}
	$as  = boony_beta_opz( 'assistenza' );
	$pr  = boony_beta_privacy_url();
	$via = boony_beta_link( 'gestisci', $r->id );
	return '<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;background:#f8f7ee;color:#15261c;font:17px/1.5 Figtree,Helvetica,Arial,sans-serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">'
		. '<tr><td style="background:#143c27;border-radius:24px 24px 0 0;padding:30px 28px"><div style="color:#d6ea87;font-size:28px;font-weight:bold">boony</div><h1 style="margin:22px 0 0;color:#fff;font-size:28px;line-height:1.15">' . esc_html( $titolo ) . '</h1></td></tr>'
		. '<tr><td style="background:#fff;border-radius:0 0 24px 24px;padding:28px">' . $h
		. '<p style="margin:24px 0"><a href="' . esc_url( $url ) . '" style="display:inline-block;background:#1b6b3e;color:#fff;text-decoration:none;font-weight:bold;padding:16px 26px;border-radius:14px">' . esc_html( $bottone ) . '</a></p>'
		. '<h2 style="font-size:18px;margin:28px 0 6px">Riepilogo</h2><table role="presentation" cellpadding="0" cellspacing="0" style="font-size:16px">' . $righe . '</table>'
		. '<p style="margin:24px 0 0">Ti serve aiuto? Scrivi a <a href="mailto:' . esc_attr( $as ) . '" style="color:#1b6b3e">' . esc_html( $as ) . '</a>.</p></td></tr>'
		. '<tr><td style="padding:20px 28px;color:#576559;font-size:14px">Ricevi questa email perché ti sei iscritto alla beta di Boony. Non vuoi più partecipare? <a href="' . esc_url( $via ) . '" style="color:#1b6b3e">Cancellati o elimina i tuoi dati</a>.' . ( $pr ? ' <a href="' . esc_url( $pr ) . '" style="color:#1b6b3e">Privacy Policy</a>.' : '' ) . '</td></tr></table></td></tr></table></body></html>';
}

/* invio immediato, con esito registrato */
function boony_beta_invia( $id, $tipo, $riga = 0 ) {
	global $wpdb;
	$t = boony_beta_tab( 'email' );
	$r = boony_beta_iscritto( $id );
	if ( ! $r || ! $r->email ) {
		return false;
	}
	if ( ! $riga ) {
		$wpdb->insert( $t, array( 'iscritto' => $id, 'tipo' => $tipo, 'esito' => 'coda', 'creato' => boony_beta_ora() ) );
		$riga = (int) $wpdb->insert_id;
	}
	$errore = '';
	$ascolta = function ( $e ) use ( &$errore ) {
		$errore = $e->get_error_message();
	};
	$nome = function () {
		return boony_beta_opz( 'mittente' );
	};
	add_action( 'wp_mail_failed', $ascolta );
	add_filter( 'wp_mail_from_name', $nome );
	try {
		$ok = wp_mail( $r->email, boony_beta_testo_email( $r, $tipo )[0], boony_beta_corpo_email( $r, $tipo ), array(
			'Content-Type: text/html; charset=UTF-8',
			'Reply-To: ' . boony_beta_opz( 'assistenza' ),
			'List-Unsubscribe: <' . boony_beta_link( 'via', $id ) . '>',
			'List-Unsubscribe-Post: List-Unsubscribe=One-Click',
		) );
	} catch ( \Throwable $e ) {
		$ok     = false;
		$errore = $e->getMessage();
	}
	remove_action( 'wp_mail_failed', $ascolta );
	remove_filter( 'wp_mail_from_name', $nome );
	$wpdb->update( $t, array( 'esito' => $ok ? 'inviata' : 'errore', 'errore' => $ok ? '' : mb_substr( $errore ? $errore : 'Il server non ha accettato l’email.', 0, 255 ) ), array( 'id' => $riga ) );
	return $ok;
}

/* invii numerosi: in coda, a gruppi, senza bloccare il pannello */
function boony_beta_accoda( $id, $tipo ) {
	global $wpdb;
	$wpdb->insert( boony_beta_tab( 'email' ), array( 'iscritto' => $id, 'tipo' => $tipo, 'esito' => 'coda', 'creato' => boony_beta_ora() ) );
	if ( ! wp_next_scheduled( 'boony_beta_coda' ) ) {
		wp_schedule_single_event( time(), 'boony_beta_coda' );
	}
}
add_action( 'boony_beta_coda', function () {
	global $wpdb;
	$t = boony_beta_tab( 'email' );
	foreach ( $wpdb->get_results( "SELECT * FROM $t WHERE esito = 'coda' ORDER BY id LIMIT 20" ) as $e ) {
		/* la riga si prende una volta sola, anche se la coda parte due volte */
		if ( $wpdb->query( $wpdb->prepare( "UPDATE $t SET esito = 'invio' WHERE id = %d AND esito = 'coda'", $e->id ) ) ) {
			boony_beta_invia( (int) $e->iscritto, $e->tipo, (int) $e->id );
		}
	}
	if ( $wpdb->get_var( "SELECT COUNT(*) FROM $t WHERE esito = 'coda'" ) ) {
		wp_schedule_single_event( time() + 60, 'boony_beta_coda' );
	}
} );

/* invito: lo stato cambia solo se l’email è partita */
function boony_beta_invita( $id ) {
	$r = boony_beta_iscritto( $id );
	if ( ! $r || ! in_array( $r->stato, array( 'reserved', 'waitlist', 'invited', 'active' ), true ) ) {
		return new WP_Error( 'invito', 'Questa persona non può ricevere l’invito.' );
	}
	if ( 'waitlist' === $r->stato ) {
		$x = boony_beta_cambia_stato( $id, 'reserved' );
		if ( is_wp_error( $x ) ) {
			return $x;
		}
	}
	if ( ! boony_beta_invia( $id, 'invito' ) ) {
		return new WP_Error( 'email', 'L’invito non è partito: controlla gli errori nella scheda Email.' );
	}
	return 'active' === $r->stato ? true : boony_beta_cambia_stato( $id, 'invited' );
}
