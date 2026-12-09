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
import type { IBuyer, IOrderRequest, IOrderResponse, IProduct, TProductCardView, TProductEvent } from './types';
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
const modal = new Modal(ensureElement('#modal-container'));
const preview = new PreviewCard(cloneTemplate('#card-preview'), events);
const basketView = new BasketView(cloneTemplate('#basket'), events);
const orderForm = new OrderForm(cloneTemplate<HTMLFormElement>('#order'), events);
const contactsForm = new ContactsForm(cloneTemplate<HTMLFormElement>('#contacts'), events);
const success = new Success(cloneTemplate('#success'), events);

let isSubmitting = false;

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

function renderBasket(): void {
    const items = basket.getItems().map((product, index) => {
        const card = new BasketCard(cloneTemplate(basketCardTemplate), events, product.id);
        return card.render({ title: product.title, price: product.price, index: index + 1 });
    });

    basketView.render({
        items,
        total: basket.getTotal(),
        checkoutDisabled: items.length === 0 || isSubmitting,
    });
}

function renderBuyer(): void {
    const { payment, address, email, phone } = buyer.getData();
    const errors = buyer.validate();
    const orderErrors = [errors.payment, errors.address].filter(Boolean).join('. ');
    const contactErrors = [errors.email, errors.phone].filter(Boolean).join('. ');

    orderForm.render({ payment, address, errors: orderErrors, submitDisabled: Boolean(orderErrors) });
    contactsForm.render({
        email,
        phone,
        errors: contactErrors,
        submitDisabled: Boolean(contactErrors) || isSubmitting,
    });
}

function setOrderPending(pending: boolean): void {
    isSubmitting = pending;
    contactsForm.inputsDisabled = pending;
    basketView.itemsLocked = pending;
    basketView.checkoutDisabled = pending || basket.getCount() === 0;
    const product = catalog.getSelectedProduct();
    preview.buttonDisabled = pending || !product || product.price === null;
}

async function submitOrder(): Promise<void> {
    if (isSubmitting || basket.getCount() === 0) return;

    const buyerData = buyer.getData();
    if (buyerData.payment === '') return;

    const order: IOrderRequest = {
        ...buyerData,
        payment: buyerData.payment,
        items: basket.getItems().map(product => product.id),
        total: basket.getTotal(),
    };

    setOrderPending(true);
    contactsForm.submitDisabled = true;
    contactsForm.errors = '';
    let result: IOrderResponse;
    try {
        result = await shopApi.submitOrder(order);
    } catch {
        setOrderPending(false);
        contactsForm.submitDisabled = false;
        contactsForm.errors = 'Не удалось оформить заказ. Попробуйте ещё раз.';
        return;
    }

    setOrderPending(false);
    basket.clear();
    buyer.clear();
    modal.open(success.render({ total: result.total }));
}

events.on(shopEvents.catalogChanged, renderCatalog);

events.on<TProductEvent>(shopEvents.cardSelect, ({ id }) => {
    const product = catalog.getProductById(id);
    if (product) catalog.setSelectedProduct(product);
});

events.on(shopEvents.productSelected, () => {
    const product = catalog.getSelectedProduct();
    if (product) modal.open(renderPreview(product));
});

events.on(shopEvents.previewToggle, () => {
    const product = catalog.getSelectedProduct();
    if (!product || product.price === null || isSubmitting) return;

    if (basket.hasItem(product.id)) {
        basket.removeItem(product);
    } else {
        basket.addItem(product);
    }
    modal.close();
});

events.on(shopEvents.basketOpen, () => modal.open(basketView.render()));

events.on(shopEvents.basketChanged, () => {
    header.render({ counter: basket.getCount() });
    renderBasket();
});

events.on<TProductEvent>(shopEvents.basketRemove, ({ id }) => {
    if (isSubmitting) return;
    const product = basket.getItems().find(item => item.id === id);
    if (product) basket.removeItem(product);
});

events.on(shopEvents.checkoutOpen, () => {
    if (basket.getCount() > 0 && !isSubmitting) modal.open(orderForm.render());
});

events.on<Partial<IBuyer>>(shopEvents.buyerInput, (data) => {
    if (isSubmitting) return;
    buyer.setData(data);
});

events.on(shopEvents.buyerChanged, renderBuyer);

events.on(shopEvents.orderNext, () => {
    if (basket.getCount() > 0 && !isSubmitting) modal.open(contactsForm.render());
});

events.on(shopEvents.orderSubmit, submitOrder);
events.on(shopEvents.successContinue, () => modal.close());

renderBasket();
renderBuyer();

gallery.render({ message: 'Загружаем каталог…' });
shopApi.getProducts()
    .then(({ items }) => catalog.setProducts(items))
    .catch(() => gallery.render({ message: 'Не удалось загрузить каталог. Обновите страницу.' }));
