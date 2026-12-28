<?php
/**
 * Plugin Name: Boony Beta
 * Description: Iscrizioni alla beta di Boony: posti disponibili, lista d’attesa, email e pannello di gestione. Shortcode: [boony_beta] per il modulo, [boony_posti] per i posti rimasti.
 * Version: 1.1.0
 * Requires at least: 6.2
 * Requires PHP: 7.4
 * Text Domain: boony-beta
 */
defined( 'ABSPATH' ) || exit;

define( 'BOONY_BETA_VERSIONE', '1.1.0' );
define( 'BOONY_BETA_FILE', __FILE__ );
define( 'BOONY_BETA_DIR', plugin_dir_path( __FILE__ ) );

foreach ( array( 'dati', 'iscrizioni', 'email', 'rest', 'pagina', 'gestisci', 'privacy', 'admin', 'landing' ) as $f ) {
	require_once BOONY_BETA_DIR . 'includes/' . $f . '.php';
}

register_activation_hook( __FILE__, 'boony_beta_installa' );
register_deactivation_hook( __FILE__, function () {
	wp_clear_scheduled_hook( 'boony_beta_pulizia' );
	wp_clear_scheduled_hook( 'boony_beta_coda' );
} );
add_action( 'plugins_loaded', function () {
	if ( get_option( 'boony_beta_db' ) !== BOONY_BETA_VERSIONE ) {
		boony_beta_installa();
	}
} );
