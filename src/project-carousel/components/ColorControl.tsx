/**
 * Colour control with alpha support: a swatch toggle opening a popover with
 * ColorPicker (enableAlpha), the theme palette, and clear / reset actions.
 */
import { useSettings } from '@wordpress/block-editor';
import {
	Button,
	ColorIndicator,
	ColorPalette,
	ColorPicker,
	Dropdown,
} from '@wordpress/components';
import { useMemo } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

import { normalizeColor } from '../editor/color';

interface PaletteColor {
	name: string;
	slug?: string;
	color: string;
}

interface ColorControlProps {
	label: string;
	value: string | undefined;
	onChange: ( next: string ) => void;
	/** The block default; enables a "Reset" action when it differs from the value. */
	defaultValue?: string;
	help?: string;
}

/** Theme / default / custom palettes as ColorPalette origins. */
export function usePaletteOrigins() {
	const [ themeColors, defaultColors, customColors, defaultPaletteEnabled ] =
		useSettings(
			'color.palette.theme',
			'color.palette.default',
			'color.palette.custom',
			'color.defaultPalette'
		) as [
			PaletteColor[] | undefined,
			PaletteColor[] | undefined,
			PaletteColor[] | undefined,
			boolean | undefined,
		];

	return useMemo( () => {
		const origins: { name: string; colors: PaletteColor[] }[] = [];
		if ( themeColors?.length ) {
			origins.push( {
				name: __( 'Theme', 'oddpixel-project-carousel' ),
				colors: themeColors,
			} );
		}
		if ( defaultPaletteEnabled !== false && defaultColors?.length ) {
			origins.push( {
				name: __( 'Default', 'oddpixel-project-carousel' ),
				colors: defaultColors,
			} );
		}
		if ( customColors?.length ) {
			origins.push( {
				name: __( 'Custom', 'oddpixel-project-carousel' ),
				colors: customColors,
			} );
		}
		return origins;
	}, [ themeColors, defaultColors, customColors, defaultPaletteEnabled ] );
}

export default function ColorControl( {
	label,
	value,
	onChange,
	defaultValue,
	help,
}: ColorControlProps ) {
	const origins = usePaletteOrigins();
	const handleChange = ( next: string | undefined ) =>
		onChange( normalizeColor( next ) );

	return (
		<div className="spc-color-control">
			<Dropdown
				className="spc-color-control__dropdown"
				contentClassName="spc-color-control__popover"
				popoverProps={ {
					placement: 'left-start',
					offset: 36,
					shift: true,
				} }
				renderToggle={ ( { isOpen, onToggle } ) => (
					<Button
						className="spc-color-control__toggle"
						onClick={ onToggle }
						aria-expanded={ isOpen }
						aria-label={ sprintf(
							/* translators: 1: control label, 2: colour value. */
							__( '%1$s: %2$s', 'oddpixel-project-carousel' ),
							label,
							value ||
								__( 'Not set', 'oddpixel-project-carousel' )
						) }
						__next40pxDefaultSize
					>
						<span className="spc-color-control__row">
							<ColorIndicator
								className="spc-color-control__swatch"
								colorValue={ value || undefined }
							/>
							<span className="spc-color-control__label">
								{ label }
							</span>
							<span className="spc-color-control__value">
								{ value }
							</span>
						</span>
					</Button>
				) }
				renderContent={ () => (
					<div className="spc-color-control__content">
						<ColorPicker
							color={ value || undefined }
							onChange={ handleChange }
							enableAlpha
						/>
						{ origins.length > 0 && (
							<ColorPalette
								colors={ origins }
								value={ value || undefined }
								onChange={ handleChange }
								disableCustomColors
								clearable={ false }
								enableAlpha
								__experimentalIsRenderedInSidebar
							/>
						) }
						<div className="spc-color-control__actions">
							{ defaultValue !== undefined &&
								defaultValue !== '' &&
								value !== defaultValue && (
									<Button
										variant="tertiary"
										size="small"
										onClick={ () =>
											onChange( defaultValue )
										}
									>
										{ __(
											'Reset',
											'oddpixel-project-carousel'
										) }
									</Button>
								) }
							<Button
								variant="tertiary"
								size="small"
								disabled={ ! value }
								accessibleWhenDisabled
								onClick={ () => onChange( '' ) }
							>
								{ __( 'Clear', 'oddpixel-project-carousel' ) }
							</Button>
						</div>
					</div>
				) }
			/>
			{ help && <p className="spc-color-control__help">{ help }</p> }
		</div>
	);
}
