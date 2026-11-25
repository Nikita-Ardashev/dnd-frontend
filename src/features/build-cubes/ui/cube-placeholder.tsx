'use client';

import { BoxGeometry, Vector3Tuple } from 'three';

import { CubeMaterial } from '@/entities/mesh';

const defaultGeometry = new BoxGeometry(1, 1);

export const CubePlaceholder = ({ cellPosition }: { cellPosition: Vector3Tuple }) => (
	<mesh geometry={defaultGeometry} position={cellPosition} raycast={() => undefined}>
		<CubeMaterial isTransparent />
	</mesh>
);
