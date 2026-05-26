import {ObjectId} from "mongoose";
import { ProductCategory, ProductCollection, ProductSize, ProductStatus, ProductTemperature, ProductVolume } from "../enums/product.enum";

export interface Product{
    _id:ObjectId;
    productStatus:ProductStatus;
    productCollection:ProductCollection;
    productCategory: ProductCategory;
    productName:string;
    productSizes: ProductSizeUnit[];
    productVolume:ProductVolume;
    productDesc?:string;
    productImages:string[];
    productViews:number;
}

export interface ProductInput {
    productStatus?:ProductStatus;
    productCollection?:ProductCollection;
    productCategory: ProductCategory;
    productName:string;
    productSizes: ProductSizeUnit[];
    productVolume?:ProductVolume;
    productDesc?:string;
    productImages?:string[];
    productViews?:number;
}

export interface ProductUpdateInput {
    _id:ObjectId;
    productStatus?:ProductStatus;
    productCollection?:ProductCollection;
    productCategory?: ProductCategory;
    productName?:string;
    productSizes?: ProductSizeUnit[];
    productVolume?:ProductVolume;
    productDesc?:string;
    productImages?:string[];
    productViews?:number;
}

export interface ProductSizeUnit {
  size: ProductSize;
  temperature: ProductTemperature;
  price: number;
  leftCount?: number;
}

export interface ProductInquiry {
    order:string,
    page:number,
    limit:number,
    productCollection?: ProductCollection,
    search?: string;
}

