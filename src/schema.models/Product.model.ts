import mongoose, { Schema } from "mongoose";
import { ProductCategory, ProductCollection, ProductSize, ProductStatus, ProductTemperature, ProductVolume } from "../libs/enums/product.enum";

const productSchema = new Schema(
    {
        productStatus: {
            type: String,
            enum: ProductStatus,
            default: ProductStatus.PROCESS,
        },

        productCollection: {
            type: String,
            enum: ProductCollection,
            required: true
        },

        productCategory: {
            type: String,
            enum: ProductCategory,
            required: true,
        },

        productName: {
            type: String,
            required: true,
        },

        productSizes: [
            {
                size: {
                    type: String,
                    enum: Object.values(ProductSize),
                    required: true,
                },
                price: {
                    type: Number,
                    required: true,
                },
                leftCount: {
                    type: Number,
                    required: false,
                },
                temperature: {
  type: String,
  enum: Object.values(ProductTemperature),
  required: true,
},
            },
        ],

        productVolume: {
            type: Number,
            enum: ProductVolume,
            default: ProductVolume.REGULAR,
        },

        productDesc: {
            type: String,
        },

        productImages: {
            type: [String],
            default: []
        },

        productViews: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

productSchema.index(
    { productName: 1, productSize: 1, productVolume: 1 },
    { unique: true }
);

export default mongoose.model("Products", productSchema);