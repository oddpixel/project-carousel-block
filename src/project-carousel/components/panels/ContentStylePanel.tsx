/**
 * Styles → Content: title / caption typography and colours, padding, background.
 */
import { PanelBody } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import type { PanelProps } from '../../editor/types';
import ColorControl from '../ColorControl';
import ResponsiveBoxControl from '../ResponsiveBoxControl';
import TypographyControl from '../TypographyControl';

export default function ContentStylePanel( {
	attributes,
	setAttributes,
}: PanelProps ) {
	return (
		<PanelBody
			title={ __( 'Content', 'oddpixel-project-carousel' ) }
			initialOpen={ false }
		>
			{ attributes.showTitle && (
				<>
					<TypographyControl
						label={ __(
							'Title typography',
							'oddpixel-project-carousel'
						) }
						value={ attributes.titleTypography }
						onChange={ ( titleTypography ) =>
							setAttributes( { titleTypography } )
						}
					/>
					<ColorControl
						label={ __(
							'Title colour',
							'oddpixel-project-carousel'
						) }
						value={ attributes.titleColor }
						onChange={ ( titleColor ) =>
							setAttributes( { titleColor } )
						}
					/>
				</>
			) }
			{ attributes.showCaption && (
				<>
					<TypographyControl
						label={ __(
							'Caption typography',
							'oddpixel-project-carousel'
						) }
						value={ attributes.captionTypography }
						onChange={ ( captionTypography ) =>
							setAttributes( { captionTypography } )
						}
					/>
					<ColorControl
						label={ __(
							'Caption colour',
							'oddpixel-project-carousel'
						) }
						value={ attributes.captionColor }
						onChange={ ( captionColor ) =>
							setAttributes( { captionColor } )
						}
					/>
				</>
			) }
			<ResponsiveBoxControl
				label={ __( 'Content padding', 'oddpixel-project-carousel' ) }
				value={ attributes.contentPadding }
				onChange={ ( contentPadding ) =>
					setAttributes( { contentPadding } )
				}
				units={ [ 'px', '%', 'em' ] }
			/>
			<ColorControl
				label={ __(
					'Content background',
					'oddpixel-project-carousel'
				) }
				value={ attributes.contentBackground }
				onChange={ ( contentBackground ) =>
					setAttributes( { contentBackground } )
				}
			/>
		</PanelBody>
	);
}
