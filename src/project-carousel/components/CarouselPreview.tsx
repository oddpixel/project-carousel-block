/**
 * Live carousel preview for the editor canvas.
 *
 * Mirrors the render.php markup contract (minus data-spc-config and the
 * cursor <template>) and drives it with the same Swiper options builder as
 * the frontend.
 *
 * React / Swiper coexistence: Swiper mutates the DOM it manages (slide
 * classes, a11y attributes, pagination bullets and, in loop mode, the order
 * of slides inside .swiper-wrapper). React must therefore never have to add,
 * remove or reorder nodes in that subtree. The parent renders this component
 * with a `key` derived from everything that changes the structure (slides,
 * navigation, pagination containers, arrows, config, device), so any such
 * change unmounts the whole subtree and mounts a fresh one with a new Swiper.
 * Updates that keep the structure (text, colours, sizes) are patched in place
 * by React inside individual slides, and Swiper is told to re-measure.
 */
import { useEffect, useLayoutEffect, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import type { MouseEvent, SyntheticEvent } from 'react';
import Swiper from 'swiper';

import type {
	BlockAttributes,
	CarouselItem,
	Device,
	FrontendConfig,
} from '../shared/types';
import { buildSwiperOptions } from '../shared/swiper-config';
import { getArrowSet, icons } from '../shared/icons';

interface CarouselPreviewProps {
	attributes: BlockAttributes;
	/** Items with an image URL, in display order. */
	items: CarouselItem[];
	config: FrontendConfig;
	device: Device;
	showTopPagination: boolean;
	showBottomPagination: boolean;
	/** Real index to start at (keeps the position across re-initialisation). */
	initialIndex: number;
	onIndexChange: ( index: number ) => void;
}

/**
 * Never follow links inside the editor canvas.
 *
 * @param event React event.
 */
const preventLinkNavigation = ( event: MouseEvent< HTMLElement > ) => {
	const target = event.target as HTMLElement | null;
	if ( target?.closest?.( 'a' ) ) {
		event.preventDefault();
	}
};

/**
 * Native image / link dragging would start a block or media drag.
 *
 * @param event React event.
 */
const preventDrag = ( event: SyntheticEvent ) => event.preventDefault();

function Slide( {
	item,
	showTitle,
	showCaption,
}: {
	item: CarouselItem;
	showTitle: boolean;
	showCaption: boolean;
} ) {
	const title = showTitle ? item.title : '';
	const caption = showCaption ? item.caption : '';

	const inner = (
		<>
			<div className="spc-slide__media">
				<img
					className="spc-slide__img"
					src={ item.url }
					width={ item.width || undefined }
					height={ item.height || undefined }
					alt={ item.alt || item.title || '' }
					loading="lazy"
					decoding="async"
				/>
			</div>
			{ ( title || caption ) && (
				<div className="spc-slide__content">
					{ title && (
						<span className="spc-slide__title">{ title }</span>
					) }
					{ title && caption && (
						<span className="spc-slide__separator"> — </span>
					) }
					{ caption && (
						<span className="spc-slide__caption">{ caption }</span>
					) }
				</div>
			) }
		</>
	);

	if ( item.linkType === 'media' ) {
		return (
			<a className="swiper-slide spc-slide" href={ item.url }>
				{ inner }
			</a>
		);
	}

	if ( item.linkType === 'url' && item.linkUrl ) {
		const rel = [
			item.linkOpensInNewTab ? 'noopener noreferrer' : '',
			item.linkNofollow ? 'nofollow' : '',
		]
			.filter( Boolean )
			.join( ' ' );
		return (
			// rel includes "noopener noreferrer" whenever target is _blank.
			// eslint-disable-next-line react/jsx-no-target-blank
			<a
				className="swiper-slide spc-slide"
				href={ item.linkUrl }
				target={ item.linkOpensInNewTab ? '_blank' : undefined }
				rel={ rel || undefined }
			>
				{ inner }
			</a>
		);
	}

	return <div className="swiper-slide spc-slide">{ inner }</div>;
}

export default function CarouselPreview( {
	attributes,
	items,
	config,
	device,
	showTopPagination,
	showBottomPagination,
	initialIndex,
	onIndexChange,
}: CarouselPreviewProps ) {
	const swiperElRef = useRef< HTMLDivElement >( null );
	const swiperRef = useRef< Swiper | null >( null );
	const onIndexChangeRef = useRef( onIndexChange );
	onIndexChangeRef.current = onIndexChange;

	const {
		showArrowNavigation,
		arrowIcon,
		navigationType,
		showTitle,
		showCaption,
	} = attributes;
	const arrowSet = getArrowSet( arrowIcon );

	// Create Swiper once per mount. Everything that affects the options or the
	// markup structure is part of this component's `key`, so a change remounts
	// it (cleanup destroys the old instance before the new one is created).
	useLayoutEffect( () => {
		const swiperEl = swiperElRef.current;
		const root = swiperEl?.parentElement;
		if ( ! swiperEl || ! root ) {
			return;
		}

		const options = buildSwiperOptions( root, config, {
			editor: true,
			device,
		} );
		const start = Math.max( 0, Math.min( initialIndex, items.length - 1 ) );

		const swiper = new Swiper( swiperEl, {
			...options,
			initialSlide: start,
			on: {
				slideChange( instance ) {
					onIndexChangeRef.current( instance.realIndex );
				},
			},
		} );
		swiperRef.current = swiper;

		// Swiper listens to the parent window; the canvas is an iframe with its
		// own window, which is what actually resizes (sidebars, device preview).
		const view = swiperEl.ownerDocument?.defaultView;
		const handleResize = () => {
			if ( ! swiper.destroyed ) {
				swiper.update();
			}
		};
		const listensToFrame = !! view && view !== window;
		if ( listensToFrame ) {
			view.addEventListener( 'resize', handleResize );
		}

		return () => {
			if ( listensToFrame ) {
				view.removeEventListener( 'resize', handleResize );
			}
			swiperRef.current = null;
			if ( ! swiper.destroyed ) {
				swiper.destroy( true, true );
			}
		};
		// Keyed remount handles changes; see the component docblock.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [] );

	// Same structure, different content or styles (text, sizes, gaps via CSS
	// vars): let Swiper re-measure slide widths and snap grid.
	useEffect( () => {
		const swiper = swiperRef.current;
		if ( swiper && ! swiper.destroyed ) {
			swiper.update();
		}
	}, [ attributes ] );

	return (
		<>
			{ showArrowNavigation && (
				<div className="spc-arrows">
					<button
						type="button"
						className="spc-arrow spc-arrow--prev"
						aria-label={ __(
							'Previous slide',
							'oddpixel-project-carousel'
						) }
					>
						<span
							className="spc-arrow__icon"
							dangerouslySetInnerHTML={ {
								__html: arrowSet.prev,
							} }
						/>
					</button>
					<button
						type="button"
						className="spc-arrow spc-arrow--next"
						aria-label={ __(
							'Next slide',
							'oddpixel-project-carousel'
						) }
					>
						<span
							className="spc-arrow__icon"
							dangerouslySetInnerHTML={ {
								__html: arrowSet.next,
							} }
						/>
					</button>
				</div>
			) }

			<div className="swiper spc-swiper" ref={ swiperElRef }>
				{ showTopPagination && (
					<div className="swiper-pagination spc-pagination spc-pagination--top" />
				) }

				{ navigationType === 'side_by_side' && (
					<div className="spc-side-nav">
						<div
							className="swiper-button-prev spc-side-nav__prev"
							dangerouslySetInnerHTML={ {
								__html: icons.sideNav.prev,
							} }
						/>
						<div
							className="swiper-button-next spc-side-nav__next"
							dangerouslySetInnerHTML={ {
								__html: icons.sideNav.next,
							} }
						/>
					</div>
				) }

				{ /* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */ }
				<div
					className="swiper-wrapper"
					onClick={ preventLinkNavigation }
					onDragStart={ preventDrag }
				>
					{ items.map( ( item, index ) => (
						<Slide
							key={ item.uid || `index-${ index }` }
							item={ item }
							showTitle={ showTitle }
							showCaption={ showCaption }
						/>
					) ) }
				</div>

				{ showBottomPagination && (
					<div className="swiper-pagination spc-pagination spc-pagination--bottom" />
				) }
			</div>
		</>
	);
}
