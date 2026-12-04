/**
 * Settings → Cursor button (only for the "follow" navigation).
 */
/* eslint-disable @wordpress/no-unsafe-wp-apis -- ToggleGroupControl / UnitControl have no stable export yet. */
import {
	PanelBody,
	SelectControl,
	TextControl,
	ToggleControl,
	__experimentalToggleGroupControl as ToggleGroupControl,
	__experimentalToggleGroupControlOptionIcon as ToggleGroupControlOptionIcon,
} from '@wordpress/components';
/* eslint-enable @wordpress/no-unsafe-wp-apis */
import { __ } from '@wordpress/i18n';
import { justifyLeft, justifyRight } from '@wordpress/icons';

import { cursorIconOptions, getCursorIconSvg } from '../../shared/icons';
import type { PanelProps } from '../../editor/types';

export default function CursorButtonPanel( {
	attributes,
	setAttributes,
}: PanelProps ) {
	const icon = attributes.cursorButtonIcon;
	const hasIcon = !! icon && icon !== 'none';
	const iconSvg = hasIcon ? getCursorIconSvg( icon ) : '';

	return (
		<PanelBody
			title={ __( 'Cursor button', 'oddpixel-project-carousel' ) }
			initialOpen={ false }
		>
			<TextControl
				__nextHasNoMarginBottom
				__next40pxDefaultSize
				label={ __( 'Button text', 'oddpixel-project-carousel' ) }
				value={ attributes.cursorButtonText ?? '' }
				onChange={ ( cursorButtonText ) =>
					setAttributes( { cursorButtonText } )
				}
			/>
			<ToggleControl
				__nextHasNoMarginBottom
				label={ __( 'Show button', 'oddpixel-project-carousel' ) }
				checked={ !! attributes.showCursorButton }
				onChange={ ( showCursorButton ) =>
					setAttributes( { showCursorButton } )
				}
			/>
			<div className="spc-cursor-icon-control">
				<SelectControl
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					label={ __( 'Icon', 'oddpixel-project-carousel' ) }
					value={ icon || 'none' }
					options={ cursorIconOptions }
					onChange={ ( cursorButtonIcon ) =>
						setAttributes( { cursorButtonIcon } )
					}
				/>
				{ iconSvg && (
					<span
						className="spc-cursor-icon-control__preview"
						aria-hidden="true"
						dangerouslySetInnerHTML={ { __html: iconSvg } }
					/>
				) }
			</div>
			{ hasIcon && (
				<ToggleGroupControl
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					isBlock
					label={ __( 'Icon position', 'oddpixel-project-carousel' ) }
					value={ attributes.cursorButtonIconPosition || 'right' }
					onChange={ ( value ) =>
						setAttributes( {
							cursorButtonIconPosition:
								value === 'left' ? 'left' : 'right',
						} )
					}
				>
					<ToggleGroupControlOptionIcon
						value="left"
						icon={ justifyLeft }
						label={ __( 'Left', 'oddpixel-project-carousel' ) }
					/>
					<ToggleGroupControlOptionIcon
						value="right"
						icon={ justifyRight }
						label={ __( 'Right', 'oddpixel-project-carousel' ) }
					/>
				</ToggleGroupControl>
			) }
		</PanelBody>
	);
}
