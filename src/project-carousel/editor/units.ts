/**
 * Unit definitions for UnitControl.
 */
export interface UnitRange {
	min: number;
	max: number;
	step?: number;
}

export type UnitRanges = Partial< Record< string, UnitRange > >;

const UNIT_DEFS: Record< string, { label: string; step: number } > = {
	px: { label: 'px', step: 1 },
	'%': { label: '%', step: 1 },
	em: { label: 'em', step: 0.1 },
	rem: { label: 'rem', step: 0.1 },
	vw: { label: 'vw', step: 1 },
	vh: { label: 'vh', step: 1 },
};

/**
 * Build the `units` prop of UnitControl from unit keys.
 *
 * @param keys   Unit keys (first is the default).
 * @param ranges Optional per-unit ranges.
 */
export function makeUnits( keys: string[], ranges: UnitRanges = {} ) {
	return keys.map( ( key ) => ( {
		value: key,
		label: UNIT_DEFS[ key ]?.label ?? key,
		a11yLabel: key,
		step: ranges[ key ]?.step ?? UNIT_DEFS[ key ]?.step ?? 1,
	} ) );
}

/**
 * Split "12.5px" into [ 12.5, 'px' ].
 *
 * @param value Value to inspect.
 */
export function parseLength(
	value: string | number | undefined | null
): [ number | undefined, string | undefined ] {
	if ( value === undefined || value === null || value === '' ) {
		return [ undefined, undefined ];
	}
	const match = String( value )
		.trim()
		.match( /^(-?\d*\.?\d+)\s*([a-z%]*)$/i );
	if ( ! match ) {
		return [ undefined, undefined ];
	}
	return [ parseFloat( match[ 1 ] ), match[ 2 ] || undefined ];
}
