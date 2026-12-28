import { ObjectId } from "mongoose";
import OrderItemModel from "../schema.models/OrderItem.model";
import OrderModel from "../schema.models/Order.model";
import ProductModel from "../schema.models/Product.model";
import MemberService from "./Member.service";
import { Member } from "../libs/types/member";
import { OrderInquiry, OrderItemInput, OrderUpdateInput } from "../libs/types/order";
import { Order } from "../libs/types/order";
import { shapeIntoMongooseObjectId } from "../libs/config";
import Errors from "../libs/error";
import { HttpCode } from "../libs/error";
import { Message } from "../libs/error";
import { OrderStatus } from "../libs/enums/order.enum";
import { ProductStatus } from "../libs/enums/product.enum";

class OrderService {
    
    private readonly orderModel;
    private readonly orderItemModel;
    private readonly productModel;
    private readonly memberService;
   
    constructor() {
        this.orderModel = OrderModel;
        this.orderItemModel = OrderItemModel;
        this.productModel = ProductModel;
        this.memberService = new MemberService();
    }


  public async createOrder(
    member: Member,
    input: OrderItemInput[],
  ): Promise<Order> {
    const memberId = shapeIntoMongooseObjectId(member._id);

    try {
      const items = await this.priceItems(input);
      const amount = items.reduce(
        (accumulator, item) => accumulator + item.itemPrice * item.itemQuantity,
        0,
      );
      const delivery = amount < 100 ? 5 : 0;

      const newOrder: Order = await this.orderModel.create({
        orderTotal: amount + delivery,
        orderDelivery: delivery,
        memberId: memberId,
      });

      const orderId = newOrder._id;
      console.log("newOrder", newOrder._id);
      await this.recordOrderItem(orderId, items);
      return newOrder;
    } catch (err) {
      console.log("Error, model:createOrder", err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }
  /**
   * Prices come from the database, never from the request: a customer can edit the request.
   * The shop sells every product at the price of its first size, the same one the menu shows.
   */
  private async priceItems(input: OrderItemInput[]): Promise<OrderItemInput[]> {
    if (!Array.isArray(input) || input.length === 0) {
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }

    const products = await this.productModel
      .find({
        _id: { $in: input.map((item) => shapeIntoMongooseObjectId(item.productId)) },
        productStatus: ProductStatus.PROCESS,
      })
      .exec();
    const priceById = new Map(
      products.map((product) => [String(product._id), product.productSizes[0]?.price]),
    );

    return input.map((item) => {
      const itemPrice = priceById.get(String(item.productId));
      const isValidQuantity = Number.isInteger(item.itemQuantity) && item.itemQuantity > 0;
      if (itemPrice === undefined || !isValidQuantity) {
        throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
      }
      return { productId: item.productId, itemQuantity: item.itemQuantity, itemPrice };
    });
  }

private async recordOrderItem(
  orderId: ObjectId,
  input: OrderItemInput[]
): Promise<void> {
  const promisedList = input.map(async (item: OrderItemInput) => {
    item.orderId = orderId;
    item.productId = shapeIntoMongooseObjectId(item.productId);
    await this.orderItemModel.create(item);
    return "INSERTED";
  });

  console.log("promisedList:", promisedList);
  const orderItemsState = await Promise.all(promisedList);
  console.log("orderItemsState:", orderItemsState);
}

public async getMyOrders(
    member: Member,
    inquiry: OrderInquiry,
  ): Promise<Order[]> {
    const memberId = shapeIntoMongooseObjectId(member._id); 
    const matches = { memberId: memberId, orderStatus: inquiry.orderStatus }; // memberId ga teng bo'lgan orderlarni olish uchun filter yaratish

   const result = await this.orderModel
      .aggregate([
        { $match: matches },
        { $sort: { updatedAt: -1 } },
        { $skip: (inquiry.page - 1) * inquiry.limit }, // pagination uchun kerak, page va limit ga asoslanib nechta record o'tkazib yuborish kerakligini hisoblash
        { $limit: inquiry.limit },
        {
          $lookup: {
            // order items bilan join qilish
            from: "orderItems", // order items collection nomi
            localField: "_id", // orders collection dagi field, orderId ga teng
            foreignField: "orderId", // order items collection dagi field, orderId ga teng
            as: "orderItems", // natijada hosil bo'ladigan array nomi, har bir order uchun unga tegishli itemlar array sifatida qo'shiladi
          },
         },
        {
          $lookup: {
            // order items bilan join qilish
            from: "products", // products collection nomi
            localField: "orderItems.productId", // orders collection dagi field, orderId ga teng
            foreignField: "_id", // products collection dagi field, _id ga teng
            as: "productData", // natijada hosil bo'ladigan array nomi, har bir order uchun unga tegishli productlar array sifatida qo'shiladi
          },
        },
      ])
      .exec();
    if (!result) {
      throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    }

    return result;
  }

  public async updateOrder(
    member: Member,
    input: OrderUpdateInput,
  ): Promise<Order> {
    const memberId = shapeIntoMongooseObjectId(member._id); // member._id ni ObjectId formatiga o'tkazish uchun ishlatiladi, chunki Mongoose modeli ObjectId formatida saqlaydi
    const orderId = shapeIntoMongooseObjectId(input.orderId);
    const orderStatus = input.orderStatus;

    const result = await this.orderModel.findOneAndUpdate(
      { memberId: memberId, _id: orderId },
      { orderStatus: orderStatus },
      { new: true },
    ).exec();

    if (!result) {
      throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);
    }

    if(orderStatus === OrderStatus.PROCESS){
      await this.memberService.addUserPoint(member, 1); // agar order statusi PROCESS bo'lsa, userga 1  point qo'shish
    }

    return result;
  }
}
export default OrderService;