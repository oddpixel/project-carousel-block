/**
 * Typography group:
 * family, size, weight, line height, letter spacing, text transform.
 */
import { useSettings } from '@wordpress/block-editor';
/* eslint-disable @wordpress/no-unsafe-wp-apis -- ToggleGroupControl / UnitControl have no stable export yet. */
import {
	Button,
	SelectControl,
	__experimentalToggleGroupControl as ToggleGroupControl,
	__experimentalToggleGroupControlOptionIcon as ToggleGroupControlOptionIcon,
	__experimentalUnitControl as UnitControl,
} from '@wordpress/components';
/* eslint-enable @wordpress/no-unsafe-wp-apis */
import { useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import {
	formatCapitalize,
	formatLowercase,
	formatUppercase,
	reset as resetIcon,
} from '@wordpress/icons';

import type { TypographyValue } from '../shared/types';
import { makeUnits } from '../editor/units';

interface FontFamily {
	name?: string;
	slug?: string;
	fontFamily: string;
}

interface TypographyControlProps {
	label: string;
	value: TypographyValue | undefined;
	onChange: ( next: TypographyValue ) => void;
}

/** typography.fontFamilies is either an array or `{ theme, default, custom }`. */
function useFontFamilies(): FontFamily[] {
	const [ setting ] = useSettings( 'typography.fontFamilies' ) as [ unknown ];
	return useMemo( () => {
		let list: FontFamily[] = [];
		if ( Array.isArray( setting ) ) {
			list = setting;
		} else if ( setting && typeof setting === 'object' ) {
			const origins = setting as Record<
				string,
				FontFamily[] | undefined
			>;
			list = [
				...( origins.theme ?? [] ),
				...( origins.default ?? [] ),
				...( origins.custom ?? [] ),
			];
		}
		const seen = new Set< string >();
		return list.filter( ( family ) => {
			if ( ! family?.fontFamily || seen.has( family.fontFamily ) ) {
				return false;
			}
			seen.add( family.fontFamily );
			return true;
		} );
	}, [ setting ] );
}

const getFontWeights = (): [ string, string ][] => [
	[ '100', __( 'Thin', 'oddpixel-project-carousel' ) ],
	[ '200', __( 'Extra Light', 'oddpixel-project-carousel' ) ],
	[ '300', __( 'Light', 'oddpixel-project-carousel' ) ],
	[ '400', __( 'Normal', 'oddpixel-project-carousel' ) ],
	[ '500', __( 'Medium', 'oddpixel-project-carousel' ) ],
	[ '600', __( 'Semi Bold', 'oddpixel-project-carousel' ) ],
	[ '700', __( 'Bold', 'oddpixel-project-carousel' ) ],
	[ '800', __( 'Extra Bold', 'oddpixel-project-carousel' ) ],
	[ '900', __( 'Black', 'oddpixel-project-carousel' ) ],
];

const SIZE_UNITS = makeUnits( [ 'px', 'em', 'rem', 'vw' ] );
const LINE_HEIGHT_UNITS = makeUnits( [ 'em', 'px', 'rem' ] );
const LETTER_SPACING_UNITS = makeUnits( [ 'px', 'em', 'rem' ] );

const cleanLength = ( next: string | undefined ): string =>
	next && /\d/.test( next ) ? next : '';

export default function TypographyControl( {
	label,
	value = {},
	onChange,
}: TypographyControlProps ) {
	const families = useFontFamilies();

	const update = ( key: keyof TypographyValue, next: string | undefined ) =>
		onChange( { ...value, [ key ]: next ?? '' } );

	const familyOptions = useMemo( () => {
		const options = [
			{ value: '', label: __( 'Default', 'oddpixel-project-carousel' ) },
			...families.map( ( family ) => ( {
				value: family.fontFamily,
				label: family.name || family.slug || family.fontFamily,
			} ) ),
		];
		// Keep a stored family selectable even if the theme no longer provides it.
		if (
			value.fontFamily &&
			! options.some( ( option ) => option.value === value.fontFamily )
		) {
			options.push( {
				value: value.fontFamily,
				label: value.fontFamily,
			} );
		}
		return options;
	}, [ families, value.fontFamily ] );

	const hasValue = Object.values( value ).some( ( v ) => !! v );

	return (
		<fieldset className="spc-typography-control">
			<div className="spc-typography-control__header">
				<legend className="spc-typography-control__legend">
					{ label }
				</legend>
				{ hasValue && (
					<Button
						size="small"
						variant="tertiary"
						onClick={ () => onChange( {} ) }
					>
						{ __( 'Reset', 'oddpixel-project-carousel' ) }
					</Button>
				) }
			</div>
			<SelectControl
				__nextHasNoMarginBottom
				__next40pxDefaultSize
				label={ __( 'Font family', 'oddpixel-project-carousel' ) }
				value={ value.fontFamily ?? '' }
				options={ familyOptions }
				onChange={ ( next ) => update( 'fontFamily', next ) }
			/>
			<div className="spc-typography-control__grid">
				<UnitControl
					__next40pxDefaultSize
					label={ __( 'Size', 'oddpixel-project-carousel' ) }
					value={ value.fontSize ?? '' }
					units={ SIZE_UNITS }
					min={ 0 }
					onChange={ ( next ) =>
						update( 'fontSize', cleanLength( next ) )
					}
				/>
				<SelectControl
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					label={ __( 'Weight', 'oddpixel-project-carousel' ) }
					value={ value.fontWeight ?? '' }
					options={ [
						{
							value: '',
							label: __( 'Default', 'oddpixel-project-carousel' ),
						},
						...getFontWeights().map( ( [ weight, name ] ) => ( {
							value: weight,
							label: `${ weight } (${ name })`,
						} ) ),
					] }
					onChange={ ( next ) => update( 'fontWeight', next ) }
				/>
				<UnitControl
					__next40pxDefaultSize
					label={ __( 'Line height', 'oddpixel-project-carousel' ) }
					value={ value.lineHeight ?? '' }
					units={ LINE_HEIGHT_UNITS }
					min={ 0 }
					onChange={ ( next ) =>
						update( 'lineHeight', cleanLength( next ) )
					}
				/>
				<UnitControl
					__next40pxDefaultSize
					label={ __(
						'Letter spacing',
						'oddpixel-project-carousel'
					) }
					value={ value.letterSpacing ?? '' }
					units={ LETTER_SPACING_UNITS }
					onChange={ ( next ) =>
						update( 'letterSpacing', cleanLength( next ) )
					}
				/>
			</div>
			<ToggleGroupControl
				__nextHasNoMarginBottom
				__next40pxDefaultSize
				isDeselectable
				label={ __( 'Transform', 'oddpixel-project-carousel' ) }
				value={ value.textTransform || undefined }
				onChange={ ( next ) =>
					update( 'textTransform', next ? String( next ) : '' )
				}
			>
				<ToggleGroupControlOptionIcon
					value="none"
					icon={ resetIcon }
					label={ __( 'None', 'oddpixel-project-carousel' ) }
				/>
				<ToggleGroupControlOptionIcon
					value="uppercase"
					icon={ formatUppercase }
					label={ __( 'Uppercase', 'oddpixel-project-carousel' ) }
				/>
				<ToggleGroupControlOptionIcon
					value="lowercase"
					icon={ formatLowercase }
					label={ __( 'Lowercase', 'oddpixel-project-carousel' ) }
				/>
				<ToggleGroupControlOptionIcon
					value="capitalize"
					icon={ formatCapitalize }
					label={ __( 'Capitalize', 'oddpixel-project-carousel' ) }
				/>
			</ToggleGroupControl>
		</fieldset>
	);
}
