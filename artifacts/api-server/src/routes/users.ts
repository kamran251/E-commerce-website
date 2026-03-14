import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, ordersTable } from "@workspace/db/schema";
import { eq, sql, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/users", async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const [users, totalResult] = await Promise.all([
      db
        .select({
          id: usersTable.id,
          name: usersTable.name,
          email: usersTable.email,
          role: usersTable.role,
          createdAt: usersTable.createdAt,
          orderCount: sql<number>`count(distinct ${ordersTable.id})`,
          totalSpent: sql<number>`coalesce(sum(${ordersTable.totalAmount}), 0)`,
        })
        .from(usersTable)
        .leftJoin(ordersTable, eq(ordersTable.customerEmail, usersTable.email))
        .groupBy(usersTable.id)
        .orderBy(desc(usersTable.createdAt))
        .limit(limit)
        .offset(offset),
      db.select({ count: sql<number>`count(*)` }).from(usersTable),
    ]);

    const total = Number(totalResult[0]?.count ?? 0);

    res.json({
      users: users.map((u) => ({
        ...u,
        orderCount: Number(u.orderCount),
        totalSpent: Number(u.totalSpent),
        createdAt: u.createdAt.toISOString(),
      })),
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

export default router;
