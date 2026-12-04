/**
 * Editor component for oddpixel/project-carousel.
 */
import {
	BlockControls,
	BlockIcon,
	MediaPlaceholder,
	MediaUpload,
	MediaUploadCheck,
	useBlockProps,
} from '@wordpress/block-editor';
import { ToolbarButton } from '@wordpress/components';
import { useDispatch } from '@wordpress/data';
import { useCallback, useMemo, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import type { CSSProperties } from 'react';

import type { BlockAttributes, CarouselItem, Device } from './shared/types';
import {
	getFrontendConfig,
	getStyleVars,
	getWrapperClassNames,
	hasPaginationAt,
} from './shared/style-vars';
import CarouselPreview from './components/CarouselPreview';
import Inspector from './components/Inspector';
import { usePreviewDevice } from './editor/device';
import { mediaListToItems } from './editor/media';
import type { SetAttributes } from './editor/types';

/**
 * True when the slide renders as <a> (changes the element type, hence structure).
 *
 * @param item Carousel item.
 */
const isLinkedSlide = ( item: CarouselItem ): boolean =>
	item.linkType === 'media' || ( item.linkType === 'url' && !! item.linkUrl );

interface EditProps {
	attributes: BlockAttributes;
	setAttributes: SetAttributes;
	isSelected?: boolean;
	clientId?: string;
}

export default function Edit( { attributes, setAttributes }: EditProps ) {
	const items = useMemo( () => attributes.items ?? [], [ attributes.items ] );
	const validItems = useMemo(
		() => items.filter( ( item ) => item && item.url ),
		[ items ]
	);
	const hasItems = validItems.length > 0;

	const { device, isSynced } = usePreviewDevice();
	// Only follow the device when the canvas is really resized for it.
	const previewDevice: Device = isSynced ? device : 'desktop';

	const { createErrorNotice } = useDispatch( 'core/notices' ) as any;

	const blockProps = useBlockProps(
		hasItems
			? {
					className: getWrapperClassNames( attributes ).join( ' ' ),
					style: getStyleVars( attributes ) as CSSProperties,
			  }
			: { className: 'spc-editor-empty' }
	);

	const config = getFrontendConfig( attributes, validItems.length );
	const showTopPagination = hasPaginationAt( attributes, 'top' );
	const showBottomPagination = hasPaginationAt( attributes, 'bottom' );

	// Everything that changes Swiper's options or the DOM structure Swiper
	// manages. A change remounts the preview subtree with a fresh Swiper.
	const previewKey = JSON.stringify( {
		config,
		device: previewDevice,
		navigation: attributes.navigationType,
		top: showTopPagination,
		bottom: showBottomPagination,
		arrows: !! attributes.showArrowNavigation,
		slides: validItems.map( ( item, index ) => [
			item.uid || index,
			item.url,
			item.width,
			item.height,
			isLinkedSlide( item ),
		] ),
	} );

	// Keep the current slide across re-initialisations.
	const activeIndexRef = useRef( 0 );
	const handleIndexChange = useCallback( ( index: number ) => {
		activeIndexRef.current = index;
	}, [] );

	const appendMedia = ( media: unknown ) => {
		const added = mediaListToItems( media );
		if ( added.length ) {
			setAttributes( { items: [ ...items, ...added ] } );
		}
	};

	// MediaPlaceholder calls onSelect repeatedly while uploading (blob previews,
	// then the real attachments), each time with the full list: replace.
	const setInitialMedia = ( media: unknown ) => {
		const added = mediaListToItems( media );
		if ( added.length ) {
			setAttributes( { items: added } );
		}
	};

	const onUploadError = ( message: unknown ) => {
		createErrorNotice?.( String( message ), { type: 'snackbar' } );
	};

	if ( ! hasItems ) {
		return (
			<>
				<Inspector
					attributes={ attributes }
					setAttributes={ setAttributes }
				/>
				<div { ...blockProps }>
					<MediaPlaceholder
						icon={ <BlockIcon icon="slides" /> }
						labels={ {
							title: __(
								'Project Carousel',
								'oddpixel-project-carousel'
							),
							instructions: __(
								'Drag images, upload new ones or select files from your library.',
								'oddpixel-project-carousel'
							),
						} }
						accept="image/*"
						allowedTypes={ [ 'image' ] }
						multiple
						onSelect={ setInitialMedia }
						onError={ onUploadError }
					/>
				</div>
			</>
		);
	}

	return (
		<>
			<BlockControls group="other">
				<MediaUploadCheck>
					<MediaUpload
						allowedTypes={ [ 'image' ] }
						multiple
						onSelect={ appendMedia }
						render={ ( { open } ) => (
							<ToolbarButton onClick={ open }>
								{ __(
									'Add images',
									'oddpixel-project-carousel'
								) }
							</ToolbarButton>
						) }
					/>
				</MediaUploadCheck>
			</BlockControls>

			<Inspector
				attributes={ attributes }
				setAttributes={ setAttributes }
			/>

			<div { ...blockProps }>
				<CarouselPreview
					key={ previewKey }
					attributes={ attributes }
					items={ validItems }
					config={ config }
					device={ previewDevice }
					showTopPagination={ showTopPagination }
					showBottomPagination={ showBottomPagination }
					initialIndex={ activeIndexRef.current }
					onIndexChange={ handleIndexChange }
				/>
			</div>
		</>
	);
}
