import './scss/styles.scss';

import { Api } from './components/base/Api';
import { EventEmitter } from './components/base/Events';
import { WebLarekApi } from './components/WebLarekApi';
import { Basket } from './components/Models/Basket';
import { ProductCatalog } from './components/Models/ProductCatalog';
import { BasketCard } from './components/View/BasketCard';
import { BasketView } from './components/View/BasketView';
import { CatalogCard } from './components/View/CatalogCard';
import { Gallery } from './components/View/Gallery';
import { Header } from './components/View/Header';
import { Modal } from './components/View/Modal';
import { PreviewCard } from './components/View/PreviewCard';
import type { IProduct, TProductCardView, TProductEvent, TShopModal } from './types';
import { API_URL, CDN_URL } from './utils/constants';
import { shopEvents } from './utils/events';
import { cloneTemplate, ensureElement } from './utils/utils';

const events = new EventEmitter();
const catalog = new ProductCatalog(events);
const basket = new Basket(events);
const shopApi = new WebLarekApi(new Api(API_URL));

const catalogTemplate = ensureElement<HTMLTemplateElement>('#card-catalog');
const basketCardTemplate = ensureElement<HTMLTemplateElement>('#card-basket');

const header = new Header(ensureElement('.header'), events);
const gallery = new Gallery(ensureElement('.gallery'));
const modal = new Modal(ensureElement('#modal-container'), events);
const preview = new PreviewCard(cloneTemplate('#card-preview'), events);
const basketView = new BasketView(cloneTemplate('#basket'), events);

let activeModal: TShopModal | null = null;

function showModal(name: TShopModal, content: HTMLElement): void {
    activeModal = name;
    modal.open(content);
}

function closeModal(): void {
    activeModal = null;
    modal.close();
}

function toProductCard(product: IProduct): TProductCardView {
    return {
        title: product.title,
        price: product.price,
        category: product.category,
        image: `${CDN_URL}${product.image}`,
    };
}

function renderCatalog(): void {
    const items = catalog.getProducts().map(product => {
        const card = new CatalogCard(cloneTemplate(catalogTemplate), events, product.id);
        return card.render(toProductCard(product));
    });

    gallery.render({ items });
}

function renderPreview(product: IProduct): HTMLElement {
    const unavailable = product.price === null;
    const inBasket = basket.hasItem(product.id);
    const buttonLabel = unavailable ? 'Недоступно' : inBasket ? 'Удалить из корзины' : 'Купить';

    return preview.render({
        ...toProductCard(product),
        description: product.description,
        buttonLabel,
        buttonDisabled: unavailable,
    });
}

function renderBasket(): HTMLElement {
    const items = basket.getItems().map((product, index) => {
        const card = new BasketCard(cloneTemplate(basketCardTemplate), events, product.id);
        return card.render({ title: product.title, price: product.price, index: index + 1 });
    });

    return basketView.render({
        items,
        total: basket.getTotal(),
        checkoutDisabled: items.length === 0,
    });
}

events.on(shopEvents.catalogChanged, renderCatalog);

events.on<TProductEvent>(shopEvents.cardSelect, ({ id }) => {
    const product = catalog.getProductById(id);
    if (product) catalog.setSelectedProduct(product);
});

events.on(shopEvents.productSelected, () => {
    const product = catalog.getSelectedProduct();
    if (product) showModal('preview', renderPreview(product));
});

events.on(shopEvents.previewToggle, () => {
    const product = catalog.getSelectedProduct();
    if (activeModal !== 'preview' || !product || product.price === null) return;

    if (basket.hasItem(product.id)) {
        basket.removeItem(product);
    } else {
        basket.addItem(product);
    }
    closeModal();
});

events.on(shopEvents.basketOpen, () => showModal('basket', renderBasket()));

events.on(shopEvents.basketChanged, () => {
    header.render({ counter: basket.getCount() });
    if (activeModal === 'basket') renderBasket();
});

events.on<TProductEvent>(shopEvents.basketRemove, ({ id }) => {
    const product = basket.getItems().find(item => item.id === id);
    if (product) basket.removeItem(product);
});

events.on(shopEvents.modalClose, closeModal);

gallery.render({ message: 'Загружаем каталог…' });
shopApi.getProducts()
    .then(({ items }) => catalog.setProducts(items))
    .catch(() => gallery.render({ message: 'Не удалось загрузить каталог. Обновите страницу.' }));
