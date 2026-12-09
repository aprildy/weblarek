import { Component } from '../base/Component';
import type { TCardView } from '../../types';
import { ensureElement, formatPrice } from '../../utils/utils';

export abstract class Card<T extends TCardView> extends Component<T> {
    private readonly titleElement: HTMLElement;
    private readonly priceElement: HTMLElement;

    protected constructor(container: HTMLElement) {
        super(container);
        this.titleElement = ensureElement('.card__title', container);
        this.priceElement = ensureElement('.card__price', container);
    }

    set title(value: string) {
        this.titleElement.textContent = value;
    }

    set price(value: TCardView['price']) {
        this.priceElement.textContent = value === null ? 'Бесценно' : formatPrice(value);
    }
}
