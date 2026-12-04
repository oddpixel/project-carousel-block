/**
 * Preview device handling, synced with the editor's device preview
 * (Desktop / Tablet / Mobile).
 *
 * When the `core/editor` store is not available (e.g. the widgets screen),
 * a small module-level store keeps all responsive controls in sync instead.
 */
import { useRegistry, useSelect } from '@wordpress/data';
import { useCallback, useSyncExternalStore } from '@wordpress/element';

import type { Device } from '../shared/types';

type EditorDeviceType = 'Desktop' | 'Tablet' | 'Mobile';

const FROM_EDITOR: Record< string, Device > = {
	Desktop: 'desktop',
	Tablet: 'tablet',
	Mobile: 'mobile',
};

const TO_EDITOR: Record< Device, EditorDeviceType > = {
	desktop: 'Desktop',
	tablet: 'Tablet',
	mobile: 'Mobile',
};

/* Fallback store (used only without core/editor). */
let fallbackDevice: Device = 'desktop';
const listeners = new Set< () => void >();

const subscribeFallback = ( listener: () => void ) => {
	listeners.add( listener );
	return () => {
		listeners.delete( listener );
	};
};

const getFallback = () => fallbackDevice;

const setFallback = ( device: Device ) => {
	fallbackDevice = device;
	listeners.forEach( ( listener ) => listener() );
};

export interface PreviewDevice {
	/** Device currently being edited / previewed. */
	device: Device;
	/** Switch the device (switches the editor preview when available). */
	setDevice: ( device: Device ) => void;
	/** True when the value comes from the editor's own device preview. */
	isSynced: boolean;
}

export function usePreviewDevice(): PreviewDevice {
	const registry = useRegistry();

	const editorDevice = useSelect( ( select ) => {
		const editor = ( select as any )( 'core/editor' );
		const type = editor?.getDeviceType?.();
		return typeof type === 'string' ? type : null;
	}, [] );

	const localDevice = useSyncExternalStore( subscribeFallback, getFallback );

	const setDevice = useCallback(
		( device: Device ) => {
			const actions = ( registry as any ).dispatch( 'core/editor' );
			if ( actions?.setDeviceType ) {
				actions.setDeviceType( TO_EDITOR[ device ] );
			} else {
				setFallback( device );
			}
		},
		[ registry ]
	);

	if ( editorDevice !== null ) {
		return {
			device: FROM_EDITOR[ editorDevice ] ?? 'desktop',
			setDevice,
			isSynced: true,
		};
	}

	return { device: localDevice, setDevice, isSynced: false };
}
