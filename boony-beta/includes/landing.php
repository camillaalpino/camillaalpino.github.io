<?php
/* Landing in Divi: crea la pagina in bozza con moduli nativi, carica le immagini nella libreria e ne gestisce stile e movimento. */
defined( 'ABSPATH' ) || exit;

function boony_landing_attiva() {
	return is_singular( 'page' ) && get_post_meta( get_queried_object_id(), '_boony_landing', true );
}
add_filter( 'body_class', function ( $c ) {
	if ( boony_landing_attiva() ) {
		$c[] = 'bn-pagina';
	}
	return $c;
} );
/* lo script emoji di WordPress scrive nella memoria del browser: qui non serve */
add_action( 'wp', function () {
	if ( boony_landing_attiva() ) {
		remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
	}
} );
add_action( 'wp_enqueue_scripts', function () {
	if ( boony_landing_attiva() ) {
		boony_beta_risorse();
		wp_enqueue_style( 'boony-landing', plugins_url( 'landing/landing.css', BOONY_BETA_FILE ), array( 'boony-beta' ), BOONY_BETA_VERSIONE );
		wp_enqueue_script( 'boony-landing', plugins_url( 'landing/landing.js', BOONY_BETA_FILE ), array(), BOONY_BETA_VERSIONE, true );
	}
}, 20 );

function boony_landing_dati() {
	static $d = null;
	if ( null === $d ) {
		$d = json_decode( file_get_contents( BOONY_BETA_DIR . 'landing/prova.json' ), true );
	}
	return $d;
}

/* [boony_prova]: il menù che cambia con il budget. I menù sono stati calcolati con Boony. */
add_shortcode( 'boony_prova', function () {
	$d    = boony_landing_dati();
	$base = plugins_url( 'landing/piatti/', BOONY_BETA_FILE );
	$m    = $d['menu']['tutto60'];
	$tess = '';
	$li   = '';
	foreach ( $m['g'][0] as $i => $p ) {
		$img   = esc_url( $base . 'p' . $p[2] . '.webp' );
		$tess .= '<span class="bn-tess" aria-hidden="true"><img src="' . $img . '" alt="" width="176" height="176"></span>';
		$li   .= '<li><span style="--t:' . array( '#fde693', '#ffc1a1', '#d8c7f9' )[ $i ] . '"><img src="' . $img . '" alt="" width="176" height="176"></span><span><small>' . esc_html( $d['pasti'][ $i ] . ', ' . ( $p[1] ? $p[1] . ' min' : 'già pronto' ) ) . '</small><b>' . esc_html( $p[0] ) . '</b></span></li>';
	}
	$diete = '';
	foreach ( array( 'tutto' => 'Di tutto', 'veg' => 'Vegetariano', 'vegan' => 'Vegano' ) as $k => $n ) {
		$diete .= '<button type="button" data-dieta="' . $k . '" aria-pressed="' . ( 'tutto' === $k ? 'true' : 'false' ) . '">' . $n . '</button>';
	}
	$giorni = '';
	foreach ( array( 'Lunedì', 'Martedì', 'Mercoledì' ) as $k => $n ) {
		$giorni .= '<button type="button" data-g="' . $k . '" aria-pressed="' . ( $k ? 'false' : 'true' ) . '">' . $n . '</button>';
	}
	$json = wp_json_encode( $d + array( 'img' => $base ), JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE );
	return '<div class="bn-prova">' . $tess . '<div class="bn-cornice"><label for="bn-budget">Quanto vuoi spendere a settimana?</label><div class="bn-soldi"><output for="bn-budget">60</output> €</div><input id="bn-budget" type="range" min="0" max="' . ( count( $d['budget'] ) - 1 ) . '" step="1" value="2" aria-valuetext="60 euro a settimana"><div class="bn-tasti" role="group" aria-label="Come mangi">' . $diete . '</div>'
		. '<div class="bn-conto">Costo stimato della spesa<b>' . number_format( $m['c'], 2, ',', '.' ) . ' €</b><s style="--quota:' . round( $m['c'] / 60, 3 ) . '"></s><em style="font-style:normal">' . number_format( 60 - $m['c'], 2, ',', '.' ) . ' € sotto il budget</em></div>'
		. '<div class="bn-tasti" role="group" aria-label="Giorno">' . $giorni . '</div><ul class="bn-piatti" aria-live="polite">' . $li . '</ul></div><p class="bn-nota">Menù calcolati da Boony per una persona, 28 pasti a settimana. I prezzi sono stime.</p><script type="application/json">' . $json . '</script></div>';
} );

/* [boony_nastro]: i piatti che scorrono */
add_shortcode( 'boony_nastro', function () {
	$v = array();
	foreach ( boony_landing_dati()['menu'] as $m ) {
		foreach ( $m['g'] as $g ) {
			foreach ( $g as $p ) {
				if ( mb_strlen( $p[0] ) < 42 ) {
					$v[ $p[0] ] = $p[2];
				}
			}
		}
	}
	$h = '';
	foreach ( array_slice( $v, 0, 14, true ) as $n => $i ) {
		$h .= '<span><img src="' . esc_url( plugins_url( "landing/piatti/p$i.webp", BOONY_BETA_FILE ) ) . '" alt="" width="176" height="176" loading="lazy">' . esc_html( $n ) . '</span>';
	}
	return '<div class="bn-striscia" aria-hidden="true">' . $h . $h . '</div>';
} );

/* [boony_piede_link]: collegamenti in fondo, sempre allineati alle impostazioni */
add_shortcode( 'boony_piede_link', function () {
	$pr = boony_beta_privacy_url();
	$te = boony_beta_opz( 'termini_url' );
	return ( $pr ? '<a href="' . esc_url( $pr ) . '">Privacy Policy</a>' : '' ) . ( $te ? '<a href="' . esc_url( $te ) . '">Termini di utilizzo</a>' : '' ) . '<a href="mailto:' . esc_attr( boony_beta_opz( 'assistenza' ) ) . '">Contatti</a>';
} );

/* ---------- composizione Divi ---------- */
function boony_divi( $modulo, $attr, $dentro = '' ) {
	$a = '';
	foreach ( $attr + array( '_builder_version' => '4.27.9', 'global_colors_info' => '{}' ) as $k => $v ) {
		$a .= ' ' . $k . '="' . $v . '"';
	}
	return "[et_pb_$modulo$a]{$dentro}[/et_pb_$modulo]";
}
/* spaziature sopra e sotto: computer, telefono */
function boony_divi_sezione( $nome, $classe, $sfondo, $pad, $righe, $altro = array() ) {
	$p = function ( $x ) {
		return "{$x[0]}px||{$x[1]}px||false|false";
	};
	return boony_divi( 'section', $altro + array(
		'fb_built'                   => '1',
		'admin_label'                => $nome,
		'module_class'               => $classe,
		'background_color'           => $sfondo,
		'custom_padding'             => $p( $pad[0] ),
		'custom_padding_tablet'      => $p( $pad[1] ),
		'custom_padding_phone'       => $p( $pad[1] ),
		'custom_padding_last_edited' => 'on|phone',
	), $righe );
}
function boony_divi_riga( $colonne, $classe = '' ) {
	$t = array( 1 => '4_4', 2 => '1_2', 3 => '1_3' )[ count( $colonne ) ];
	$h = '';
	foreach ( $colonne as $c ) {
		$h .= boony_divi( 'column', array( 'type' => $t ), $c );
	}
	return boony_divi( 'row', ( count( $colonne ) > 1 ? array( 'column_structure' => implode( ',', array_fill( 0, count( $colonne ), $t ) ) ) : array() ) + ( $classe ? array( 'module_class' => $classe ) : array() ) + array( 'width' => '90%', 'max_width' => '1440px', 'custom_padding' => '0px||0px||true|false' ), $h );
}
function boony_divi_testo( $html, $classe = '' ) {
	return boony_divi( 'text', $classe ? array( 'module_class' => $classe ) : array(), $html );
}
function boony_divi_bottone( $testo, $classe = '' ) {
	return boony_divi( 'button', array( 'button_text' => $testo, 'button_url' => '#beta', 'module_class' => trim( "bn-btn bn-cta-beta $classe" ), 'custom_button' => 'on', 'button_use_icon' => 'off' ) );
}
function boony_divi_foto( $src, $alt, $classe ) {
	return boony_divi( 'image', array( 'src' => esc_url( $src ), 'alt' => esc_attr( $alt ), 'module_class' => $classe ) );
}

function boony_landing_contenuto( $img ) {
	$logo  = '<span class="bn-logo" role="img" aria-label="Boony">b<i></i><i></i>ny</span>';
	$occhi = '<span class="bn-occhi" aria-hidden="true"><i></i><i></i></span>';
	$h     = boony_divi_sezione( 'Apertura', 'bn-hero bn-chiaro', '#143c27', array( array( 110, 70 ), array( 88, 56 ) ), boony_divi_riga( array(
		boony_divi_testo( '<p>' . $logo . '</p>', 'bn-testata' )
		. boony_divi_testo( '<p>Beta gratuita — accesso anticipato</p>', 'bn-badge' )
		. boony_divi_testo( '<h1><span>Tu scegli il budget.</span> <span class="lime">Boony pensa al menù.</span></h1>' )
		. boony_divi_testo( '<p class="lead">Organizza una settimana di pasti in pochi minuti, con ricette su misura, calorie, macronutrienti e lista della spesa già pronta.</p>', 'bn-intro' )
		. boony_divi_bottone( 'Prova Boony gratis', 'bn-lime' )
		. boony_divi( 'code', array( 'admin_label' => 'Posti rimasti' ), '[boony_posti]' )
		. boony_divi_testo( '<p class="note">Nessuna carta di credito. Nessun account da creare per usare l’app.</p>' ),
		boony_divi( 'code', array( 'admin_label' => 'Prova del menù' ), '[boony_prova]' ),
	) ) );
	$h .= boony_divi_sezione( 'Problema', 'bn-prob', '#d6ea87', array( array( 100, 110 ), array( 60, 64 ) ),
		boony_divi_riga( array( boony_divi_testo( '<p>' . $occhi . '</p>' ) . boony_divi_testo( '<h2><span>“Cosa cucino oggi?”</span> <span>Anche basta.</span></h2>', 'maxi' ) ) )
		. boony_divi_riga( array(
			boony_divi_testo( '<p class="lead">Decidere cosa mangiare, calcolare le porzioni, rispettare il budget e fare la lista della spesa.</p>' ),
			boony_divi_testo( '<p>Ogni giorno. </p><p>Ogni settimana.</p>', 'bn-ogni' ),
			boony_divi_testo( '<p class="lead">Mangiare bene non dovrebbe essere un secondo lavoro.</p><p class="lead"><strong>Per questo abbiamo creato Boony.</strong></p>' ),
		), 'bn-tre' ) );
	$h .= boony_divi_sezione( 'Nastro dei piatti', 'bn-nastro', '#143c27', array( array( 0, 0 ), array( 0, 0 ) ), boony_divi_riga( array( boony_divi( 'code', array( 'admin_label' => 'Nastro scorrevole' ), '[boony_nastro]' ) ) ) );
	$passo = function ( $n, $t, $p ) {
		return boony_divi_testo( "<b>0$n.</b><h3>$t</h3><p>$p</p>", "bn-passo p$n" );
	};
	$h .= boony_divi_sezione( 'Come funziona', 'bn-come', '#f8f7ee', array( array( 120, 110 ), array( 72, 68 ) ),
		boony_divi_riga( array( boony_divi_testo( '<h2><span>Cinque domande.</span> <span>Sette giorni organizzati.</span></h2>', 'maxi' ) ) )
		. boony_divi_riga( array(
			$passo( 1, 'Raccontaci le tue abitudini', 'Scegli cosa mangi, quanto vuoi spendere, per quante persone cucini e quali sono i tuoi obiettivi nutrizionali.' )
			. $passo( 2, 'Scopri il tuo menù', 'Ricevi le ricette della settimana con ingredienti, porzioni e preparazioni. Cambia quello che non ti convince.' )
			. $passo( 3, 'Vai a fare la spesa', 'Trovi la lista già organizzata per reparto, con quantità, confezioni e costo stimato.' ),
			boony_divi_foto( $img['app-persone'], 'Prima domanda di Boony: per chi cucini e quando inizia il menù', 'bn-schermo s1' )
			. boony_divi_foto( $img['app-menu-giorno'], 'Il menù del lunedì con colazione, pranzo e spuntino', 'bn-schermo s2' )
			. boony_divi_foto( $img['app-spesa'], 'La lista della spesa divisa per reparto, con quantità e prezzi', 'bn-schermo s3' ),
		), 'bn-passi' )
		. boony_divi_riga( array( boony_divi_bottone( 'Voglio il mio menù gratuito' ) ) ) );
	$h .= boony_divi_sezione( 'Vantaggi: titolo', 'bn-vtit bn-chiaro', '#143c27', array( array( 100, 96 ), array( 68, 68 ) ), boony_divi_riga( array( boony_divi_testo( '<h2><span class="lime">Meno pensieri.</span> <span>Più tempo per te.</span></h2>', 'maxi' ) ) ) );
	foreach ( array(
		array( 'budget', '#fde693', '', 'Spendi con più consapevolezza', 'Imposta il tuo budget e scopri quanto potrebbe costarti la spesa prima di entrare al supermercato.', 'Scelta del budget settimanale: 60 €, circa 8,57 € al giorno' ),
		array( 'avanzi', '#ffc1a1', 'bn-inv bn-alto', 'Cucini una volta, mangi due', 'Alcune cene diventano il pranzo di domani. Meno tempo ai fornelli, più organizzazione.', 'Lunedì sera cucini il doppio, martedì a pranzo è già pronto' ),
		array( 'calorie', '#d8c7f9', '', 'Tieni d’occhio calorie e macro', 'Inserisci i tuoi obiettivi e consulta i valori nutrizionali stimati di ogni pasto.', 'Impostazione delle calorie giornaliere e dei macronutrienti' ),
		array( 'preferenze', '#fdbdca', 'bn-inv', 'Mangia quello che ti piace', 'Personalizza il menù secondo le tue preferenze ed escludi gli ingredienti che vuoi evitare.', 'Scelta dello stile alimentare e degli ingredienti da evitare' ),
	) as $v ) {
		$h .= boony_divi_sezione( 'Vantaggio: ' . $v[0], trim( 'bn-vant ' . $v[2] ), $v[1], array( array( 0, 0 ), array( 0, 0 ) ), boony_divi_riga( array( boony_divi_testo( "<h3>{$v[3]}</h3><p>{$v[4]}</p>" ), boony_divi_foto( $img[ 'app-' . $v[0] ], $v[5], 'bn-tel' ) ) ) );
	}
	$h .= boony_divi_sezione( 'Modulo della beta', 'bn-beta bn-chiaro', '#1b6b3e', array( array( 110, 110 ), array( 70, 70 ) ), boony_divi_riga( array(
		boony_divi( 'code', array( 'admin_label' => 'Titolo e testo', 'module_class' => 'bn-lato' ), '[boony_beta_testo]' ),
		boony_divi( 'code', array( 'admin_label' => 'Modulo di iscrizione' ), '[boony_beta]' ),
	) ), array( 'module_id' => 'beta' ) );
	$faq = '';
	foreach ( array(
		'Boony è davvero gratis?'                         => 'Sì, durante la beta puoi utilizzare Boony gratuitamente, senza carta di credito o rinnovi automatici.',
		'Devo scaricare qualcosa?'                        => 'No, puoi utilizzare Boony direttamente dal browser del tuo smartphone.',
		'Posso decidere quanto spendere?'                 => 'Certo. Boony cerca di rispettare il tuo budget e ti mostra il costo stimato della spesa. Puoi anche correggere i prezzi.',
		'Posso personalizzare il menù?'                   => 'Sì. Puoi scegliere pasti, porzioni, preferenze alimentari, calorie e macronutrienti e sostituire le ricette.',
		'Boony è adatto a chi ha allergie o intolleranze?' => 'Puoi escludere determinati ingredienti. I filtri e i valori nutrizionali sono ancora in fase di verifica. Boony non garantisce l’assenza di allergeni e non sostituisce un professionista della nutrizione.',
	) as $d => $r ) {
		$faq .= boony_divi( 'accordion_item', array( 'title' => $d, 'open' => $faq ? 'off' : 'on' ), "<p>$r</p>" );
	}
	$h .= boony_divi_sezione( 'Domande', 'bn-faq', '#f8f7ee', array( array( 110, 110 ), array( 70, 70 ) ), boony_divi_riga( array( boony_divi_testo( '<h2>Prima di iniziare...</h2>' ), boony_divi( 'accordion', array(), $faq ) ) ) );
	$h .= boony_divi_sezione( 'Chiusura', 'bn-fine', '#d6ea87', array( array( 110, 110 ), array( 70, 70 ) ), boony_divi_riga( array(
		boony_divi_testo( '<h2>E se questa domenica non dovessi pensare al menù della settimana?</h2>' ) . boony_divi_testo( '<p class="bn-lascia">Lascia fare a Boony.</p>' ) . boony_divi_bottone( 'Organizza la mia settimana gratis' ),
		boony_divi_testo( '<p>' . $occhi . '<br><span class="bocca" aria-hidden="true"></span></p>', 'bn-faccia' ),
	) ) );
	$h .= boony_divi_sezione( 'Footer', 'bn-piede', '#143c27', array( array( 52, 110 ), array( 44, 110 ) ), boony_divi_riga( array( boony_divi_testo( '<p>' . $logo . '</p>' ), boony_divi_testo( '<p>Mangia bene. Spendi il giusto. Pensaci meno.</p>' ), boony_divi( 'code', array( 'admin_label' => 'Collegamenti' ), '[boony_piede_link]' ) ) ) );
	$h .= boony_divi_sezione( 'Pulsante fisso', 'bn-fisso', 'rgba(0,0,0,0)', array( array( 0, 0 ), array( 0, 0 ) ), boony_divi_riga( array( boony_divi_bottone( 'Prova Boony gratis', 'bn-lime' ) ) ) );
	return $h;
}

/* ---------- creazione ---------- */
function boony_landing_immagini() {
	require_once ABSPATH . 'wp-admin/includes/image.php';
	$fatte = (array) get_option( 'boony_landing_img', array() );
	$url   = array();
	foreach ( glob( BOONY_BETA_DIR . 'landing/img/*.webp' ) as $f ) {
		$n = basename( $f, '.webp' );
		if ( empty( $fatte[ $n ] ) || ! wp_get_attachment_url( $fatte[ $n ] ) ) {
			$u = wp_upload_bits( "boony-$n.webp", null, file_get_contents( $f ) );
			if ( ! empty( $u['error'] ) ) {
				return new WP_Error( 'img', 'Immagine non caricata: ' . $u['error'] );
			}
			$id = wp_insert_attachment( array( 'post_mime_type' => 'image/webp', 'post_title' => "Boony $n", 'post_status' => 'inherit' ), $u['file'], 0, true );
			if ( is_wp_error( $id ) ) {
				return $id;
			}
			wp_update_attachment_metadata( $id, wp_generate_attachment_metadata( $id, $u['file'] ) );
			$fatte[ $n ] = $id;
			update_option( 'boony_landing_img', $fatte, false );
		}
		$url[ $n ] = wp_get_attachment_url( $fatte[ $n ] );
	}
	return $url;
}
function boony_landing_crea() {
	if ( 'Divi' !== get_template() && ! defined( 'ET_BUILDER_PLUGIN_VERSION' ) ) {
		return new WP_Error( 'divi', 'Questa landing è fatta con Divi: attiva prima il tema Divi.' );
	}
	$gia = (int) get_option( 'boony_landing_id' );
	if ( $gia && get_post( $gia ) && 'trash' !== get_post_status( $gia ) ) {
		return new WP_Error( 'gia', 'La landing esiste già. Per rifarla da capo sposta prima quella attuale nel cestino.' );
	}
	$img = boony_landing_immagini();
	if ( is_wp_error( $img ) ) {
		return $img;
	}
	$id = wp_insert_post( wp_slash( array(
		'post_type'    => 'page',
		'post_status'  => 'draft',
		'post_title'   => 'Boony, la beta gratuita',
		'post_name'    => 'beta',
		'post_content' => boony_landing_contenuto( $img ),
		'post_excerpt' => 'Organizza una settimana di pasti in pochi minuti, con ricette su misura, calorie, macronutrienti e lista della spesa già pronta.',
		'meta_input'   => array(
			'_boony_landing'             => 1,
			'_wp_page_template'          => 'page-template-blank.php',
			'_et_pb_use_builder'         => 'on',
			'_et_pb_page_layout'         => 'et_no_sidebar',
			'_et_pb_built_for_post_type' => 'page',
			'_et_pb_old_content'         => '',
		),
	) ), true );
	if ( is_wp_error( $id ) ) {
		return $id;
	}
	update_option( 'boony_landing_id', $id, false );
	$o            = wp_parse_args( (array) get_option( 'boony_beta', array() ), boony_beta_predefinite() );
	$o['landing'] = home_url( '/beta/' );
	update_option( 'boony_beta', $o );
	/* informativa della beta: una bozza da completare e far verificare */
	if ( ! get_option( 'boony_privacy_id' ) ) {
		$p = wp_insert_post( wp_slash( array( 'post_type' => 'page', 'post_status' => 'draft', 'post_title' => 'Privacy della beta di Boony', 'post_name' => 'privacy-beta', 'post_content' => file_get_contents( BOONY_BETA_DIR . 'landing/informativa.html' ) ) ) );
		update_option( 'boony_privacy_id', $p, false );
	}
	return 'Landing creata in bozza. Nessuna pagina esistente è stata modificata.';
}
function boony_beta_scheda_landing() {
	$id = (int) get_option( 'boony_landing_id' );
	$c  = $id ? get_post_status( $id ) : false;
	echo '<div class="bba-box"><h2>Landing in Divi</h2>';
	if ( $c && 'trash' !== $c ) {
		echo '<p>Stato: <b>' . esc_html( 'publish' === $c ? 'pubblicata' : 'in bozza' ) . '</b></p><p><a class="button button-primary" target="_blank" href="' . esc_url( 'publish' === $c ? get_permalink( $id ) : get_preview_post_link( $id ) ) . '">Guarda la landing</a> <a class="button" href="' . esc_url( get_edit_post_link( $id, 'raw' ) ) . '">Modifica con Divi</a></p>';
	} else {
		echo '<p>Crea una pagina nuova, in bozza, con sezioni e moduli Divi già pronti. La home e le altre pagine non cambiano.</p>' . boony_beta_form( 'landing', '<button class="button button-primary button-hero">Crea la landing in bozza</button>' ); // phpcs:ignore
	}
	echo '</div><div class="bba-box"><h2>Prima di pubblicare</h2><ol><li>Completa e pubblica la pagina “Privacy della beta di Boony”, poi incolla il suo indirizzo nelle Impostazioni.</li><li>Iscriviti con una tua email e controlla che la conferma arrivi.</li><li>Prova la pagina dal telefono e pubblicala.</li></ol></div>';
}
boony_beta_azione( 'landing', 'boony_landing_crea' );
