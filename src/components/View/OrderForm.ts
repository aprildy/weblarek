import { Form } from './Form';
import type { IEvents } from '../base/Events';
import type { IBuyer, TOrderFormView } from '../../types';
import { shopEvents } from '../../utils/events';
import { ensureElement } from '../../utils/utils';

const activeClass = 'button_alt-active';

export class OrderForm extends Form<TOrderFormView> {
    private readonly cardButton: HTMLButtonElement;
    private readonly cashButton: HTMLButtonElement;
    private readonly addressInput: HTMLInputElement;

    constructor(container: HTMLFormElement, events: IEvents) {
        super(container, () => events.emit(shopEvents.orderNext));
        this.cardButton = ensureElement<HTMLButtonElement>('button[name="card"]', container);
        this.cashButton = ensureElement<HTMLButtonElement>('button[name="cash"]', container);
        this.addressInput = ensureElement<HTMLInputElement>('input[name="address"]', container);

        this.cardButton.addEventListener('click', () => events.emit<Partial<IBuyer>>(shopEvents.buyerInput, { payment: 'card' }));
        this.cashButton.addEventListener('click', () => events.emit<Partial<IBuyer>>(shopEvents.buyerInput, { payment: 'cash' }));
        this.addressInput.addEventListener('input', () => {
            events.emit<Partial<IBuyer>>(shopEvents.buyerInput, { address: this.addressInput.value });
        });
    }

    set payment(value: IBuyer['payment']) {
        this.cardButton.classList.toggle(activeClass, value === 'card');
        this.cashButton.classList.toggle(activeClass, value === 'cash');
    }

    set address(value: string) {
        this.addressInput.value = value;
    }
}
