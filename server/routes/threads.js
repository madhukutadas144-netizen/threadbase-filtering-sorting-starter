
import { Router } from "express";
import prisma from "../prisma/client.js";

const router = Router();

// GET /api/threads?search=<term>&sort=<newest|oldest>
router.get("/", async (req, res, next) => {
  try {
    const { search, sort } = req.query;

    // Debug: check parameters received from the request
    console.log("Received query parameters:", req.query);

    // Build Prisma database filter
    const where = search && String(search).trim()
      ? {
          title: {
            contains: String(search).trim(),
            mode: "insensitive",
          },
        }
      : {};

    // Build Prisma database sorting
    const orderBy = {
      createdAt: sort === "oldest" ? "asc" : "desc",
    };

    // Debug: check Prisma query conditions
    console.log("Prisma where:", JSON.stringify(where));
    console.log("Prisma orderBy:", JSON.stringify(orderBy));

    // Fetch filtered and sorted threads directly from PostgreSQL
    const threads = await prisma.thread.findMany({
      where,
      orderBy,
      include: {
        author: {
          select: {
            name: true,
            avatarUrl: true,
          },
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
    });

    res.json({ threads });
  } catch (error) {
    next(error);
  }
});

export default router;
