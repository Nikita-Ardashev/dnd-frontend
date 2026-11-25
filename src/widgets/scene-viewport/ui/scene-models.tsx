import type { ThreeEvent } from '@react-three/fiber';
import { observer } from 'mobx-react-lite';

import { GLTFModel } from '@/entities/mesh';
import { useStoreScene } from '@/entities/scene';
import { TransformControls } from '@/features/transform-mesh';

const stopBuildPointer = (event: ThreeEvent<PointerEvent | MouseEvent>) => {
	event.stopPropagation();
};

/** Модели сцены; в режиме редактирования каждая обёрнута в контролы трансформации. */
export const SceneModels = observer(function SceneModels() {
	const {
		construct: { getModelsArray: models },
		isEditable,
		tools,
	} = useStoreScene();

	const { isBuild, isNewBuild } = tools.getCurrent;
	const buildPointerHandlers =
		isBuild || isNewBuild
			? {
					onPointerOver: stopBuildPointer,
					onPointerMove: stopBuildPointer,
					onClick: stopBuildPointer,
					onContextMenu: stopBuildPointer,
				}
			: undefined;

	return models.map((model) => {
		const modelView = (
			<group key={model.id} {...buildPointerHandlers}>
				<GLTFModel model={model} />
			</group>
		);

		return isEditable ? (
			<TransformControls key={model.id} id={model.id}>
				{modelView}
			</TransformControls>
		) : (
			modelView
		);
	});
});
