import ProductModel from "../schema.models/Product.model";

class ProductService {
    private readonly productModel;

    constructor() {
        this.productModel = ProductModel;
    }
}

export default ProductService;