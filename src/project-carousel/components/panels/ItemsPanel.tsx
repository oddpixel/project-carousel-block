/**
 * Settings → Carousel items: the item list and image size.
 */
import {
	MediaUpload,
	MediaUploadCheck,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import { Button, PanelBody, SelectControl } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { plus } from '@wordpress/icons';

import type { CarouselItem } from '../../shared/types';
import { mediaListToItems } from '../../editor/media';
import type { PanelProps } from '../../editor/types';
import ItemCard from './ItemCard';

interface ImageSize {
	slug: string;
	name: string;
}

export default function ItemsPanel( {
	attributes,
	setAttributes,
}: PanelProps ) {
	const items = attributes.items ?? [];
	const [ openItems, setOpenItems ] = useState< string[] >( [] );

	const imageSizes = useSelect(
		( select ) =>
			( ( select( blockEditorStore ) as any ).getSettings()?.imageSizes ??
				[] ) as ImageSize[],
		[]
	);

	const sizeOptions = imageSizes.map( ( size ) => ( {
		value: size.slug,
		label: size.name,
	} ) );
	if (
		attributes.thumbnailSize &&
		! sizeOptions.some(
			( option ) => option.value === attributes.thumbnailSize
		)
	) {
		sizeOptions.push( {
			value: attributes.thumbnailSize,
			label: attributes.thumbnailSize,
		} );
	}

	const setItems = ( next: CarouselItem[] ) =>
		setAttributes( { items: next } );

	// Index-based, so items without a uid (hand-written markup) still work.
	const updateItem = ( index: number, patch: Partial< CarouselItem > ) =>
		setItems(
			items.map( ( item, i ) =>
				i === index ? { ...item, ...patch } : item
			)
		);

	const moveItem = ( index: number, direction: -1 | 1 ) => {
		const target = index + direction;
		if ( target < 0 || target >= items.length ) {
			return;
		}
		const next = [ ...items ];
		[ next[ index ], next[ target ] ] = [ next[ target ], next[ index ] ];
		setItems( next );
	};

	const removeItem = ( index: number ) =>
		setItems( items.filter( ( _item, i ) => i !== index ) );

	const itemKey = ( item: CarouselItem, index: number ) =>
		item.uid || `index-${ index }`;

	const toggleItem = ( key: string ) =>
		setOpenItems( ( current ) =>
			current.includes( key )
				? current.filter( ( id ) => id !== key )
				: [ ...current, key ]
		);

	const appendMedia = ( media: unknown ) => {
		const added = mediaListToItems( media );
		if ( added.length ) {
			setItems( [ ...items, ...added ] );
		}
	};

	return (
		<PanelBody
			title={ __( 'Carousel items', 'oddpixel-project-carousel' ) }
		>
			{ items.length === 0 && (
				<p className="spc-items__empty">
					{ __( 'No images yet.', 'oddpixel-project-carousel' ) }
				</p>
			) }
			<div className="spc-items">
				{ items.map( ( item, index ) => (
					<ItemCard
						key={ itemKey( item, index ) }
						item={ item }
						index={ index }
						total={ items.length }
						isOpen={ openItems.includes( itemKey( item, index ) ) }
						onToggle={ () => toggleItem( itemKey( item, index ) ) }
						onChange={ ( patch ) => updateItem( index, patch ) }
						onMove={ ( direction ) => moveItem( index, direction ) }
						onRemove={ () => removeItem( index ) }
					/>
				) ) }
			</div>
			<MediaUploadCheck>
				<MediaUpload
					allowedTypes={ [ 'image' ] }
					multiple
					onSelect={ appendMedia }
					render={ ( { open } ) => (
						<Button
							variant="secondary"
							icon={ plus }
							onClick={ open }
							className="spc-items__add"
							__next40pxDefaultSize
						>
							{ __( 'Add image', 'oddpixel-project-carousel' ) }
						</Button>
					) }
				/>
			</MediaUploadCheck>
			{ sizeOptions.length > 0 && (
				<SelectControl
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					className="spc-items__size"
					label={ __( 'Image size', 'oddpixel-project-carousel' ) }
					help={ __(
						'Size used on the frontend. The editor preview uses the large size.',
						'oddpixel-project-carousel'
					) }
					value={ attributes.thumbnailSize }
					options={ sizeOptions }
					onChange={ ( thumbnailSize ) =>
						setAttributes( { thumbnailSize } )
					}
				/>
			) }
		</PanelBody>
	);
}
