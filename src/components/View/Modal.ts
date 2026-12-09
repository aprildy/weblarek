import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';
import { shopEvents } from '../../utils/events';
import { ensureElement } from '../../utils/utils';

const activeClass = 'modal_active';

export class Modal extends Component<never> {
    private readonly content: HTMLElement;
    private readonly closeButton: HTMLButtonElement;

    constructor(container: HTMLElement, events: IEvents) {
        super(container);
        this.content = ensureElement('.modal__content', container);
        this.closeButton = ensureElement<HTMLButtonElement>('.modal__close', container);

        const requestClose = () => events.emit(shopEvents.modalClose);
        this.closeButton.addEventListener('click', requestClose);
        container.addEventListener('click', (event) => {
            if (event.target === container) requestClose();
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
