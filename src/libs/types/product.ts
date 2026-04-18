import {ObjectId} from "mongoose";
import { ProductCategory, ProductCollection, ProductSize, ProductStatus, ProductTemperature, ProductVolume } from "../enums/product.enum";

export interface Product{
    _id:ObjectId;
    productStatus:ProductStatus;
    productCollection:ProductCollection;
    productCategory: ProductCategory;
    productName:String;
    productSizes: ProductSizeUnit[];
    productVolume:ProductVolume;
    productDesc?:String;
    productImages:String[];
    productViews:Number;
}

export interface ProductInput {
    productStatus?:ProductStatus;
    productCollection?:ProductCollection;
    productCategory: ProductCategory;
    productName:String;
    productSizes: ProductSizeUnit[];
    productVolume?:ProductVolume;
    productDesc?:String;
    productImages?:String[];
    productViews?:Number;
}

export interface ProductUpdateInput {
    _id:ObjectId;
    productStatus?:ProductStatus;
    productCollection?:ProductCollection;
    productCategory?: ProductCategory;
    productName?:String;
    productSizes?: ProductSizeUnit[];
    productVolume?:ProductVolume;
    productDesc?:String;
    productImages?:String[];
    productViews?:Number;
}

export interface ProductSizeUnit {
  size: ProductSize;
  temperature: ProductTemperature;
  price: Number;
  leftCount?: Number;
}

