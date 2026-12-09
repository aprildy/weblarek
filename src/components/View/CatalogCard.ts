import { ProductImageCard } from './ProductImageCard';
import type { IEvents } from '../base/Events';
import type { TProductCardView, TProductEvent } from '../../types';
import { shopEvents } from '../../utils/events';

export class CatalogCard extends ProductImageCard<TProductCardView> {
    constructor(container: HTMLElement, events: IEvents, id: TProductEvent['id']) {
        super(container);
        container.addEventListener('click', () => events.emit<TProductEvent>(shopEvents.cardSelect, { id }));
    }
}
