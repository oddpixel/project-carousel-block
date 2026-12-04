/**
 * Styles → Carousel: image sizing, gaps, padding, radius, hover animation.
 */
import { PanelBody, RangeControl, SelectControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import type { HoverAnimation, ImageFit } from '../../shared/types';
import type { PanelProps } from '../../editor/types';
import ColorControl from '../ColorControl';
import ResponsiveBoxControl from '../ResponsiveBoxControl';
import ResponsiveControl from '../ResponsiveControl';
import ResponsiveLengthControl from '../ResponsiveLengthControl';

const getHoverAnimations = (): { value: HoverAnimation; label: string }[] => [
	{ value: '', label: __( 'None', 'oddpixel-project-carousel' ) },
	{ value: 'grow', label: __( 'Zoom In', 'oddpixel-project-carousel' ) },
	{
		value: 'shrink-contained',
		label: __( 'Zoom Out', 'oddpixel-project-carousel' ),
	},
	{
		value: 'move-contained-left',
		label: __( 'Move Left', 'oddpixel-project-carousel' ),
	},
	{
		value: 'move-contained-right',
		label: __( 'Move Right', 'oddpixel-project-carousel' ),
	},
	{
		value: 'move-contained-top',
		label: __( 'Move Up', 'oddpixel-project-carousel' ),
	},
	{
		value: 'move-contained-bottom',
		label: __( 'Move Down', 'oddpixel-project-carousel' ),
	},
];

export default function CarouselStylePanel( {
	attributes,
	setAttributes,
}: PanelProps ) {
	const isAspect = attributes.imageFit === 'aspect_ratio';

	return (
		<PanelBody title={ __( 'Carousel', 'oddpixel-project-carousel' ) }>
			<SelectControl
				__nextHasNoMarginBottom
				__next40pxDefaultSize
				label={ __( 'Image fit', 'oddpixel-project-carousel' ) }
				value={ attributes.imageFit }
				options={ [
					{
						value: 'fixed_height',
						label: __(
							'Fixed height',
							'oddpixel-project-carousel'
						),
					},
					{
						value: 'aspect_ratio',
						label: __(
							'Aspect ratio',
							'oddpixel-project-carousel'
						),
					},
				] }
				onChange={ ( imageFit ) =>
					setAttributes( { imageFit: imageFit as ImageFit } )
				}
			/>

			{ ! isAspect && (
				<ResponsiveLengthControl
					label={ __( 'Height', 'oddpixel-project-carousel' ) }
					value={ attributes.height }
					onChange={ ( height ) => setAttributes( { height } ) }
					units={ [ 'px', 'vh', 'em', 'rem' ] }
					ranges={ {
						px: { min: 0, max: 1000 },
						vh: { min: 0, max: 100 },
						em: { min: 0, max: 60, step: 0.1 },
						rem: { min: 0, max: 60, step: 0.1 },
					} }
				/>
			) }
			{ isAspect && (
				<>
					<ResponsiveLengthControl
						label={ __(
							'Max height',
							'oddpixel-project-carousel'
						) }
						value={ attributes.maxHeight }
						onChange={ ( maxHeight ) =>
							setAttributes( { maxHeight } )
						}
						units={ [ 'px', 'vh' ] }
						ranges={ {
							px: { min: 100, max: 1000 },
							vh: { min: 10, max: 100 },
						} }
					/>
					<ResponsiveLengthControl
						label={ __( 'Max width', 'oddpixel-project-carousel' ) }
						value={ attributes.maxWidth }
						onChange={ ( maxWidth ) =>
							setAttributes( { maxWidth } )
						}
						units={ [ 'px', '%' ] }
						ranges={ {
							px: { min: 100, max: 1000 },
							'%': { min: 10, max: 100 },
						} }
					/>
				</>
			) }

			<ResponsiveControl< number >
				label={ __(
					'Gap between slides (px)',
					'oddpixel-project-carousel'
				) }
				value={ attributes.slidesGap }
				onChange={ ( slidesGap ) => setAttributes( { slidesGap } ) }
			>
				{ ( { value, inherited, onChange, label } ) => (
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						hideLabelFromVision
						label={ label }
						min={ 0 }
						max={ 100 }
						step={ 1 }
						value={ typeof value === 'number' ? value : undefined }
						initialPosition={ inherited ?? 20 }
						onChange={ ( next ) =>
							onChange( typeof next === 'number' ? next : '' )
						}
					/>
				) }
			</ResponsiveControl>

			<ResponsiveBoxControl
				label={ __( 'Wrapper padding', 'oddpixel-project-carousel' ) }
				value={ attributes.wrapperPadding }
				onChange={ ( wrapperPadding ) =>
					setAttributes( { wrapperPadding } )
				}
				units={ [ 'px', '%', 'em' ] }
			/>

			<ResponsiveBoxControl
				label={ __(
					'Slide border radius',
					'oddpixel-project-carousel'
				) }
				value={ attributes.borderRadius }
				onChange={ ( borderRadius ) =>
					setAttributes( { borderRadius } )
				}
				units={ [ 'px', '%', 'em' ] }
				help={ __(
					'Unlinked values apply clockwise from the top-left corner: top-left, top-right, bottom-right, bottom-left.',
					'oddpixel-project-carousel'
				) }
			/>

			<SelectControl
				__nextHasNoMarginBottom
				__next40pxDefaultSize
				label={ __( 'Hover animation', 'oddpixel-project-carousel' ) }
				value={ attributes.imageHoverAnimation ?? '' }
				options={ getHoverAnimations() }
				onChange={ ( value ) =>
					setAttributes( {
						imageHoverAnimation: value as HoverAnimation,
					} )
				}
			/>
			{ !! attributes.imageHoverAnimation && (
				<RangeControl
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					label={ __(
						'Animation duration (ms)',
						'oddpixel-project-carousel'
					) }
					min={ 0 }
					max={ 3000 }
					step={ 10 }
					value={ attributes.imageAnimationDuration ?? 800 }
					allowReset
					resetFallbackValue={ 800 }
					onChange={ ( value ) =>
						setAttributes( {
							imageAnimationDuration:
								typeof value === 'number' ? value : 800,
						} )
					}
				/>
			) }

			{ attributes.navigationType === 'side_by_side' && (
				<ColorControl
					label={ __(
						'Side arrow colour',
						'oddpixel-project-carousel'
					) }
					value={ attributes.sideArrowColor }
					defaultValue="#47c3e3"
					onChange={ ( sideArrowColor ) =>
						setAttributes( { sideArrowColor } )
					}
				/>
			) }
		</PanelBody>
	);
}
