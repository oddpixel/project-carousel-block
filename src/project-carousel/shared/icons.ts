/**
 * Typed access to includes/icons.json, the single source of SVG markup shared
 * with render.php (which reads the same file through oddpixel_pcb_icons()).
 */
import iconsJson from '../../../includes/icons.json';

interface ArrowSet {
	label: string;
	prev: string;
	next: string;
}

interface CursorIcon {
	label: string;
	svg: string;
}

interface IconsJson {
	arrowSets: Record< string, ArrowSet >;
	sideNav: { prev: string; next: string };
	cursorArrow: { left: string; right: string };
	cursorIcons: Record< string, CursorIcon >;
}

export const icons = iconsJson as IconsJson;

export const DEFAULT_ARROW_SET = 'chevron';

export function getArrowSet( key: string | undefined ): ArrowSet {
	return icons.arrowSets[ key || '' ] ?? icons.arrowSets[ DEFAULT_ARROW_SET ];
}

export function getCursorIconSvg( key: string | undefined ): string {
	return icons.cursorIcons[ key || '' ]?.svg ?? '';
}

export const arrowSetOptions = Object.entries( icons.arrowSets ).map(
	( [ value, set ] ) => ( { value, label: set.label } )
);

export const cursorIconOptions = Object.entries( icons.cursorIcons ).map(
	( [ value, icon ] ) => ( { value, label: icon.label } )
);
