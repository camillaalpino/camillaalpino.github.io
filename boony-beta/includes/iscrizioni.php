<?php
/* Posti, iscrizioni e passaggi di stato. Tutto ciò che assegna o libera un posto passa dal blocco. */
defined( 'ABSPATH' ) || exit;

function boony_beta_blocco( $fn ) {
	global $wpdb;
	$nome = 'boony_' . substr( md5( DB_NAME . $wpdb->prefix ), 0, 20 );
	if ( '1' !== (string) $wpdb->get_var( $wpdb->prepare( 'SELECT GET_LOCK(%s, 8)', $nome ) ) ) {
		return new WP_Error( 'occupato', 'In questo momento ci sono molte richieste. Riprova tra qualche secondo.', array( 'status' => 503 ) );
	}
	try {
		return $fn();
	} finally {
		$wpdb->query( $wpdb->prepare( 'SELECT RELEASE_LOCK(%s)', $nome ) );
	}
}

function boony_beta_occupati() {
	global $wpdb;
	return (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . boony_beta_tab( 'iscritti' ) . " WHERE stato IN ('" . implode( "','", BOONY_BETA_OCCUPA ) . "')" );
}
function boony_beta_in_attesa() {
	global $wpdb;
	return (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . boony_beta_tab( 'iscritti' ) . " WHERE stato = 'waitlist'" );
}
function boony_beta_rimasti() {
	return max( 0, (int) boony_beta_opz( 'capacita' ) - boony_beta_occupati() );
}
/* ciò che può vedere chiunque: solo numeri */
function boony_beta_situazione() {
	$r = boony_beta_rimasti();
	return array(
		'capacita' => (int) boony_beta_opz( 'capacita' ),
		'rimasti'  => $r,
		'completa' => 0 === $r,
		'ultimi'   => $r > 0 && $r < 20,
	);
}

function boony_beta_iscritto( $id ) {
	global $wpdb;
	return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . boony_beta_tab( 'iscritti' ) . ' WHERE id = %d', $id ) );
}
/* posto in fila adesso: chi è entrato prima e sta ancora aspettando, più uno */
function boony_beta_fila( $r ) {
	global $wpdb;
	if ( ! $r || 'waitlist' !== $r->stato ) {
		return null;
	}
	return 1 + (int) $wpdb->get_var( $wpdb->prepare( 'SELECT COUNT(*) FROM ' . boony_beta_tab( 'iscritti' ) . " WHERE stato = 'waitlist' AND posizione < %d", $r->posizione ) );
}
function boony_beta_prossima_posizione() {
	global $wpdb;
	return 1 + (int) $wpdb->get_var( 'SELECT MAX(posizione) FROM ' . boony_beta_tab( 'iscritti' ) );
}

/* $d: valori già controllati. Restituisce array( esito, iscritto ) oppure WP_Error. */
function boony_beta_iscrivi( $d ) {
	$r = boony_beta_blocco( function () use ( $d ) {
		global $wpdb;
		$t = boony_beta_tab( 'iscritti' );
		$c = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $t WHERE email = %s", $d['email'] ) );
		if ( $c && 'unsubscribed' !== $c->stato ) {
			return array( 'esito' => 'duplicata' );
		}
		$dentro         = boony_beta_rimasti() > 0;
		$d['stato']     = $dentro ? 'reserved' : 'waitlist';
		$d['posizione'] = $dentro ? null : boony_beta_prossima_posizione();
		$d['creato']    = boony_beta_ora();
		$d['aggiornato'] = $d['creato'];
		$d['invitato_il'] = null;
		$d['attivo_il']   = null;
		/* chi si era cancellato e torna riparte da un’iscrizione nuova */
		$ok = $c ? $wpdb->update( $t, $d, array( 'id' => $c->id ) ) : $wpdb->insert( $t, $d );
		if ( false === $ok ) {
			return new WP_Error( 'salvataggio', 'Non siamo riusciti a salvare l’iscrizione. Riprova tra poco.', array( 'status' => 500 ) );
		}
		return array(
			'esito'    => $d['stato'],
			'id'       => $c ? (int) $c->id : (int) $wpdb->insert_id,
			'completa' => $dentro && 0 === boony_beta_rimasti(),
		);
	} );
	if ( is_wp_error( $r ) ) {
		return $r;
	}
	if ( 'duplicata' === $r['esito'] ) {
		boony_beta_evento( 'duplicata', $d );
		return $r;
	}
	boony_beta_evento( 'iscrizione', $d );
	if ( $r['completa'] ) {
		boony_beta_evento( 'completa', $d );
	}
	boony_beta_invia( $r['id'], 'reserved' === $r['esito'] ? 'conferma' : 'attesa' );
	return $r;
}

/* Se ci sono posti liberi e gente in fila, i primi entrano. Va chiamata dentro il blocco. */
function boony_beta_promuovi() {
	global $wpdb;
	$n = boony_beta_rimasti();
	if ( ! $n ) {
		return 0;
	}
	$t   = boony_beta_tab( 'iscritti' );
	$ids = $wpdb->get_col( $wpdb->prepare( "SELECT id FROM $t WHERE stato = 'waitlist' ORDER BY posizione LIMIT %d", $n ) );
	foreach ( $ids as $id ) {
		$wpdb->update( $t, array( 'stato' => 'reserved', 'posizione' => null, 'aggiornato' => boony_beta_ora() ), array( 'id' => $id ) );
		boony_beta_accoda( $id, 'promosso' );
	}
	return count( $ids );
}

function boony_beta_capacita( $n ) {
	return boony_beta_blocco( function () use ( $n ) {
		$o             = wp_parse_args( (array) get_option( 'boony_beta', array() ), boony_beta_predefinite() );
		$o['capacita'] = max( 0, min( 1000000, (int) $n ) );
		update_option( 'boony_beta', $o );
		return boony_beta_promuovi();
	} );
}

function boony_beta_cambia_stato( $id, $nuovo ) {
	if ( 'deleted' === $nuovo ) {
		return boony_beta_elimina( $id );
	}
	if ( ! array_key_exists( $nuovo, boony_beta_stati() ) ) {
		return new WP_Error( 'stato', 'Stato non valido.' );
	}
	return boony_beta_blocco( function () use ( $id, $nuovo ) {
		global $wpdb;
		$r = boony_beta_iscritto( $id );
		if ( ! $r || 'deleted' === $r->stato ) {
			return new WP_Error( 'assente', 'Iscritto non trovato o già eliminato.' );
		}
		if ( $r->stato === $nuovo ) {
			return true;
		}
		$occupava = in_array( $r->stato, BOONY_BETA_OCCUPA, true );
		if ( in_array( $nuovo, BOONY_BETA_OCCUPA, true ) && ! $occupava && ! boony_beta_rimasti() ) {
			return new WP_Error( 'pieno', 'Non ci sono posti liberi: aumenta prima la capacità della beta.' );
		}
		$d = array( 'stato' => $nuovo, 'aggiornato' => boony_beta_ora(), 'posizione' => 'waitlist' === $nuovo ? boony_beta_prossima_posizione() : null );
		if ( 'invited' === $nuovo ) {
			$d['invitato_il'] = boony_beta_ora();
		}
		if ( 'active' === $nuovo ) {
			$d['attivo_il'] = boony_beta_ora();
		}
		if ( 'unsubscribed' === $nuovo ) {
			$d['marketing'] = 0;
		}
		$wpdb->update( boony_beta_tab( 'iscritti' ), $d, array( 'id' => $id ) );
		/* il posto lasciato va al primo della fila, non a chi è appena stato spostato in attesa */
		if ( $occupava && 'unsubscribed' === $nuovo ) {
			boony_beta_promuovi();
		}
		return true;
	} );
}

/* Cancella i dati personali e lascia una riga vuota, utile solo per i conteggi. */
function boony_beta_elimina( $id ) {
	return boony_beta_blocco( function () use ( $id ) {
		global $wpdb;
		$r = boony_beta_iscritto( $id );
		if ( ! $r ) {
			return new WP_Error( 'assente', 'Iscritto non trovato.' );
		}
		$wpdb->update( boony_beta_tab( 'iscritti' ), array(
			'email' => null, 'nome' => '', 'persone' => '', 'spesa' => '', 'problema' => '', 'evitare' => null, 'evitare_consenso_il' => null,
			'stato' => 'deleted', 'posizione' => null, 'privacy_il' => null, 'privacy_versione' => '', 'marketing' => 0, 'marketing_il' => null,
			'referrer' => '', 'utm_source' => '', 'utm_medium' => '', 'utm_campaign' => '', 'utm_content' => '', 'utm_term' => '', 'fonte' => '',
			'invitato_il' => null, 'attivo_il' => null, 'aggiornato' => boony_beta_ora(),
		), array( 'id' => $id ) );
		$wpdb->delete( boony_beta_tab( 'email' ), array( 'iscritto' => $id ) );
		boony_beta_promuovi();
		return true;
	} );
}
