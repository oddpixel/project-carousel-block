/**
 * Settings → Content overlay: title / caption visibility.
 */
import { PanelBody, ToggleControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import type { PanelProps } from '../../editor/types';

export default function ContentOverlayPanel( {
	attributes,
	setAttributes,
}: PanelProps ) {
	return (
		<PanelBody
			title={ __( 'Content overlay', 'oddpixel-project-carousel' ) }
			initialOpen={ false }
		>
			<ToggleControl
				__nextHasNoMarginBottom
				label={ __( 'Show title', 'oddpixel-project-carousel' ) }
				checked={ !! attributes.showTitle }
				onChange={ ( showTitle ) => setAttributes( { showTitle } ) }
			/>
			<ToggleControl
				__nextHasNoMarginBottom
				label={ __( 'Show caption', 'oddpixel-project-carousel' ) }
				checked={ !! attributes.showCaption }
				onChange={ ( showCaption ) => setAttributes( { showCaption } ) }
			/>
		</PanelBody>
	);
}
