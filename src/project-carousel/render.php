<?php
/**
 * Frontend render for oddpixel/project-carousel.
 *
 * Available variables: $attributes (block.json defaults merged in), $content, $block.
 * Outputs the markup contract described in the block spec; view.js hydrates it.
 *
 * @package OddPixelProjectCarouselBlock
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$spc_items = oddpixel_pcb_prepare_items( $attributes );
if ( empty( $spc_items ) ) {
	return;
}

$spc_icons      = oddpixel_pcb_icons();
$spc_nav_type   = isset( $attributes['navigationType'] ) && is_string( $attributes['navigationType'] ) && '' !== $attributes['navigationType'] ? $attributes['navigationType'] : 'side_by_side';
$spc_show_title = ! empty( $attributes['showTitle'] );
$spc_show_capt  = ! empty( $attributes['showCaption'] );

// Wrapper attributes. WP 7.0+ outputs the anchor `id` itself (block-supports/anchor.php);
// older versions do not for dynamic blocks, so add it only there (never twice: `id` is a merged attribute).
$spc_wrapper_extra = array(
	'class'           => implode( ' ', oddpixel_pcb_wrapper_classes( $attributes ) ),
	'data-spc-config' => wp_json_encode( oddpixel_pcb_frontend_config( $attributes, count( $spc_items ) ) ),
);
if ( ! function_exists( 'wp_apply_anchor_support' ) && ! empty( $attributes['anchor'] ) && is_string( $attributes['anchor'] ) ) {
	$spc_wrapper_extra['id'] = $attributes['anchor'];
}

$spc_open_tag = '<div ' . get_block_wrapper_attributes( $spc_wrapper_extra ) . '>';

/*
 * The CSS custom properties are merged into the style attribute afterwards instead of being
 * passed to get_block_wrapper_attributes(): that function runs `style` through
 * safecss_filter_attr(), which drops any declaration containing a function other than
 * var()/calc()/… — e.g. the default `--spc-dot-color: rgba(0, 0, 0, 0.5)`.
 * oddpixel_pcb_vars_to_style() sanitises the values itself; set_attribute() escapes them.
 */
$spc_style = oddpixel_pcb_vars_to_style( oddpixel_pcb_style_vars( $attributes ) );
if ( '' !== $spc_style && class_exists( 'WP_HTML_Tag_Processor' ) ) {
	$spc_processor = new WP_HTML_Tag_Processor( $spc_open_tag );
	if ( $spc_processor->next_tag() ) {
		$spc_existing = $spc_processor->get_attribute( 'style' );
		$spc_existing = is_string( $spc_existing ) ? rtrim( trim( $spc_existing ), ';' ) : '';
		$spc_processor->set_attribute( 'style', '' === $spc_existing ? $spc_style : $spc_existing . ';' . $spc_style );
		$spc_open_tag = $spc_processor->get_updated_html();
	}
}

$spc_arrow_set = array();
if ( ! empty( $attributes['showArrowNavigation'] ) ) {
	$spc_arrow_key = isset( $attributes['arrowIcon'] ) && is_string( $attributes['arrowIcon'] ) ? $attributes['arrowIcon'] : '';
	$spc_arrow_set = $spc_icons['arrowSets'][ $spc_arrow_key ] ?? ( $spc_icons['arrowSets']['chevron'] ?? array() );
}

// phpcs:disable WordPress.Security.EscapeOutput.OutputNotEscaped -- SVG markup comes from the plugin's own includes/icons.json; the opening tag is built by get_block_wrapper_attributes()/WP_HTML_Tag_Processor.
echo $spc_open_tag;

if ( ! empty( $attributes['showArrowNavigation'] ) ) :
	?>
	<div class="spc-arrows">
		<button type="button" class="spc-arrow spc-arrow--prev" aria-label="<?php echo esc_attr__( 'Previous slide', 'oddpixel-project-carousel' ); ?>"><span class="spc-arrow__icon"><?php echo $spc_arrow_set['prev'] ?? ''; ?></span></button>
		<button type="button" class="spc-arrow spc-arrow--next" aria-label="<?php echo esc_attr__( 'Next slide', 'oddpixel-project-carousel' ); ?>"><span class="spc-arrow__icon"><?php echo $spc_arrow_set['next'] ?? ''; ?></span></button>
	</div>
	<?php
endif;
?>
	<div class="swiper spc-swiper">
		<?php if ( oddpixel_pcb_has_pagination_at( $attributes, 'top' ) ) : ?>
		<div class="swiper-pagination spc-pagination spc-pagination--top"></div>
		<?php endif; ?>
		<?php if ( 'side_by_side' === $spc_nav_type ) : ?>
		<div class="spc-side-nav">
			<div class="swiper-button-prev spc-side-nav__prev"><?php echo $spc_icons['sideNav']['prev'] ?? ''; ?></div>
			<div class="swiper-button-next spc-side-nav__next"><?php echo $spc_icons['sideNav']['next'] ?? ''; ?></div>
		</div>
		<?php endif; ?>
		<div class="swiper-wrapper">
			<?php
			foreach ( $spc_items as $spc_item ) :
				$spc_tag   = 'a' === $spc_item['tag'] ? 'a' : 'div';
				$spc_attrs = ' class="swiper-slide spc-slide"';
				if ( 'a' === $spc_tag ) {
					$spc_attrs .= ' href="' . esc_url( $spc_item['href'] ) . '"';
					if ( '' !== $spc_item['lightbox'] ) {
						$spc_attrs .= ' data-spc-lightbox="' . esc_url( $spc_item['lightbox'] ) . '"';
						if ( '' !== $spc_item['lightbox_caption'] ) {
							$spc_attrs .= ' data-spc-lightbox-caption="' . esc_attr( $spc_item['lightbox_caption'] ) . '"';
						}
					}
					if ( '' !== $spc_item['target'] ) {
						$spc_attrs .= ' target="' . esc_attr( $spc_item['target'] ) . '"';
					}
					if ( '' !== $spc_item['rel'] ) {
						$spc_attrs .= ' rel="' . esc_attr( $spc_item['rel'] ) . '"';
					}
				}
				$spc_has_title   = $spc_show_title && '' !== $spc_item['title'];
				$spc_has_caption = $spc_show_capt && '' !== $spc_item['caption'];
				?>
			<<?php echo $spc_tag . $spc_attrs; ?>>
				<div class="spc-slide__media">
					<img class="spc-slide__img" src="<?php echo esc_url( $spc_item['src'] ); ?>"<?php echo $spc_item['width'] > 0 ? ' width="' . esc_attr( (string) $spc_item['width'] ) . '"' : ''; ?><?php echo $spc_item['height'] > 0 ? ' height="' . esc_attr( (string) $spc_item['height'] ) . '"' : ''; ?> alt="<?php echo esc_attr( $spc_item['alt'] ); ?>" loading="lazy" decoding="async">
				</div>
				<?php
				// Inline spans on one line: no extra whitespace between title, separator and caption (matches the editor preview).
				if ( $spc_has_title || $spc_has_caption ) {
					echo '<div class="spc-slide__content">';
					if ( $spc_has_title ) {
						echo '<span class="spc-slide__title">' . esc_html( $spc_item['title'] ) . '</span>';
					}
					if ( $spc_has_title && $spc_has_caption ) {
						echo '<span class="spc-slide__separator"> — </span>';
					}
					if ( $spc_has_caption ) {
						echo '<span class="spc-slide__caption">' . esc_html( $spc_item['caption'] ) . '</span>';
					}
					echo "</div>\n";
				}
				?>
			</<?php echo $spc_tag; ?>>
			<?php endforeach; ?>
		</div>
		<?php if ( oddpixel_pcb_has_pagination_at( $attributes, 'bottom' ) ) : ?>
		<div class="swiper-pagination spc-pagination spc-pagination--bottom"></div>
		<?php endif; ?>
	</div>
<?php
if ( 'follow' === $spc_nav_type ) :
	$spc_cursor_style = oddpixel_pcb_vars_to_style( oddpixel_pcb_cursor_style_vars( $attributes ) );
	$spc_icon_key     = isset( $attributes['cursorButtonIcon'] ) && is_string( $attributes['cursorButtonIcon'] ) ? $attributes['cursorButtonIcon'] : '';
	$spc_icon_svg     = ( '' !== $spc_icon_key && 'none' !== $spc_icon_key ) ? ( $spc_icons['cursorIcons'][ $spc_icon_key ]['svg'] ?? '' ) : '';
	$spc_icon_html    = '' !== $spc_icon_svg ? '<span class="spc-cursor__icon">' . $spc_icon_svg . '</span>' : '';
	$spc_icon_left    = isset( $attributes['cursorButtonIconPosition'] ) && 'left' === $attributes['cursorButtonIconPosition'];
	$spc_button_text  = isset( $attributes['cursorButtonText'] ) && is_scalar( $attributes['cursorButtonText'] ) ? (string) $attributes['cursorButtonText'] : '';
	?>
	<template class="spc-cursor-template">
		<div class="spc-cursor"<?php echo '' !== $spc_cursor_style ? ' style="' . esc_attr( $spc_cursor_style ) . '"' : ''; ?> aria-hidden="true">
			<div class="spc-cursor__inner">
				<span class="spc-cursor__arrow spc-cursor__arrow--left"><?php echo $spc_icons['cursorArrow']['left'] ?? ''; ?></span>
				<span class="spc-cursor__arrow spc-cursor__arrow--right"><?php echo $spc_icons['cursorArrow']['right'] ?? ''; ?></span>
				<?php if ( ! empty( $attributes['showCursorButton'] ) ) : ?>
				<span class="spc-cursor__button"><?php echo $spc_icon_left ? $spc_icon_html : ''; ?><span class="spc-cursor__text"><?php echo esc_html( $spc_button_text ); ?></span><?php echo $spc_icon_left ? '' : $spc_icon_html; ?></span>
				<?php endif; ?>
			</div>
		</div>
	</template>
	<?php
endif;
?>
</div>
<?php
// phpcs:enable WordPress.Security.EscapeOutput.OutputNotEscaped
