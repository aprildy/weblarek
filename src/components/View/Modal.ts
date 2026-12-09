import { Component } from '../base/Component';
import { ensureElement } from '../../utils/utils';

const activeClass = 'modal_active';

export class Modal extends Component<never> {
    private readonly content: HTMLElement;
    private readonly closeButton: HTMLButtonElement;

    constructor(container: HTMLElement) {
        super(container);
        this.content = ensureElement('.modal__content', container);
        this.closeButton = ensureElement<HTMLButtonElement>('.modal__close', container);

        this.closeButton.addEventListener('click', () => this.close());
        container.addEventListener('click', (event) => {
            if (event.target === container) this.close();
        });
    }

    open(content: HTMLElement): void {
        this.content.replaceChildren(content);
        this.container.classList.add(activeClass);
    }

    close(): void {
        this.container.classList.remove(activeClass);
        this.content.replaceChildren();
    }
}
