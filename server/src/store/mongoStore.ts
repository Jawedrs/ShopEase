import mongoose, { Schema } from 'mongoose';
import type { Order, Store, User } from '../types';

const UserModel = mongoose.model(
  'User',
  new Schema({
    name: String,
    email: { type: String, unique: true, index: true },
    passwordHash: String,
    pushToken: String,
    cart: [{ productId: String, quantity: Number, _id: false }],
    wishlist: [String],
  }),
);

const OrderModel = mongoose.model(
  'Order',
  new Schema(
    {
      userId: { type: String, index: true },
      lines: [{ productId: String, title: String, image: String, price: Number, quantity: Number, _id: false }],
      total: Number,
      status: String,
      address: String,
      paymentRef: String,
    },
    { timestamps: true },
  ),
);

// Convert Mongo documents into the plain shapes the rest of the app uses.
const toUser = (d: any): User => ({
  id: String(d._id),
  name: d.name,
  email: d.email,
  passwordHash: d.passwordHash,
  pushToken: d.pushToken ?? undefined,
});
const toOrder = (d: any): Order => ({
  id: String(d._id),
  userId: d.userId,
  lines: d.lines.map((l: any) => ({ ...(l.toObject?.() ?? l) })),
  total: d.total,
  status: d.status,
  address: d.address,
  paymentRef: d.paymentRef,
  createdAt: d.createdAt.toISOString(),
});

export async function createMongoStore(uri: string): Promise<Store> {
  await mongoose.connect(uri);
  return {
    async createUser(data) {
      return toUser(await UserModel.create(data));
    },
    async findUserByEmail(email) {
      const d = await UserModel.findOne({ email });
      return d ? toUser(d) : null;
    },
    async findUserById(id) {
      const d = await UserModel.findById(id);
      return d ? toUser(d) : null;
    },
    async setPushToken(userId, token) {
      await UserModel.updateOne({ _id: userId }, { pushToken: token });
    },
    async getCart(userId) {
      const d = await UserModel.findById(userId, { cart: 1 }).lean();
      return (d?.cart ?? []) as any;
    },
    async setCart(userId, items) {
      await UserModel.updateOne({ _id: userId }, { cart: items });
    },
    async getWishlist(userId) {
      const d = await UserModel.findById(userId, { wishlist: 1 }).lean();
      return (d?.wishlist ?? []) as string[];
    },
    async setWishlist(userId, ids) {
      await UserModel.updateOne({ _id: userId }, { wishlist: ids });
    },
    async createOrder(data) {
      return toOrder(await OrderModel.create(data));
    },
    async listOrders(userId) {
      return (await OrderModel.find({ userId }).sort({ createdAt: -1 })).map(toOrder);
    },
    async getOrder(userId, orderId) {
      if (!mongoose.isValidObjectId(orderId)) return null;
      const d = await OrderModel.findOne({ _id: orderId, userId });
      return d ? toOrder(d) : null;
    },
    async setOrderStatus(orderId, status) {
      const d = await OrderModel.findByIdAndUpdate(orderId, { status }, { new: true });
      return d ? toOrder(d) : null;
    },
  };
}
