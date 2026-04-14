import {ObjectId} from "mongoose";
import { ProductCollection, ProductSize, ProductStatus, ProductVolume } from "../enums/product.enum";

export interface Product{
    _id:ObjectId;
    productStatus:ProductStatus;
    productCollection:ProductCollection;
    productName:String;
    productPrice:Number;
    productLeftCount:Number;
    productSize:ProductSize;
    productVolume:ProductVolume;
    productDesc?:String;
    productImages:String[];
    productViews:Number;
}

export interface ProductInput {
    productStatus?:ProductStatus;
    productCollection:ProductCollection;
    productName:String;
    productPrice:Number;
    productLeftCount:Number;
    productSize?:ProductSize;
    productVolume?:ProductVolume;
    productDesc?:String;
    productImages?:String[];
    productViews?:Number;
}

export interface ProductUpdateInput {
    _id:ObjectId;
    productStatus?:ProductStatus;
    productCollection?:ProductCollection;
    productName?:String;
    productPrice?:Number;
    productLeftCount?:Number;
    productSize?:ProductSize;
    productVolume?:ProductVolume;
    productDesc?:String;
    productImages?:String[];
    productViews?:Number;
}

