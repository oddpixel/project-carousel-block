/**
 * BorderControl wrapper storing `{ color, style, width }` (BorderValue).
 */
import { BorderControl } from '@wordpress/components';

import type { BorderValue } from '../shared/types';
import { normalizeColor } from '../editor/color';
import { usePaletteOrigins } from './ColorControl';

interface BorderFieldProps {
	label: string;
	value: BorderValue | undefined;
	onChange: ( next: BorderValue ) => void;
}

export default function BorderField( {
	label,
	value,
	onChange,
}: BorderFieldProps ) {
	const colors = usePaletteOrigins();

	return (
		<BorderControl
			__next40pxDefaultSize
			className="spc-border-field"
			label={ label }
			value={ value }
			colors={ colors }
			enableAlpha
			enableStyle
			withSlider
			onChange={ ( next ) => {
				const out: BorderValue = {};
				if ( next?.width && /\d/.test( String( next.width ) ) ) {
					out.width = String( next.width );
				}
				if ( next?.style ) {
					out.style = String( next.style );
				}
				if ( next?.color ) {
					out.color = normalizeColor( String( next.color ) );
				}
				onChange( out );
			} }
		/>
	);
}
