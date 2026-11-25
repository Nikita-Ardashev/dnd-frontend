import { SnapshotIn, t } from 'mobx-state-tree';
import type { Vector3Tuple } from 'three';
import { generateUUID } from 'three/src/math/MathUtils.js';

import { MCubeMesh, MModelInternalMesh } from '@/entities/mesh/@x/scene';
import { matrix4Compose } from '@/shared/lib/three';

import { Grid } from '../grid';

type TGridDirection = readonly [1 | -1, 0] | readonly [0, 1 | -1];

const overlapsGridAxis = (
	center: number,
	size: number,
	otherCenter: number,
	otherSize: number,
) => {
	const halfSizeSum = (size + otherSize) / 2;
	const tolerance =
		Number.EPSILON * Math.max(Math.abs(center), Math.abs(otherCenter), halfSizeSum);
	return halfSizeSum - Math.abs(center - otherCenter) > tolerance;
};

export const Construct = t
	.model('Construct', {
		models: t.map(MModelInternalMesh),
		cubes: t.map(MCubeMesh),
		grids: t.map(Grid),
	})
	.views((self) => ({
		getModelById(id: string) {
			return self.models.get(id);
		},
		getCubeById(id: string) {
			return self.cubes.get(id);
		},
		hasCellAt([x = 0, y = 0, z = 0]: number[]) {
			for (const { matrix4 } of self.cubes.values()) {
				if (matrix4[12] === x && matrix4[13] === y && matrix4[14] === z)
					return true;
			}
			return false;
		},
		get getModelsArray() {
			return Array.from(self.models.values());
		},
		get getCubesArray() {
			return Array.from(self.cubes.values());
		},
		get getGrids() {
			return Array.from(self.grids.values());
		},
		getGridExpansion(id: string, [dx, dz]: TGridDirection) {
			const source = self.grids.get(id);
			if (!source) return;

			const { width, height } = source;
			const [x = 0, y = 0, z = 0] = source.position;
			const nextX = x + dx * width;
			const nextZ = z + dz * height;

			for (const grid of self.grids.values()) {
				if (grid.id === id) continue;
				const [gridX = 0, gridY = 0, gridZ = 0] = grid.position;
				if (
					gridY === y &&
					overlapsGridAxis(gridX, grid.width, nextX, width) &&
					overlapsGridAxis(gridZ, grid.height, nextZ, height)
				) {
					return;
				}
			}

			const position: Vector3Tuple = [nextX, y, nextZ];
			return { position, width, height };
		},
	}))
	.actions((self) => ({
		addModel(mesh: SnapshotIn<typeof MModelInternalMesh>) {
			self.models.set(mesh.id, mesh);
		},
		deleteModel(id: string) {
			self.models.delete(id);
		},
		addCell(position: number[]) {
			if (self.hasCellAt(position)) return;

			type TCube = SnapshotIn<typeof MCubeMesh>;
			const cube: TCube = {
				id: generateUUID(),
			};
			const rotation = [0, 0, 0];
			const scale = [1, 1, 1];
			const matrix = matrix4Compose({ position, rotation, scale });

			cube.matrix4 = matrix.toArray();

			self.cubes.set(cube.id!, cube);
			return cube;
		},
		removeCell(id: string) {
			self.cubes.delete(id);
		},
		setModelsFromArray(array: (typeof MModelInternalMesh)[]) {
			self.models.replace(array);
		},
		setCubesFromArray(array: (typeof MCubeMesh)[]) {
			self.cubes.replace(array);
		},
		addGrid(grid: SnapshotIn<typeof Grid>) {
			self.grids.set(grid.id, grid);
		},
		expandGrid(id: string, direction: TGridDirection) {
			const expansion = self.getGridExpansion(id, direction);
			if (!expansion) return;

			const gridId = generateUUID();
			self.grids.set(gridId, { id: gridId, ...expansion });
		},
		removeGrid(id: string) {
			self.grids.delete(id);
		},
		setGridsFromArray(array: (typeof Grid)[]) {
			self.grids.replace(array);
		},
	}));
