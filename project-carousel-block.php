<?php
/**
 * Plugin Name:       Project Carousel Block
 * Description:       Project Carousel block: a Swiper-powered image carousel with a spring-following cursor, arrow and dot navigation, hover animations and a built-in lightbox.
 * Version:           1.0.0
 * Requires at least: 6.5
 * Requires PHP:      7.4
 * Author:            oddpixel
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       oddpixel-project-carousel
 *
 * @package OddPixelProjectCarouselBlock
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ODDPIXEL_PCB_VERSION', '1.0.0' );
define( 'ODDPIXEL_PCB_DIR', plugin_dir_path( __FILE__ ) );
define( 'ODDPIXEL_PCB_URL', plugin_dir_url( __FILE__ ) );

require_once ODDPIXEL_PCB_DIR . 'includes/helpers.php';

/**
 * Register the block from its compiled block.json metadata.
 */
function oddpixel_pcb_register_block() {
	register_block_type( ODDPIXEL_PCB_DIR . 'build/project-carousel' );
}
add_action( 'init', 'oddpixel_pcb_register_block' );
