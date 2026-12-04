import type { IProduct } from '../../types';

export class ProductCatalog {
    private products: IProduct[] = [];
    private selectedProduct?: IProduct;

    setProducts(products: IProduct[]): void {
        this.products = [...products];
    }

    getProducts(): IProduct[] {
        return [...this.products];
    }

    getProductById(id: string): IProduct | undefined {
        return this.products.find(product => product.id === id);
    }

    setSelectedProduct(product: IProduct): void {
        this.selectedProduct = product;
    }

    getSelectedProduct(): IProduct | undefined {
        return this.selectedProduct;
    }
}
