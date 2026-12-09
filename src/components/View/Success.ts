import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import type { TSuccessView } from '../../types';
import { shopEvents } from '../../utils/events';
import { ensureElement, formatPrice } from '../../utils/utils';

export class Success extends Component<TSuccessView> {
    private readonly totalElement: HTMLElement;
    private readonly closeButton: HTMLButtonElement;

    constructor(container: HTMLElement, events: IEvents) {
        super(container);
        this.totalElement = ensureElement('.order-success__description', container);
        this.closeButton = ensureElement<HTMLButtonElement>('.order-success__close', container);
        this.closeButton.addEventListener('click', () => events.emit(shopEvents.successContinue));
    }

    set total(value: number) {
        this.totalElement.textContent = `Списано ${formatPrice(value)}`;
    }
}
