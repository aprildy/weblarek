import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import type { IBasketView } from '../../types';
import { shopEvents } from '../../utils/events';
import { ensureElement, formatPrice } from '../../utils/utils';

export class BasketView extends Component<IBasketView> {
    private readonly list: HTMLElement;
    private readonly totalElement: HTMLElement;
    private readonly checkoutButton: HTMLButtonElement;

    constructor(container: HTMLElement, events: IEvents) {
        super(container);
        this.list = ensureElement('.basket__list', container);
        this.totalElement = ensureElement('.basket__price', container);
        this.checkoutButton = ensureElement<HTMLButtonElement>('.basket__button', container);
        this.checkoutButton.addEventListener('click', () => events.emit(shopEvents.checkoutOpen));
    }

    set itemsLocked(value: boolean) {
        this.list.inert = value;
    }

    set items(value: HTMLElement[]) {
        this.list.replaceChildren(...value);
    }

    set total(value: number) {
        this.totalElement.textContent = formatPrice(value);
    }

    set checkoutDisabled(value: boolean) {
        this.checkoutButton.disabled = value;
    }
}
