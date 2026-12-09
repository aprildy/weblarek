import { Card } from './Card';
import type { TProductCardView } from '../../types';
import { categoryMap } from '../../utils/constants';
import { ensureElement } from '../../utils/utils';

export abstract class ProductImageCard<T extends TProductCardView> extends Card<T> {
    private readonly imageElement: HTMLImageElement;
    private readonly categoryElement: HTMLElement;

    protected constructor(container: HTMLElement) {
        super(container);
        this.imageElement = ensureElement<HTMLImageElement>('.card__image', container);
        this.categoryElement = ensureElement('.card__category', container);
    }

    override set title(value: string) {
        super.title = value;
        this.imageElement.alt = value;
    }

    set image(value: string) {
        this.setImage(this.imageElement, value);
    }

    set category(value: string) {
        this.categoryElement.textContent = value;
        this.categoryElement.classList.remove(...Object.values(categoryMap));
        const modifier = Object.entries(categoryMap).find(([name]) => name === value)?.[1];
        this.categoryElement.classList.add(modifier ?? categoryMap['другое']);
    }
}