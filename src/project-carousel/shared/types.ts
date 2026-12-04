/**
 * Shared types for the Project Carousel block.
 *
 * Responsive values inherit downwards: an empty string
 * (or null/undefined) on tablet/mobile means "inherit from the next larger device".
 */

export type Device = 'desktop' | 'tablet' | 'mobile';

export const DEVICES: Device[] = [ 'desktop', 'tablet', 'mobile' ];

/** Breakpoints: mobile < 768px, tablet < 1025px. */
export const BREAKPOINTS = {
	tabletMin: 768,
	desktopMin: 1025,
} as const;

export interface Responsive< T > {
	desktop: T;
	tablet?: T | '' | null;
	mobile?: T | '' | null;
}

/** CSS lengths with units, e.g. "10px". Missing/empty sides are treated as 0 when any side is set. */
export interface BoxValue {
	top?: string;
	right?: string;
	bottom?: string;
	left?: string;
}

/** Shape produced by @wordpress/components BorderControl. */
export interface BorderValue {
	color?: string;
	style?: string;
	width?: string;
}

export interface TypographyValue {
	fontFamily?: string;
	fontSize?: string;
	fontWeight?: string;
	lineHeight?: string;
	letterSpacing?: string;
	textTransform?: string;
}

export type LinkType = 'none' | 'media' | 'url';

export interface CarouselItem {
	/** Stable client-side key (generated when the item is added). */
	uid: string;
	/** Attachment ID; 0 for external URLs. */
	id: number;
	/** Image URL picked in the editor (used as fallback and for editor preview). */
	url: string;
	alt: string;
	title: string;
	caption: string;
	/** Intrinsic dimensions of `url` as known in the editor (render.php recomputes from the attachment). */
	width?: number;
	height?: number;
	linkType: LinkType;
	linkUrl?: string;
	linkOpensInNewTab?: boolean;
	linkNofollow?: boolean;
}

export type ArrowPosition = 'flex-start' | 'center' | 'flex-end';
export type ImageFit = 'fixed_height' | 'aspect_ratio';
export type NavigationType = 'none' | 'side_by_side' | 'follow';
export type PaginationPosition = 'none' | 'top' | 'bottom';
export type HoverAnimation =
	| ''
	| 'grow'
	| 'shrink-contained'
	| 'move-contained-left'
	| 'move-contained-right'
	| 'move-contained-top'
	| 'move-contained-bottom';

export interface BlockAttributes {
	items: CarouselItem[];
	thumbnailSize: string;

	showTitle: boolean;
	showCaption: boolean;

	showArrowNavigation: boolean;
	arrowPosition: ArrowPosition;
	arrowSpacing: Responsive< string >;
	arrowSideOffset: Responsive< string >;
	/** Key of includes/icons.json → arrowSets. */
	arrowIcon: string;
	arrowButtonSize: Responsive< string >;
	arrowIconSize: Responsive< string >;
	arrowGap: Responsive< string >;
	arrowColor: string;
	arrowBgColor: string;
	arrowColorHover: string;
	arrowBgColorHover: string;
	arrowBorderRadius: Responsive< string >;

	cursorButtonText: string;
	showCursorButton: boolean;
	/** Key of includes/icons.json → cursorIcons. */
	cursorButtonIcon: string;
	cursorButtonIconPosition: 'left' | 'right';
	cursorTypography: TypographyValue;
	cursorTextColor: string;
	cursorBgColor: string;
	cursorPadding: BoxValue;
	cursorBorderRadius: string;
	cursorArrowColor: string;

	imageFit: ImageFit;
	height: Responsive< string >;
	maxHeight: Responsive< string >;
	maxWidth: Responsive< string >;
	/** Pixels (Swiper spaceBetween). */
	slidesGap: Responsive< number >;
	navigationType: NavigationType;
	sideArrowColor: string;

	paginationPosition: Responsive< PaginationPosition >;
	paginationGap: Responsive< string >;
	dotSize: Responsive< string >;
	dotColor: string;
	dotBorder: BorderValue;
	dotActiveSize: Responsive< string >;
	dotActiveColor: string;
	dotActiveBorder: BorderValue;

	slidesPerGroup: Responsive< number >;
	/** Milliseconds. */
	animationSpeed: Responsive< number >;
	centeredSlides: boolean;
	loop: boolean;

	wrapperPadding: Responsive< BoxValue >;
	borderRadius: Responsive< BoxValue >;
	imageHoverAnimation: HoverAnimation;
	/** Milliseconds. */
	imageAnimationDuration: number;

	titleTypography: TypographyValue;
	titleColor: string;
	captionTypography: TypographyValue;
	captionColor: string;
	contentPadding: Responsive< BoxValue >;
	contentBackground: string;

	/** Core supports. */
	align?: string;
	anchor?: string;
	className?: string;
}

/** JSON config that render.php writes to data-spc-config and view.ts reads. */
export interface FrontendConfig {
	navigationType: NavigationType;
	loop: boolean;
	centeredSlides: boolean;
	/** Fully resolved (inheritance applied) per device. */
	slidesGap: Required< Record< Device, number > >;
	slidesPerGroup: Required< Record< Device, number > >;
	speed: Required< Record< Device, number > >;
	paginationPosition: Required< Record< Device, PaginationPosition > >;
	slideCount: number;
}
