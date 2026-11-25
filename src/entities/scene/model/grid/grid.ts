import { t } from 'mobx-state-tree';

export const Grid = t.model('Grid', {
	id: t.identifier,
	position: t.array(t.number),
	width: t.number,
	height: t.number,
});
