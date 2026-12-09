import { Component } from '../base/Component';
import type { TCardView } from '../../types';
import { categoryMap } from '../../utils/constants';
import { ensureElement, formatPrice } from '../../utils/utils';

export abstract class Card<T extends TCardView> extends Component<T> {
    private readonly titleElement: HTMLElement;
    private readonly priceElement: HTMLElement;
    private readonly imageElement: HTMLImageElement | null;
    private readonly categoryElement: HTMLElement | null;

    protected constructor(container: HTMLElement) {
        super(container);
        this.titleElement = ensureElement('.card__title', container);
        this.priceElement = ensureElement('.card__price', container);
        this.imageElement = container.querySelector<HTMLImageElement>('.card__image');
        this.categoryElement = container.querySelector<HTMLElement>('.card__category');
    }

    set title(value: string) {
        this.titleElement.textContent = value;
        if (this.imageElement) this.imageElement.alt = value;
    }

    set price(value: TCardView['price']) {
        this.priceElement.textContent = value === null ? 'Бесценно' : formatPrice(value);
    }

    set image(value: string) {
        if (this.imageElement) this.setImage(this.imageElement, value);
    }

    set category(value: string) {
        if (!this.categoryElement) return;

        this.categoryElement.textContent = value;
        this.categoryElement.classList.remove(...Object.values(categoryMap));
        const modifier = Object.entries(categoryMap).find(([name]) => name === value)?.[1];
        this.categoryElement.classList.add(modifier ?? categoryMap.другое);
    }
}
