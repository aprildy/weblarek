import { Card } from './Card';
import type { IEvents } from '../base/Events';
import type { TBasketCardView, TProductEvent } from '../../types';
import { shopEvents } from '../../utils/events';
import { ensureElement } from '../../utils/utils';

export class BasketCard extends Card<TBasketCardView> {
    private readonly indexElement: HTMLElement;
    private readonly removeButton: HTMLButtonElement;

    constructor(container: HTMLElement, events: IEvents, id: TProductEvent['id']) {
        super(container);
        this.indexElement = ensureElement('.basket__item-index', container);
        this.removeButton = ensureElement<HTMLButtonElement>('.basket__item-delete', container);
        this.removeButton.addEventListener('click', () => events.emit<TProductEvent>(shopEvents.basketRemove, { id }));
    }

    set index(value: number) {
        this.indexElement.textContent = String(value);
    }
}
