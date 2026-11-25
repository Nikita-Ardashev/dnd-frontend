'use client';

import type { ThreeElements } from '@react-three/fiber';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DoubleSide, SRGBColorSpace, TextureLoader } from 'three';
import type { Texture } from 'three';

export interface IconThreeProps extends Omit<
	ThreeElements['mesh'],
	'args' | 'children' | 'geometry' | 'material'
> {
	icon: LucideIcon;
	/** Размер плоскости в единицах сцены. */
	size?: number;
	width?: number;
	height?: number;
	color?: string;
	strokeWidth?: number;
	/** Размер квадратной текстуры в пикселях. */
	resolution?: number;
}

export const IconThree = ({
	icon: Icon,
	size = 1,
	width = size,
	height = size,
	color = '#ffffff',
	strokeWidth = 2,
	resolution = 256,
	...meshProps
}: IconThreeProps) => {
	const iconOptions = useMemo(
		() => ({ Icon, color, strokeWidth, resolution }),
		[Icon, color, strokeWidth, resolution],
	);
	const [loaded, setLoaded] = useState<{
		options: typeof iconOptions;
		texture: Texture;
	} | null>(null);

	useEffect(() => {
		const { Icon, color, strokeWidth, resolution } = iconOptions;
		const svg = renderToStaticMarkup(
			<Icon size={resolution} color={color} strokeWidth={strokeWidth} />,
		);
		let active = true;
		const texture = new TextureLoader().load(
			`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
			(texture) => {
				if (active) setLoaded({ options: iconOptions, texture });
			},
		);
		texture.colorSpace = SRGBColorSpace;

		return () => {
			active = false;
			texture.dispose();
		};
	}, [iconOptions]);

	if (loaded?.options !== iconOptions) return null;

	return (
		<mesh {...meshProps}>
			<planeGeometry args={[width, height]} />
			<meshBasicMaterial
				map={loaded.texture}
				side={DoubleSide}
				transparent
				depthWrite={false}
				toneMapped={false}
			/>
		</mesh>
	);
};
