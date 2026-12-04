/**
 * Editor-only shared types.
 */
import type { BlockAttributes } from '../shared/types';

export type SetAttributes = ( next: Partial< BlockAttributes > ) => void;

/** Props every inspector panel receives. */
export interface PanelProps {
	attributes: BlockAttributes;
	setAttributes: SetAttributes;
}
