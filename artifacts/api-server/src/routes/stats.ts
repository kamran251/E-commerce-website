import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { ordersTable, orderItemsTable, productsTable, usersTable, categoriesTable } from "@workspace/db/schema";
import { eq, sql, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/stats", async (_req, res) => {
  try {
    const [
      totalRevenueResult,
      totalOrdersResult,
      totalProductsResult,
      totalUsersResult,
      recentOrders,
      ordersByStatusResult,
    ] = await Promise.all([
      db.select({ total: sql<number>`coalesce(sum(total_amount), 0)` }).from(ordersTable),
      db.select({ count: sql<number>`count(*)` }).from(ordersTable),
      db.select({ count: sql<number>`count(*)` }).from(productsTable),
      db.select({ count: sql<number>`count(*)` }).from(usersTable),
      db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(5),
      db
        .select({
          status: ordersTable.status,
          count: sql<number>`count(*)`,
        })
        .from(ordersTable)
        .groupBy(ordersTable.status),
    ]);

    const recentOrdersWithItems = await Promise.all(
      recentOrders.map(async (order) => {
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

    const topProducts = await db
      .select({
        id: productsTable.id,
        name: productsTable.name,
        description: productsTable.description,
        price: productsTable.price,
        originalPrice: productsTable.originalPrice,
        imageUrl: productsTable.imageUrl,
        categoryId: productsTable.categoryId,
        categoryName: categoriesTable.name,
        stock: productsTable.stock,
        rating: productsTable.rating,
        reviewCount: productsTable.reviewCount,
        isFeatured: productsTable.isFeatured,
        createdAt: productsTable.createdAt,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .orderBy(desc(productsTable.rating))
      .limit(5);

    const ordersByStatus: Record<string, number> = {};
    for (const row of ordersByStatusResult) {
      ordersByStatus[row.status] = Number(row.count);
    }

    const revenueByMonth = await db
      .select({
        month: sql<string>`to_char(created_at, 'Mon YYYY')`,
        revenue: sql<number>`coalesce(sum(total_amount), 0)`,
      })
      .from(ordersTable)
      .groupBy(sql`to_char(created_at, 'Mon YYYY')`)
      .orderBy(sql`min(created_at)`)
      .limit(12);

    res.json({
      totalRevenue: Number(totalRevenueResult[0]?.total ?? 0),
      totalOrders: Number(totalOrdersResult[0]?.count ?? 0),
      totalProducts: Number(totalProductsResult[0]?.count ?? 0),
      totalUsers: Number(totalUsersResult[0]?.count ?? 0),
      recentOrders: recentOrdersWithItems,
      topProducts: topProducts.map((p) => ({
        ...p,
        price: Number(p.price),
        originalPrice: p.originalPrice ? Number(p.originalPrice) : null,
        rating: Number(p.rating),
        createdAt: p.createdAt.toISOString(),
      })),
      ordersByStatus,
      revenueByMonth: revenueByMonth.map((r) => ({
        month: r.month,
        revenue: Number(r.revenue),
      })),
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
