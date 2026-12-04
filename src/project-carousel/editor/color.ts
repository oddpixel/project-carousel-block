/**
 * Colour normalisation. ColorPicker emits 8-digit hex for translucent colours;
 * rgba() is friendlier to PHP-side sanitising and matches the block defaults.
 *
 * @param value Colour from a picker.
 * @return Normalised colour ('' when empty).
 */
export function normalizeColor( value: string | undefined ): string {
	if ( ! value ) {
		return '';
	}
	const hex = value.trim().match( /^#([0-9a-f]{4}|[0-9a-f]{8})$/i );
	if ( ! hex ) {
		return value;
	}
	let digits = hex[ 1 ];
	if ( digits.length === 4 ) {
		digits = digits
			.split( '' )
			.map( ( d ) => d + d )
			.join( '' );
	}
	const a = parseInt( digits.slice( 6, 8 ), 16 ) / 255;
	if ( a >= 1 ) {
		return `#${ digits.slice( 0, 6 ) }`;
	}
	const r = parseInt( digits.slice( 0, 2 ), 16 );
	const g = parseInt( digits.slice( 2, 4 ), 16 );
	const b = parseInt( digits.slice( 4, 6 ), 16 );
	return `rgba(${ r }, ${ g }, ${ b }, ${ Math.round( a * 100 ) / 100 })`;
}
