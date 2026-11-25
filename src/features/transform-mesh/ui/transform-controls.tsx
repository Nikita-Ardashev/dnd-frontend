import { DragControls, PivotControls, PivotControlsProps } from '@react-three/drei';
import { DragControlsProps } from '@react-three/drei/web/DragControls';
import { ThreeEvent } from '@react-three/fiber';
import { observer } from 'mobx-react-lite';
import { JSX, ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { Matrix4 } from 'three';

import { useStoreScene } from '@/entities/scene';

type CommonByKeys<T, U> = Pick<T, Extract<keyof T, keyof U>>;

type TUnionConfig = Omit<
	CommonByKeys<DragControlsProps, PivotControlsProps>,
	'children' | 'onDragStart'
> & { onDragStart?: () => void };

interface IProps {
	children: JSX.Element;
	id: string;
}

export const TransformControls = observer(function TransformControls({
	children,
	id,
}: IProps) {
	const scene = useStoreScene();
	const {
		addSelectedByMesh,
		removeSelectedMesh,
		construct,
		tools,
		getIsSelectedMesh,
		setActiveModelId,
	} = scene;
	const model = construct.getModelById(id);

	if (model === undefined) {
		throw new Error(`Не удалось получить модель по id: ${id}`);
	}

	const { id: toolId, isDrag, isRotate, isScale, isAxes } = tools.getCurrent;
	const isActiveTool = isRotate || isScale || isAxes;
	const isFullTool = isActiveTool || isDrag;

	const isSelected = getIsSelectedMesh(id);

	const savedMatrix = model.getMatrix4;
	const [previewMatrix, setPreviewMatrix] = useState<Matrix4 | null>(null);
	const dragMatrix = useRef<Matrix4 | null>(null);

	useLayoutEffect(() => {
		setPreviewMatrix(null);
		return () => {
			dragMatrix.current = null;
			if (scene.getActiveModelId === id) setActiveModelId();
		};
	}, [id, scene, setActiveModelId, toolId, savedMatrix]);

	const selectedDisabled = () => {
		removeSelectedMesh(id);
	};

	const selectedEnabled = () => {
		if (!isFullTool) return;
		addSelectedByMesh(id);
	};

	const draggedEnabled = () => {
		if (!isFullTool) return;
		dragMatrix.current = null;
		setActiveModelId(id);
	};

	const draggedDisabled = () => {
		if (scene.getActiveModelId !== id) return;
		const nextMatrix = dragMatrix.current;
		dragMatrix.current = null;
		if (nextMatrix && !nextMatrix.equals(model.getMatrix4))
			model.setMatrix4(nextMatrix);
		setPreviewMatrix(null);
		setActiveModelId();
	};

	const handlerDrag = (localMatrix: Matrix4) => {
		if (scene.getActiveModelId !== id) return;
		const nextMatrix = localMatrix.clone();
		dragMatrix.current = nextMatrix;
		setPreviewMatrix(nextMatrix);
	};

	const basicConfig: TUnionConfig = {
		autoTransform: false,
		onDrag: handlerDrag,
		onDragStart: draggedEnabled,
		matrix: previewMatrix ?? savedMatrix,
	};

	const dragConfig: Partial<Omit<DragControlsProps, 'children'>> = {
		...basicConfig,
		dragConfig: { threshold: 5 },
		onDragEnd: draggedDisabled,
	};

	const pivotConfig: Partial<Omit<PivotControlsProps, 'children'>> = {
		...basicConfig,
		enabled: isSelected && isActiveTool,
		disableAxes: !isAxes,
		disableRotations: !isRotate,
		disableScaling: !isScale,
		disableSliders: true,
		offset: model.getSizeMin.map((v) => v - 10) as [number, number, number],
		onDragEnd: draggedDisabled,
		depthTest: false,
	};

	const controls = isDrag
		? withDrag(children, dragConfig)
		: withPivot(children, pivotConfig);

	return (
		<group
			onPointerDown={(e: ThreeEvent<PointerEvent>) => {
				if (
					e.intersections.length > 0 &&
					e.intersections[0].object.uuid !== e.object.uuid
				) {
					return;
				}
				if (isDrag && e.button === 0) {
					// CameraControls listens to pointerdown on the same canvas container.
					e.nativeEvent.stopImmediatePropagation();
					e.stopPropagation();
				}
				selectedEnabled();
			}}
			onPointerMissed={() => {
				selectedDisabled();
			}}
		>
			{controls}
		</group>
	);
});

const withDrag = (
	children: ReactNode,
	config?: Partial<Omit<DragControlsProps, 'children'>>,
) => <DragControls {...config}>{children}</DragControls>;

const withPivot = (
	children: ReactNode,
	config?: Partial<Omit<PivotControlsProps, 'children'>>,
) => <PivotControls {...config}>{children}</PivotControls>;
