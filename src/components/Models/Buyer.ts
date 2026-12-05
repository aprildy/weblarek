import type { IBuyer, TPayment } from '../../types';

export class Buyer {
    private payment: TPayment = '';
    private address = '';
    private phone = '';
    private email = '';

    setData(data: Partial<IBuyer>): void {
        this.payment = data.payment ?? this.payment;
        this.address = data.address ?? this.address;
        this.phone = data.phone ?? this.phone;
        this.email = data.email ?? this.email;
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

    validate(): Partial<Record<keyof IBuyer, string>> {
        const errors: Partial<Record<keyof IBuyer, string>> = {};

        if (!this.payment) errors.payment = 'Не выбран вид оплаты';
        if (!this.address.trim()) errors.address = 'Укажите адрес';
        if (!this.phone.trim()) errors.phone = 'Укажите телефон';
        if (!this.email.trim()) errors.email = 'Укажите email';

        return errors;
    }
}
