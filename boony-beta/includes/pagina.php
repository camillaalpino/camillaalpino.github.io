<?php
/* Shortcode per la pagina: si inseriscono nei moduli Testo o Codice di Divi. */
defined( 'ABSPATH' ) || exit;

add_action( 'wp_enqueue_scripts', function () {
	wp_register_style( 'boony-beta', plugins_url( 'assets/beta.css', BOONY_BETA_FILE ), array(), BOONY_BETA_VERSIONE );
	wp_register_script( 'boony-beta', plugins_url( 'assets/beta.js', BOONY_BETA_FILE ), array(), BOONY_BETA_VERSIONE, true );
	wp_localize_script( 'boony-beta', 'BOONY_BETA', array(
		'api'   => esc_url_raw( rest_url( 'boony/v1/' ) ),
		'conta' => ! current_user_can( 'manage_options' ), /* le visite di chi gestisce il sito non si contano */
	) );
} );
function boony_beta_risorse() {
	wp_enqueue_style( 'boony-beta' );
	wp_enqueue_script( 'boony-beta' );
}
/* due versioni dello stesso testo: si vede quella giusta, e il JavaScript la aggiorna senza ricaricare */
function boony_beta_se( $completa, $html ) {
	$ora = boony_beta_situazione()['completa'];
	return '<div data-bb="' . ( $completa ? 'completa' : 'aperta' ) . '"' . ( $ora === $completa ? '' : ' hidden' ) . '>' . $html . '</div>';
}
function boony_beta_frase_posti( $s ) {
	return $s['completa'] ? 'La prima beta è completa' : sprintf( 'Beta gratuita — %d %s su %d', $s['rimasti'], 1 === $s['rimasti'] ? 'posto rimasto' : 'posti rimasti', $s['capacita'] );
}

add_shortcode( 'boony_posti', function () {
	boony_beta_risorse();
	$s = boony_beta_situazione();
	return '<p class="bb-posti"><span class="bb-frase">' . esc_html( boony_beta_frase_posti( $s ) ) . '</span><span class="bb-ultimi"' . ( $s['ultimi'] ? '' : ' hidden' ) . '>Ultimi posti per la prima beta</span></p>';
} );

add_shortcode( 'boony_beta_testo', function () {
	boony_beta_risorse();
	return boony_beta_se( false, '<h2>La tua settimana sta per diventare più semplice.</h2><p class="lead">Entra tra i primi a provare Boony gratuitamente e aiutaci a creare l’app che hai sempre desiderato per organizzare i tuoi pasti.</p><ul class="bb-lista"><li>Accesso anticipato gratuito</li><li>Nuove funzionalità in anteprima</li><li>Possibilità di contribuire allo sviluppo</li></ul>' )
		. boony_beta_se( true, '<h2>La prima beta è completa</h2><p class="lead">Lascia la tua email per entrare nella lista d’attesa della prossima apertura.</p>' );
} );

function boony_beta_scelte( $k, $titolo ) {
	$h = '<fieldset class="bb-campo" data-campo="' . $k . '"><legend>' . esc_html( $titolo ) . '</legend><div class="bb-scelte bb-' . $k . '">';
	foreach ( boony_beta_elenchi()[ $k ] as $v => $n ) {
		$h .= '<label><input type="radio" name="' . $k . '" value="' . esc_attr( $v ) . '"><span>' . esc_html( $n ) . '</span></label>';
	}
	return $h . '</div><p class="bb-err" hidden></p></fieldset>';
}

add_shortcode( 'boony_beta', function () {
	boony_beta_risorse();
	$pr = boony_beta_privacy_url();
	$s  = boony_beta_situazione();
	$informativa = $pr ? '<a href="' . esc_url( $pr ) . '" target="_blank" rel="noopener">informativa privacy</a>' : 'informativa privacy';
	ob_start();
	?>
<div class="bb-modulo">
<form class="bb-form" method="post" action="#beta" novalidate>
	<?php echo do_shortcode( '[boony_posti]' ); ?>
	<div class="bb-campo" data-campo="nome"><label for="bb-nome">Nome <small>facoltativo</small></label><input id="bb-nome" name="nome" type="text" maxlength="80" autocomplete="given-name" placeholder="Il tuo nome"><p class="bb-err" hidden></p></div>
	<div class="bb-campo" data-campo="email"><label for="bb-email">Email</label><input id="bb-email" name="email" type="email" inputmode="email" maxlength="190" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="Il tuo indirizzo email" required aria-describedby="bb-email-err"><p class="bb-err" id="bb-email-err" hidden></p></div>
	<?php
	echo boony_beta_scelte( 'persone', 'Per quante persone cucini di solito?' );
	echo boony_beta_scelte( 'spesa', 'Quanto spendi circa a settimana per mangiare?' );
	echo boony_beta_scelte( 'problema', 'Qual è il tuo problema principale?' );
	?>
	<div class="bb-campo" data-campo="evitare"><label for="bb-evitare">Allergie, intolleranze o alimenti da evitare <small>facoltativo</small></label><textarea id="bb-evitare" name="evitare" rows="2" maxlength="500"></textarea><p class="bb-err" hidden></p></div>
	<div class="bb-campo bb-si" data-campo="evitare_consenso" hidden><label><input type="checkbox" name="evitare_consenso" value="1"><span>Acconsento all’uso di queste informazioni, che possono riguardare la mia salute, solo per migliorare Boony.</span></label><p class="bb-err" hidden></p></div>
	<div class="bb-campo bb-si" data-campo="privacy"><label><input type="checkbox" name="privacy" value="1" required><span>Ho letto l’<?php echo $informativa; // phpcs:ignore ?> e accetto il trattamento dei miei dati per partecipare alla beta.</span></label><p class="bb-err" hidden></p></div>
	<div class="bb-campo bb-si" data-campo="marketing"><label><input type="checkbox" name="marketing" value="1"><span>Voglio ricevere anche novità e offerte di Boony via email. <small>facoltativo</small></span></label></div>
	<div class="bb-miele" aria-hidden="true"><label>Sito web <input type="text" name="sito_web" tabindex="-1" autocomplete="off"></label></div>
	<button type="submit" class="bb-invia"><span data-bb="aperta"<?php echo $s['completa'] ? ' hidden' : ''; ?>>Entra nella beta gratuita</span><span data-bb="completa"<?php echo $s['completa'] ? '' : ' hidden'; ?>>Entra in lista d’attesa</span> <b aria-hidden="true">→</b></button>
	<p class="bb-stato" role="alert" hidden></p>
	<p class="bb-nota">Utilizzeremo la tua email per gestire l’accesso e le comunicazioni relative alla beta. Consulta la <?php echo $pr ? '<a href="' . esc_url( $pr ) . '" target="_blank" rel="noopener">Privacy Policy</a>' : 'Privacy Policy'; // phpcs:ignore ?>.</p>
	<noscript><p class="bb-nota">Per iscriverti attiva JavaScript nel browser.</p></noscript>
</form>
<div class="bb-fatto" tabindex="-1" hidden>
	<h3></h3><p class="bb-dettaglio"></p>
	<div class="bb-passi"><h4>Cosa succede adesso</h4><ol><li><b>Email di conferma.</b> Arriva tra pochi minuti: se non la vedi, guarda nello spam.</li><li><b>Accesso alla beta.</b> <span class="bb-accesso"></span></li><li><b>Il tuo parere.</b> Dopo i primi giorni ti chiederemo com’è andata.</li></ol></div>
</div>
</div>
	<?php
	/* senza a capo tra i tag: wpautop di Divi non aggiunge paragrafi vuoti */
	return preg_replace( '/>\s*\n\s*</', '><', trim( ob_get_clean() ) );
} );
