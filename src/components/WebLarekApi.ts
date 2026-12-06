import type { IApi, IOrderRequest, IOrderResponse, IProductsResponse } from '../types';

const productsEndpoint = '/product/';
const orderEndpoint = '/order/';

export class WebLarekApi {
    constructor(private readonly api: IApi) {}

    getProducts(): Promise<IProductsResponse> {
        return this.api.get<IProductsResponse>(productsEndpoint);
    }

    submitOrder(order: IOrderRequest): Promise<IOrderResponse> {
        return this.api.post<IOrderResponse>(orderEndpoint, order);
    }
}
