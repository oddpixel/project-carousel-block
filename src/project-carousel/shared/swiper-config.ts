/**
 * Builds Swiper options from a FrontendConfig, scoped to one block root.
 * Used by both view.ts (frontend) and the editor preview.
 */
import { A11y, Navigation, Pagination } from 'swiper/modules';
import type { SwiperOptions } from 'swiper/types';
import { BREAKPOINTS, type Device, type FrontendConfig } from './types';

export interface BuildOptions {
	/**
	 * Force a single device's values and skip Swiper breakpoints. The editor uses
	 * this because Swiper measures the parent window, not the editor iframe.
	 */
	device?: Device;
	/** Editor mode: no drag (pointer events cross the iframe boundary badly), no link-click suppression. */
	editor?: boolean;
}

function deviceParams( config: FrontendConfig, device: Device ): SwiperOptions {
	return {
		spaceBetween: config.slidesGap[ device ],
		slidesPerGroup: config.slidesPerGroup[ device ],
		speed: config.speed[ device ],
	};
}

export function buildSwiperOptions(
	root: HTMLElement,
	config: FrontendConfig,
	opts: BuildOptions = {}
): SwiperOptions {
	const enableLoop = config.loop && config.slideCount > 1;

	const prevEls = Array.from(
		root.querySelectorAll< HTMLElement >(
			'.spc-side-nav__prev, .spc-arrow--prev'
		)
	);
	const nextEls = Array.from(
		root.querySelectorAll< HTMLElement >(
			'.spc-side-nav__next, .spc-arrow--next'
		)
	);
	const paginationEls = Array.from(
		root.querySelectorAll< HTMLElement >( '.spc-pagination' )
	);

	const options: SwiperOptions = {
		modules: [ Navigation, Pagination, A11y ],
		slidesPerView: 'auto',
		centeredSlides: config.centeredSlides,
		loop: enableLoop,
		watchOverflow: true,
		observer: true,
		observeParents: true,
		a11y: {
			prevSlideMessage: 'Previous slide',
			nextSlideMessage: 'Next slide',
		},
	};

	if ( opts.device ) {
		Object.assign( options, deviceParams( config, opts.device ) );
	} else {
		// Swiper breakpoints are min-width (mobile-first).
		Object.assign( options, deviceParams( config, 'mobile' ) );
		options.breakpoints = {
			[ BREAKPOINTS.tabletMin ]: deviceParams( config, 'tablet' ),
			[ BREAKPOINTS.desktopMin ]: deviceParams( config, 'desktop' ),
		};
	}

	if ( prevEls.length || nextEls.length ) {
		options.navigation = {
			// Swiper accepts element arrays at runtime (makeElementsArray); its types don't say so.
			prevEl: prevEls as unknown as HTMLElement,
			nextEl: nextEls as unknown as HTMLElement,
			addIcons: false,
		};
	}

	if ( paginationEls.length ) {
		options.pagination = {
			el: paginationEls as unknown as HTMLElement,
			clickable: true,
		};
	}

	if ( opts.editor ) {
		options.allowTouchMove = false;
		options.simulateTouch = false;
	}

	return options;
}
