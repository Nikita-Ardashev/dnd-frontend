import { handlerKeys } from '@/shared/lib/keyboard';
import { withHistory } from '@/shared/lib/mst';

import { RootStore } from './root-store';

// Объявляем добавления стора в историю
const StoreSceneHistory = withHistory(RootStore.scene.construct, [
	'/sizes/min',
	'/sizes/max',
	'/isHovered',
]);

const TEXT_INPUT_TYPES = ['text', 'search', 'email', 'url', 'tel', 'password', 'number'];

export const handlerChangeHistory = (e: KeyboardEvent) => {
	if (e.defaultPrevented || e.isComposing) return;

	const target = e.composedPath()[0] ?? e.target;
	if (
		target instanceof HTMLTextAreaElement ||
		(target instanceof HTMLInputElement && TEXT_INPUT_TYPES.includes(target.type)) ||
		(target instanceof HTMLElement && target.isContentEditable)
	) {
		return;
	}

	handlerKeys({
		e,
		key: 'KeyZ',
		isWithCtrl: true,
		handler: () => {
			StoreSceneHistory.undo();
		},
	});
	handlerKeys({
		e,
		key: 'KeyZ',
		isWithShift: true,
		isWithCtrl: true,
		handler: () => {
			StoreSceneHistory.redo();
		},
	});
};
