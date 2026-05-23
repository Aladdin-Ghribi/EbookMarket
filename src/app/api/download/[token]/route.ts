import { NextResponse } from "next/server";
import { createReadStream, promises as fs } from "fs";
import path from "path";
import { Readable } from "stream";
import { prisma } from "@/lib/prisma";
import { verifyDownloadToken } from "@/lib/tokens";

export async function GET(
  _request: Request,
  { params }: { params: { token: string } }
) {
  const token = params.token;

  try {
    const payload = verifyDownloadToken(token);
    const order = await prisma.order.findFirst({
      where: { id: payload.orderId, downloadToken: token },
      include: { product: true },
    });

    if (!order || order.status !== "paid") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (order.productId !== payload.productId) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (!order.tokenExpiresAt || order.tokenExpiresAt < new Date()) {
      return NextResponse.json({ error: "Token expired" }, { status: 404 });
    }

    const filePath = path.join(process.cwd(), order.product.fileUrl);
    await fs.stat(filePath);

    const ext = path.extname(filePath).toLowerCase();
    const contentType =
      ext === ".pdf"
        ? "application/pdf"
        : ext === ".epub"
        ? "application/epub+zip"
        : "application/octet-stream";

    const filename = path.basename(filePath);
    const stream = createReadStream(filePath);
    const webStream = Readable.toWeb(stream);

    return new NextResponse(webStream, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
