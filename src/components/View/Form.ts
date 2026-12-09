import { Component } from '../base/Component';
import type { IFormView } from '../../types';
import { ensureElement } from '../../utils/utils';

export abstract class Form<T extends IFormView> extends Component<T> {
    private readonly submitButton: HTMLButtonElement;
    private readonly errorElement: HTMLElement;

    protected constructor(container: HTMLFormElement, onSubmit: () => void) {
        super(container);
        this.submitButton = ensureElement<HTMLButtonElement>('button[type="submit"]', container);
        this.errorElement = ensureElement('.form__errors', container);

        container.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!this.submitButton.disabled) onSubmit();
        });
    }

    set errors(value: string) {
        this.errorElement.textContent = value;
    }

    set submitDisabled(value: boolean) {
        this.submitButton.disabled = value;
    }
}
