/**
 * Styles → Pagination dots: gap, and Normal / Active size, colour and border.
 */
import { PanelBody, TabPanel } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import type { PanelProps } from '../../editor/types';
import BorderField from '../BorderField';
import ColorControl from '../ColorControl';
import ResponsiveLengthControl from '../ResponsiveLengthControl';

const DOT_RANGES = { px: { min: 1, max: 50 } };

export default function PaginationStylePanel( {
	attributes,
	setAttributes,
}: PanelProps ) {
	return (
		<PanelBody
			title={ __( 'Pagination dots', 'oddpixel-project-carousel' ) }
			initialOpen={ false }
		>
			<ResponsiveLengthControl
				label={ __( 'Gap', 'oddpixel-project-carousel' ) }
				help={ __(
					'Space between the dots and the slides.',
					'oddpixel-project-carousel'
				) }
				value={ attributes.paginationGap }
				onChange={ ( paginationGap ) =>
					setAttributes( { paginationGap } )
				}
				ranges={ { px: { min: 0, max: 100 } } }
			/>
			<TabPanel
				className="spc-state-tabs"
				tabs={ [
					{
						name: 'normal',
						title: __( 'Normal', 'oddpixel-project-carousel' ),
					},
					{
						name: 'active',
						title: __( 'Active', 'oddpixel-project-carousel' ),
					},
				] }
			>
				{ ( tab ) =>
					tab.name === 'active' ? (
						<div className="spc-state-tabs__panel">
							<ResponsiveLengthControl
								label={ __(
									'Size',
									'oddpixel-project-carousel'
								) }
								value={ attributes.dotActiveSize }
								onChange={ ( dotActiveSize ) =>
									setAttributes( { dotActiveSize } )
								}
								ranges={ DOT_RANGES }
							/>
							<ColorControl
								label={ __(
									'Background colour',
									'oddpixel-project-carousel'
								) }
								value={ attributes.dotActiveColor }
								defaultValue="#000000"
								onChange={ ( dotActiveColor ) =>
									setAttributes( { dotActiveColor } )
								}
							/>
							<BorderField
								label={ __(
									'Border',
									'oddpixel-project-carousel'
								) }
								value={ attributes.dotActiveBorder }
								onChange={ ( dotActiveBorder ) =>
									setAttributes( { dotActiveBorder } )
								}
							/>
						</div>
					) : (
						<div className="spc-state-tabs__panel">
							<ResponsiveLengthControl
								label={ __(
									'Size',
									'oddpixel-project-carousel'
								) }
								value={ attributes.dotSize }
								onChange={ ( dotSize ) =>
									setAttributes( { dotSize } )
								}
								ranges={ DOT_RANGES }
							/>
							<ColorControl
								label={ __(
									'Background colour',
									'oddpixel-project-carousel'
								) }
								value={ attributes.dotColor }
								defaultValue="rgba(0, 0, 0, 0.5)"
								onChange={ ( dotColor ) =>
									setAttributes( { dotColor } )
								}
							/>
							<BorderField
								label={ __(
									'Border',
									'oddpixel-project-carousel'
								) }
								value={ attributes.dotBorder }
								onChange={ ( dotBorder ) =>
									setAttributes( { dotBorder } )
								}
							/>
						</div>
					)
				}
			</TabPanel>
		</PanelBody>
	);
}
