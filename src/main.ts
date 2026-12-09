import './scss/styles.scss';

import { Api } from './components/base/Api';
import { EventEmitter } from './components/base/Events';
import { WebLarekApi } from './components/WebLarekApi';
import { Basket } from './components/Models/Basket';
import { Buyer } from './components/Models/Buyer';
import { ProductCatalog } from './components/Models/ProductCatalog';
import { BasketCard } from './components/View/BasketCard';
import { BasketView } from './components/View/BasketView';
import { CatalogCard } from './components/View/CatalogCard';
import { ContactsForm } from './components/View/ContactsForm';
import { Gallery } from './components/View/Gallery';
import { Header } from './components/View/Header';
import { Modal } from './components/View/Modal';
import { OrderForm } from './components/View/OrderForm';
import { PreviewCard } from './components/View/PreviewCard';
import { Success } from './components/View/Success';
import type { IBuyer, IOrderRequest, IOrderResponse, IProduct, TProductCardView, TProductEvent, TShopModal } from './types';
import { API_URL, CDN_URL } from './utils/constants';
import { shopEvents } from './utils/events';
import { cloneTemplate, ensureElement } from './utils/utils';

const events = new EventEmitter();
const catalog = new ProductCatalog(events);
const basket = new Basket(events);
const buyer = new Buyer(events);
const shopApi = new WebLarekApi(new Api(API_URL));

const catalogTemplate = ensureElement<HTMLTemplateElement>('#card-catalog');
const basketCardTemplate = ensureElement<HTMLTemplateElement>('#card-basket');

const header = new Header(ensureElement('.header'), events);
const gallery = new Gallery(ensureElement('.gallery'));
const modal = new Modal(ensureElement('#modal-container'), events);
const preview = new PreviewCard(cloneTemplate('#card-preview'), events);
const basketView = new BasketView(cloneTemplate('#basket'), events);
const orderForm = new OrderForm(cloneTemplate<HTMLFormElement>('#order'), events);
const contactsForm = new ContactsForm(cloneTemplate<HTMLFormElement>('#contacts'), events);
const success = new Success(cloneTemplate('#success'), events);

let activeModal: TShopModal | null = null;
let isSubmitting = false;
let orderError = '';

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
        buttonDisabled: unavailable || isSubmitting,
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
        checkoutDisabled: items.length === 0 || isSubmitting,
    });
}

function renderOrder(): HTMLElement {
    const { payment, address } = buyer.getData();
    const errors = buyer.validate();
    const messages = [errors.payment, errors.address].filter(Boolean).join('. ');

    return orderForm.render({ payment, address, errors: messages, submitDisabled: Boolean(messages) });
}

function renderContacts(): HTMLElement {
    const { email, phone } = buyer.getData();
    const errors = buyer.validate();
    const messages = [errors.email, errors.phone].filter(Boolean).join('. ');

    return contactsForm.render({
        email,
        phone,
        errors: messages || orderError,
        submitDisabled: Boolean(messages) || isSubmitting,
    });
}

function restoreModalAfterOrderError(): void {
    if (activeModal === 'contacts') {
        showModal('contacts', renderContacts());
    } else if (activeModal === 'basket') {
        showModal('basket', renderBasket());
    } else if (activeModal === 'preview') {
        const product = catalog.getSelectedProduct();
        if (product) showModal('preview', renderPreview(product));
    }
}

async function submitOrder(): Promise<void> {
    if (activeModal !== 'contacts' || isSubmitting || basket.getCount() === 0) return;

    const buyerData = buyer.getData();
    if (!buyerData.payment || Object.keys(buyer.validate()).length > 0) return;

    const order: IOrderRequest = {
        ...buyerData,
        payment: buyerData.payment,
        items: basket.getItems().map(product => product.id),
        total: basket.getTotal(),
    };

    isSubmitting = true;
    orderError = '';
    let result: IOrderResponse;
    try {
        result = await shopApi.submitOrder(order);
    } catch {
        isSubmitting = false;
        orderError = 'Не удалось оформить заказ. Попробуйте ещё раз.';
        restoreModalAfterOrderError();
        return;
    }

    isSubmitting = false;
    basket.clear();
    buyer.clear();
    showModal('success', success.render({ total: result.total }));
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
    if (activeModal !== 'preview' || !product || product.price === null || isSubmitting) return;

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
    if (isSubmitting) return;
    const product = basket.getItems().find(item => item.id === id);
    if (product) basket.removeItem(product);
});

events.on(shopEvents.checkoutOpen, () => {
    if (basket.getCount() > 0 && !isSubmitting) showModal('order', renderOrder());
});

events.on<Partial<IBuyer>>(shopEvents.buyerInput, (data) => {
    if (isSubmitting) return;
    orderError = '';
    buyer.setData(data);
});

events.on(shopEvents.buyerChanged, () => {
    if (activeModal === 'order') renderOrder();
    if (activeModal === 'contacts') renderContacts();
});

events.on(shopEvents.orderNext, () => {
    if (activeModal !== 'order' || basket.getCount() === 0 || isSubmitting) return;
    const { payment, address } = buyer.validate();
    if (!payment && !address) showModal('contacts', renderContacts());
});

events.on(shopEvents.orderSubmit, submitOrder);
events.on(shopEvents.modalClose, closeModal);

gallery.render({ message: 'Загружаем каталог…' });
shopApi.getProducts()
    .then(({ items }) => catalog.setProducts(items))
    .catch(() => gallery.render({ message: 'Не удалось загрузить каталог. Обновите страницу.' }));
