import { Box3, BufferGeometry, ExtrudeGeometry, Vector3 } from 'three';
import { SVGLoader, SVGResultPaths } from 'three/examples/jsm/loaders/SVGLoader.js';

export interface ICreateIconGeometryOptions {
	/** Толщина выдавливания в единицах сцены. */
	depth?: number;
	/** Длина наибольшей стороны иконки в единицах сцены. */
	size?: number;
	/** Ширина фаски по кромкам в единицах сцены. */
	bevel?: number;
}

export interface IIconGeometries {
	/** Замкнутые контуры, выдавленные в объём. */
	volumes: BufferGeometry[];
	/** Обводки (линии без площади) — плоские, лежат на лицевой грани объёма. */
	planes: BufferGeometry[];
}

const isPainted = (
	style: Record<string, unknown> | undefined,
	paint: 'fill' | 'stroke',
) => {
	const value = style?.[paint];

	return typeof value === 'string' && value !== 'none';
};

/** Габариты контуров с учётом толщины обводки — в единицах SVG. */
const getSvgBounds = (paths: SVGResultPaths[]) => {
	const bounds = new Box3();

	for (const path of paths) {
		const style = path.userData?.style;
		const strokeWidth = isPainted(style, 'stroke') ? (style?.strokeWidth ?? 0) : 0;
		const pad = strokeWidth / 2;

		for (const subPath of path.subPaths) {
			for (const point of subPath.getPoints(12)) {
				bounds.expandByPoint(new Vector3(point.x - pad, point.y - pad, 0));
				bounds.expandByPoint(new Vector3(point.x + pad, point.y + pad, 0));
			}
		}
	}

	return bounds;
};

/**
 * Собирает геометрию из SVG-разметки иконки (lucide и подобных).
 *
 * Иконки рисуются обводкой, поэтому контуры делятся на два вида:
 *
 * - с `fill` — выдавливаются в объём (`ExtrudeGeometry`);
 * - только с `stroke` — остаются плоскими, но поднимаются на лицевую грань.
 *
 * Результат — в системе координат SVG (ось Y растёт вниз, центр в нуле, наибольшая сторона
 * равна `size`), поэтому на сцене его нужно перевернуть группой со `scale={[1, -1, 1]}`.
 */
export const createIconGeometries = (
	svg: string,
	{ depth = 0.2, size = 1, bevel = 0.02 }: ICreateIconGeometryOptions = {},
): IIconGeometries => {
	// SVGLoader разбирает разметку через DOMParser, которого нет на сервере.
	if (typeof DOMParser === 'undefined') return { volumes: [], planes: [] };

	const { paths } = new SVGLoader().parse(svg);

	const bounds = getSvgBounds(paths);
	const maxSide = Math.max(bounds.max.x - bounds.min.x, bounds.max.y - bounds.min.y);
	const scale = maxSide > 0 ? size / maxSide : 1;

	// Параметры приходят в единицах сцены, а строим мы в единицах SVG.
	const toSvg = (value: number) => (scale > 0 ? value / scale : value);

	const volumes: BufferGeometry[] = [];
	const planes: BufferGeometry[] = [];

	for (const path of paths) {
		const style = path.userData?.style;

		if (isPainted(style, 'fill')) {
			const shapes = SVGLoader.createShapes(path);

			if (shapes.length > 0) {
				volumes.push(
					new ExtrudeGeometry(shapes, {
						depth: toSvg(depth),
						curveSegments: 12,
						bevelEnabled: bevel > 0,
						bevelSize: toSvg(bevel),
						bevelThickness: toSvg(bevel),
						bevelSegments: 1,
					}),
				);
			}
		}

		if (isPainted(style, 'stroke')) {
			for (const subPath of path.subPaths) {
				const geometry = SVGLoader.pointsToStroke(subPath.getPoints(12), style);

				if (!geometry) continue;

				geometry.translate(0, 0, toSvg(depth + bevel));
				planes.push(geometry);
			}
		}
	}

	const geometries = [...volumes, ...planes];

	if (geometries.length === 0) return { volumes, planes };

	const center = bounds.getCenter(new Vector3());

	for (const geometry of geometries) {
		geometry.translate(-center.x, -center.y, -toSvg(depth / 2));
		geometry.scale(scale, scale, scale);
		geometry.computeBoundingSphere();
	}

	return { volumes, planes };
};
