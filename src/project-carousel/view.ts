/**
 * Frontend for oddpixel/project-carousel (vanilla TS, no React).
 *
 * - Initialises one Swiper per rendered block (config in data-spc-config).
 * - Follow navigation: a spring-following cursor with left / center / right zones.
 * - Lightbox for slides linked to their media file.
 *
 * Exposes window.OddPixelProjectCarousel.init( root? ) for dynamically inserted blocks.
 */
import Swiper from 'swiper';
import { __ } from '@wordpress/i18n';
import { buildSwiperOptions } from './shared/swiper-config';
import type { FrontendConfig } from './shared/types';

const ROOT_SELECTOR = '.wp-block-oddpixel-project-carousel[data-spc-config]';
const INIT_ATTR = 'data-spc-initialized';

interface Instance {
	root: HTMLElement;
	swiper: Swiper;
	cursor?: FollowCursor;
}

const instances = new WeakMap< HTMLElement, Instance >();

declare global {
	interface Window {
		OddPixelProjectCarousel?: {
			init: ( root?: ParentNode | Element | null ) => void;
		};
	}
}

const mq = ( query: string ): MediaQueryList | null =>
	typeof window.matchMedia === 'function' ? window.matchMedia( query ) : null;

/**
 * MediaQueryList change listener with a Safari < 14 fallback.
 * @param list
 * @param cb
 */
function onMediaChange( list: MediaQueryList | null, cb: () => void ) {
	if ( ! list ) {
		return;
	}
	if ( typeof list.addEventListener === 'function' ) {
		list.addEventListener( 'change', cb );
	} else if ( typeof ( list as any ).addListener === 'function' ) {
		( list as any ).addListener( cb );
	}
}

const reducedMotion = mq( '(prefers-reduced-motion: reduce)' );
const prefersReducedMotion = () => !! reducedMotion?.matches;

/**
 * True when Swiper flagged the last pointer interaction as a drag (not a click).
 * @param swiper
 */
const swiperBlocksClick = ( swiper: Swiper | undefined ) =>
	!! swiper && ( swiper as any ).allowClick === false;

/* -------------------------------------------------------------------------- */
/* Spring (damping 15, stiffness 100, mass 1), integrated on rAF.              */
/* -------------------------------------------------------------------------- */

const SPRING = { stiffness: 100, damping: 15, mass: 1 };
const REST_DELTA = 0.1; // px
const REST_SPEED = 2; // px/s
const MAX_FRAME = 1 / 20; // s, clamps long frames (tab switch, jank)
const SUBSTEP = 1 / 240; // s, semi-implicit Euler step

class Spring2D {
	x = 0;
	y = 0;
	private vx = 0;
	private vy = 0;
	private tx = 0;
	private ty = 0;
	private raf = 0;
	private last = 0;

	private readonly onUpdate: ( x: number, y: number ) => void;

	constructor( onUpdate: ( x: number, y: number ) => void ) {
		this.onUpdate = onUpdate;
	}

	/**
	 * Jump to a position without animating.
	 * @param x
	 * @param y
	 */
	snap( x: number, y: number ) {
		this.stop();
		this.x = this.tx = x;
		this.y = this.ty = y;
		this.vx = this.vy = 0;
		this.onUpdate( x, y );
	}

	setTarget( x: number, y: number ) {
		this.tx = x;
		this.ty = y;
		if ( prefersReducedMotion() ) {
			this.snap( x, y );
			return;
		}
		if ( ! this.raf ) {
			this.last = performance.now();
			this.raf = requestAnimationFrame( this.tick );
		}
	}

	stop() {
		if ( this.raf ) {
			cancelAnimationFrame( this.raf );
			this.raf = 0;
		}
	}

	private tick = ( now: number ) => {
		let dt = Math.min(
			Math.max( ( now - this.last ) / 1000, 0 ),
			MAX_FRAME
		);
		this.last = now;
		const { stiffness: k, damping: c, mass: m } = SPRING;
		while ( dt > 0 ) {
			const h = Math.min( SUBSTEP, dt );
			this.vx += ( ( -k * ( this.x - this.tx ) - c * this.vx ) / m ) * h;
			this.vy += ( ( -k * ( this.y - this.ty ) - c * this.vy ) / m ) * h;
			this.x += this.vx * h;
			this.y += this.vy * h;
			dt -= h;
		}
		const settled =
			Math.abs( this.x - this.tx ) < REST_DELTA &&
			Math.abs( this.y - this.ty ) < REST_DELTA &&
			Math.abs( this.vx ) < REST_SPEED &&
			Math.abs( this.vy ) < REST_SPEED;
		if ( settled ) {
			this.x = this.tx;
			this.y = this.ty;
			this.vx = this.vy = 0;
			this.raf = 0;
			this.onUpdate( this.x, this.y );
			return;
		}
		this.onUpdate( this.x, this.y );
		this.raf = requestAnimationFrame( this.tick );
	};
}

/* -------------------------------------------------------------------------- */
/* Follow cursor                                                              */
/* -------------------------------------------------------------------------- */

type Zone = 'left' | 'center' | 'right';

const smallScreen = mq( '(max-width: 767px)' );
const noHover = mq( '(hover: none)' );

class FollowCursor {
	private el: HTMLElement | null = null;
	private visible = false;
	private zone: Zone | null = null;
	private hideTimer = 0;
	private readonly spring: Spring2D;

	constructor(
		private readonly root: HTMLElement,
		private readonly swiperEl: HTMLElement,
		private readonly swiper: Swiper
	) {
		this.spring = new Spring2D( ( x, y ) => {
			if ( this.el ) {
				this.el.style.transform = `translate3d(${ x }px, ${ y }px, 0)`;
			}
		} );

		swiperEl.addEventListener( 'pointermove', this.onPointerMove );
		swiperEl.addEventListener( 'pointerleave', this.onPointerLeave );
		// Capture phase: runs before the slide link's default action and the lightbox handler.
		swiperEl.addEventListener( 'click', this.onClick, true );

		const onEnvChange = () => {
			if ( ! this.enabled() ) {
				this.hide();
			}
		};
		onMediaChange( smallScreen, onEnvChange );
		onMediaChange( noHover, onEnvChange );
	}

	private enabled(): boolean {
		return ! smallScreen?.matches && ! noHover?.matches;
	}

	/**
	 * Zone under the pointer, or null when not over an image / content area.
	 * @param e
	 */
	private zoneAt( e: MouseEvent ): Zone | null {
		const target = e.target as Element | null;
		const area = target?.closest?.(
			'.spc-slide__media, .spc-slide__content'
		);
		if ( ! area || ! this.swiperEl.contains( area ) ) {
			return null;
		}
		const rect = this.swiperEl.getBoundingClientRect();
		if ( rect.width <= 0 ) {
			return null;
		}
		const pct = ( ( e.clientX - rect.left ) / rect.width ) * 100;
		if ( pct < 25 ) {
			return 'left';
		}
		if ( pct > 75 ) {
			return 'right';
		}
		return 'center';
	}

	private ensureElement(): HTMLElement | null {
		if ( this.el ) {
			return this.el;
		}
		const tpl = this.root.querySelector< HTMLTemplateElement >(
			'template.spc-cursor-template'
		);
		const source = tpl?.content?.firstElementChild;
		if ( ! source ) {
			return null;
		}
		this.el = source.cloneNode( true ) as HTMLElement;
		// Set inline (not in style.scss) so the RTL stylesheet can't mirror it to `right`.
		this.el.style.left = '0px';
		this.el.style.top = '0px';
		document.body.appendChild( this.el );
		return this.el;
	}

	private onPointerMove = ( e: PointerEvent ) => {
		if ( e.pointerType === 'touch' || ! this.enabled() ) {
			this.hide();
			return;
		}
		const zone = this.zoneAt( e );
		if ( ! zone ) {
			this.hide();
			return;
		}
		const el = this.ensureElement();
		if ( ! el ) {
			return;
		}
		if ( zone !== this.zone ) {
			this.zone = zone;
			el.setAttribute( 'data-zone', zone );
		}
		if ( ! this.visible ) {
			// Start at the pointer (no fly-in from the previous / initial position), then fade in.
			window.clearTimeout( this.hideTimer );
			this.spring.snap( e.clientX, e.clientY );
			this.visible = true;
			void el.offsetWidth; // Commit the opacity: 0 state so the fade-in transitions.
			el.classList.add( 'is-visible' );
		} else {
			this.spring.setTarget( e.clientX, e.clientY );
		}
	};

	private onPointerLeave = () => this.hide();

	private hide() {
		if ( ! this.visible || ! this.el ) {
			return;
		}
		const el = this.el;
		this.visible = false;
		el.classList.remove( 'is-visible' );
		// Stop integrating once the fade-out is over.
		window.clearTimeout( this.hideTimer );
		this.hideTimer = window.setTimeout( () => {
			if ( ! this.visible ) {
				this.spring.stop();
				this.zone = null;
				el.removeAttribute( 'data-zone' );
			}
		}, 320 );
	}

	private onClick = ( e: MouseEvent ) => {
		if ( ! this.enabled() ) {
			return;
		}
		const zone = this.zoneAt( e );
		if ( zone !== 'left' && zone !== 'right' ) {
			return; // Center: default link behaviour (lightbox or URL).
		}
		e.preventDefault();
		e.stopPropagation();
		if ( swiperBlocksClick( this.swiper ) ) {
			return; // It was a drag.
		}
		if ( zone === 'left' ) {
			this.swiper.slidePrev();
		} else {
			this.swiper.slideNext();
		}
	};
}

/* -------------------------------------------------------------------------- */
/* Lightbox (one shared DOM for the page)                                     */
/* -------------------------------------------------------------------------- */

interface LightboxSlide {
	src: string;
	caption: string;
	alt: string;
}

const ICON_CLOSE =
	'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ICON_PREV =
	'<svg viewBox="0 0 24 24" width="28" height="28" fill="none" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_NEXT =
	'<svg viewBox="0 0 24 24" width="28" height="28" fill="none" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

class Lightbox {
	private el!: HTMLElement;
	private img!: HTMLImageElement;
	private caption!: HTMLElement;
	private counter!: HTMLElement;
	private prevBtn!: HTMLButtonElement;
	private nextBtn!: HTMLButtonElement;
	private closeBtn!: HTMLButtonElement;
	private built = false;
	private open = false;
	private slides: LightboxSlide[] = [];
	private index = 0;
	private opener: HTMLElement | null = null;
	private closeTimer = 0;
	private scrollLock: { overflow: string; paddingRight: string } | null =
		null;

	private build() {
		if ( this.built ) {
			return;
		}
		this.built = true;

		const el = document.createElement( 'div' );
		el.className = 'spc-lightbox';
		el.hidden = true;
		el.setAttribute( 'role', 'dialog' );
		el.setAttribute( 'aria-modal', 'true' );
		el.setAttribute(
			'aria-label',
			__( 'Image lightbox', 'oddpixel-project-carousel' )
		);
		el.innerHTML = `
			<div class="spc-lightbox__backdrop"></div>
			<figure class="spc-lightbox__figure">
				<img class="spc-lightbox__img" alt="" decoding="async">
				<figcaption class="spc-lightbox__caption"></figcaption>
			</figure>
			<div class="spc-lightbox__counter" aria-live="polite"></div>
			<button type="button" class="spc-lightbox__btn spc-lightbox__prev">${ ICON_PREV }</button>
			<button type="button" class="spc-lightbox__btn spc-lightbox__next">${ ICON_NEXT }</button>
			<button type="button" class="spc-lightbox__btn spc-lightbox__close">${ ICON_CLOSE }</button>
		`;

		this.el = el;
		this.img = el.querySelector( '.spc-lightbox__img' ) as HTMLImageElement;
		this.caption = el.querySelector(
			'.spc-lightbox__caption'
		) as HTMLElement;
		this.counter = el.querySelector(
			'.spc-lightbox__counter'
		) as HTMLElement;
		this.prevBtn = el.querySelector(
			'.spc-lightbox__prev'
		) as HTMLButtonElement;
		this.nextBtn = el.querySelector(
			'.spc-lightbox__next'
		) as HTMLButtonElement;
		this.closeBtn = el.querySelector(
			'.spc-lightbox__close'
		) as HTMLButtonElement;

		this.prevBtn.setAttribute(
			'aria-label',
			__( 'Previous image', 'oddpixel-project-carousel' )
		);
		this.nextBtn.setAttribute(
			'aria-label',
			__( 'Next image', 'oddpixel-project-carousel' )
		);
		this.closeBtn.setAttribute(
			'aria-label',
			__( 'Close', 'oddpixel-project-carousel' )
		);

		this.prevBtn.addEventListener( 'click', () => this.go( -1 ) );
		this.nextBtn.addEventListener( 'click', () => this.go( 1 ) );
		this.closeBtn.addEventListener( 'click', () => this.close() );
		el.addEventListener( 'click', ( e ) => {
			// Backdrop (or empty space around the figure) closes; the image / caption / buttons don't.
			const t = e.target as Element;
			if (
				t === el ||
				t.classList.contains( 'spc-lightbox__backdrop' ) ||
				t.classList.contains( 'spc-lightbox__figure' )
			) {
				this.close();
			}
		} );
		el.addEventListener( 'keydown', this.onKeyDown );
		this.img.addEventListener( 'load', () =>
			el.classList.remove( 'is-loading' )
		);
		this.img.addEventListener( 'error', () =>
			el.classList.remove( 'is-loading' )
		);

		document.body.appendChild( el );
	}

	/**
	 * Media slides of one block, in slide order, without loop duplicates.
	 * @param root
	 */
	private collect( root: HTMLElement ): HTMLElement[] {
		const links = Array.from(
			root.querySelectorAll< HTMLElement >(
				'.spc-slide[data-spc-lightbox]'
			)
		);
		const seen = new Set< string >();
		const unique: HTMLElement[] = [];
		links.forEach( ( link, domIndex ) => {
			const key =
				link.getAttribute( 'data-swiper-slide-index' ) ??
				`dom-${ domIndex }`;
			if ( ! seen.has( key ) ) {
				seen.add( key );
				unique.push( link );
			}
		} );
		// Loop mode reorders slides in the DOM: sort back to the authored order.
		const order = ( el: HTMLElement ) => {
			const i = parseInt(
				el.getAttribute( 'data-swiper-slide-index' ) ?? '',
				10
			);
			return Number.isFinite( i ) ? i : links.indexOf( el );
		};
		return unique.sort( ( a, b ) => order( a ) - order( b ) );
	}

	show( root: HTMLElement, link: HTMLElement ) {
		this.build();
		const links = this.collect( root );
		const clickedKey = link.getAttribute( 'data-swiper-slide-index' );
		let start = links.indexOf( link );
		if ( start < 0 && clickedKey !== null ) {
			start = links.findIndex(
				( l ) =>
					l.getAttribute( 'data-swiper-slide-index' ) === clickedKey
			);
		}
		this.slides = links.map( ( l ) => ( {
			src:
				l.getAttribute( 'data-spc-lightbox' ) ||
				l.getAttribute( 'href' ) ||
				'',
			caption: l.getAttribute( 'data-spc-lightbox-caption' ) || '',
			alt: l.querySelector( 'img' )?.getAttribute( 'alt' ) || '',
		} ) );
		if ( ! this.slides.length ) {
			return;
		}
		this.index = Math.max( 0, start );
		this.opener = link;

		const multiple = this.slides.length > 1;
		this.prevBtn.hidden = ! multiple;
		this.nextBtn.hidden = ! multiple;
		this.counter.hidden = ! multiple;
		this.render();

		if ( ! this.open ) {
			this.open = true;
			window.clearTimeout( this.closeTimer );
			this.lockScroll();
			this.el.hidden = false;
			void this.el.offsetWidth;
			this.el.classList.add( 'is-open' );
			document.addEventListener(
				'keydown',
				this.onDocumentKeyDown,
				true
			);
		}
		this.closeBtn.focus( { preventScroll: true } as FocusOptions );
	}

	private render() {
		const slide = this.slides[ this.index ];
		if ( ! slide ) {
			return;
		}
		if ( this.img.getAttribute( 'src' ) !== slide.src ) {
			this.el.classList.add( 'is-loading' );
			this.img.src = slide.src;
		}
		this.img.alt = slide.alt;
		this.caption.textContent = slide.caption;
		this.caption.hidden = ! slide.caption;
		this.counter.textContent = `${ this.index + 1 } / ${
			this.slides.length
		}`;

		// Preload neighbours.
		[ -1, 1 ].forEach( ( d ) => {
			const n =
				this.slides[
					( this.index + d + this.slides.length ) % this.slides.length
				];
			if ( n && n !== slide ) {
				const pre = new Image();
				pre.decoding = 'async';
				pre.src = n.src;
			}
		} );
	}

	private go( delta: number ) {
		if ( this.slides.length < 2 ) {
			return;
		}
		this.index =
			( this.index + delta + this.slides.length ) % this.slides.length;
		this.render();
	}

	close() {
		if ( ! this.open ) {
			return;
		}
		this.open = false;
		document.removeEventListener( 'keydown', this.onDocumentKeyDown, true );
		this.el.classList.remove( 'is-open' );
		const finish = () => {
			if ( ! this.open ) {
				this.el.hidden = true;
				this.img.removeAttribute( 'src' );
			}
		};
		if ( prefersReducedMotion() ) {
			finish();
		} else {
			this.closeTimer = window.setTimeout( finish, 220 );
		}
		this.unlockScroll();
		const opener = this.opener;
		this.opener = null;
		if ( opener && opener.isConnected ) {
			opener.focus( { preventScroll: true } as FocusOptions );
		}
	}

	private focusables(): HTMLElement[] {
		return [ this.prevBtn, this.nextBtn, this.closeBtn ].filter(
			( b ) => ! b.hidden
		);
	}

	/**
	 * Keeps keyboard focus inside the dialog even if it escaped (e.g. a click on the backdrop).
	 * @param e
	 */
	private onDocumentKeyDown = ( e: KeyboardEvent ) => {
		if ( this.open && ! this.el.contains( e.target as Node ) ) {
			this.onKeyDown( e );
		}
	};

	private onKeyDown = ( e: KeyboardEvent ) => {
		if ( ! this.open ) {
			return;
		}
		switch ( e.key ) {
			case 'Escape':
			case 'Esc':
				e.preventDefault();
				e.stopPropagation();
				this.close();
				break;
			case 'ArrowLeft':
				e.preventDefault();
				this.go( document.documentElement.dir === 'rtl' ? 1 : -1 );
				break;
			case 'ArrowRight':
				e.preventDefault();
				this.go( document.documentElement.dir === 'rtl' ? -1 : 1 );
				break;
			case 'Tab': {
				const items = this.focusables();
				if ( ! items.length ) {
					e.preventDefault();
					return;
				}
				const active = this.el.ownerDocument
					.activeElement as HTMLElement | null;
				const pos = active ? items.indexOf( active ) : -1;
				e.preventDefault();
				const next = e.shiftKey
					? items[ pos <= 0 ? items.length - 1 : pos - 1 ]
					: items[ pos < 0 || pos >= items.length - 1 ? 0 : pos + 1 ];
				next.focus();
				break;
			}
		}
	};

	private lockScroll() {
		const html = document.documentElement;
		const scrollbar = window.innerWidth - html.clientWidth;
		this.scrollLock = {
			overflow: html.style.overflow,
			paddingRight: document.body.style.paddingRight,
		};
		html.style.overflow = 'hidden';
		if ( scrollbar > 0 ) {
			const current =
				parseFloat( getComputedStyle( document.body ).paddingRight ) ||
				0;
			document.body.style.paddingRight = `${ current + scrollbar }px`;
		}
	}

	private unlockScroll() {
		if ( ! this.scrollLock ) {
			return;
		}
		document.documentElement.style.overflow = this.scrollLock.overflow;
		document.body.style.paddingRight = this.scrollLock.paddingRight;
		this.scrollLock = null;
	}
}

let lightbox: Lightbox | null = null;
const getLightbox = () => ( lightbox ??= new Lightbox() );

/* -------------------------------------------------------------------------- */
/* Init                                                                       */
/* -------------------------------------------------------------------------- */

function parseConfig( root: HTMLElement ): FrontendConfig | null {
	try {
		const config = JSON.parse(
			root.getAttribute( 'data-spc-config' ) || ''
		);
		return config && typeof config === 'object'
			? ( config as FrontendConfig )
			: null;
	} catch ( e ) {
		// eslint-disable-next-line no-console
		console.error(
			'OddPixel Project Carousel: invalid data-spc-config',
			e
		);
		return null;
	}
}

function initBlock( root: HTMLElement ) {
	if ( root.hasAttribute( INIT_ATTR ) || instances.has( root ) ) {
		return;
	}
	const swiperEl = root.querySelector< HTMLElement >( '.spc-swiper' );
	const config = parseConfig( root );
	if ( ! swiperEl || ! config ) {
		return;
	}
	root.setAttribute( INIT_ATTR, '' );

	const swiper = new Swiper( swiperEl, buildSwiperOptions( root, config ) );
	const instance: Instance = { root, swiper };
	instances.set( root, instance );

	// Slide widths depend on the image sizes: re-measure as images load.
	let pending = 0;
	const scheduleUpdate = () => {
		if ( pending ) {
			return;
		}
		pending = requestAnimationFrame( () => {
			pending = 0;
			if ( ! swiper.destroyed ) {
				swiper.update();
			}
		} );
	};
	root.querySelectorAll< HTMLImageElement >( '.spc-slide__img' ).forEach(
		( img ) => {
			if ( ! img.complete ) {
				img.addEventListener( 'load', scheduleUpdate, { once: true } );
			}
		}
	);

	if ( config.navigationType === 'follow' ) {
		instance.cursor = new FollowCursor( root, swiperEl, swiper );
	}

	root.addEventListener( 'click', ( e ) => {
		const link = ( e.target as Element | null )?.closest?.< HTMLElement >(
			'[data-spc-lightbox]'
		);
		if ( ! link || ! root.contains( link ) ) {
			return;
		}
		if ( e.defaultPrevented || swiperBlocksClick( swiper ) ) {
			return; // Drag, or handled by the follow cursor.
		}
		if (
			e.button !== 0 ||
			e.metaKey ||
			e.ctrlKey ||
			e.shiftKey ||
			e.altKey
		) {
			return; // Let the browser open the file in a new tab / window.
		}
		e.preventDefault();
		getLightbox().show( root, link );
	} );
}

function init( scope?: ParentNode | Element | null ) {
	const base: ParentNode = scope ?? document;
	if ( base instanceof HTMLElement && base.matches( ROOT_SELECTOR ) ) {
		initBlock( base );
		return;
	}
	base.querySelectorAll< HTMLElement >( ROOT_SELECTOR ).forEach( initBlock );
}

window.OddPixelProjectCarousel = { init };

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', () => init(), {
		once: true,
	} );
} else {
	init();
}
