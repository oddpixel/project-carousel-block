/**
 * Styles → Arrow buttons: Normal / Hover colours and border radius.
 */
import { PanelBody, TabPanel } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import type { PanelProps } from '../../editor/types';
import ColorControl from '../ColorControl';
import ResponsiveLengthControl from '../ResponsiveLengthControl';

export default function ArrowStylePanel( {
	attributes,
	setAttributes,
}: PanelProps ) {
	return (
		<PanelBody
			title={ __( 'Arrow buttons', 'oddpixel-project-carousel' ) }
			initialOpen={ false }
		>
			<TabPanel
				className="spc-state-tabs"
				tabs={ [
					{
						name: 'normal',
						title: __( 'Normal', 'oddpixel-project-carousel' ),
					},
					{
						name: 'hover',
						title: __( 'Hover', 'oddpixel-project-carousel' ),
					},
				] }
			>
				{ ( tab ) =>
					tab.name === 'hover' ? (
						<div className="spc-state-tabs__panel">
							<ColorControl
								label={ __(
									'Arrow colour',
									'oddpixel-project-carousel'
								) }
								value={ attributes.arrowColorHover }
								defaultValue="#ffffff"
								onChange={ ( arrowColorHover ) =>
									setAttributes( { arrowColorHover } )
								}
							/>
							<ColorControl
								label={ __(
									'Background colour',
									'oddpixel-project-carousel'
								) }
								value={ attributes.arrowBgColorHover }
								defaultValue="#333333"
								onChange={ ( arrowBgColorHover ) =>
									setAttributes( { arrowBgColorHover } )
								}
							/>
						</div>
					) : (
						<div className="spc-state-tabs__panel">
							<ColorControl
								label={ __(
									'Arrow colour',
									'oddpixel-project-carousel'
								) }
								value={ attributes.arrowColor }
								defaultValue="#333333"
								onChange={ ( arrowColor ) =>
									setAttributes( { arrowColor } )
								}
							/>
							<ColorControl
								label={ __(
									'Background colour',
									'oddpixel-project-carousel'
								) }
								value={ attributes.arrowBgColor }
								defaultValue="#f0f0f0"
								onChange={ ( arrowBgColor ) =>
									setAttributes( { arrowBgColor } )
								}
							/>
						</div>
					)
				}
			</TabPanel>
			<ResponsiveLengthControl
				label={ __( 'Border radius', 'oddpixel-project-carousel' ) }
				value={ attributes.arrowBorderRadius }
				onChange={ ( arrowBorderRadius ) =>
					setAttributes( { arrowBorderRadius } )
				}
				units={ [ 'px', '%' ] }
				ranges={ {
					px: { min: 0, max: 100 },
					'%': { min: 0, max: 50 },
				} }
			/>
		</PanelBody>
	);
}
