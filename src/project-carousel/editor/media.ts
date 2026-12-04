/**
 * Helpers that turn media-library attachments into carousel items.
 */
import type { CarouselItem } from '../shared/types';

/** Attachment shapes differ between the media modal (Backbone JSON) and REST uploads. */
type AnyMedia = Record< string, any >;

interface SizedUrl {
	url: string;
	width?: number;
	height?: number;
}

/** Stable client-side key. crypto.randomUUID needs a secure context, hence the fallback. */
export function createUid(): string {
	const cryptoObj = ( globalThis as any ).crypto;
	if ( cryptoObj && typeof cryptoObj.randomUUID === 'function' ) {
		return cryptoObj.randomUUID();
	}
	return (
		'spc-' +
		Date.now().toString( 36 ) +
		'-' +
		Math.random().toString( 36 ).slice( 2, 10 )
	);
}

/**
 * Plain text from a (possibly HTML) string.
 *
 * @param html HTML or plain text.
 */
export function stripHtml( html: string ): string {
	if ( ! html ) {
		return '';
	}
	const doc = new window.DOMParser().parseFromString( html, 'text/html' );
	return ( doc.body.textContent || '' ).trim();
}

/**
 * Attachment fields can be strings or `{ raw, rendered }` objects (REST).
 *
 * @param value Value to inspect.
 */
function textField( value: unknown ): string {
	if ( typeof value === 'string' ) {
		return value;
	}
	if ( value && typeof value === 'object' ) {
		const obj = value as { raw?: string; rendered?: string };
		return obj.raw ?? obj.rendered ?? '';
	}
	return '';
}

const toNumber = ( value: unknown ): number | undefined => {
	const n = Number( value );
	return Number.isFinite( n ) && n > 0 ? n : undefined;
};

/**
 * Prefer the `large` size, else the full image.
 *
 * @param media Attachment object.
 */
function pickSize( media: AnyMedia ): SizedUrl {
	const sizes = media.sizes ?? media.media_details?.sizes ?? {};
	const large = sizes.large;
	const largeUrl = large?.url ?? large?.source_url;
	if ( largeUrl ) {
		return {
			url: largeUrl,
			width: toNumber( large.width ),
			height: toNumber( large.height ),
		};
	}
	const full = sizes.full;
	return {
		url:
			media.url ??
			full?.url ??
			full?.source_url ??
			media.source_url ??
			'',
		width: toNumber(
			media.width ?? full?.width ?? media.media_details?.width
		),
		height: toNumber(
			media.height ?? full?.height ?? media.media_details?.height
		),
	};
}

/**
 * Image-related fields of an item, for "replace image".
 *
 * @param media Attachment object.
 */
export function mediaToImageFields(
	media: AnyMedia
): Pick< CarouselItem, 'id' | 'url' | 'alt' | 'width' | 'height' > {
	const size = pickSize( media );
	return {
		id: toNumber( media.id ) ?? 0,
		url: size.url,
		alt: textField( media.alt ?? media.alt_text ),
		width: size.width,
		height: size.height,
	};
}

export function mediaToItem( media: AnyMedia ): CarouselItem {
	return {
		uid: createUid(),
		...mediaToImageFields( media ),
		title: stripHtml( textField( media.title ) ),
		caption: stripHtml( textField( media.caption ) ),
		linkType: 'none',
	};
}

/**
 * Normalises MediaUpload / MediaPlaceholder selections (single object or array) to items.
 *
 * @param selection One attachment or an array of them.
 */
export function mediaListToItems( selection: unknown ): CarouselItem[] {
	const list = Array.isArray( selection ) ? selection : [ selection ];
	return list
		.filter(
			( media ): media is AnyMedia =>
				!! media && typeof media === 'object'
		)
		.filter( ( media ) => ! media.type || media.type === 'image' )
		.map( mediaToItem )
		.filter( ( item ) => !! item.url );
}
