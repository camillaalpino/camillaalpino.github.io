<?php
/**
 * Plugin Name: BoonyDigital, gioco della bozza
 * Description: Quattro risposte e il visitatore vede comparire il suo sito. Si inserisce con [boony_gioco] in un modulo Codice di Divi; la scelta arriva già scritta nel modulo della pagina Contatti.
 * Version: 1.0.0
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
<div class="bz" id="bozza">
<p class="bz-et">Provalo adesso</p>
<div class="bz-due">
<div>
<h2>Quattro risposte.<br><em>Il tuo sito compare.</em></h2>
<p class="bz-intro">Rispondi e guarda il telefono: ogni risposta cambia il sito, con il nome della tua attività.</p>
<div class="bz-barra" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
<div class="bz-passi">
<div class="bz-p" role="group" aria-labelledby="bz-d1"><p class="bz-dom" id="bz-d1" tabindex="-1">Cosa fai?</p><div class="bz-scelte" data-k="tipo"></div></div>
<form class="bz-p" hidden><label class="bz-dom" for="bz-nome">Come si chiama la tua attività?</label><input type="text" id="bz-nome" maxlength="26" autocomplete="organization" placeholder="Scrivi il nome"><button class="bz-ok" type="submit">Avanti</button></form>
<div class="bz-p" role="group" aria-labelledby="bz-d3" hidden><p class="bz-dom" id="bz-d3" tabindex="-1">Di che colore è la tua insegna?</p><div class="bz-scelte bz-colori" data-k="colore"></div></div>
<div class="bz-p" role="group" aria-labelledby="bz-d4" hidden><p class="bz-dom" id="bz-d4" tabindex="-1">Che carattere ha?</p><div class="bz-scelte bz-stili" data-k="stile"></div></div>
<div class="bz-p bz-fine" hidden><p class="bz-dom" id="bz-d5" tabindex="-1"></p><p>Questo è solo un assaggio. La bozza vera la preparo io, gratis, con i tuoi prezzi e i tuoi orari.</p><div class="bz-riga"><a class="bz-ok" id="bz-manda" href="<?php echo esc_url( home_url( '/contatti/' ) ); ?>">Voglio la bozza vera</a><button class="bz-testo" type="button" id="bz-caso">Mescola colore e carattere</button></div></div>
<div class="bz-riga"><button class="bz-testo" type="button" id="bz-indietro" hidden>Torna indietro</button></div>
</div>
</div>
<div class="bz-tel"><svg class="bz-ast" viewBox="-50 -50 100 100" aria-hidden="true"><g fill="currentColor"><path id="bz-r" d="M-7-48H7V48H-7z"/><use href="#bz-r" transform="rotate(45)"/><use href="#bz-r" transform="rotate(90)"/><use href="#bz-r" transform="rotate(135)"/></g></svg>
<div class="bz-corpo" aria-hidden="true"><div class="bz-url"></div><div class="bz-s"><div class="bz-su"><b></b><strong></strong><div class="bz-dis"></div></div><div class="bz-lis"></div><div class="bz-az"></div></div></div>
<p class="bz-nota">Esempio: prezzi, orari e indirizzo sono inventati</p></div>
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
