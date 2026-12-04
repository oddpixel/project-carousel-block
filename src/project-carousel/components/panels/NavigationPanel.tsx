/**
 * Settings → Navigation & behaviour.
 */
import {
	Notice,
	PanelBody,
	RangeControl,
	SelectControl,
	ToggleControl,
} from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';

import type { NavigationType, PaginationPosition } from '../../shared/types';
import type { PanelProps } from '../../editor/types';
import ResponsiveControl from '../ResponsiveControl';

const getPaginationLabels = (): Record< PaginationPosition, string > => ( {
	none: __( 'None', 'oddpixel-project-carousel' ),
	top: __( 'Top', 'oddpixel-project-carousel' ),
	bottom: __( 'Bottom', 'oddpixel-project-carousel' ),
} );

const toNumberOrEmpty = ( value: number | undefined | null ): number | '' =>
	typeof value === 'number' && Number.isFinite( value ) ? value : '';

export default function NavigationPanel( {
	attributes,
	setAttributes,
}: PanelProps ) {
	const paginationLabels = getPaginationLabels();

	return (
		<PanelBody
			title={ __(
				'Navigation & behaviour',
				'oddpixel-project-carousel'
			) }
			initialOpen={ false }
		>
			<SelectControl
				__nextHasNoMarginBottom
				__next40pxDefaultSize
				label={ __( 'Navigation', 'oddpixel-project-carousel' ) }
				value={ attributes.navigationType }
				options={ [
					{
						value: 'none',
						label: __( 'None', 'oddpixel-project-carousel' ),
					},
					{
						value: 'side_by_side',
						label: __(
							'Side by side',
							'oddpixel-project-carousel'
						),
					},
					{
						value: 'follow',
						label: __( 'Follow', 'oddpixel-project-carousel' ),
					},
				] }
				onChange={ ( navigationType ) =>
					setAttributes( {
						navigationType: navigationType as NavigationType,
					} )
				}
			/>
			{ attributes.navigationType === 'follow' && (
				<Notice
					status="info"
					isDismissible={ false }
					className="spc-notice"
				>
					{ __(
						'The cursor-follow effect only runs on the frontend (on devices with a mouse, 768px and wider). The editor preview shows the carousel without it.',
						'oddpixel-project-carousel'
					) }
				</Notice>
			) }

			<ResponsiveControl< PaginationPosition >
				label={ __( 'Pagination dots', 'oddpixel-project-carousel' ) }
				value={ attributes.paginationPosition }
				onChange={ ( paginationPosition ) =>
					setAttributes( { paginationPosition } )
				}
				formatValue={ ( v ) => paginationLabels[ v ] ?? v }
				showInheritedHint={ false }
			>
				{ ( { device, value, inherited, onChange, label } ) => (
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						hideLabelFromVision
						label={ label }
						value={ ( value as string ) || '' }
						options={ [
							...( device !== 'desktop'
								? [
										{
											value: '',
											label: sprintf(
												/* translators: %s: inherited value. */
												__(
													'Inherit (%s)',
													'oddpixel-project-carousel'
												),
												paginationLabels[
													inherited ?? 'none'
												]
											),
										},
								  ]
								: [] ),
							{ value: 'none', label: paginationLabels.none },
							{ value: 'top', label: paginationLabels.top },
							{ value: 'bottom', label: paginationLabels.bottom },
						] }
						onChange={ ( next ) =>
							onChange( ( next as PaginationPosition ) || '' )
						}
					/>
				) }
			</ResponsiveControl>

			<ResponsiveControl< number >
				label={ __( 'Slides per group', 'oddpixel-project-carousel' ) }
				value={ attributes.slidesPerGroup }
				onChange={ ( slidesPerGroup ) =>
					setAttributes( { slidesPerGroup } )
				}
				help={ __(
					'Number of slides to advance when navigating.',
					'oddpixel-project-carousel'
				) }
			>
				{ ( { value, inherited, onChange, label } ) => (
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						hideLabelFromVision
						label={ label }
						min={ 1 }
						max={ 10 }
						step={ 1 }
						value={
							toNumberOrEmpty( value as number ) || undefined
						}
						initialPosition={ inherited ?? 1 }
						onChange={ ( next ) =>
							onChange( toNumberOrEmpty( next ) )
						}
					/>
				) }
			</ResponsiveControl>

			<ResponsiveControl< number >
				label={ __(
					'Scroll duration (ms)',
					'oddpixel-project-carousel'
				) }
				value={ attributes.animationSpeed }
				onChange={ ( animationSpeed ) =>
					setAttributes( { animationSpeed } )
				}
			>
				{ ( { value, inherited, onChange, label } ) => (
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						hideLabelFromVision
						label={ label }
						min={ 100 }
						max={ 3000 }
						step={ 50 }
						value={
							toNumberOrEmpty( value as number ) || undefined
						}
						initialPosition={ inherited ?? 300 }
						onChange={ ( next ) =>
							onChange( toNumberOrEmpty( next ) )
						}
					/>
				) }
			</ResponsiveControl>

			<ToggleControl
				__nextHasNoMarginBottom
				label={ __( 'Centered slides', 'oddpixel-project-carousel' ) }
				help={ __(
					'Centers the active slide in the viewport.',
					'oddpixel-project-carousel'
				) }
				checked={ !! attributes.centeredSlides }
				onChange={ ( centeredSlides ) =>
					setAttributes( { centeredSlides } )
				}
			/>
			<ToggleControl
				__nextHasNoMarginBottom
				label={ __( 'Loop', 'oddpixel-project-carousel' ) }
				help={ __(
					'Enable continuous loop mode.',
					'oddpixel-project-carousel'
				) }
				checked={ !! attributes.loop }
				onChange={ ( loop ) => setAttributes( { loop } ) }
			/>
		</PanelBody>
	);
}
