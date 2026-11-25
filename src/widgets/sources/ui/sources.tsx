'use client';
import { useState } from 'react';

import { HiddenSidebar } from '@/shared/ui/hidden-sidebar';
import { Input } from '@/shared/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';
import { Tile } from '@/shared/ui/tile';

import { MOCK_SOURCES, TSourceTab } from '../model/mock-sources';

import styles from './sources.module.sass';

export function Sources() {
	const [activeTab, setActiveTab] = useState<TSourceTab>('all');
	const [search, setSearch] = useState('');

	const query = search.trim().toLowerCase();
	const filteredContent = MOCK_SOURCES.filter(
		(item) =>
			(activeTab === 'all' || item.type === activeTab) &&
			item.name.toLowerCase().includes(query),
	);

	const contentRender =
		filteredContent.length > 0 ? (
			<div className={styles.content}>
				{filteredContent.map((item) => (
					<Tile img={item.preview} title={item.name} key={item.id} />
				))}
			</div>
		) : (
			<p role="status">Ресурсы не найдены</p>
		);

	return (
		<HiddenSidebar
			maxWidth="324px"
			orientation="left"
			positionButton="start"
			title="Ресурсы"
		>
			<div className={styles.search}>
				<Input
					type="search"
					aria-label="Поиск ресурсов"
					placeholder="Поиск…"
					value={search}
					onChange={(event) => setSearch(event.target.value)}
				/>
			</div>
			<Tabs
				defaultValue={'all' as TSourceTab}
				onValueChange={(value) => setActiveTab(value as TSourceTab)}
				className={styles.tabs}
			>
				<TabsList>
					<TabsTrigger value={'all' as TSourceTab}>Все</TabsTrigger>
					<TabsTrigger value={'textures' as TSourceTab}>Текстуры</TabsTrigger>
					<TabsTrigger value={'models' as TSourceTab}>Модели</TabsTrigger>
					<TabsTrigger value={'NPC' as TSourceTab}>НПС</TabsTrigger>
				</TabsList>
				<TabsContent className={styles.tab} value={'all' as TSourceTab}>
					{contentRender}
				</TabsContent>
				<TabsContent className={styles.tab} value={'models' as TSourceTab}>
					{contentRender}
				</TabsContent>
				<TabsContent className={styles.tab} value={'textures' as TSourceTab}>
					{contentRender}
				</TabsContent>
				<TabsContent className={styles.tab} value={'NPC' as TSourceTab}>
					{contentRender}
				</TabsContent>
			</Tabs>
		</HiddenSidebar>
	);
}
