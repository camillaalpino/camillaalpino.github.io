<?php
/* Tabelle, impostazioni ed elenchi delle risposte ammesse. */
defined( 'ABSPATH' ) || exit;

function boony_beta_tab( $nome ) {
	global $wpdb;
	return $wpdb->prefix . 'boony_' . $nome;
}

function boony_beta_installa() {
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$c = $wpdb->get_charset_collate();
	dbDelta( 'CREATE TABLE ' . boony_beta_tab( 'iscritti' ) . " (
  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  email varchar(190) DEFAULT NULL,
  nome varchar(80) NOT NULL DEFAULT '',
  persone varchar(10) NOT NULL DEFAULT '',
  spesa varchar(20) NOT NULL DEFAULT '',
  problema varchar(20) NOT NULL DEFAULT '',
  evitare text NULL,
  evitare_consenso_il datetime DEFAULT NULL,
  stato varchar(20) NOT NULL DEFAULT 'reserved',
  posizione bigint(20) unsigned DEFAULT NULL,
  privacy_il datetime DEFAULT NULL,
  privacy_versione varchar(40) NOT NULL DEFAULT '',
  marketing tinyint(1) NOT NULL DEFAULT 0,
  marketing_il datetime DEFAULT NULL,
  fonte varchar(40) NOT NULL DEFAULT 'diretto',
  referrer varchar(190) NOT NULL DEFAULT '',
  utm_source varchar(100) NOT NULL DEFAULT '',
  utm_medium varchar(100) NOT NULL DEFAULT '',
  utm_campaign varchar(100) NOT NULL DEFAULT '',
  utm_content varchar(100) NOT NULL DEFAULT '',
  utm_term varchar(100) NOT NULL DEFAULT '',
  creato datetime NOT NULL,
  aggiornato datetime NOT NULL,
  invitato_il datetime DEFAULT NULL,
  attivo_il datetime DEFAULT NULL,
  PRIMARY KEY  (id),
  UNIQUE KEY email (email),
  KEY stato (stato),
  KEY creato (creato)
) $c;" );
	dbDelta( 'CREATE TABLE ' . boony_beta_tab( 'email' ) . " (
  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  iscritto bigint(20) unsigned NOT NULL,
  tipo varchar(20) NOT NULL,
  esito varchar(10) NOT NULL DEFAULT 'coda',
  errore varchar(255) NOT NULL DEFAULT '',
  creato datetime NOT NULL,
  PRIMARY KEY  (id),
  KEY iscritto (iscritto),
  KEY esito (esito)
) $c;" );
	dbDelta( 'CREATE TABLE ' . boony_beta_tab( 'eventi' ) . " (
  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  evento varchar(30) NOT NULL,
  fonte varchar(40) NOT NULL DEFAULT 'diretto',
  utm_source varchar(100) NOT NULL DEFAULT '',
  utm_medium varchar(100) NOT NULL DEFAULT '',
  utm_campaign varchar(100) NOT NULL DEFAULT '',
  creato datetime NOT NULL,
  PRIMARY KEY  (id),
  KEY evento (evento,creato)
) $c;" );
	dbDelta( 'CREATE TABLE ' . boony_beta_tab( 'limiti' ) . " (
  chiave varchar(80) NOT NULL,
  n int(10) unsigned NOT NULL DEFAULT 1,
  scade datetime NOT NULL,
  PRIMARY KEY  (chiave)
) $c;" );
	add_option( 'boony_beta', boony_beta_predefinite() );
	update_option( 'boony_beta_db', BOONY_BETA_VERSIONE );
	if ( ! wp_next_scheduled( 'boony_beta_pulizia' ) ) {
		wp_schedule_event( time() + 600, 'daily', 'boony_beta_pulizia' );
	}
}

add_action( 'boony_beta_pulizia', function () {
	global $wpdb;
	$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . boony_beta_tab( 'limiti' ) . ' WHERE scade < %s', boony_beta_ora() ) );
} );

/* tutte le date sono salvate in UTC */
function boony_beta_ora() {
	return gmdate( 'Y-m-d H:i:s' );
}
function boony_beta_data( $utc, $formato = 'd/m/Y H:i' ) {
	return $utc ? get_date_from_gmt( $utc, $formato ) : '';
}

function boony_beta_predefinite() {
	return array(
		'capacita'         => 100,
		'landing'          => home_url( '/' ),
		'app'              => 'https://camillaalpino.github.io/boony/',
		'assistenza'       => get_option( 'admin_email' ),
		'mittente'         => 'Boony',
		'privacy_url'      => '',
		'termini_url'      => '',
		'privacy_versione' => '1.0',
	);
}
function boony_beta_opz( $k ) {
	$o = wp_parse_args( (array) get_option( 'boony_beta', array() ), boony_beta_predefinite() );
	return $o[ $k ];
}
function boony_beta_privacy_url() {
	return boony_beta_opz( 'privacy_url' ) ? boony_beta_opz( 'privacy_url' ) : get_privacy_policy_url();
}

function boony_beta_elenchi() {
	return array(
		'persone'  => array( '1' => '1', '2' => '2', '3' => '3', '4+' => '4+' ),
		'spesa'    => array( 'meno40' => 'meno di 40 €', '40-70' => '40-70 €', '70-100' => '70-100 €', 'oltre100' => 'oltre 100 €' ),
		'problema' => array(
			'decidere' => 'Decidere cosa cucinare',
			'calorie'  => 'Calorie e macro',
			'lista'    => 'Lista della spesa',
			'budget'   => 'Budget',
			'sprechi'  => 'Sprechi',
			'tempo'    => 'Poco tempo',
		),
	);
}
function boony_beta_stati() {
	return array(
		'reserved'     => 'Posto riservato',
		'waitlist'     => 'Lista d’attesa',
		'invited'      => 'Invitato',
		'active'       => 'Attivo',
		'unsubscribed' => 'Cancellato',
		'deleted'      => 'Dati eliminati',
	);
}
/* gli stati che tengono occupato un posto */
const BOONY_BETA_OCCUPA = array( 'reserved', 'invited', 'active' );

/* provenienza: prima gli UTM, poi la pagina da cui arriva la visita */
function boony_beta_provenienza( $dati ) {
	$r = array();
	foreach ( array( 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term' ) as $k ) {
		$r[ $k ] = isset( $dati[ $k ] ) && is_scalar( $dati[ $k ] ) ? mb_substr( sanitize_text_field( (string) $dati[ $k ] ), 0, 100 ) : '';
	}
	$url  = isset( $dati['referrer'] ) && is_scalar( $dati['referrer'] ) ? (string) $dati['referrer'] : '';
	$host = strtolower( (string) wp_parse_url( $url, PHP_URL_HOST ) );
	if ( $host === strtolower( (string) wp_parse_url( home_url(), PHP_URL_HOST ) ) ) {
		$host = '';
	}
	$r['referrer'] = mb_substr( sanitize_text_field( $host ), 0, 190 );
	$s             = strtolower( $r['utm_source'] );
	$x             = $s ? $s : $host;
	if ( preg_match( '/^(ig|insta)$|instagram/', $x ) ) {
		$r['fonte'] = 'instagram';
	} elseif ( preg_match( '/^tt$|tiktok/', $x ) ) {
		$r['fonte'] = 'tiktok';
	} elseif ( $s ) {
		$r['fonte'] = mb_substr( $s, 0, 40 );
	} else {
		$r['fonte'] = $host ? mb_substr( preg_replace( '/^www\./', '', $host ), 0, 40 ) : 'diretto';
	}
	return $r;
}

const BOONY_BETA_EVENTI = array(
	'visita'      => 'Visite alla landing',
	'click_cta'   => 'Click su Entra nella beta',
	'inizio_form' => 'Moduli iniziati',
	'iscrizione'  => 'Iscrizioni completate',
	'duplicata'   => 'Iscrizioni duplicate',
	'completa'    => 'Beta completa',
	'click_app'   => 'Click verso l’app',
);
/* conteggi anonimi: nessun cookie, nessun IP, nessun collegamento all’iscritto */
function boony_beta_evento( $evento, $prov = array() ) {
	global $wpdb;
	$wpdb->insert( boony_beta_tab( 'eventi' ), array(
		'evento'       => $evento,
		'fonte'        => isset( $prov['fonte'] ) ? $prov['fonte'] : 'diretto',
		'utm_source'   => isset( $prov['utm_source'] ) ? $prov['utm_source'] : '',
		'utm_medium'   => isset( $prov['utm_medium'] ) ? $prov['utm_medium'] : '',
		'utm_campaign' => isset( $prov['utm_campaign'] ) ? $prov['utm_campaign'] : '',
		'creato'       => boony_beta_ora(),
	) );
}

/* Se il sito sta dietro un proxy interno, tutti i visitatori avrebbero lo stesso indirizzo: in quel caso
   si usa l’ultimo aggiunto dal proxy. Da un indirizzo pubblico l’intestazione non si ascolta, perché si può falsificare. */
function boony_beta_ip() {
	$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	$x  = isset( $_SERVER['HTTP_X_FORWARDED_FOR'] ) ? explode( ',', sanitize_text_field( wp_unslash( $_SERVER['HTTP_X_FORWARDED_FOR'] ) ) ) : array();
	$x  = trim( (string) end( $x ) );
	if ( filter_var( $x, FILTER_VALIDATE_IP ) && ! filter_var( $ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE ) ) {
		$ip = $x;
	}
	return (string) apply_filters( 'boony_beta_ip', $ip );
}

/* limite di richieste per indirizzo: l’IP non viene salvato, solo un’impronta che cambia ogni finestra */
function boony_beta_limite( $cosa, $max, $secondi ) {
	global $wpdb;
	$ip  = boony_beta_ip();
	$f   = (int) floor( time() / $secondi );
	$k   = $cosa . '-' . substr( hash_hmac( 'sha256', $ip . '|' . $f, wp_salt() ), 0, 40 );
	$t   = boony_beta_tab( 'limiti' );
	$wpdb->query( $wpdb->prepare( "INSERT INTO $t (chiave, n, scade) VALUES (%s, 1, %s) ON DUPLICATE KEY UPDATE n = n + 1", $k, gmdate( 'Y-m-d H:i:s', ( $f + 1 ) * $secondi ) ) );
	return (int) $wpdb->get_var( $wpdb->prepare( "SELECT n FROM $t WHERE chiave = %s", $k ) ) <= $max;
}
