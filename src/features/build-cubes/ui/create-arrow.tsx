'use client';

import { ArrowBigDownDash } from 'lucide-react';

import { IconThree } from '@/shared/ui/icon-three';
import type { IconThreeProps } from '@/shared/ui/icon-three';

type CreateArrowProps = Omit<IconThreeProps, 'icon'>;

export const CreateArrow = ({ size = 0.6, ...props }: CreateArrowProps) => (
	<IconThree {...props} icon={ArrowBigDownDash} size={size} />
);
