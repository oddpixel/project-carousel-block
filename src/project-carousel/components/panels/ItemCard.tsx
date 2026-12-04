/**
 * One collapsible carousel item in the inspector list: image, title,
 * caption, link.
 */
import {
	MediaUpload,
	MediaUploadCheck,
	URLInput,
} from '@wordpress/block-editor';
import {
	Button,
	SelectControl,
	TextControl,
	TextareaControl,
	ToggleControl,
} from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import {
	chevronDown,
	chevronUp,
	arrowDown,
	arrowUp,
	trash,
} from '@wordpress/icons';

import type { CarouselItem, LinkType } from '../../shared/types';
import { mediaToImageFields, stripHtml } from '../../editor/media';

interface ItemCardProps {
	item: CarouselItem;
	index: number;
	total: number;
	isOpen: boolean;
	onToggle: () => void;
	onChange: ( patch: Partial< CarouselItem > ) => void;
	onMove: ( direction: -1 | 1 ) => void;
	onRemove: () => void;
}

export default function ItemCard( {
	item,
	index,
	total,
	isOpen,
	onToggle,
	onChange,
	onMove,
	onRemove,
}: ItemCardProps ) {
	const fallbackName = sprintf(
		/* translators: %d: item number. */
		__( 'Image %d', 'oddpixel-project-carousel' ),
		index + 1
	);
	const name = item.title || fallbackName;
	const bodyId = `spc-item-${ item.uid || index }`;

	const handleReplace = ( media: any ) => {
		const patch: Partial< CarouselItem > = mediaToImageFields( media );
		// Keep the user's title / caption; fill them only when empty.
		if ( ! item.title && media?.title ) {
			patch.title = stripHtml(
				String( media.title?.raw ?? media.title )
			);
		}
		if ( ! item.caption && media?.caption ) {
			patch.caption = stripHtml(
				String( media.caption?.raw ?? media.caption )
			);
		}
		onChange( patch );
	};

	return (
		<div className={ `spc-item${ isOpen ? ' is-open' : '' }` }>
			<div className="spc-item__header">
				<Button
					className="spc-item__toggle"
					onClick={ onToggle }
					aria-expanded={ isOpen }
					aria-controls={ bodyId }
					icon={ isOpen ? chevronUp : chevronDown }
					iconPosition="right"
					__next40pxDefaultSize
				>
					<span className="spc-item__thumb" aria-hidden="true">
						{ item.url ? <img src={ item.url } alt="" /> : null }
					</span>
					<span className="spc-item__name">{ name }</span>
				</Button>
				<Button
					size="small"
					icon={ arrowUp }
					label={ sprintf(
						/* translators: %s: item name. */
						__( 'Move %s up', 'oddpixel-project-carousel' ),
						name
					) }
					disabled={ index === 0 }
					accessibleWhenDisabled
					onClick={ () => onMove( -1 ) }
				/>
				<Button
					size="small"
					icon={ arrowDown }
					label={ sprintf(
						/* translators: %s: item name. */
						__( 'Move %s down', 'oddpixel-project-carousel' ),
						name
					) }
					disabled={ index === total - 1 }
					accessibleWhenDisabled
					onClick={ () => onMove( 1 ) }
				/>
			</div>

			{ isOpen && (
				<div className="spc-item__body" id={ bodyId }>
					<div className="spc-item__media">
						{ item.url && (
							<img
								className="spc-item__preview"
								src={ item.url }
								alt={ item.alt || '' }
							/>
						) }
						<MediaUploadCheck>
							<MediaUpload
								allowedTypes={ [ 'image' ] }
								value={ item.id || undefined }
								onSelect={ handleReplace }
								render={ ( { open } ) => (
									<Button
										variant="secondary"
										onClick={ open }
										__next40pxDefaultSize
									>
										{ item.url
											? __(
													'Replace image',
													'oddpixel-project-carousel'
											  )
											: __(
													'Select image',
													'oddpixel-project-carousel'
											  ) }
									</Button>
								) }
							/>
						</MediaUploadCheck>
					</div>

					<TextControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Title', 'oddpixel-project-carousel' ) }
						value={ item.title ?? '' }
						onChange={ ( title ) => onChange( { title } ) }
					/>
					<TextareaControl
						__nextHasNoMarginBottom
						label={ __( 'Caption', 'oddpixel-project-carousel' ) }
						value={ item.caption ?? '' }
						rows={ 3 }
						onChange={ ( caption ) => onChange( { caption } ) }
					/>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Link to', 'oddpixel-project-carousel' ) }
						value={ item.linkType ?? 'none' }
						options={ [
							{
								value: 'none',
								label: __(
									'None',
									'oddpixel-project-carousel'
								),
							},
							{
								value: 'media',
								label: __(
									'Media file',
									'oddpixel-project-carousel'
								),
							},
							{
								value: 'url',
								label: __(
									'Custom URL',
									'oddpixel-project-carousel'
								),
							},
						] }
						onChange={ ( linkType ) =>
							onChange( { linkType: linkType as LinkType } )
						}
					/>
					{ item.linkType === 'url' && (
						<>
							<URLInput
								className="spc-item__url"
								label={ __(
									'Link',
									'oddpixel-project-carousel'
								) }
								value={ item.linkUrl ?? '' }
								placeholder={ __(
									'https://your-link.com',
									'oddpixel-project-carousel'
								) }
								onChange={ ( linkUrl: string ) =>
									onChange( { linkUrl } )
								}
							/>
							<ToggleControl
								__nextHasNoMarginBottom
								label={ __(
									'Open in new tab',
									'oddpixel-project-carousel'
								) }
								checked={ !! item.linkOpensInNewTab }
								onChange={ ( linkOpensInNewTab ) =>
									onChange( { linkOpensInNewTab } )
								}
							/>
							<ToggleControl
								__nextHasNoMarginBottom
								label={ __(
									'Add nofollow',
									'oddpixel-project-carousel'
								) }
								checked={ !! item.linkNofollow }
								onChange={ ( linkNofollow ) =>
									onChange( { linkNofollow } )
								}
							/>
						</>
					) }

					<div className="spc-item__actions">
						<Button
							size="small"
							icon={ trash }
							isDestructive
							className="spc-item__remove"
							onClick={ onRemove }
						>
							{ __( 'Remove', 'oddpixel-project-carousel' ) }
						</Button>
					</div>
				</div>
			) }
		</div>
	);
}
