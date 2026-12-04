/**
 * Inspector: Settings tab and Styles tab panels.
 */
import { InspectorControls } from '@wordpress/block-editor';

import type { PanelProps } from '../editor/types';
import ArrowButtonsPanel from './panels/ArrowButtonsPanel';
import ArrowStylePanel from './panels/ArrowStylePanel';
import CarouselStylePanel from './panels/CarouselStylePanel';
import ContentOverlayPanel from './panels/ContentOverlayPanel';
import ContentStylePanel from './panels/ContentStylePanel';
import CursorButtonPanel from './panels/CursorButtonPanel';
import CursorStylePanel from './panels/CursorStylePanel';
import ItemsPanel from './panels/ItemsPanel';
import NavigationPanel from './panels/NavigationPanel';
import PaginationStylePanel from './panels/PaginationStylePanel';

export default function Inspector( props: PanelProps ) {
	const { attributes } = props;
	const isFollow = attributes.navigationType === 'follow';

	return (
		<>
			<InspectorControls>
				<ItemsPanel { ...props } />
				<ContentOverlayPanel { ...props } />
				<NavigationPanel { ...props } />
				<ArrowButtonsPanel { ...props } />
				{ isFollow && <CursorButtonPanel { ...props } /> }
			</InspectorControls>
			<InspectorControls group="styles">
				<CarouselStylePanel { ...props } />
				<PaginationStylePanel { ...props } />
				{ attributes.showArrowNavigation && (
					<ArrowStylePanel { ...props } />
				) }
				{ ( attributes.showTitle || attributes.showCaption ) && (
					<ContentStylePanel { ...props } />
				) }
				{ isFollow && <CursorStylePanel { ...props } /> }
			</InspectorControls>
		</>
	);
}
