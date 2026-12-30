<?php
/**
 * Plugin Name: BoonyDigital, prova dal vivo
 * Description: Il visitatore completa una frase e vede comporsi il sito della sua attività. Si inserisce con [boony_gioco] in un modulo Codice di Divi; la scelta arriva già scritta nel modulo della pagina Contatti.
 * Version: 3.0.0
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
<div class="bz-dentro">
<p class="bz-et"><span>Provalo con la tua attività</span><span>Tocca le parole in verde</span></p>
<h2>Ho <span class="bz-c bz-tipo"><b aria-hidden="true">un salone</b><select id="bz-tipo" aria-label="Che attività hai"></select></span>, si chiama <span class="bz-c"><b aria-hidden="true"></b><input id="bz-nome" type="text" maxlength="24" placeholder="il tuo nome" aria-label="Nome dell’attività" autocomplete="organization" spellcheck="false"></span> ed è a <span class="bz-c"><b aria-hidden="true"></b><input id="bz-citta" type="text" maxlength="24" placeholder="paese" aria-label="Paese o città" autocomplete="address-level2" spellcheck="false"></span>.</h2>
<div class="bz-banco" aria-hidden="true">
<svg class="bz-ast" viewBox="-50 -50 100 100"><g fill="currentColor"><path id="bz-r" d="M-7-48H7V48H-7z"/><use href="#bz-r" transform="rotate(45)"/><use href="#bz-r" transform="rotate(90)"/><use href="#bz-r" transform="rotate(135)"/></g></svg>
<div class="bz-fin">
<div class="bz-barra"><i></i><i></i><i></i><span></span></div>
<div class="bz-scena"><div class="bz-fondo"></div><div class="bz-su"><span></span><nav><span>Chi siamo</span><span>Servizi e prezzi</span><span>Contatti</span></nav></div><div class="bz-giu"><div class="bz-nome"></div><div class="bz-riga"></div></div></div>
<div class="bz-sotto">
<div><span class="bz-dom">«Quanto costa?»</span><div class="bz-tit">Servizi e prezzi</div><div class="bz-lista"></div></div>
<div class="bz-due"></div>
<div><span class="bz-dom">«A che ora chiudete?»</span><div class="bz-tit">Orari</div><div class="bz-ore"><b></b><span></span></div><span class="bz-az"></span></div>
</div>
</div>
<div class="bz-tel"><div class="bz-alto"><div class="bz-tfoto"></div><strong></strong></div><div class="bz-basso"><div class="bz-mini"></div><span class="bz-az"></span></div></div>
</div>
<div class="bz-fine"><a class="bz-ok" href="<?php echo esc_url( home_url( '/contatti/' ) ); ?>">Voglio la bozza gratuita</a><p>Questo è un esempio, con foto, prezzi e orari di fantasia. La bozza vera la preparo io sulla tua attività.</p></div>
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
