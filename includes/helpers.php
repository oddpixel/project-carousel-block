<?php
/**
 * Server-side helpers for the Project Carousel block.
 *
 * IMPORTANT: the style/class/config functions in this file mirror
 * src/project-carousel/shared/style-vars.ts function by function and must
 * produce identical output (the editor preview uses the TS version, the
 * frontend uses this one). JavaScript semantics are reproduced on purpose:
 * "empty" means null / '' only (never "0", 0 or "0px"), truthiness follows
 * JS rules ("0" is truthy), and String() conversion follows JS rules.
 *
 * @package OddPixelProjectCarouselBlock
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'oddpixel_pcb_is_empty' ) ) {
	/**
	 * Mirror of TS `isEmpty`: only null (undefined) and '' are empty.
	 *
	 * @param mixed $value Value.
	 * @return bool
	 */
	function oddpixel_pcb_is_empty( $value ) {
		return null === $value || '' === $value;
	}
}

if ( ! function_exists( 'oddpixel_pcb_js_truthy' ) ) {
	/**
	 * JavaScript truthiness: false for null, false, 0, 0.0, NaN and ''. Everything
	 * else (including "0" and empty arrays/objects) is truthy.
	 *
	 * @param mixed $value Value.
	 * @return bool
	 */
	function oddpixel_pcb_js_truthy( $value ) {
		if ( null === $value || false === $value || '' === $value ) {
			return false;
		}
		if ( is_int( $value ) ) {
			return 0 !== $value;
		}
		if ( is_float( $value ) ) {
			return 0.0 !== $value && ! is_nan( $value );
		}
		return true;
	}
}

if ( ! function_exists( 'oddpixel_pcb_js_string' ) ) {
	/**
	 * JavaScript String() conversion for scalar values.
	 *
	 * @param mixed $value Value.
	 * @return string
	 */
	function oddpixel_pcb_js_string( $value ) {
		if ( null === $value ) {
			return 'null';
		}
		if ( is_bool( $value ) ) {
			return $value ? 'true' : 'false';
		}
		if ( is_float( $value ) ) {
			if ( is_nan( $value ) ) {
				return 'NaN';
			}
			if ( floor( $value ) === $value && abs( $value ) < 1e15 ) {
				return (string) (int) $value;
			}
			return (string) $value;
		}
		if ( is_array( $value ) || is_object( $value ) ) {
			// Not reachable with valid attributes; JS would give "[object Object]".
			return '';
		}
		return (string) $value;
	}
}

if ( ! function_exists( 'oddpixel_pcb_resolve_responsive' ) ) {
	/**
	 * Resolve a responsive value with per-device inheritance
	 * (mobile → tablet → desktop → fallback). Mirror of `resolveResponsive`.
	 *
	 * @param mixed $value    Responsive array { desktop, tablet, mobile } (or anything).
	 * @param mixed $fallback Fallback for an empty desktop value.
	 * @return array{desktop: mixed, tablet: mixed, mobile: mixed}
	 */
	function oddpixel_pcb_resolve_responsive( $value, $fallback ) {
		$value   = is_array( $value ) ? $value : array();
		$desktop = isset( $value['desktop'] ) && '' !== $value['desktop'] ? $value['desktop'] : $fallback;
		$tablet  = isset( $value['tablet'] ) && '' !== $value['tablet'] ? $value['tablet'] : $desktop;
		$mobile  = isset( $value['mobile'] ) && '' !== $value['mobile'] ? $value['mobile'] : $tablet;

		return array(
			'desktop' => $desktop,
			'tablet'  => $tablet,
			'mobile'  => $mobile,
		);
	}
}

if ( ! function_exists( 'oddpixel_pcb_box_to_css' ) ) {
	/**
	 * "t r b l" shorthand, or '' when no side is set. Unset sides become 0.
	 * Mirror of `boxToCss`.
	 *
	 * @param mixed $box Box array { top, right, bottom, left }.
	 * @return string
	 */
	function oddpixel_pcb_box_to_css( $box ) {
		if ( ! is_array( $box ) ) {
			return '';
		}
		$sides = array(
			$box['top'] ?? null,
			$box['right'] ?? null,
			$box['bottom'] ?? null,
			$box['left'] ?? null,
		);
		$all_empty = true;
		foreach ( $sides as $side ) {
			if ( ! oddpixel_pcb_is_empty( $side ) ) {
				$all_empty = false;
				break;
			}
		}
		if ( $all_empty ) {
			return '';
		}
		$out = array();
		foreach ( $sides as $side ) {
			$out[] = oddpixel_pcb_is_empty( $side ) ? '0' : oddpixel_pcb_js_string( $side );
		}
		return implode( ' ', $out );
	}
}

if ( ! function_exists( 'oddpixel_pcb_set_var' ) ) {
	/**
	 * Mirror of TS `setVar`.
	 *
	 * @param array  $vars  Vars (by reference).
	 * @param string $name  Custom property name.
	 * @param mixed  $value Value.
	 */
	function oddpixel_pcb_set_var( array &$vars, $name, $value ) {
		if ( ! oddpixel_pcb_is_empty( $value ) ) {
			$vars[ $name ] = oddpixel_pcb_js_string( $value );
		}
	}
}

if ( ! function_exists( 'oddpixel_pcb_set_responsive_var' ) ) {
	/**
	 * Emits --name, --name-tablet, --name-mobile for each non-empty device value
	 * (no inheritance: CSS does that). Mirror of TS `setResponsiveVar`.
	 *
	 * @param array         $vars      Vars (by reference).
	 * @param string        $name      Custom property base name.
	 * @param mixed         $value     Responsive value.
	 * @param callable|null $transform Value transform (default: JS String()).
	 */
	function oddpixel_pcb_set_responsive_var( array &$vars, $name, $value, $transform = null ) {
		if ( ! is_array( $value ) ) {
			return;
		}
		$suffix = array(
			'desktop' => '',
			'tablet'  => '-tablet',
			'mobile'  => '-mobile',
		);
		foreach ( $suffix as $device => $sfx ) {
			$raw = $value[ $device ] ?? null;
			if ( oddpixel_pcb_is_empty( $raw ) ) {
				continue;
			}
			$out = $transform ? call_user_func( $transform, $raw ) : oddpixel_pcb_js_string( $raw );
			if ( ! oddpixel_pcb_is_empty( $out ) ) {
				$vars[ $name . $sfx ] = $out;
			}
		}
	}
}

if ( ! function_exists( 'oddpixel_pcb_set_typography_vars' ) ) {
	/**
	 * Mirror of TS `setTypographyVars`.
	 *
	 * @param array  $vars   Vars (by reference).
	 * @param string $prefix Custom property prefix.
	 * @param mixed  $t      Typography value.
	 */
	function oddpixel_pcb_set_typography_vars( array &$vars, $prefix, $t ) {
		if ( ! is_array( $t ) ) {
			return;
		}
		oddpixel_pcb_set_var( $vars, $prefix . '-font-family', $t['fontFamily'] ?? null );
		oddpixel_pcb_set_var( $vars, $prefix . '-font-size', $t['fontSize'] ?? null );
		oddpixel_pcb_set_var( $vars, $prefix . '-font-weight', $t['fontWeight'] ?? null );
		oddpixel_pcb_set_var( $vars, $prefix . '-line-height', $t['lineHeight'] ?? null );
		oddpixel_pcb_set_var( $vars, $prefix . '-letter-spacing', $t['letterSpacing'] ?? null );
		oddpixel_pcb_set_var( $vars, $prefix . '-text-transform', $t['textTransform'] ?? null );
	}
}

if ( ! function_exists( 'oddpixel_pcb_set_border_vars' ) ) {
	/**
	 * Mirror of TS `setBorderVars`.
	 *
	 * @param array  $vars   Vars (by reference).
	 * @param string $prefix Custom property prefix.
	 * @param mixed  $b      Border value { color, style, width }.
	 */
	function oddpixel_pcb_set_border_vars( array &$vars, $prefix, $b ) {
		if ( ! is_array( $b ) ) {
			return;
		}
		$width = $b['width'] ?? null;
		$style = $b['style'] ?? null;
		oddpixel_pcb_set_var( $vars, $prefix . '-width', $width );
		oddpixel_pcb_set_var(
			$vars,
			$prefix . '-style',
			oddpixel_pcb_js_truthy( $style ) ? $style : ( oddpixel_pcb_js_truthy( $width ) ? 'solid' : '' )
		);
		oddpixel_pcb_set_var( $vars, $prefix . '-color', $b['color'] ?? null );
	}
}

if ( ! function_exists( 'oddpixel_pcb_style_vars' ) ) {
	/**
	 * CSS custom properties applied inline on the block wrapper. Mirror of `getStyleVars`.
	 *
	 * @param array $a Block attributes.
	 * @return array<string, string>
	 */
	function oddpixel_pcb_style_vars( $a ) {
		$a    = is_array( $a ) ? $a : array();
		$vars = array();

		// Carousel sizing.
		if ( 'aspect_ratio' === ( $a['imageFit'] ?? null ) ) {
			oddpixel_pcb_set_responsive_var( $vars, '--spc-max-height', $a['maxHeight'] ?? null );
			oddpixel_pcb_set_responsive_var( $vars, '--spc-max-width', $a['maxWidth'] ?? null );
		} else {
			oddpixel_pcb_set_responsive_var( $vars, '--spc-height', $a['height'] ?? null );
		}
		oddpixel_pcb_set_responsive_var( $vars, '--spc-wrapper-padding', $a['wrapperPadding'] ?? null, 'oddpixel_pcb_box_to_css' );
		oddpixel_pcb_set_responsive_var( $vars, '--spc-slide-radius', $a['borderRadius'] ?? null, 'oddpixel_pcb_box_to_css' );
		if ( oddpixel_pcb_js_truthy( $a['imageHoverAnimation'] ?? null ) ) {
			oddpixel_pcb_set_var( $vars, '--spc-anim-duration', oddpixel_pcb_js_string( $a['imageAnimationDuration'] ?? 800 ) . 'ms' );
		}
		if ( 'side_by_side' === ( $a['navigationType'] ?? null ) ) {
			oddpixel_pcb_set_var( $vars, '--spc-side-arrow-color', $a['sideArrowColor'] ?? null );
		}

		// Pagination.
		oddpixel_pcb_set_responsive_var( $vars, '--spc-pagination-gap', $a['paginationGap'] ?? null );
		oddpixel_pcb_set_responsive_var( $vars, '--spc-dot-size', $a['dotSize'] ?? null );
		oddpixel_pcb_set_var( $vars, '--spc-dot-color', $a['dotColor'] ?? null );
		oddpixel_pcb_set_border_vars( $vars, '--spc-dot-border', $a['dotBorder'] ?? null );
		oddpixel_pcb_set_responsive_var( $vars, '--spc-dot-active-size', $a['dotActiveSize'] ?? null );
		oddpixel_pcb_set_var( $vars, '--spc-dot-active-color', $a['dotActiveColor'] ?? null );
		oddpixel_pcb_set_border_vars( $vars, '--spc-dot-active-border', $a['dotActiveBorder'] ?? null );

		// Arrow buttons.
		if ( oddpixel_pcb_js_truthy( $a['showArrowNavigation'] ?? null ) ) {
			oddpixel_pcb_set_var( $vars, '--spc-arrow-justify', $a['arrowPosition'] ?? null );
			oddpixel_pcb_set_responsive_var( $vars, '--spc-arrow-spacing', $a['arrowSpacing'] ?? null );
			oddpixel_pcb_set_responsive_var( $vars, '--spc-arrow-offset', $a['arrowSideOffset'] ?? null );
			oddpixel_pcb_set_responsive_var( $vars, '--spc-arrow-size', $a['arrowButtonSize'] ?? null );
			oddpixel_pcb_set_responsive_var( $vars, '--spc-arrow-icon-size', $a['arrowIconSize'] ?? null );
			oddpixel_pcb_set_responsive_var( $vars, '--spc-arrow-gap', $a['arrowGap'] ?? null );
			oddpixel_pcb_set_responsive_var( $vars, '--spc-arrow-radius', $a['arrowBorderRadius'] ?? null );
			oddpixel_pcb_set_var( $vars, '--spc-arrow-color', $a['arrowColor'] ?? null );
			oddpixel_pcb_set_var( $vars, '--spc-arrow-bg', $a['arrowBgColor'] ?? null );
			oddpixel_pcb_set_var( $vars, '--spc-arrow-color-hover', $a['arrowColorHover'] ?? null );
			oddpixel_pcb_set_var( $vars, '--spc-arrow-bg-hover', $a['arrowBgColorHover'] ?? null );
		}

		// Content (title / caption).
		$show_title   = oddpixel_pcb_js_truthy( $a['showTitle'] ?? null );
		$show_caption = oddpixel_pcb_js_truthy( $a['showCaption'] ?? null );
		if ( $show_title || $show_caption ) {
			oddpixel_pcb_set_responsive_var( $vars, '--spc-content-padding', $a['contentPadding'] ?? null, 'oddpixel_pcb_box_to_css' );
			oddpixel_pcb_set_var( $vars, '--spc-content-bg', $a['contentBackground'] ?? null );
		}
		if ( $show_title ) {
			oddpixel_pcb_set_typography_vars( $vars, '--spc-title', $a['titleTypography'] ?? null );
			oddpixel_pcb_set_var( $vars, '--spc-title-color', $a['titleColor'] ?? null );
		}
		if ( $show_caption ) {
			oddpixel_pcb_set_typography_vars( $vars, '--spc-caption', $a['captionTypography'] ?? null );
			oddpixel_pcb_set_var( $vars, '--spc-caption-color', $a['captionColor'] ?? null );
		}

		return $vars;
	}
}

if ( ! function_exists( 'oddpixel_pcb_cursor_style_vars' ) ) {
	/**
	 * CSS custom properties applied inline on the floating .spc-cursor element.
	 * Mirror of `getCursorStyleVars`.
	 *
	 * @param array $a Block attributes.
	 * @return array<string, string>
	 */
	function oddpixel_pcb_cursor_style_vars( $a ) {
		$a    = is_array( $a ) ? $a : array();
		$vars = array();
		oddpixel_pcb_set_typography_vars( $vars, '--spc-cursor', $a['cursorTypography'] ?? null );
		oddpixel_pcb_set_var( $vars, '--spc-cursor-color', $a['cursorTextColor'] ?? null );
		oddpixel_pcb_set_var( $vars, '--spc-cursor-bg', $a['cursorBgColor'] ?? null );
		oddpixel_pcb_set_var( $vars, '--spc-cursor-padding', oddpixel_pcb_box_to_css( $a['cursorPadding'] ?? null ) );
		oddpixel_pcb_set_var( $vars, '--spc-cursor-radius', $a['cursorBorderRadius'] ?? null );
		oddpixel_pcb_set_var( $vars, '--spc-cursor-arrow-color', $a['cursorArrowColor'] ?? null );
		return $vars;
	}
}

if ( ! function_exists( 'oddpixel_pcb_wrapper_classes' ) ) {
	/**
	 * Modifier classes for the block wrapper (in addition to WP's
	 * wp-block-oddpixel-project-carousel). Mirror of `getWrapperClassNames`.
	 *
	 * @param array $a Block attributes.
	 * @return string[]
	 */
	function oddpixel_pcb_wrapper_classes( $a ) {
		$a       = is_array( $a ) ? $a : array();
		$classes = array( 'spc' );

		$classes[] = 'aspect_ratio' === ( $a['imageFit'] ?? null ) ? 'spc--fit-aspect' : 'spc--fit-fixed';

		$nav       = $a['navigationType'] ?? null;
		$nav       = oddpixel_pcb_js_truthy( $nav ) ? oddpixel_pcb_js_string( $nav ) : 'side_by_side';
		$classes[] = 'spc--nav-' . str_replace( '_', '-', $nav );

		$pagination = oddpixel_pcb_resolve_responsive( $a['paginationPosition'] ?? null, 'none' );
		foreach ( $pagination as $device => $position ) {
			$classes[] = 'spc--pag-' . $device . '-' . oddpixel_pcb_js_string( $position );
		}

		if ( oddpixel_pcb_js_truthy( $a['showArrowNavigation'] ?? null ) ) {
			$align_map = array(
				'flex-start' => 'start',
				'center'     => 'center',
				'flex-end'   => 'end',
			);
			$position  = $a['arrowPosition'] ?? null;
			$classes[] = 'spc--arrows-' . ( is_string( $position ) && isset( $align_map[ $position ] ) ? $align_map[ $position ] : 'end' );
		}
		if ( oddpixel_pcb_js_truthy( $a['imageHoverAnimation'] ?? null ) ) {
			$classes[] = 'spc--hover-' . oddpixel_pcb_js_string( $a['imageHoverAnimation'] );
		}

		return $classes;
	}
}

if ( ! function_exists( 'oddpixel_pcb_has_pagination_at' ) ) {
	/**
	 * True when any device shows pagination at the given position. Mirror of `hasPaginationAt`.
	 *
	 * @param array  $a        Block attributes.
	 * @param string $position 'top' | 'bottom'.
	 * @return bool
	 */
	function oddpixel_pcb_has_pagination_at( $a, $position ) {
		$a = is_array( $a ) ? $a : array();
		$p = oddpixel_pcb_resolve_responsive( $a['paginationPosition'] ?? null, 'none' );
		return $p['desktop'] === $position || $p['tablet'] === $position || $p['mobile'] === $position;
	}
}

if ( ! function_exists( 'oddpixel_pcb_to_int' ) ) {
	/**
	 * Mirror of the TS `toInt` helper (parseInt( String( v ), 10 ) semantics).
	 *
	 * @param mixed $value    Value.
	 * @param int   $fallback Fallback when not a number or below $min.
	 * @param int   $min      Minimum accepted value.
	 * @return int
	 */
	function oddpixel_pcb_to_int( $value, $fallback, $min = 0 ) {
		$str = oddpixel_pcb_js_string( $value );
		if ( ! preg_match( '/^\s*([+-]?\d+)/', $str, $m ) ) {
			return $fallback;
		}
		$n = (int) $m[1];
		return $n >= $min ? $n : $fallback;
	}
}

if ( ! function_exists( 'oddpixel_pcb_frontend_config' ) ) {
	/**
	 * Config consumed by buildSwiperOptions (serialised to data-spc-config).
	 * Mirror of `getFrontendConfig`.
	 *
	 * @param array $a           Block attributes.
	 * @param int   $slide_count Number of rendered slides.
	 * @return array
	 */
	function oddpixel_pcb_frontend_config( $a, $slide_count ) {
		$a          = is_array( $a ) ? $a : array();
		$gap        = oddpixel_pcb_resolve_responsive( $a['slidesGap'] ?? null, 20 );
		$group      = oddpixel_pcb_resolve_responsive( $a['slidesPerGroup'] ?? null, 1 );
		$speed      = oddpixel_pcb_resolve_responsive( $a['animationSpeed'] ?? null, 300 );
		$pagination = oddpixel_pcb_resolve_responsive( $a['paginationPosition'] ?? null, 'none' );

		$map = static function ( $resolved, $fallback, $min = 0 ) {
			return array(
				'desktop' => oddpixel_pcb_to_int( $resolved['desktop'], $fallback, $min ),
				'tablet'  => oddpixel_pcb_to_int( $resolved['tablet'], $fallback, $min ),
				'mobile'  => oddpixel_pcb_to_int( $resolved['mobile'], $fallback, $min ),
			);
		};

		$nav = $a['navigationType'] ?? null;

		return array(
			'navigationType'     => oddpixel_pcb_js_truthy( $nav ) ? $nav : 'side_by_side',
			'loop'               => oddpixel_pcb_js_truthy( $a['loop'] ?? null ),
			'centeredSlides'     => oddpixel_pcb_js_truthy( $a['centeredSlides'] ?? null ),
			'slidesGap'          => $map( $gap, 20 ),
			'slidesPerGroup'     => $map( $group, 1, 1 ),
			'speed'              => $map( $speed, 300 ),
			'paginationPosition' => $pagination,
			'slideCount'         => (int) $slide_count,
		);
	}
}

if ( ! function_exists( 'oddpixel_pcb_icons' ) ) {
	/**
	 * All SVG icons (includes/icons.json), statically cached.
	 *
	 * @return array
	 */
	function oddpixel_pcb_icons() {
		static $icons = null;
		if ( null === $icons ) {
			$icons = array();
			$file  = __DIR__ . '/icons.json';
			if ( is_readable( $file ) ) {
				// phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Local plugin file.
				$decoded = json_decode( (string) file_get_contents( $file ), true );
				if ( is_array( $decoded ) ) {
					$icons = $decoded;
				}
			}
		}
		return $icons;
	}
}

if ( ! function_exists( 'oddpixel_pcb_vars_to_style' ) ) {
	/**
	 * Serialise custom properties to an inline style string ("--a:1;--b:2").
	 *
	 * Defensive: drops names that are not custom properties and values that
	 * could break out of the declaration (";", braces, "<", backslashes,
	 * comments, url()/expression()). The result still has to be attribute-escaped.
	 *
	 * @param array $vars Custom properties.
	 * @return string
	 */
	function oddpixel_pcb_vars_to_style( array $vars ) {
		$out = array();
		foreach ( $vars as $name => $value ) {
			$name  = (string) $name;
			$value = trim( (string) $value );
			if ( '' === $value || ! preg_match( '/^--[a-zA-Z0-9_-]+$/', $name ) ) {
				continue;
			}
			if ( preg_match( '/[;{}<>\\\\]|\/\*|url\s*\(|expression\s*\(/i', $value ) ) {
				continue;
			}
			$out[] = $name . ':' . $value;
		}
		return implode( ';', $out );
	}
}

if ( ! function_exists( 'oddpixel_pcb_prepare_items' ) ) {
	/**
	 * Resolve block items into render-ready slide data. Items without an image URL are skipped.
	 *
	 * @param array $attributes Block attributes.
	 * @return array<int, array{src: string, width: int, height: int, full: string, alt: string, title: string, caption: string, tag: string, href: string, target: string, rel: string, lightbox: string, lightbox_caption: string}>
	 */
	function oddpixel_pcb_prepare_items( $attributes ) {
		$attributes = is_array( $attributes ) ? $attributes : array();
		$items      = isset( $attributes['items'] ) && is_array( $attributes['items'] ) ? $attributes['items'] : array();
		$size       = isset( $attributes['thumbnailSize'] ) && is_string( $attributes['thumbnailSize'] ) && '' !== $attributes['thumbnailSize']
			? $attributes['thumbnailSize']
			: 'large';

		$text = static function ( $item, $key ) {
			return isset( $item[ $key ] ) && is_scalar( $item[ $key ] ) ? trim( (string) $item[ $key ] ) : '';
		};

		$prepared = array();
		foreach ( $items as $item ) {
			if ( ! is_array( $item ) ) {
				continue;
			}

			$id      = isset( $item['id'] ) ? absint( $item['id'] ) : 0;
			$url     = $text( $item, 'url' );
			$width   = isset( $item['width'] ) ? absint( $item['width'] ) : 0;
			$height  = isset( $item['height'] ) ? absint( $item['height'] ) : 0;
			$title   = $text( $item, 'title' );
			$caption = $text( $item, 'caption' );
			$alt     = $text( $item, 'alt' );
			$src     = $url;
			$full    = $url;

			if ( $id > 0 ) {
				$image = wp_get_attachment_image_src( $id, $size );
				if ( is_array( $image ) && ! empty( $image[0] ) ) {
					$src    = (string) $image[0];
					$width  = isset( $image[1] ) ? absint( $image[1] ) : 0;
					$height = isset( $image[2] ) ? absint( $image[2] ) : 0;
				}
				$full_image = wp_get_attachment_image_src( $id, 'full' );
				$full       = is_array( $full_image ) && ! empty( $full_image[0] ) ? (string) $full_image[0] : $src;
				if ( '' === $alt ) {
					$meta_alt = get_post_meta( $id, '_wp_attachment_image_alt', true );
					$alt      = is_string( $meta_alt ) ? trim( $meta_alt ) : '';
				}
			}

			// Drops unsafe protocols (javascript: etc.); an item without a usable image URL is skipped.
			$src  = esc_url_raw( $src );
			$full = esc_url_raw( $full );
			if ( '' === $src ) {
				continue;
			}
			if ( '' === $full ) {
				$full = $src;
			}
			if ( '' === $alt ) {
				$alt = $title;
			}

			$link_type = isset( $item['linkType'] ) && is_string( $item['linkType'] ) ? $item['linkType'] : 'none';
			$tag       = 'div';
			$href      = '';
			$target    = '';
			$rel       = '';
			$lightbox  = '';
			$lb_title  = '';

			if ( 'media' === $link_type ) {
				$tag      = 'a';
				$href     = $full;
				$lightbox = $full;
				$lb_title = implode( ' — ', array_filter( array( $title, $caption ), 'strlen' ) );
			} elseif ( 'url' === $link_type ) {
				$link_url = esc_url_raw( $text( $item, 'linkUrl' ) );
				if ( '' !== $link_url ) {
					$tag  = 'a';
					$href = $link_url;
					$rels = array();
					if ( ! empty( $item['linkOpensInNewTab'] ) ) {
						$target = '_blank';
						$rels[] = 'noopener';
						$rels[] = 'noreferrer';
					}
					if ( ! empty( $item['linkNofollow'] ) ) {
						$rels[] = 'nofollow';
					}
					$rel = implode( ' ', $rels );
				}
			}

			$prepared[] = array(
				'src'              => $src,
				'width'            => $width,
				'height'           => $height,
				'full'             => $full,
				'alt'              => $alt,
				'title'            => $title,
				'caption'          => $caption,
				'tag'              => $tag,
				'href'             => $href,
				'target'           => $target,
				'rel'              => $rel,
				'lightbox'         => $lightbox,
				'lightbox_caption' => $lb_title,
			);
		}

		return $prepared;
	}
}
