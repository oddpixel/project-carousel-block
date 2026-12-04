/**
 * Attribute → CSS custom property / class / config mapping.
 *
 * IMPORTANT: includes/helpers.php mirrors every function in this file
 * (oddpixel_pcb_resolve_responsive, oddpixel_pcb_style_vars,
 * oddpixel_pcb_wrapper_classes, oddpixel_pcb_frontend_config). Keep them in sync:
 * the editor preview uses this file, the frontend uses the PHP version.
 */
import type {
	BlockAttributes,
	BorderValue,
	BoxValue,
	Device,
	FrontendConfig,
	PaginationPosition,
	Responsive,
	TypographyValue,
} from './types';

type Vars = Record< string, string >;

const isEmpty = ( v: unknown ): boolean =>
	v === undefined || v === null || v === '';

/**
 * Resolve a responsive value with per-device inheritance
 * (mobile → tablet → desktop → fallback).
 * @param value
 * @param fallback
 */
export function resolveResponsive< T >(
	value: Responsive< T > | undefined,
	fallback: T
): Record< Device, T > {
	const desktop = (
		isEmpty( value?.desktop ) ? fallback : value!.desktop
	) as T;
	const tablet = ( isEmpty( value?.tablet ) ? desktop : value!.tablet ) as T;
	const mobile = ( isEmpty( value?.mobile ) ? tablet : value!.mobile ) as T;
	return { desktop, tablet, mobile };
}

/**
 * "t r b l" shorthand, or '' when no side is set. Unset sides become 0.
 * @param box
 */
export function boxToCss( box: BoxValue | undefined ): string {
	if ( ! box ) {
		return '';
	}
	const sides = [ box.top, box.right, box.bottom, box.left ];
	if ( sides.every( isEmpty ) ) {
		return '';
	}
	return sides
		.map( ( s ) => ( isEmpty( s ) ? '0' : String( s ) ) )
		.join( ' ' );
}

function setVar( vars: Vars, name: string, value: unknown ) {
	if ( ! isEmpty( value ) ) {
		vars[ name ] = String( value );
	}
}

/**
 * Emits --name, --name-tablet, --name-mobile for each non-empty device value (no inheritance: CSS does that).
 * @param vars
 * @param name
 * @param value
 * @param transform
 */
function setResponsiveVar< T >(
	vars: Vars,
	name: string,
	value: Responsive< T > | undefined,
	transform: ( v: T ) => string = ( v ) => String( v )
) {
	if ( ! value ) {
		return;
	}
	const suffix: Record< Device, string > = {
		desktop: '',
		tablet: '-tablet',
		mobile: '-mobile',
	};
	( Object.keys( suffix ) as Device[] ).forEach( ( device ) => {
		const raw = value[ device ];
		if ( isEmpty( raw ) ) {
			return;
		}
		const out = transform( raw as T );
		if ( ! isEmpty( out ) ) {
			vars[ `${ name }${ suffix[ device ] }` ] = out;
		}
	} );
}

function setTypographyVars(
	vars: Vars,
	prefix: string,
	t: TypographyValue | undefined
) {
	if ( ! t ) {
		return;
	}
	setVar( vars, `${ prefix }-font-family`, t.fontFamily );
	setVar( vars, `${ prefix }-font-size`, t.fontSize );
	setVar( vars, `${ prefix }-font-weight`, t.fontWeight );
	setVar( vars, `${ prefix }-line-height`, t.lineHeight );
	setVar( vars, `${ prefix }-letter-spacing`, t.letterSpacing );
	setVar( vars, `${ prefix }-text-transform`, t.textTransform );
}

function setBorderVars(
	vars: Vars,
	prefix: string,
	b: BorderValue | undefined
) {
	if ( ! b ) {
		return;
	}
	setVar( vars, `${ prefix }-width`, b.width );
	setVar( vars, `${ prefix }-style`, b.style || ( b.width ? 'solid' : '' ) );
	setVar( vars, `${ prefix }-color`, b.color );
}

/**
 * CSS custom properties applied inline on the block wrapper.
 * @param a
 */
export function getStyleVars( a: BlockAttributes ): Vars {
	const vars: Vars = {};

	// Carousel sizing.
	if ( a.imageFit === 'aspect_ratio' ) {
		setResponsiveVar( vars, '--spc-max-height', a.maxHeight );
		setResponsiveVar( vars, '--spc-max-width', a.maxWidth );
	} else {
		setResponsiveVar( vars, '--spc-height', a.height );
	}
	setResponsiveVar(
		vars,
		'--spc-wrapper-padding',
		a.wrapperPadding,
		boxToCss
	);
	setResponsiveVar( vars, '--spc-slide-radius', a.borderRadius, boxToCss );
	if ( a.imageHoverAnimation ) {
		setVar(
			vars,
			'--spc-anim-duration',
			`${ a.imageAnimationDuration ?? 800 }ms`
		);
	}
	if ( a.navigationType === 'side_by_side' ) {
		setVar( vars, '--spc-side-arrow-color', a.sideArrowColor );
	}

	// Pagination.
	setResponsiveVar( vars, '--spc-pagination-gap', a.paginationGap );
	setResponsiveVar( vars, '--spc-dot-size', a.dotSize );
	setVar( vars, '--spc-dot-color', a.dotColor );
	setBorderVars( vars, '--spc-dot-border', a.dotBorder );
	setResponsiveVar( vars, '--spc-dot-active-size', a.dotActiveSize );
	setVar( vars, '--spc-dot-active-color', a.dotActiveColor );
	setBorderVars( vars, '--spc-dot-active-border', a.dotActiveBorder );

	// Arrow buttons.
	if ( a.showArrowNavigation ) {
		setVar( vars, '--spc-arrow-justify', a.arrowPosition );
		setResponsiveVar( vars, '--spc-arrow-spacing', a.arrowSpacing );
		setResponsiveVar( vars, '--spc-arrow-offset', a.arrowSideOffset );
		setResponsiveVar( vars, '--spc-arrow-size', a.arrowButtonSize );
		setResponsiveVar( vars, '--spc-arrow-icon-size', a.arrowIconSize );
		setResponsiveVar( vars, '--spc-arrow-gap', a.arrowGap );
		setResponsiveVar( vars, '--spc-arrow-radius', a.arrowBorderRadius );
		setVar( vars, '--spc-arrow-color', a.arrowColor );
		setVar( vars, '--spc-arrow-bg', a.arrowBgColor );
		setVar( vars, '--spc-arrow-color-hover', a.arrowColorHover );
		setVar( vars, '--spc-arrow-bg-hover', a.arrowBgColorHover );
	}

	// Content (title / caption).
	if ( a.showTitle || a.showCaption ) {
		setResponsiveVar(
			vars,
			'--spc-content-padding',
			a.contentPadding,
			boxToCss
		);
		setVar( vars, '--spc-content-bg', a.contentBackground );
	}
	if ( a.showTitle ) {
		setTypographyVars( vars, '--spc-title', a.titleTypography );
		setVar( vars, '--spc-title-color', a.titleColor );
	}
	if ( a.showCaption ) {
		setTypographyVars( vars, '--spc-caption', a.captionTypography );
		setVar( vars, '--spc-caption-color', a.captionColor );
	}

	return vars;
}

/**
 * CSS custom properties applied inline on the floating .spc-cursor element (frontend only).
 * @param a
 */
export function getCursorStyleVars( a: BlockAttributes ): Vars {
	const vars: Vars = {};
	setTypographyVars( vars, '--spc-cursor', a.cursorTypography );
	setVar( vars, '--spc-cursor-color', a.cursorTextColor );
	setVar( vars, '--spc-cursor-bg', a.cursorBgColor );
	setVar( vars, '--spc-cursor-padding', boxToCss( a.cursorPadding ) );
	setVar( vars, '--spc-cursor-radius', a.cursorBorderRadius );
	setVar( vars, '--spc-cursor-arrow-color', a.cursorArrowColor );
	return vars;
}

const ARROW_ALIGN_CLASS: Record< string, string > = {
	'flex-start': 'start',
	center: 'center',
	'flex-end': 'end',
};

/**
 * Modifier classes for the block wrapper (in addition to WP's wp-block-oddpixel-project-carousel).
 * @param a
 */
export function getWrapperClassNames( a: BlockAttributes ): string[] {
	const classes = [ 'spc' ];
	classes.push(
		a.imageFit === 'aspect_ratio' ? 'spc--fit-aspect' : 'spc--fit-fixed'
	);
	classes.push(
		`spc--nav-${ ( a.navigationType || 'side_by_side' ).replace(
			/_/g,
			'-'
		) }`
	);

	const pagination = resolveResponsive< PaginationPosition >(
		a.paginationPosition,
		'none'
	);
	( Object.keys( pagination ) as Device[] ).forEach( ( device ) => {
		classes.push( `spc--pag-${ device }-${ pagination[ device ] }` );
	} );

	if ( a.showArrowNavigation ) {
		classes.push(
			`spc--arrows-${ ARROW_ALIGN_CLASS[ a.arrowPosition ] ?? 'end' }`
		);
	}
	if ( a.imageHoverAnimation ) {
		classes.push( `spc--hover-${ a.imageHoverAnimation }` );
	}
	return classes;
}

/**
 * True when any device shows pagination at the given position (decides which containers to render).
 * @param a
 * @param position
 */
export function hasPaginationAt(
	a: BlockAttributes,
	position: 'top' | 'bottom'
): boolean {
	const p = resolveResponsive< PaginationPosition >(
		a.paginationPosition,
		'none'
	);
	return (
		p.desktop === position || p.tablet === position || p.mobile === position
	);
}

const toInt = ( v: unknown, fallback: number, min = 0 ): number => {
	const n = parseInt( String( v ), 10 );
	return Number.isFinite( n ) && n >= min ? n : fallback;
};

/**
 * Config consumed by buildSwiperOptions (serialised to data-spc-config on the frontend).
 * @param a
 * @param slideCount
 */
export function getFrontendConfig(
	a: BlockAttributes,
	slideCount: number
): FrontendConfig {
	const gap = resolveResponsive< number >( a.slidesGap, 20 );
	const group = resolveResponsive< number >( a.slidesPerGroup, 1 );
	const speed = resolveResponsive< number >( a.animationSpeed, 300 );
	const pagination = resolveResponsive< PaginationPosition >(
		a.paginationPosition,
		'none'
	);

	const map = < T >( r: Record< Device, T >, fn: ( v: T ) => number ) => ( {
		desktop: fn( r.desktop ),
		tablet: fn( r.tablet ),
		mobile: fn( r.mobile ),
	} );

	return {
		navigationType: a.navigationType || 'side_by_side',
		loop: !! a.loop,
		centeredSlides: !! a.centeredSlides,
		slidesGap: map( gap, ( v ) => toInt( v, 20 ) ),
		slidesPerGroup: map( group, ( v ) => toInt( v, 1, 1 ) ),
		speed: map( speed, ( v ) => toInt( v, 300 ) ),
		paginationPosition: pagination,
		slideCount,
	};
}
