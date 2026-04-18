import Errors, { Message } from "../libs/error";
import { Product, ProductInput, ProductUpdateInput } from "../libs/types/product";
import ProductModel from "../schema.models/Product.model";
import { ProductStatus } from "../libs/enums/product.enum";
import { HttpCode } from "../libs/error";
import { shapeIntoMongooseObjectId } from "../libs/config";

class ProductService {
    private readonly productModel;

    constructor() {
        this.productModel = ProductModel;
    }

    /** SPA */

    /** BSSR */

    public async getAllProducts():Promise<Product[]> {
       const result = await this.productModel
        .find({ productStatus: { $ne: ProductStatus.DELETE } })
        .exec();
    if(!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
       return result;
       }

    public async createNewProduct(input:ProductInput):Promise<Product> {
        try{
            return await this.productModel.create(input);
        }catch(err) {
            console.error("Error, model:createNewProduct:",err);
            throw new Errors(HttpCode.BAD_REQUEST,Message.CREATE_FAILED);
        }
    }
    
    public async updateChosenProduct(id:string,input:ProductUpdateInput):Promise<Product> {
       id = shapeIntoMongooseObjectId(id);
       const result = await this.productModel.findOneAndUpdate
        ({_id:id}, input, {new:true})
        .exec();
       if(!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);
       return result;
       

    }
}

export default ProductService;