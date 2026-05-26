import  {Request,Response} from "express";
import path from "path";
import { T } from "../libs/types/common";
import Errors, { HttpCode, Message } from "../libs/error";
import ProductService from "../service.models/Product.service";
import { AdminRequest, ExtendedRequest } from "../libs/types/member";
import { ProductInput, ProductUpdateInput, ProductSizeUnit, ProductInquiry } from "../libs/types/product";
import { ProductCollection, ProductSize, ProductTemperature } from "../libs/enums/product.enum";



const productService = new ProductService()
const productController: T = {};

/**SPA */
productController.getProducts= async(req: Request, res: Response) => {
  try {
    console.log("getProducts");
    const {page,limit,order,productCollection,search} = req.query;
    const inquiry: ProductInquiry = {
      order:String(order),
      page:Number(page),
      limit:Number(limit),
    };
    if(productCollection) {
      inquiry.productCollection = productCollection as ProductCollection;
    }
    if(search) inquiry.search = String(search);

    const result= await productService.getProducts(inquiry);
    
    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getProducts:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

productController.getProduct = async (req:ExtendedRequest , res:Response) => {
   try {
    console.log("getProduct");
    const { id } = req.params;
    console.log("req.member:", req.member);
    const memberId = req.member?._id ?? null,
    result = await productService.getProduct(memberId, id as string);
    
    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getProduct:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
}

function productSizesFromBody(body: Record<string, unknown>): ProductSizeUnit[] {
  const rows: ProductSizeUnit[] = [];

  for (const i of [1, 2, 3, 4, 5, 6]) {
    const size = body[`size${i}`] as string | undefined;
    const temperature = body[`temperature${i}`] as string | undefined;
    const rawPrice = body[`price${i}`];
    const price =
      rawPrice === undefined || rawPrice === ""
        ? NaN
        : Number(rawPrice);

    if (
      !size ||
      String(size).trim() === "" ||
      !temperature ||
      String(temperature).trim() === "" ||
      Number.isNaN(price)
    ) continue;

    const inStock = body[`inStock${i}`] === "on";

    rows.push({
      size: String(size).trim() as ProductSize,
      temperature: String(temperature).trim() as ProductTemperature,
      price,
      leftCount: inStock ? 1 : 0,
    });
  }

  return rows;
}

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

productController.createNewProduct = async (req: AdminRequest, res: Response) => {
  try {
    console.log("createNewProduct");
    console.log("req.files", req.files);

    if (!req.files?.length) {
      throw new Errors(HttpCode.INTERNAL_SERVER_ERROR, Message.CREATE_FAILED);
    }

    const data: ProductInput = req.body;

    const sizesCreate = productSizesFromBody(req.body as Record<string, unknown>);
    if (!sizesCreate.length) {
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }

    data.productSizes = sizesCreate;

    delete (data as any).productPrice;
    delete (data as any).productSize;
    delete (data as any).productLeftCount;

    for (const k of [
      "size1", "size2", "size3", "size4", "size5", "size6",
      "temperature1", "temperature2", "temperature3", "temperature4", "temperature5", "temperature6",
      "price1", "price2", "price3", "price4", "price5", "price6",
      "inStock1", "inStock2", "inStock3", "inStock4", "inStock5", "inStock6",
    ]) {
      delete (data as any)[k];
    }

    console.log("productCategory:", data.productCategory);

    const uploadsRoot = path.join(process.cwd(), "uploads");
    data.productImages = req.files.map((ele) => {
      const rel = path.relative(uploadsRoot, ele.path).replace(/\\/g, "/");
      return "/uploads/" + rel;
    });

    console.log("final data:", data);

    await productService.createNewProduct(data);

    res.send(
      `<script> alert("Sucessfully created"); window.location.replace('/admin/product/all'); </script>`
    );
  } catch (err) {
    console.log("createNewProduct", err);
    const message =
      err instanceof Errors ? err.message : Message.SOMETHING_WENT_WRONG;

    res.send(
      `<script> alert("${message}"); window.location.replace('/admin/product/all'); </script>`
    );
  }
};



productController.updateChosenProduct = async (req: Request, res: Response) => {
  try {
    console.log("updateChosenProduct");

    const id = req.params.id;
    const data: ProductUpdateInput & Record<string, unknown> = { ...req.body };

    const updateSizes = productSizesFromBody(req.body as Record<string, unknown>);
    if (updateSizes.length) {
      data.productSizes = updateSizes;
    } else {
      delete data.productSizes;
    }

    delete (data as any).productPrice;
    delete (data as any).productSize;
    delete (data as any).productLeftCount;

    for (const k of [
      "size1", "size2", "size3", "size4", "size5", "size6",
      "temperature1", "temperature2", "temperature3", "temperature4", "temperature5", "temperature6",
      "price1", "price2", "price3", "price4", "price5", "price6",
      "inStock1", "inStock2", "inStock3", "inStock4", "inStock5", "inStock6",
    ]) {
      delete (data as any)[k];
    }

    if (req.body.existingImages !== undefined) {
      let images: string[] = [];

      try {
        images = JSON.parse(String(req.body.existingImages || "[]"));
      } catch {
        images = [];
      }

      if (!Array.isArray(images)) images = [];

      const files = (req as Request & { files?: Express.Multer.File[] }).files;
      if (files?.length) {
        const uploadsRoot = path.join(process.cwd(), "uploads");

        const newUrls = files.map((ele) => {
          const rel = path.relative(uploadsRoot, ele.path).replace(/\\/g, "/");
          return "/uploads/" + rel;
        });

        images = [...images, ...newUrls].slice(0, 5);
      }

      data.productImages = images;
    }

    delete (data as any).existingImages;

    console.log("final update data:", data);

    const result = await productService.updateChosenProduct(id as string, data);
    res.status(HttpCode.OK).json({ data: result });
  } catch (err) {
    console.log("updateChosenProduct", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};


export default productController;