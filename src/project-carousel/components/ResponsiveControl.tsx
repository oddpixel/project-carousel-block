/**
 * Wraps any control with a Desktop / Tablet / Mobile switcher that is synced
 * with the editor's preview device.
 *
 * Tablet / mobile values that are empty inherit from the next larger device;
 * the inherited value is passed to the child (for placeholders) and shown as
 * a hint, and a "reset to inherit" action clears an override.
 */
import { BaseControl, Button, VisuallyHidden } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { desktop, mobile, reset, tablet } from '@wordpress/icons';
import type { ReactNode } from 'react';

import type { Device, Responsive } from '../shared/types';
import { usePreviewDevice } from '../editor/device';

const DEVICE_ICONS: Record< Device, JSX.Element > = {
	desktop,
	tablet,
	mobile,
};

export const getDeviceLabel = ( device: Device ): string => {
	switch ( device ) {
		case 'tablet':
			return __( 'Tablet', 'oddpixel-project-carousel' );
		case 'mobile':
			return __( 'Mobile', 'oddpixel-project-carousel' );
		default:
			return __( 'Desktop', 'oddpixel-project-carousel' );
	}
};

const DEVICES: Device[] = [ 'desktop', 'tablet', 'mobile' ];

export const isEmptyValue = ( value: unknown ): boolean =>
	value === undefined || value === null || value === '';

/**
 * Emptiness check for BoxValue-like objects: no side set.
 *
 * @param value Value to inspect.
 */
export const isEmptyBox = ( value: unknown ): boolean => {
	if ( isEmptyValue( value ) ) {
		return true;
	}
	if ( typeof value !== 'object' ) {
		return false;
	}
	return Object.values( value as Record< string, unknown > ).every(
		isEmptyValue
	);
};

/**
 * Returns a copy of a responsive value with one device key replaced.
 *
 * @param value  Value to inspect.
 * @param device Device key.
 * @param next   New value for that device.
 */
export function setResponsiveValue< T >(
	value: Responsive< T > | undefined,
	device: Device,
	next: T | '' | null
): Responsive< T > {
	return {
		desktop: value?.desktop as T,
		tablet: value?.tablet,
		mobile: value?.mobile,
		[ device ]: next,
	} as Responsive< T >;
}

/**
 * The value a device inherits (and from which device), ignoring its own value.
 *
 * @param value   Value to inspect.
 * @param device  Device key.
 * @param isEmpty Emptiness check.
 */
export function getInheritedValue< T >(
	value: Responsive< T > | undefined,
	device: Device,
	isEmpty: ( v: unknown ) => boolean = isEmptyValue
): { value: T | undefined; from: Device | null } {
	if ( device === 'desktop' || ! value ) {
		return { value: undefined, from: null };
	}
	const order: Device[] =
		device === 'mobile' ? [ 'tablet', 'desktop' ] : [ 'desktop' ];
	for ( const source of order ) {
		const candidate = value[ source ];
		if ( ! isEmpty( candidate ) ) {
			return { value: candidate as T, from: source };
		}
	}
	return { value: undefined, from: null };
}

export interface ResponsiveRenderProps< T > {
	device: Device;
	/** Raw value for the current device ('' / null / undefined when inheriting). */
	value: T | '' | null | undefined;
	/** Value inherited from a larger device (undefined on desktop). */
	inherited: T | undefined;
	/** Inherited value formatted for placeholders ('' when none). */
	placeholder: string;
	onChange: ( next: T | '' | null ) => void;
	/** Accessible label including the device name. */
	label: string;
}

interface ResponsiveControlProps< T > {
	label: string;
	value: Responsive< T > | undefined;
	onChange: ( next: Responsive< T > ) => void;
	children: ( props: ResponsiveRenderProps< T > ) => ReactNode;
	help?: ReactNode;
	/** Custom emptiness check (e.g. for box values). */
	isEmpty?: ( v: unknown ) => boolean;
	/** Value written when resetting tablet/mobile to inherit. */
	emptyValue?: T | '' | null;
	/** Formats a value for the inherited hint / placeholder. */
	formatValue?: ( v: T ) => string;
	/** Show the "Inherited from …" hint below the control. Defaults to true. */
	showInheritedHint?: boolean;
	/** Visually hide the label (when the child renders its own visible label). */
	hideLabel?: boolean;
	className?: string;
}

export default function ResponsiveControl< T >( {
	label,
	value,
	onChange,
	children,
	help,
	isEmpty = isEmptyValue,
	emptyValue = '',
	formatValue = ( v: T ) => String( v ),
	showInheritedHint = true,
	hideLabel = false,
	className,
}: ResponsiveControlProps< T > ) {
	const { device, setDevice } = usePreviewDevice();

	const raw = value?.[ device ];
	const inherited = getInheritedValue( value, device, isEmpty );
	const ownValueEmpty = isEmpty( raw );
	const placeholder =
		inherited.value !== undefined ? formatValue( inherited.value ) : '';

	const handleChange = ( next: T | '' | null ) =>
		onChange( setResponsiveValue( value, device, next ) );

	const deviceLabel = getDeviceLabel( device );

	return (
		<BaseControl
			__nextHasNoMarginBottom
			className={ [ 'spc-responsive-control', className ]
				.filter( Boolean )
				.join( ' ' ) }
			help={ help }
		>
			<div className="spc-responsive-control__header">
				{ hideLabel ? (
					<VisuallyHidden>{ label }</VisuallyHidden>
				) : (
					<BaseControl.VisualLabel className="spc-responsive-control__label">
						{ label }
					</BaseControl.VisualLabel>
				) }
				<div
					className="spc-device-switcher"
					role="group"
					aria-label={ sprintf(
						/* translators: %s: control label. */
						__( 'Device for %s', 'oddpixel-project-carousel' ),
						label
					) }
				>
					{ DEVICES.map( ( item ) => (
						<Button
							key={ item }
							size="small"
							icon={ DEVICE_ICONS[ item ] }
							label={ getDeviceLabel( item ) }
							showTooltip
							isPressed={ item === device }
							className="spc-device-switcher__button"
							onClick={ () => setDevice( item ) }
						/>
					) ) }
				</div>
				{ device !== 'desktop' && ! ownValueEmpty && (
					<Button
						size="small"
						icon={ reset }
						label={ __(
							'Reset to inherit',
							'oddpixel-project-carousel'
						) }
						showTooltip
						className="spc-responsive-control__reset"
						onClick={ () => handleChange( emptyValue ) }
					/>
				) }
			</div>
			{ children( {
				device,
				value: raw,
				inherited: inherited.value,
				placeholder,
				onChange: handleChange,
				label: `${ label } (${ deviceLabel })`,
			} ) }
			{ showInheritedHint &&
				device !== 'desktop' &&
				ownValueEmpty &&
				inherited.from && (
					<p className="spc-responsive-control__hint">
						{ sprintf(
							/* translators: 1: device name, 2: inherited value. */
							__(
								'Inherited from %1$s: %2$s',
								'oddpixel-project-carousel'
							),
							getDeviceLabel( inherited.from ),
							placeholder ||
								__( 'default', 'oddpixel-project-carousel' )
						) }
					</p>
				) }
		</BaseControl>
	);
}
