import type { TModelExternalMesh } from '@/entities/mesh';

export type TSourceTab = 'all' | 'textures' | 'models' | 'NPC';

export type TSource = TModelExternalMesh & { type: Exclude<TSourceTab, 'all'> };

const BASE_SOURCES = [
	{ type: 'NPC', name: 'Тестовый НПС', preview: '/test-tile.png' },
	{
		type: 'models',
		name: 'Каменная башня',
		preview: '/local_models/1/A7RFX93BONGSZ6FU5TOZ80QB8.jpg',
	},
	{
		type: 'textures',
		name: 'Деревянная стена',
		preview:
			'/local_models/fantasy_scene_stufs_lowpoly_1/textures/Material.002_baseColor.jpeg',
	},
] as const;

/** Заглушка каталога ресурсов, пока нет API. */
export const MOCK_SOURCES: TSource[] = Array.from({ length: 8 }, (_, index) =>
	BASE_SOURCES.map((source) => ({
		...source,
		id: `${source.type}-${index}`,
		creator: '',
		createdDate: 0,
		isHovered: false,
	})),
).flat();
