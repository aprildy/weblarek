import type { IProduct } from '../../types';
import type { IEvents } from '../base/Events';
import { shopEvents } from '../../utils/events';

export class ProductCatalog {
    private products: IProduct[] = [];
    private selectedProduct?: IProduct;

    constructor(private readonly events: IEvents) {}

    setProducts(products: IProduct[]): void {
        this.products = [...products];
        this.events.emit(shopEvents.catalogChanged);
    }

    getProducts(): IProduct[] {
        return [...this.products];
    }

    getProductById(id: string): IProduct | undefined {
        return this.products.find(product => product.id === id);
    }

    setSelectedProduct(product: IProduct): void {
        this.selectedProduct = product;
        this.events.emit(shopEvents.productSelected);
    }

    getSelectedProduct(): IProduct | undefined {
        return this.selectedProduct;
    }
}
