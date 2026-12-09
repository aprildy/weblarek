import './scss/styles.scss';

import { Api } from './components/base/Api';
import { EventEmitter } from './components/base/Events';
import { WebLarekApi } from './components/WebLarekApi';
import { Basket } from './components/Models/Basket';
import { Buyer } from './components/Models/Buyer';
import { ProductCatalog } from './components/Models/ProductCatalog';
import { API_URL } from './utils/constants';
import { apiProducts } from './utils/data';

const events = new EventEmitter();
const catalog = new ProductCatalog(events);
const basket = new Basket(events);
const buyer = new Buyer(events);
const [firstProduct, secondProduct] = apiProducts.items;

console.group('Каталог');
console.log('Выбранный товар до выбора:', catalog.getSelectedProduct());
catalog.setProducts(apiProducts.items);
console.log('Массив товаров из каталога:', catalog.getProducts());
console.log('Товар по id:', catalog.getProductById(firstProduct.id));
console.log('Товар по отсутствующему id:', catalog.getProductById('unknown-id'));
catalog.setSelectedProduct(secondProduct);
console.log('Выбранный товар:', catalog.getSelectedProduct());
console.groupEnd();

console.group('Корзина');
basket.addItem(firstProduct);
basket.addItem(secondProduct);
console.log('Товары после добавления:', basket.getItems());
console.log('Общая стоимость:', basket.getTotal());
console.log('Количество товаров:', basket.getCount());
console.log('Первый товар есть в корзине:', basket.hasItem(firstProduct.id));
basket.removeItem(firstProduct);
console.log('Товары после удаления первого:', basket.getItems());
console.log('Первый товар есть после удаления:', basket.hasItem(firstProduct.id));
basket.clear();
console.log('Товары после очистки:', basket.getItems());
console.log('Стоимость после очистки:', basket.getTotal());
console.groupEnd();

console.group('Покупатель');
console.log('Ошибки до заполнения:', buyer.validate());
buyer.setData({ phone: '+7 900 000-00-00' });
buyer.setData({ address: 'Москва, ул. Примерная, 1' });
console.log('Данные после частичного заполнения:', buyer.getData());
console.log('Ошибки после частичного заполнения:', buyer.validate());
buyer.setData({ payment: 'card', email: 'buyer@example.com' });
console.log('Данные после заполнения:', buyer.getData());
console.log('Ошибки после заполнения:', buyer.validate());
buyer.clear();
console.log('Данные после очистки:', buyer.getData());
console.groupEnd();

const webLarekApi = new WebLarekApi(new Api(API_URL));

webLarekApi.getProducts()
    .then(({ items }) => {
        catalog.setProducts(items);
        console.log('Каталог с сервера:', catalog.getProducts());
    })
    .catch((error: unknown) => {
        console.error('Не удалось загрузить каталог:', error);
    });
