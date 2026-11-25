'use client';

import { useCursor } from '@react-three/drei';
import { ThreeElements, ThreeEvent } from '@react-three/fiber';
import { observer } from 'mobx-react-lite';
import { useEffect, useState } from 'react';
import { BoxGeometry } from 'three';

import { CubeMaterial } from '@/entities/mesh';
import { useStoreScene } from '@/entities/scene';

import { getCubePosition, IReturnCubePosition } from '../lib';
import { CubeSideHighlight } from './cube-side-highlight';

type TMesh = ThreeElements['mesh'];

interface IProps {
	cubeId: string;
	meshProps?: TMesh;
}

const defaultGeometry = new BoxGeometry(1, 1);

export const BuildableCube = observer(function BuildableCube({
	cubeId,
	meshProps,
}: IProps) {
	const scene = useStoreScene();
	const cube = scene.construct.getCubeById(cubeId);
	const { isBuild } = scene.tools.getCurrent;
	const [hoveredFace, setHoveredFace] = useState<IReturnCubePosition | null>(null);
	const visibleFace = isBuild ? hoveredFace : null;
	useCursor(visibleFace !== null);

	useEffect(() => {
		if (!isBuild) setHoveredFace(null);
	}, [isBuild]);

	if (cube === undefined) {
		throw new Error(`Не удалось получить строительный куб по id: ${cubeId}`);
	}

	const position = cube.getPlacement.position;

	const textures = cube.textures?.getTextureMap;

	const handlerPointerMove = (e: ThreeEvent<PointerEvent>) => {
		if (!isBuild) return;
		e.stopPropagation();
		if (e.normal === undefined) return;
		const next = getCubePosition(e.normal, e.object.position);
		setHoveredFace((current) =>
			current?.side === next.side && current.position.equals(next.position)
				? current
				: next,
		);
	};

	const handlerOnClickLeft = (e: ThreeEvent<PointerEvent>) => {
		if (!isBuild) return;
		e.stopPropagation();

		if (e.delta > 2 || e.normal === undefined) return;

		const next = getCubePosition(e.normal, e.object.position);
		const added = scene.construct.addCell(next.position.toArray());
		if (added) setHoveredFace(null);
	};

	const handleOnClickRight = (e: ThreeEvent<PointerEvent>) => {
		if (!isBuild) return;
		e.stopPropagation();
		if (e.delta > 2) return;
		scene.construct.removeCell(cubeId);
	};

	return (
		<group>
			<mesh
				geometry={defaultGeometry}
				onPointerOut={() => setHoveredFace(null)}
				onClick={handlerOnClickLeft}
				onContextMenu={handleOnClickRight}
				onPointerMove={handlerPointerMove}
				position={position}
				{...meshProps}
			>
				<CubeMaterial isHovered={visibleFace !== null} textures={textures} />
			</mesh>
			{visibleFace && <CubeSideHighlight planePosition={visibleFace} />}
		</group>
	);
});
