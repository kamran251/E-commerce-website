import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { ordersTable, orderItemsTable, productsTable } from "@workspace/db/schema";
import { eq, sql, desc, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/orders", async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const { status } = req.query;

    const conditions = status ? [eq(ordersTable.status, status as string)] : [];
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [orders, totalResult] = await Promise.all([
      db
        .select()
        .from(ordersTable)
        .where(whereClause)
        .orderBy(desc(ordersTable.createdAt))
        .limit(limit)
        .offset(offset),
      db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(whereClause),
    ]);

    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const items = await db
          .select()
          .from(orderItemsTable)
          .where(eq(orderItemsTable.orderId, order.id));
        return {
          ...order,
          totalAmount: Number(order.totalAmount),
          createdAt: order.createdAt.toISOString(),
          updatedAt: order.updatedAt.toISOString(),
          items: items.map((item) => ({ ...item, price: Number(item.price) })),
        };
      })
    );

    const total = Number(totalResult[0]?.count ?? 0);

    res.json({
      orders: ordersWithItems,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/orders", async (req, res) => {
  try {
    const { customerName, customerEmail, customerAddress, items } = req.body;

    let totalAmount = 0;
    const enrichedItems: Array<{
      productId: number;
      productName: string;
      productImage: string;
      quantity: number;
      price: number;
    }> = [];

    for (const item of items) {
      const [product] = await db
        .select()
        .from(productsTable)
        .where(eq(productsTable.id, item.productId));

      if (!product) {
        return res.status(400).json({ error: `Product ${item.productId} not found` });
      }

      const price = Number(product.price) * item.quantity;
      totalAmount += price;
      enrichedItems.push({
        productId: product.id,
        productName: product.name,
        productImage: product.imageUrl,
        quantity: item.quantity,
        price: Number(product.price),
      });
    }

    const [order] = await db
      .insert(ordersTable)
      .values({
        customerName,
        customerEmail,
        customerAddress,
        status: "pending",
        totalAmount: totalAmount.toFixed(2),
      })
      .returning();

    const orderItems = await db
      .insert(orderItemsTable)
      .values(enrichedItems.map((item) => ({ ...item, orderId: order.id, price: item.price.toFixed(2) })))
      .returning();

    res.status(201).json({
      ...order,
      totalAmount: Number(order.totalAmount),
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
      items: orderItems.map((item) => ({ ...item, price: Number(item.price) })),
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/orders/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));

    res.json({
      ...order,
      totalAmount: Number(order.totalAmount),
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
      items: items.map((item) => ({ ...item, price: Number(item.price) })),
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/orders/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;

    const [order] = await db
      .update(ordersTable)
      .set({ status, updatedAt: new Date() })
      .where(eq(ordersTable.id, id))
      .returning();

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));

    res.json({
      ...order,
      totalAmount: Number(order.totalAmount),
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
      items: items.map((item) => ({ ...item, price: Number(item.price) })),
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
