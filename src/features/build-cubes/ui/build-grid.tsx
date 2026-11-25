'use client';

import { Grid, useCursor } from '@react-three/drei';
import { ThreeElements, ThreeEvent } from '@react-three/fiber';
import { observer } from 'mobx-react-lite';
import { useCallback, useEffect, useState } from 'react';
import { DoubleSide, Vector3, Vector3Tuple } from 'three';

import { useStoreScene } from '@/entities/scene';

import { CreateArrow } from './create-arrow';
import { CubePlaceholder } from './cube-placeholder';

const GRID_ARROWS = [
	{ direction: [1, 0], rotationZ: Math.PI / 2 },
	{ direction: [-1, 0], rotationZ: -Math.PI / 2 },
	{ direction: [0, 1], rotationZ: 0 },
	{ direction: [0, -1], rotationZ: Math.PI },
] as const;

const getCellPosition = ({ x, z }: Vector3): Vector3Tuple => [
	Math.round(x),
	0,
	Math.round(z),
];

type TGridPointerHandlers = Pick<
	ThreeElements['mesh'],
	'onPointerMove' | 'onPointerOut' | 'onClick'
>;

const GridSections = observer(function GridSections(handlers: TGridPointerHandlers) {
	const { construct } = useStoreScene();
	return (
		<>
			{construct.getGrids.map(({ id, position, width, height }) => {
				const [x = 0, y = 0, z = 0] = position;

				return (
					<group key={id} position={[x, y, z]}>
						<mesh
							{...handlers}
							position={[0, -0.01, 0]}
							rotation={[-Math.PI / 2, 0, 0]}
						>
							<planeGeometry args={[width, height]} />
							<meshBasicMaterial transparent opacity={0} depthWrite={false} />
						</mesh>
						<Grid
							cellColor="gray"
							cellThickness={0}
							sectionColor="gray"
							args={[width, height]}
							side={DoubleSide}
						/>
						{GRID_ARROWS.map(({ direction, rotationZ }) => {
							if (!construct.getGridExpansion(id, direction)) return null;

							const [dx, dz] = direction;
							return (
								<CreateArrow
									key={`${dx},${dz}`}
									position={[
										dx * (width / 2 + 1),
										0,
										dz * (height / 2 + 1),
									]}
									rotation={[-Math.PI / 2, 0, rotationZ]}
									onClick={(event) => {
										event.stopPropagation();
										construct.expandGrid(id, direction);
									}}
								/>
							);
						})}
					</group>
				);
			})}
		</>
	);
});

export const BuildGrid = observer(function BuildGrid() {
	const { construct, tools, isViewGrid } = useStoreScene();
	const [cellPosition, setCellPosition] = useState<Vector3Tuple | null>(null);
	const canPreview = isViewGrid && tools.getCurrent.isNewBuild;
	const visibleCell =
		canPreview && cellPosition && !construct.hasCellAt(cellPosition)
			? cellPosition
			: null;
	useCursor(visibleCell !== null);

	useEffect(() => {
		if (!canPreview) setCellPosition(null);
	}, [canPreview]);

	const pointerMove = useCallback(
		(event: ThreeEvent<PointerEvent>) => {
			if (!tools.getCurrent.isNewBuild) return;
			event.stopPropagation();
			const next = getCellPosition(event.point);
			setCellPosition((current) =>
				current?.[0] === next[0] && current[2] === next[2] ? current : next,
			);
		},
		[tools],
	);
	const pointerOut = useCallback(() => setCellPosition(null), []);
	const click = useCallback(
		(event: ThreeEvent<MouseEvent>) => {
			if (!tools.getCurrent.isNewBuild) return;
			event.stopPropagation();
			if (event.delta > 2) return;
			if (construct.addCell(getCellPosition(event.point))) setCellPosition(null);
		},
		[construct, tools],
	);

	if (!isViewGrid) return null;

	return (
		<group>
			{visibleCell && <CubePlaceholder cellPosition={visibleCell} />}
			<GridSections
				onPointerMove={pointerMove}
				onPointerOut={pointerOut}
				onClick={click}
			/>
		</group>
	);
});
