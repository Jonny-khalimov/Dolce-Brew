import  {Request,Response} from "express";
import path from "path";
import { T } from "../libs/types/common";
import Errors, { HttpCode, Message } from "../libs/error";
import ProductService from "../service.models/Product.service";
import { AdminRequest } from "../libs/types/member";
import { ProductInput } from "../libs/types/product";



const productService = new ProductService()
const productController: T = {};

/** BSSR */
productController.getAllProducts = async (req: AdminRequest, res: Response) => {
   try {
      console.log("getAllProducts");
      const data = await productService.getAllProducts();

      res.render("products", {
         products: data,
         member: req.session?.member || null,
      });
   } catch (err) {
      console.log("getAllProducts", err);
      if (err instanceof Errors) res.status(err.code).json(err);
      else res.status(Errors.standard.code).json(Errors.standard);
   }
};

productController.createNewProduct =  async (req:AdminRequest, res:Response) => {
   try{
    console.log("createNewProduct");
    console.log("req.files",req.files);
    if(!req.files?.length) throw new Errors(HttpCode.INTERNAL_SERVER_ERROR,Message.CREATE_FAILED);
    
    const data:ProductInput = req.body;
    console.log("productCategory:", data.productCategory);
    const uploadsRoot = path.join(process.cwd(), "uploads");
    data.productImages = req.files?.map((ele) => {
        const rel = path.relative(uploadsRoot, ele.path).replace(/\\/g, "/");
        return "/uploads/" + rel;
    });
    await productService.createNewProduct(data);
     res.send(`<script> alert("Sucessfully created"); window.location.replace('/admin/product/all'); </script>`);
    
   }catch(err){
    console.log("createNewProduct", err);
    const message =  err instanceof Errors ? err.message : Message.SOMETHING_WENT_WRONG;
res.send(`<script> alert("${message}"); window.location.replace('/admin/product/all'); </script>`);
   }
};

productController.updateChosenProduct =  async (req:Request, res:Response) => {
   try{
    console.log("updateChosenProduct");
    const id = req.params.id;
    const result = await productService.updateChosenProduct(id as string, req.body);
    res.status(HttpCode.OK).json({data:result});
   }catch(err){
    console.log("updateChosenProduct", err);
    if(err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
   }
};


export default productController;