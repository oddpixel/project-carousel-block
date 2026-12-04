/**
 * Settings → Arrow buttons (the prev/next buttons above the carousel).
 */
/* eslint-disable @wordpress/no-unsafe-wp-apis -- ToggleGroupControl / UnitControl have no stable export yet. */
import {
	BaseControl,
	Button,
	PanelBody,
	ToggleControl,
	__experimentalToggleGroupControl as ToggleGroupControl,
	__experimentalToggleGroupControlOptionIcon as ToggleGroupControlOptionIcon,
} from '@wordpress/components';
/* eslint-enable @wordpress/no-unsafe-wp-apis */
import { useId } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { justifyCenter, justifyLeft, justifyRight } from '@wordpress/icons';

import type { ArrowPosition } from '../../shared/types';
import { arrowSetOptions, getArrowSet } from '../../shared/icons';
import type { PanelProps } from '../../editor/types';
import ResponsiveLengthControl from '../ResponsiveLengthControl';

export default function ArrowButtonsPanel( {
	attributes,
	setAttributes,
}: PanelProps ) {
	const { showArrowNavigation } = attributes;
	const iconSetLabelId = `spc-arrow-icon-set-${ useId() }`;

	return (
		<PanelBody
			title={ __( 'Arrow buttons', 'oddpixel-project-carousel' ) }
			initialOpen={ false }
		>
			<ToggleControl
				__nextHasNoMarginBottom
				label={ __(
					'Show arrow buttons',
					'oddpixel-project-carousel'
				) }
				checked={ !! showArrowNavigation }
				onChange={ ( value ) =>
					setAttributes( { showArrowNavigation: value } )
				}
			/>

			{ showArrowNavigation && (
				<>
					<ToggleGroupControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						isBlock
						label={ __( 'Alignment', 'oddpixel-project-carousel' ) }
						value={ attributes.arrowPosition }
						onChange={ ( value ) =>
							setAttributes( {
								arrowPosition:
									( value as ArrowPosition ) || 'flex-end',
							} )
						}
					>
						<ToggleGroupControlOptionIcon
							value="flex-start"
							icon={ justifyLeft }
							label={ __( 'Left', 'oddpixel-project-carousel' ) }
						/>
						<ToggleGroupControlOptionIcon
							value="center"
							icon={ justifyCenter }
							label={ __(
								'Center',
								'oddpixel-project-carousel'
							) }
						/>
						<ToggleGroupControlOptionIcon
							value="flex-end"
							icon={ justifyRight }
							label={ __( 'Right', 'oddpixel-project-carousel' ) }
						/>
					</ToggleGroupControl>

					<BaseControl
						__nextHasNoMarginBottom
						className="spc-icon-set-control"
					>
						<BaseControl.VisualLabel id={ iconSetLabelId }>
							{ __( 'Arrow icons', 'oddpixel-project-carousel' ) }
						</BaseControl.VisualLabel>
						<div
							className="spc-icon-set-control__options"
							role="group"
							aria-labelledby={ iconSetLabelId }
						>
							{ arrowSetOptions.map( ( option ) => {
								const set = getArrowSet( option.value );
								const isSelected =
									( attributes.arrowIcon || 'chevron' ) ===
									option.value;
								return (
									<Button
										key={ option.value }
										className="spc-icon-set-control__option"
										isPressed={ isSelected }
										label={ option.label }
										showTooltip
										onClick={ () =>
											setAttributes( {
												arrowIcon: option.value,
											} )
										}
									>
										<span
											className="spc-icon-set-control__svg"
											aria-hidden="true"
											dangerouslySetInnerHTML={ {
												__html: set.prev,
											} }
										/>
										<span
											className="spc-icon-set-control__svg"
											aria-hidden="true"
											dangerouslySetInnerHTML={ {
												__html: set.next,
											} }
										/>
									</Button>
								);
							} ) }
						</div>
					</BaseControl>

					<ResponsiveLengthControl
						label={ __(
							'Bottom spacing',
							'oddpixel-project-carousel'
						) }
						value={ attributes.arrowSpacing }
						onChange={ ( arrowSpacing ) =>
							setAttributes( { arrowSpacing } )
						}
						ranges={ { px: { min: 0, max: 100 } } }
					/>
					<ResponsiveLengthControl
						label={ __(
							'Side offset',
							'oddpixel-project-carousel'
						) }
						value={ attributes.arrowSideOffset }
						onChange={ ( arrowSideOffset ) =>
							setAttributes( { arrowSideOffset } )
						}
						ranges={ { px: { min: 0, max: 200 } } }
					/>
					<ResponsiveLengthControl
						label={ __(
							'Button size',
							'oddpixel-project-carousel'
						) }
						value={ attributes.arrowButtonSize }
						onChange={ ( arrowButtonSize ) =>
							setAttributes( { arrowButtonSize } )
						}
						ranges={ { px: { min: 20, max: 80 } } }
					/>
					<ResponsiveLengthControl
						label={ __( 'Icon size', 'oddpixel-project-carousel' ) }
						value={ attributes.arrowIconSize }
						onChange={ ( arrowIconSize ) =>
							setAttributes( { arrowIconSize } )
						}
						ranges={ { px: { min: 10, max: 50 } } }
					/>
					<ResponsiveLengthControl
						label={ __(
							'Gap between arrows',
							'oddpixel-project-carousel'
						) }
						value={ attributes.arrowGap }
						onChange={ ( arrowGap ) =>
							setAttributes( { arrowGap } )
						}
						ranges={ { px: { min: 0, max: 50 } } }
					/>
				</>
			) }
		</PanelBody>
	);
}
