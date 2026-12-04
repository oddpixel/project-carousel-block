/**
 * Responsive CSS length (ResponsiveControl + LengthControl).
 */
import type { Responsive } from '../shared/types';
import type { UnitRanges } from '../editor/units';
import LengthControl from './LengthControl';
import ResponsiveControl from './ResponsiveControl';

interface ResponsiveLengthControlProps {
	label: string;
	value: Responsive< string > | undefined;
	onChange: ( next: Responsive< string > ) => void;
	units?: string[];
	ranges?: UnitRanges;
	help?: string;
	withSlider?: boolean;
}

export default function ResponsiveLengthControl( {
	label,
	value,
	onChange,
	units = [ 'px' ],
	ranges,
	help,
	withSlider = true,
}: ResponsiveLengthControlProps ) {
	return (
		<ResponsiveControl< string >
			label={ label }
			value={ value }
			onChange={ onChange }
			help={ help }
		>
			{ ( {
				device,
				value: raw,
				placeholder,
				onChange: change,
				label: a11yLabel,
			} ) => (
				<LengthControl
					// Fresh input state per device.
					key={ device }
					label={ a11yLabel }
					hideLabelFromVision
					value={ ( raw as string ) ?? '' }
					placeholder={ placeholder || undefined }
					units={ units }
					ranges={ ranges }
					withSlider={ withSlider }
					onChange={ change }
				/>
			) }
		</ResponsiveControl>
	);
}
