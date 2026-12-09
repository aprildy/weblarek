import { Form } from './Form';
import type { IEvents } from '../base/Events';
import type { IBuyer, TContactsFormView } from '../../types';
import { shopEvents } from '../../utils/events';
import { ensureElement } from '../../utils/utils';

export class ContactsForm extends Form<TContactsFormView> {
    private readonly emailInput: HTMLInputElement;
    private readonly phoneInput: HTMLInputElement;

    constructor(container: HTMLFormElement, events: IEvents) {
        super(container, () => events.emit(shopEvents.orderSubmit));
        this.emailInput = ensureElement<HTMLInputElement>('input[name="email"]', container);
        this.phoneInput = ensureElement<HTMLInputElement>('input[name="phone"]', container);
        this.emailInput.addEventListener('input', () => {
            events.emit<Partial<IBuyer>>(shopEvents.buyerInput, { email: this.emailInput.value });
        });
        this.phoneInput.addEventListener('input', () => {
            events.emit<Partial<IBuyer>>(shopEvents.buyerInput, { phone: this.phoneInput.value });
        });
    }

    set inputsDisabled(value: boolean) {
        this.emailInput.disabled = value;
        this.phoneInput.disabled = value;
    }

    set email(value: string) {
        this.emailInput.value = value;
    }

    set phone(value: string) {
        this.phoneInput.value = value;
    }
}
