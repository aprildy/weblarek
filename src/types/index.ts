export type ApiPostMethods = 'POST' | 'PUT' | 'DELETE';

export interface IApi {
    get<T extends object>(uri: string): Promise<T>;
    post<T extends object>(uri: string, data: object, method?: ApiPostMethods): Promise<T>;
}

export interface IProduct {
    id: string;
    description: string;
    image: string;
    title: string;
    category: string;
    price: number | null;
}

export type TPayment = 'card' | 'cash';

export interface IBuyer {
    payment: TPayment | '';
    email: string;
    phone: string;
    address: string;
}

export type TBuyerErrors = Partial<Record<keyof IBuyer, string>>;

export interface IProductsResponse {
    total: number;
    items: IProduct[];
}

export interface IOrderRequest extends IBuyer {
    payment: TPayment;
    total: number;
    items: IProduct['id'][];
}

export interface IOrderResponse {
    id: string;
    total: number;
}

export type TProductEvent = Pick<IProduct, 'id'>;
export type TCardView = Pick<IProduct, 'title' | 'price'>;
export type TProductCardView = TCardView & Pick<IProduct, 'image' | 'category'>;
export type TPreviewCardView = TProductCardView & Pick<IProduct, 'description'> & {
    buttonLabel: string;
    buttonDisabled: boolean;
};
export type TBasketCardView = TCardView & { index: number };

export interface IHeaderView {
    counter: number;
}

export interface IGalleryView {
    items: HTMLElement[];
    message: string;
}

export interface IBasketView {
    items: HTMLElement[];
    total: number;
    checkoutDisabled: boolean;
}

export interface IFormView {
    errors: string;
    submitDisabled: boolean;
}

export type TOrderFormView = IFormView & Pick<IBuyer, 'payment' | 'address'>;
export type TContactsFormView = IFormView & Pick<IBuyer, 'email' | 'phone'>;
export type TSuccessView = Pick<IOrderResponse, 'total'>;

export type TShopModal = 'preview' | 'basket' | 'order' | 'contacts' | 'success';
