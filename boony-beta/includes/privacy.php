<?php
/* Aggancio agli strumenti privacy di WordPress: Strumenti › Esporta ed Elimina dati personali. */
defined( 'ABSPATH' ) || exit;

function boony_beta_per_email( $mail ) {
	global $wpdb;
	return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . boony_beta_tab( 'iscritti' ) . ' WHERE email = %s', strtolower( trim( $mail ) ) ) );
}
add_filter( 'wp_privacy_personal_data_exporters', function ( $e ) {
	$e['boony-beta'] = array( 'exporter_friendly_name' => 'Boony Beta', 'callback' => function ( $mail ) {
		$r    = boony_beta_per_email( $mail );
		$dati = array();
		if ( $r ) {
			foreach ( (array) $r as $k => $v ) {
				if ( null !== $v && '' !== $v ) {
					$dati[] = array( 'name' => $k, 'value' => $v );
				}
			}
		}
		return array( 'data' => $r ? array( array( 'group_id' => 'boony-beta', 'group_label' => 'Beta di Boony', 'item_id' => 'iscritto-' . $r->id, 'data' => $dati ) ) : array(), 'done' => true );
	} );
	return $e;
} );
add_filter( 'wp_privacy_personal_data_erasers', function ( $e ) {
	$e['boony-beta'] = array( 'eraser_friendly_name' => 'Boony Beta', 'callback' => function ( $mail ) {
		$r  = boony_beta_per_email( $mail );
		$ok = $r ? boony_beta_elimina( (int) $r->id ) : null;
		return array( 'items_removed' => true === $ok, 'items_retained' => is_wp_error( $ok ), 'messages' => is_wp_error( $ok ) ? array( $ok->get_error_message() ) : array(), 'done' => true );
	} );
	return $e;
} );
