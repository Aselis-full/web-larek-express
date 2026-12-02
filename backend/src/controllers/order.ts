import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import Product from '../models/product';
import BadRequestError from '../errors/bad-request-error';

const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { items, total } = req.body;
    const products = await Product.find({ _id: { $in: items } });

    if (products.length !== items.length || products.some((product) => product.price === null)) {
      throw new BadRequestError('В заказе есть отсутствующий или недоступный товар');
    }

    const actualTotal = products.reduce((sum, product) => sum + (product.price || 0), 0);
    if (actualTotal !== total) {
      throw new BadRequestError('Неверная сумма заказа');
    }

    res.send({ id: randomUUID(), total });
  } catch (error) {
    next(error);
  }
};

export default createOrder;
