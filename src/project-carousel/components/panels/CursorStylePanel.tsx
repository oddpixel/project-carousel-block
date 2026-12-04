/**
 * Styles → Cursor button (only for the "follow" navigation).
 */
import { BoxControl, PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import type { BoxValue } from '../../shared/types';
import { makeUnits } from '../../editor/units';
import type { PanelProps } from '../../editor/types';
import ColorControl from '../ColorControl';
import LengthControl from '../LengthControl';
import TypographyControl from '../TypographyControl';

const cleanBox = ( box: Record< string, string | undefined > ): BoxValue => {
	const out: BoxValue = {};
	( [ 'top', 'right', 'bottom', 'left' ] as const ).forEach( ( side ) => {
		const v = box?.[ side ];
		if ( v && /\d/.test( v ) ) {
			out[ side ] = v;
		}
	} );
	return out;
};

export default function CursorStylePanel( {
	attributes,
	setAttributes,
}: PanelProps ) {
	return (
		<PanelBody
			title={ __( 'Cursor button', 'oddpixel-project-carousel' ) }
			initialOpen={ false }
		>
			<TypographyControl
				label={ __( 'Typography', 'oddpixel-project-carousel' ) }
				value={ attributes.cursorTypography }
				onChange={ ( cursorTypography ) =>
					setAttributes( { cursorTypography } )
				}
			/>
			<ColorControl
				label={ __( 'Text colour', 'oddpixel-project-carousel' ) }
				value={ attributes.cursorTextColor }
				defaultValue="#ffffff"
				onChange={ ( cursorTextColor ) =>
					setAttributes( { cursorTextColor } )
				}
			/>
			<ColorControl
				label={ __( 'Background colour', 'oddpixel-project-carousel' ) }
				value={ attributes.cursorBgColor }
				defaultValue="rgba(0, 0, 0, 0.8)"
				onChange={ ( cursorBgColor ) =>
					setAttributes( { cursorBgColor } )
				}
			/>
			<div className="spc-box-field">
				<BoxControl
					__next40pxDefaultSize
					label={ __( 'Padding', 'oddpixel-project-carousel' ) }
					values={ attributes.cursorPadding ?? {} }
					units={ makeUnits( [ 'px', 'em' ] ) }
					resetValues={ {
						top: '10px',
						right: '20px',
						bottom: '10px',
						left: '20px',
					} }
					onChange={ ( next ) =>
						setAttributes( {
							cursorPadding: cleanBox( next ?? {} ),
						} )
					}
				/>
			</div>
			<LengthControl
				label={ __( 'Border radius', 'oddpixel-project-carousel' ) }
				value={ attributes.cursorBorderRadius }
				onChange={ ( cursorBorderRadius ) =>
					setAttributes( { cursorBorderRadius } )
				}
				units={ [ 'px' ] }
				ranges={ { px: { min: 0, max: 50 } } }
			/>
			<ColorControl
				label={ __( 'Arrow colour', 'oddpixel-project-carousel' ) }
				value={ attributes.cursorArrowColor }
				defaultValue="#ffffff"
				onChange={ ( cursorArrowColor ) =>
					setAttributes( { cursorArrowColor } )
				}
			/>
		</PanelBody>
	);
}
