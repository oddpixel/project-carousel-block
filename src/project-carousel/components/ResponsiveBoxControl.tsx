/**
 * Responsive four-side control (padding / radius) built on BoxControl.
 */
import { BoxControl } from '@wordpress/components';

import type { BoxValue, Responsive } from '../shared/types';
import { boxToCss } from '../shared/style-vars';
import { makeUnits } from '../editor/units';
import ResponsiveControl, { isEmptyBox } from './ResponsiveControl';

interface ResponsiveBoxControlProps {
	label: string;
	value: Responsive< BoxValue > | undefined;
	onChange: ( next: Responsive< BoxValue > ) => void;
	units?: string[];
	help?: string;
}

/**
 * Drop empty sides so an all-empty box is stored as {}.
 *
 * @param box Box value from BoxControl.
 */
const cleanBox = ( box: Record< string, string | undefined > ): BoxValue => {
	const out: BoxValue = {};
	( [ 'top', 'right', 'bottom', 'left' ] as const ).forEach( ( side ) => {
		const v = box?.[ side ];
		if ( v !== undefined && v !== null && v !== '' && /\d/.test( v ) ) {
			out[ side ] = v;
		}
	} );
	return out;
};

export default function ResponsiveBoxControl( {
	label,
	value,
	onChange,
	units = [ 'px', '%', 'em' ],
	help,
}: ResponsiveBoxControlProps ) {
	return (
		<ResponsiveControl< BoxValue >
			label={ label }
			value={ value }
			onChange={ onChange }
			isEmpty={ isEmptyBox }
			emptyValue={ {} }
			formatValue={ boxToCss }
			hideLabel
			help={ help }
			className="spc-responsive-control--box"
		>
			{ ( { device, value: boxValue, onChange: change } ) => (
				<BoxControl
					// Reset BoxControl's internal linked/unit state per device.
					key={ device }
					__next40pxDefaultSize
					label={ label }
					values={ ( boxValue || {} ) as BoxValue }
					units={ makeUnits( units ) }
					resetValues={ {} }
					onChange={ ( next ) => change( cleanBox( next ?? {} ) ) }
				/>
			) }
		</ResponsiveControl>
	);
}
