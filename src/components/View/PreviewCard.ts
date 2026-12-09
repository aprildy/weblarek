import { ProductImageCard } from './ProductImageCard';
import type { IEvents } from '../base/Events';
import type { TPreviewCardView } from '../../types';
import { shopEvents } from '../../utils/events';
import { ensureElement } from '../../utils/utils';

export class PreviewCard extends ProductImageCard<TPreviewCardView> {
    private readonly descriptionElement: HTMLElement;
    private readonly actionButton: HTMLButtonElement;

    constructor(container: HTMLElement, events: IEvents) {
        super(container);
        this.descriptionElement = ensureElement('.card__text', container);
        this.actionButton = ensureElement<HTMLButtonElement>('.card__button', container);
        this.actionButton.addEventListener('click', () => events.emit(shopEvents.previewToggle));
    }

    set description(value: string) {
        this.descriptionElement.textContent = value;
    }

    set buttonLabel(value: string) {
        this.actionButton.textContent = value;
    }

    set buttonDisabled(value: boolean) {
        this.actionButton.disabled = value;
    }
}
