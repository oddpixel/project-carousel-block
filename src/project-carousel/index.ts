/**
 * Registers the oddpixel/project-carousel block (dynamic: rendered by render.php).
 */
import { registerBlockType } from '@wordpress/blocks';

import './style.scss';
import './editor.scss';

import metadata from './block.json';
import Edit from './edit';

registerBlockType( metadata.name, {
	...( metadata as any ),
	edit: Edit,
	save: () => null,
} );
