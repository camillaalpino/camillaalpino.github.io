<?php
/* Pannello di gestione, dentro la bacheca di WordPress: serve il login da amministratore. */
defined( 'ABSPATH' ) || exit;

const BOONY_BETA_PERMESSO = 'manage_options';

add_action( 'admin_menu', function () {
	add_menu_page( 'Boony Beta', 'Boony Beta', BOONY_BETA_PERMESSO, 'boony-beta', 'boony_beta_pannello', 'dashicons-carrot', 26 );
} );
add_action( 'admin_enqueue_scripts', function ( $h ) {
	if ( 'toplevel_page_boony-beta' === $h ) {
		wp_enqueue_style( 'boony-beta-admin', plugins_url( 'assets/admin.css', BOONY_BETA_FILE ), array(), BOONY_BETA_VERSIONE );
	}
} );
function boony_beta_url( $a = array() ) {
	return add_query_arg( $a + array( 'page' => 'boony-beta' ), admin_url( 'admin.php' ) );
}

/* ---------- filtri ---------- */
function boony_beta_filtri() {
	$f = array();
	foreach ( array( 'q', 'stato', 'fonte', 'problema', 'campagna', 'dal', 'al' ) as $k ) {
		$f[ $k ] = isset( $_GET[ $k ] ) && is_string( $_GET[ $k ] ) ? sanitize_text_field( wp_unslash( $_GET[ $k ] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification -- sola lettura
	}
	return $f;
}
function boony_beta_dove( $f ) {
	global $wpdb;
	$w = array( '1=1' );
	if ( '' !== $f['q'] ) {
		$x   = '%' . $wpdb->esc_like( $f['q'] ) . '%';
		$w[] = $wpdb->prepare( '(email LIKE %s OR nome LIKE %s)', $x, $x );
	}
	foreach ( array( 'stato' => 'stato', 'fonte' => 'fonte', 'problema' => 'problema', 'campagna' => 'utm_campaign' ) as $k => $col ) {
		if ( '' !== $f[ $k ] ) {
			$w[] = $wpdb->prepare( "$col = %s", $f[ $k ] ); // phpcs:ignore
		}
	}
	foreach ( array( 'dal' => array( '>=', ' 00:00:00' ), 'al' => array( '<=', ' 23:59:59' ) ) as $k => $x ) {
		if ( preg_match( '/^\d{4}-\d\d-\d\d$/', $f[ $k ] ) ) {
			$w[] = $wpdb->prepare( "creato {$x[0]} %s", get_gmt_from_date( $f[ $k ] . $x[1] ) ); // phpcs:ignore
		}
	}
	return implode( ' AND ', $w );
}

/* ---------- azioni ---------- */
function boony_beta_azione( $nome, $fn ) {
	add_action( 'admin_post_boony_beta_' . $nome, function () use ( $nome, $fn ) {
		if ( ! current_user_can( BOONY_BETA_PERMESSO ) ) {
			wp_die( 'Non hai i permessi per questa operazione.', 403 );
		}
		check_admin_referer( 'boony_beta_' . $nome );
		$m = $fn();
		$e = is_wp_error( $m );
		set_transient( 'boony_beta_msg_' . get_current_user_id(), array( $e ? 'error' : 'success', $e ? $m->get_error_message() : $m ), 60 );
		$da = wp_get_referer();
		wp_safe_redirect( $da ? $da : boony_beta_url() );
		exit;
	} );
}
function boony_beta_form( $nome, $dentro, $classe = '' ) {
	return '<form method="post" class="' . esc_attr( $classe ) . '" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '"><input type="hidden" name="action" value="boony_beta_' . esc_attr( $nome ) . '">' . wp_nonce_field( 'boony_beta_' . $nome, '_wpnonce', true, false ) . $dentro . '</form>';
}
function boony_beta_post( $k ) {
	return isset( $_POST[ $k ] ) && is_string( $_POST[ $k ] ) ? sanitize_text_field( wp_unslash( $_POST[ $k ] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification -- controllato in boony_beta_azione
}

boony_beta_azione( 'capacita', function () {
	$v = boony_beta_post( 'capacita' );
	if ( ! ctype_digit( $v ) ) {
		return new WP_Error( 'n', 'Scrivi un numero intero di posti.' );
	}
	$n = boony_beta_capacita( (int) $v );
	return is_wp_error( $n ) ? $n : 'Capacità aggiornata a ' . (int) $v . ' posti.' . ( $n ? " Persone passate dalla lista d’attesa a un posto riservato: $n. Le email di avviso stanno partendo." : '' );
} );
boony_beta_azione( 'impostazioni', function () {
	$o = wp_parse_args( (array) get_option( 'boony_beta', array() ), boony_beta_predefinite() );
	foreach ( array( 'landing', 'app', 'privacy_url', 'termini_url' ) as $k ) {
		$o[ $k ] = esc_url_raw( boony_beta_post( $k ), array( 'https', 'http' ) );
	}
	if ( ! $o['landing'] || ! $o['app'] ) {
		return new WP_Error( 'url', 'Gli indirizzi della landing e dell’app sono obbligatori.' );
	}
	if ( ! is_email( boony_beta_post( 'assistenza' ) ) ) {
		return new WP_Error( 'mail', 'L’email di assistenza non è valida.' );
	}
	$o['assistenza']       = boony_beta_post( 'assistenza' );
	$o['mittente']         = boony_beta_post( 'mittente' ) ? boony_beta_post( 'mittente' ) : 'Boony';
	$o['privacy_versione'] = mb_substr( boony_beta_post( 'privacy_versione' ) ? boony_beta_post( 'privacy_versione' ) : '1.0', 0, 40 );
	update_option( 'boony_beta', $o );
	return 'Impostazioni salvate.';
} );
boony_beta_azione( 'persone', function () {
	$ids = isset( $_POST['ids'] ) ? array_filter( array_map( 'intval', (array) $_POST['ids'] ) ) : array(); // phpcs:ignore WordPress.Security.NonceVerification
	$cosa = boony_beta_post( 'cosa' );
	if ( ! $ids || ! $cosa ) {
		return new WP_Error( 'vuoto', 'Scegli almeno una persona e un’azione.' );
	}
	$ok = 0;
	$ko = array();
	foreach ( $ids as $id ) {
		if ( 'invita' === $cosa ) {
			$x = boony_beta_invita( $id );
		} elseif ( 'conferma' === $cosa ) {
			$r = boony_beta_iscritto( $id );
			$x = $r && in_array( $r->stato, array( 'reserved', 'waitlist' ), true )
				? ( boony_beta_invia( $id, 'waitlist' === $r->stato ? 'attesa' : 'conferma' ) ? true : new WP_Error( 'email', 'Email non partita: controlla la scheda Email.' ) )
				: new WP_Error( 'stato', 'La conferma si può reinviare solo a chi ha un posto riservato o è in lista d’attesa.' );
		} else {
			$x = boony_beta_cambia_stato( $id, $cosa );
		}
		if ( is_wp_error( $x ) ) {
			$ko[] = $x->get_error_message();
		} else {
			++$ok;
		}
	}
	$m = "Operazioni riuscite: $ok.";
	return $ko ? new WP_Error( 'parziale', $m . ' Non riuscite: ' . count( $ko ) . '. ' . implode( ' ', array_unique( $ko ) ) ) : $m;
} );

add_action( 'admin_post_boony_beta_csv', function () {
	if ( ! current_user_can( BOONY_BETA_PERMESSO ) ) {
		wp_die( 'Non hai i permessi per questa operazione.', 403 );
	}
	check_admin_referer( 'boony_beta_csv' );
	global $wpdb;
	$righe = $wpdb->get_results( 'SELECT * FROM ' . boony_beta_tab( 'iscritti' ) . ' WHERE ' . boony_beta_dove( boony_beta_filtri() ) . ' ORDER BY id', ARRAY_A ); // phpcs:ignore
	nocache_headers();
	header( 'Content-Type: text/csv; charset=utf-8' );
	header( 'Content-Disposition: attachment; filename="boony-beta-' . wp_date( 'Y-m-d' ) . '.csv"' );
	echo boony_beta_csv( $righe ); // phpcs:ignore
	exit;
} );
function boony_beta_csv( $righe ) {
	$col = array( 'id', 'email', 'nome', 'stato', 'posizione', 'persone', 'spesa', 'problema', 'evitare', 'evitare_consenso_il', 'privacy_il', 'privacy_versione', 'marketing', 'marketing_il', 'fonte', 'referrer', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'creato', 'invitato_il', 'attivo_il' );
	$el  = boony_beta_elenchi();
	$o   = fopen( 'php://temp', 'w+' );
	fwrite( $o, "\xEF\xBB\xBF" );
	fputcsv( $o, $col, ';', '"', '' );
	foreach ( $righe as $r ) {
		$x = array();
		foreach ( $col as $c ) {
			$v = (string) $r[ $c ];
			if ( isset( $el[ $c ][ $v ] ) ) {
				$v = $el[ $c ][ $v ];
			} elseif ( '_il' === substr( $c, -3 ) || 'creato' === $c ) {
				$v = boony_beta_data( $v, 'Y-m-d H:i:s' );
			}
			/* un testo che inizia così verrebbe eseguito come formula da Excel */
			$x[] = preg_match( '/^[=+\-@\t\r]/', $v ) ? "'" . $v : $v;
		}
		fputcsv( $o, $x, ';', '"', '' );
	}
	rewind( $o );
	return stream_get_contents( $o );
}

/* ---------- schermate ---------- */
function boony_beta_pannello() {
	if ( ! current_user_can( BOONY_BETA_PERMESSO ) ) {
		wp_die( 'Non hai i permessi per vedere questa pagina.', 403 );
	}
	global $wpdb;
	$schede = array( 'riepilogo' => 'Riepilogo', 'iscritti' => 'Iscritti', 'statistiche' => 'Statistiche', 'email' => 'Email', 'landing' => 'Landing', 'impostazioni' => 'Impostazioni' );
	$ora    = isset( $_GET['scheda'] ) && is_string( $_GET['scheda'] ) && isset( $schede[ $_GET['scheda'] ] ) ? $_GET['scheda'] : 'riepilogo'; // phpcs:ignore
	$errori = (int) $wpdb->get_var( 'SELECT COUNT(*) FROM ' . boony_beta_tab( 'email' ) . " WHERE esito = 'errore'" );
	echo '<div class="wrap bba"><h1>Boony Beta</h1>';
	$k = 'boony_beta_msg_' . get_current_user_id();
	$m = get_transient( $k );
	if ( $m ) {
		delete_transient( $k );
		echo '<div class="notice notice-' . esc_attr( $m[0] ) . '"><p>' . esc_html( $m[1] ) . '</p></div>';
	}
	echo '<nav class="nav-tab-wrapper">';
	foreach ( $schede as $s => $n ) {
		echo '<a class="nav-tab' . ( $s === $ora ? ' nav-tab-active' : '' ) . '" href="' . esc_url( boony_beta_url( array( 'scheda' => $s ) ) ) . '">' . esc_html( $n . ( 'email' === $s && $errori ? " ($errori errori)" : '' ) ) . '</a>';
	}
	echo '</nav>';
	call_user_func( 'boony_beta_scheda_' . $ora );
	echo '</div>';
}

function boony_beta_scheda_riepilogo() {
	global $wpdb;
	$t   = boony_beta_tab( 'iscritti' );
	$tot = (int) $wpdb->get_var( "SELECT COUNT(*) FROM $t WHERE stato NOT IN ('unsubscribed','deleted')" );
	echo '<div class="bba-num">';
	foreach ( array( 'Iscritti in totale' => $tot, 'Posti occupati' => boony_beta_occupati(), 'Posti rimasti' => boony_beta_rimasti(), 'In lista d’attesa' => boony_beta_in_attesa() ) as $n => $v ) {
		echo '<div><b>' . (int) $v . '</b><span>' . esc_html( $n ) . '</span></div>';
	}
	echo '</div><div class="bba-box"><h2>Capacità della beta</h2><p>Se aumenti i posti, le prime persone in lista d’attesa ottengono subito un posto e ricevono un’email. I posti che avanzano tornano disponibili sulla landing.</p>';
	echo boony_beta_form( 'capacita', '<label>Posti totali <input type="number" name="capacita" min="0" step="1" required value="' . (int) boony_beta_opz( 'capacita' ) . '"></label> <button class="button button-primary">Aggiorna capacità</button>' ); // phpcs:ignore
	echo '</div><div class="bba-box"><h2>Persone per stato</h2>';
	$n = $wpdb->get_results( "SELECT stato k, COUNT(*) n FROM $t GROUP BY stato", OBJECT_K );
	$b = array();
	foreach ( boony_beta_stati() as $s => $nome ) {
		$b[ "$nome ($s)" ] = isset( $n[ $s ] ) ? (int) $n[ $s ]->n : 0;
	}
	boony_beta_barre( $b );
	echo '</div>';
}

function boony_beta_barre( $b ) {
	$tot = array_sum( $b );
	if ( ! $tot ) {
		echo '<p>Ancora nessun dato.</p>';
		return;
	}
	echo '<table class="bba-barre">';
	foreach ( $b as $n => $v ) {
		$p = round( 100 * $v / $tot );
		echo '<tr><th scope="row">' . esc_html( $n ) . '</th><td><i style="width:' . (int) $p . '%"></i></td><td>' . (int) $v . '</td><td>' . (int) $p . '%</td></tr>';
	}
	echo '</table>';
}

function boony_beta_select( $nome, $voci, $scelto, $vuoto ) {
	$h = '<select name="' . esc_attr( $nome ) . '" aria-label="' . esc_attr( $vuoto ) . '"><option value="">' . esc_html( $vuoto ) . '</option>';
	foreach ( $voci as $v => $n ) {
		$h .= '<option value="' . esc_attr( $v ) . '"' . selected( (string) $v, $scelto, false ) . '>' . esc_html( $n ) . '</option>';
	}
	return $h . '</select>';
}

function boony_beta_scheda_iscritti() {
	global $wpdb;
	$t     = boony_beta_tab( 'iscritti' );
	$f     = boony_beta_filtri();
	$dove  = boony_beta_dove( $f );
	$tot   = (int) $wpdb->get_var( "SELECT COUNT(*) FROM $t WHERE $dove" ); // phpcs:ignore
	$pag   = max( 1, isset( $_GET['pag'] ) ? (int) $_GET['pag'] : 1 ); // phpcs:ignore
	$righe = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM $t WHERE $dove ORDER BY id DESC LIMIT 50 OFFSET %d", 50 * ( $pag - 1 ) ) ); // phpcs:ignore
	$el    = boony_beta_elenchi();
	$st    = boony_beta_stati();
	$unici = function ( $c ) use ( $wpdb, $t ) {
		$v = $wpdb->get_col( "SELECT DISTINCT $c FROM $t WHERE $c <> '' ORDER BY $c" ); // phpcs:ignore
		return $v ? array_combine( $v, $v ) : array();
	};
	echo '<form class="bba-filtri" method="get"><input type="hidden" name="page" value="boony-beta"><input type="hidden" name="scheda" value="iscritti"><input type="search" name="q" placeholder="Cerca email o nome" aria-label="Cerca email o nome" value="' . esc_attr( $f['q'] ) . '">'
		. boony_beta_select( 'stato', $st, $f['stato'], 'Tutti gli stati' ) . boony_beta_select( 'fonte', $unici( 'fonte' ), $f['fonte'], 'Tutte le fonti' ) . boony_beta_select( 'campagna', $unici( 'utm_campaign' ), $f['campagna'], 'Tutte le campagne' ) . boony_beta_select( 'problema', $el['problema'], $f['problema'], 'Tutti i problemi' ) // phpcs:ignore
		. '<label>Dal <input type="date" name="dal" value="' . esc_attr( $f['dal'] ) . '"></label><label>al <input type="date" name="al" value="' . esc_attr( $f['al'] ) . '"></label><button class="button">Filtra</button> <a class="button" href="' . esc_url( boony_beta_url( array( 'scheda' => 'iscritti' ) ) ) . '">Azzera</a></form>';
	$csv = wp_nonce_url( add_query_arg( array_filter( $f ) + array( 'action' => 'boony_beta_csv' ), admin_url( 'admin-post.php' ) ), 'boony_beta_csv' );
	echo '<p>' . (int) $tot . ' persone trovate. <a class="button" href="' . esc_url( $csv ) . '">Esporta in CSV</a></p>';
	$azioni = array( 'invita' => 'Invia o reinvia l’invito', 'conferma' => 'Reinvia la conferma' );
	foreach ( $st as $s => $n ) {
		$azioni[ $s ] = 'deleted' === $s ? 'Elimina i dati (definitivo)' : 'Segna come: ' . $n;
	}
	$h = '<p>' . boony_beta_select( 'cosa', $azioni, '', 'Cosa vuoi fare?' ) . ' <button class="button button-primary" onclick="return this.form.cosa.value!==\'deleted\'||confirm(\'Eliminare per sempre i dati delle persone scelte?\')">Applica alle persone scelte</button></p>';
	$h .= '<div class="bba-tab"><table class="widefat striped"><thead><tr><td class="check-column"><input type="checkbox" aria-label="Scegli tutti"></td><th>Persona</th><th>Stato</th><th>Risposte</th><th>Provenienza</th><th>Consensi</th><th>Iscritto il</th></tr></thead><tbody>';
	foreach ( $righe as $r ) {
		$ris = array();
		foreach ( array( 'persone' => 'Persone: ', 'spesa' => 'Spesa: ', 'problema' => '' ) as $k => $pre ) {
			if ( isset( $el[ $k ][ $r->$k ] ) ) {
				$ris[] = esc_html( $pre . $el[ $k ][ $r->$k ] );
			}
		}
		if ( $r->evitare ) {
			$ris[] = 'Evita: ' . esc_html( $r->evitare );
		}
		$utm = implode( ' / ', array_filter( array( $r->utm_source, $r->utm_medium, $r->utm_campaign ) ) );
		$h  .= '<tr><th class="check-column">' . ( 'deleted' === $r->stato ? '' : '<input type="checkbox" name="ids[]" value="' . (int) $r->id . '" aria-label="Scegli ' . esc_attr( $r->email ) . '">' ) . '</th><td><b>' . esc_html( $r->email ? $r->email : 'dati eliminati' ) . '</b><br>' . esc_html( $r->nome ) . '</td><td><span class="bba-st ' . esc_attr( $r->stato ) . '">' . esc_html( $st[ $r->stato ] ) . '</span>' . ( 'waitlist' === $r->stato ? '<br>n. ' . (int) boony_beta_fila( $r ) . ' in fila' : '' ) . '</td><td>' . implode( '<br>', $ris ) . '</td><td>' . esc_html( $r->fonte ) . ( $utm ? '<br><small>' . esc_html( $utm ) . '</small>' : '' ) . '</td><td>' . ( $r->privacy_il ? 'Privacy v. ' . esc_html( $r->privacy_versione ) . '<br><small>' . esc_html( boony_beta_data( $r->privacy_il ) ) . '</small><br>' : '' ) . ( $r->marketing ? 'Marketing: sì' : 'Marketing: no' ) . '</td><td>' . esc_html( boony_beta_data( $r->creato ) ) . '</td></tr>';
	}
	$h .= ( $righe ? '' : '<tr><td colspan="7">Nessun iscritto con questi filtri.</td></tr>' ) . '</tbody></table></div>';
	echo boony_beta_form( 'persone', $h ); // phpcs:ignore
	if ( $tot > 50 ) {
		echo '<p class="bba-pag">' . wp_kses_post( paginate_links( array( 'base' => add_query_arg( 'pag', '%#%' ), 'format' => '', 'current' => $pag, 'total' => (int) ceil( $tot / 50 ) ) ) ) . '</p>';
	}
}

function boony_beta_scheda_statistiche() {
	global $wpdb;
	$t  = boony_beta_tab( 'iscritti' );
	$ev = boony_beta_tab( 'eventi' );
	$n  = $wpdb->get_results( "SELECT evento, COUNT(*) n FROM $ev GROUP BY evento", OBJECT_K );
	$v  = isset( $n['visita'] ) ? (int) $n['visita']->n : 0;
	echo '<div class="bba-box"><h2>Dalla visita all’iscrizione</h2><p>Conteggi anonimi, senza cookie: una persona che torna due volte vale due visite.</p><table class="widefat striped"><tbody>';
	foreach ( BOONY_BETA_EVENTI as $k => $nome ) {
		$x = isset( $n[ $k ] ) ? (int) $n[ $k ]->n : 0;
		echo '<tr><th scope="row">' . esc_html( $nome ) . '</th><td><b>' . (int) $x . '</b></td><td>' . ( $v && in_array( $k, array( 'click_cta', 'inizio_form', 'iscrizione' ), true ) ? esc_html( number_format_i18n( 100 * $x / $v, 1 ) ) . '% delle visite' : '' ) . '</td></tr>';
	}
	echo '</tbody></table></div><div class="bba-box"><h2>Provenienza</h2><table class="widefat striped"><thead><tr><th>Fonte</th><th>Visite</th><th>Iscrizioni</th></tr></thead><tbody>';
	foreach ( $wpdb->get_results( "SELECT fonte, SUM(evento='visita') v, SUM(evento='iscrizione') i FROM $ev GROUP BY fonte ORDER BY i DESC, v DESC LIMIT 30" ) as $r ) {
		echo '<tr><th scope="row">' . esc_html( ucfirst( $r->fonte ) ) . '</th><td>' . (int) $r->v . '</td><td>' . (int) $r->i . '</td></tr>';
	}
	echo '</tbody></table></div><div class="bba-box"><h2>Campagne UTM</h2><table class="widefat striped"><thead><tr><th>Fonte / mezzo / campagna</th><th>Visite</th><th>Iscrizioni</th></tr></thead><tbody>';
	$c = $wpdb->get_results( "SELECT utm_source, utm_medium, utm_campaign, SUM(evento='visita') v, SUM(evento='iscrizione') i FROM $ev WHERE utm_source<>'' OR utm_campaign<>'' GROUP BY utm_source, utm_medium, utm_campaign ORDER BY i DESC, v DESC LIMIT 50" );
	foreach ( $c as $r ) {
		echo '<tr><th scope="row">' . esc_html( implode( ' / ', array_filter( array( $r->utm_source, $r->utm_medium, $r->utm_campaign ) ) ) ) . '</th><td>' . (int) $r->v . '</td><td>' . (int) $r->i . '</td></tr>';
	}
	echo ( $c ? '' : '<tr><td colspan="3">Ancora nessuna campagna.</td></tr>' ) . '</tbody></table></div>';
	foreach ( array( 'persone' => 'Per quante persone cucinano', 'spesa' => 'Spesa settimanale', 'problema' => 'Problema principale' ) as $k => $titolo ) {
		$n = $wpdb->get_results( "SELECT $k k, COUNT(*) n FROM $t WHERE $k <> '' GROUP BY $k", OBJECT_K ); // phpcs:ignore
		$b = array();
		foreach ( boony_beta_elenchi()[ $k ] as $x => $nome ) {
			$b[ $nome ] = isset( $n[ $x ] ) ? (int) $n[ $x ]->n : 0;
		}
		echo '<div class="bba-box"><h2>' . esc_html( $titolo ) . '</h2>';
		boony_beta_barre( $b );
		echo '</div>';
	}
}

function boony_beta_scheda_email() {
	global $wpdb;
	$solo = isset( $_GET['tutte'] ) ? '1=1' : "e.esito = 'errore'"; // phpcs:ignore
	$r    = $wpdb->get_results( 'SELECT e.*, i.email FROM ' . boony_beta_tab( 'email' ) . ' e LEFT JOIN ' . boony_beta_tab( 'iscritti' ) . " i ON i.id = e.iscritto WHERE $solo ORDER BY e.id DESC LIMIT 200" ); // phpcs:ignore
	echo '<p>Le iscrizioni restano salvate anche quando l’email non parte. <a href="' . esc_url( boony_beta_url( array( 'scheda' => 'email' ) ) ) . '">Solo errori</a> · <a href="' . esc_url( boony_beta_url( array( 'scheda' => 'email', 'tutte' => 1 ) ) ) . '">Tutte</a></p><div class="bba-tab"><table class="widefat striped"><thead><tr><th>Data</th><th>Persona</th><th>Email</th><th>Esito</th><th>Errore</th><th></th></tr></thead><tbody>';
	foreach ( $r as $e ) {
		echo '<tr><td>' . esc_html( boony_beta_data( $e->creato ) ) . '</td><td>' . esc_html( (string) $e->email ) . '</td><td>' . esc_html( BOONY_BETA_TIPI[ $e->tipo ] ) . '</td><td>' . esc_html( $e->esito ) . '</td><td>' . esc_html( $e->errore ) . '</td><td>' . ( 'errore' === $e->esito ? boony_beta_form( 'riprova', '<input type="hidden" name="riga" value="' . (int) $e->id . '"><button class="button">Riprova</button>' ) : '' ) . '</td></tr>'; // phpcs:ignore
	}
	echo ( $r ? '' : '<tr><td colspan="6">Nessuna email da mostrare.</td></tr>' ) . '</tbody></table></div>';
}
boony_beta_azione( 'riprova', function () {
	global $wpdb;
	$e = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . boony_beta_tab( 'email' ) . " WHERE id = %d AND esito = 'errore'", (int) boony_beta_post( 'riga' ) ) );
	if ( ! $e ) {
		return new WP_Error( 'riga', 'Questa email non è più tra gli errori.' );
	}
	if ( ! boony_beta_invia( (int) $e->iscritto, $e->tipo, (int) $e->id ) ) {
		return new WP_Error( 'email', 'L’email non è partita neanche questa volta.' );
	}
	$r = boony_beta_iscritto( (int) $e->iscritto );
	if ( 'invito' === $e->tipo && 'reserved' === $r->stato ) {
		boony_beta_cambia_stato( (int) $r->id, 'invited' );
	}
	return 'Email inviata.';
} );

function boony_beta_scheda_impostazioni() {
	$h = '<table class="form-table">';
	foreach ( array(
		'landing'          => array( 'Indirizzo della landing', 'url', 'Usato nelle email.' ),
		'app'              => array( 'Indirizzo dell’app', 'url', 'Dove porta il pulsante dell’invito.' ),
		'assistenza'       => array( 'Email di assistenza', 'email', 'Compare nelle email e riceve le risposte.' ),
		'mittente'         => array( 'Nome del mittente', 'text', '' ),
		'privacy_url'      => array( 'Indirizzo dell’informativa', 'url', 'Se è vuoto si usa la pagina privacy di WordPress.' ),
		'termini_url'      => array( 'Indirizzo dei termini di utilizzo', 'url', 'Se è vuoto il collegamento non compare nel footer.' ),
		'privacy_versione' => array( 'Versione dell’informativa', 'text', 'Cambiala ogni volta che modifichi il testo: viene salvata insieme al consenso.' ),
	) as $k => $x ) {
		$h .= '<tr><th scope="row"><label for="bba-' . $k . '">' . esc_html( $x[0] ) . '</label></th><td><input class="regular-text" id="bba-' . $k . '" name="' . $k . '" type="' . $x[1] . '" value="' . esc_attr( boony_beta_opz( $k ) ) . '"><p class="description">' . esc_html( $x[2] ) . '</p></td></tr>';
	}
	echo boony_beta_form( 'impostazioni', $h . '</table><button class="button button-primary">Salva impostazioni</button>' ); // phpcs:ignore
	echo '<div class="bba-box"><h2>Shortcode per Divi</h2><p><code>[boony_beta]</code> modulo di iscrizione · <code>[boony_beta_testo]</code> titolo e testo accanto al modulo · <code>[boony_posti]</code> posti rimasti. I pulsanti con classe CSS <code>bn-cta-beta</code> cambiano testo da soli quando la beta è completa.</p></div><div class="bba-box"><h2>Protezione dagli invii ripetuti</h2><p>Il server ti vede con l’indirizzo <code>' . esc_html( boony_beta_ip() ) . '</code>. Deve essere quello della tua connessione: se è uguale anche da un’altra rete, il limite di 15 invii ogni 10 minuti varrebbe per tutti i visitatori insieme.</p></div>';
}
