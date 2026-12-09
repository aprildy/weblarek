import type { IBuyer, TBuyerErrors } from '../../types';
import type { IEvents } from '../base/Events';
import { shopEvents } from '../../utils/events';

export class Buyer {
    private payment: IBuyer['payment'] = '';
    private address = '';
    private phone = '';
    private email = '';

    constructor(private readonly events: IEvents) {}

    setData(data: Partial<IBuyer>): void {
        this.payment = data.payment ?? this.payment;
        this.address = data.address ?? this.address;
        this.phone = data.phone ?? this.phone;
        this.email = data.email ?? this.email;
        this.events.emit(shopEvents.buyerChanged);
    }

    getData(): IBuyer {
        return {
            payment: this.payment,
            address: this.address,
            phone: this.phone,
            email: this.email,
        };
    }

    clear(): void {
        this.setData({ payment: '', address: '', phone: '', email: '' });
    }

    validate(): TBuyerErrors {
        const errors: TBuyerErrors = {};

        if (!this.payment) errors.payment = 'Не выбран вид оплаты';
        if (!this.address.trim()) errors.address = 'Укажите адрес';
        if (!this.phone.trim()) errors.phone = 'Укажите телефон';
        if (!this.email.trim()) errors.email = 'Укажите email';

        return errors;
    }
}
