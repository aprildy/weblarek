import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import type { IHeaderView } from '../../types';
import { shopEvents } from '../../utils/events';
import { ensureElement } from '../../utils/utils';

export class Header extends Component<IHeaderView> {
    private readonly basketButton: HTMLButtonElement;
    private readonly counterElement: HTMLElement;

    constructor(container: HTMLElement, events: IEvents) {
        super(container);
        this.basketButton = ensureElement<HTMLButtonElement>('.header__basket', container);
        this.counterElement = ensureElement('.header__basket-counter', container);
        this.basketButton.addEventListener('click', () => events.emit(shopEvents.basketOpen));
    }

    set counter(value: number) {
        this.counterElement.textContent = String(value);
    }
}
