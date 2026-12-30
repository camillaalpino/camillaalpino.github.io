<?php
/**
 * Plugin Name: BoonyDigital, prova dal vivo
 * Description: Il visitatore completa una frase e vede il sito della sua attività a tutto schermo. Si inserisce con [boony_gioco] in un modulo Codice di Divi; la scelta arriva già scritta nel modulo della pagina Contatti.
 * Version: 2.0.0
 * Requires PHP: 7.4
 */
defined( 'ABSPATH' ) || exit;

function boony_gioco_file( $nome ) {
	return array( plugins_url( $nome, __FILE__ ), filemtime( __DIR__ . '/' . $nome ) );
}
add_shortcode( 'boony_gioco', function () {
	list( $css, $v ) = boony_gioco_file( 'gioco.css' );
	list( $js, $w )  = boony_gioco_file( 'gioco.js' );
	wp_enqueue_style( 'boony-gioco', $css, array(), $v );
	wp_enqueue_script( 'boony-gioco', $js, array(), $w, true );
	ob_start();
	?>
<div class="bz" id="bozza" data-foto="<?php echo esc_url( plugins_url( 'foto/', __FILE__ ) ); ?>">
<div class="bz-scena" aria-hidden="true">
<div class="bz-fondo"></div>
<div class="bz-su"><span></span><nav><span>Chi siamo</span><span>Servizi e prezzi</span><span>Contatti</span></nav></div>
<div class="bz-due"></div>
<div class="bz-giu"><div class="bz-nome"></div><div class="bz-riga"><span></span><span></span></div></div>
</div>
<div class="bz-parla">
<div>
<h2>Prova con la tua attività</h2>
<p class="bz-frase">Ho <span class="bz-c bz-tipo"><b aria-hidden="true">un salone</b><select id="bz-tipo" aria-label="Che attività hai"></select></span>, si chiama <span class="bz-c"><b aria-hidden="true"></b><input id="bz-nome" type="text" maxlength="24" placeholder="il tuo nome" aria-label="Nome dell’attività" autocomplete="organization" spellcheck="false"></span> ed è a <span class="bz-c"><b aria-hidden="true"></b><input id="bz-citta" type="text" maxlength="24" placeholder="paese" aria-label="Paese o città" autocomplete="address-level2" spellcheck="false"></span></p>
</div>
<a class="bz-ok" href="<?php echo esc_url( home_url( '/contatti/' ) ); ?>">Voglio la bozza gratuita</a>
</div>
</div>
	<?php
	return ob_get_clean();
} );
/* lo stile va in testa alla pagina, così il gioco non compare senza grafica */
add_action( 'wp_enqueue_scripts', function () {
	if ( ! is_singular() ) {
		return;
	}
	if ( has_shortcode( get_post()->post_content, 'boony_gioco' ) || false !== strpos( get_post()->post_content, '[boony_gioco]' ) ) {
		list( $css, $v ) = boony_gioco_file( 'gioco.css' );
		wp_enqueue_style( 'boony-gioco', $css, array(), $v );
	}
	if ( is_page( 'contatti' ) ) {
		list( $js, $w ) = boony_gioco_file( 'contatti.js' );
		wp_enqueue_script( 'boony-gioco-contatti', $js, array(), $w, true );
	}
} );
