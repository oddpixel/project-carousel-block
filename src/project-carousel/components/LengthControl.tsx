/**
 * CSS length input: UnitControl plus an optional slider, with per-unit ranges.
 */
/* eslint-disable @wordpress/no-unsafe-wp-apis -- ToggleGroupControl / UnitControl have no stable export yet. */
import {
	RangeControl,
	__experimentalUnitControl as UnitControl,
} from '@wordpress/components';
/* eslint-enable @wordpress/no-unsafe-wp-apis */

import { makeUnits, parseLength, type UnitRanges } from '../editor/units';

interface LengthControlProps {
	label: string;
	value: string | undefined | null;
	onChange: ( next: string ) => void;
	/** Unit keys, first is the default. */
	units?: string[];
	ranges?: UnitRanges;
	placeholder?: string;
	hideLabelFromVision?: boolean;
	withSlider?: boolean;
	help?: string;
}

const DEFAULT_RANGE = { min: 0, max: 100, step: 1 };

export default function LengthControl( {
	label,
	value,
	onChange,
	units = [ 'px' ],
	ranges = {},
	placeholder,
	hideLabelFromVision = false,
	withSlider = true,
	help,
}: LengthControlProps ) {
	const [ quantity, parsedUnit ] = parseLength( value );
	const [ placeholderQuantity, placeholderUnit ] = parseLength( placeholder );
	const unit = parsedUnit || placeholderUnit || units[ 0 ];
	const range = { ...DEFAULT_RANGE, ...( ranges[ unit ] ?? {} ) };

	const handleUnitChange = ( next: string | undefined ) => {
		const [ nextQuantity ] = parseLength( next );
		onChange( nextQuantity === undefined ? '' : String( next ) );
	};

	const unitControl = (
		<UnitControl
			__next40pxDefaultSize
			label={ label }
			hideLabelFromVision={ hideLabelFromVision || withSlider }
			value={ value ?? '' }
			units={ makeUnits( units, ranges ) }
			min={ range.min }
			max={ range.max }
			placeholder={ placeholder }
			onChange={ handleUnitChange }
			onUnitChange={ ( nextUnit ) => {
				if ( quantity !== undefined && nextUnit ) {
					onChange( `${ quantity }${ nextUnit }` );
				}
			} }
			help={ withSlider ? undefined : help }
		/>
	);

	if ( ! withSlider ) {
		return unitControl;
	}

	return (
		<fieldset className="spc-length-control">
			{ ! hideLabelFromVision && (
				<legend className="spc-length-control__label">{ label }</legend>
			) }
			{ hideLabelFromVision && (
				<legend className="screen-reader-text">{ label }</legend>
			) }
			<div className="spc-length-control__row">
				<div className="spc-length-control__input">{ unitControl }</div>
				<div className="spc-length-control__slider">
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ label }
						hideLabelFromVision
						withInputField={ false }
						min={ range.min }
						max={ range.max }
						step={ range.step }
						value={ quantity }
						initialPosition={ placeholderQuantity ?? range.min }
						onChange={ ( next ) =>
							onChange(
								next === undefined || next === null
									? ''
									: `${ next }${ unit }`
							)
						}
					/>
				</div>
			</div>
			{ help && <p className="spc-length-control__help">{ help }</p> }
		</fieldset>
	);
}
