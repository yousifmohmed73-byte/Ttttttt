
const admin = require("firebase-admin");

if (!admin.apps.length) {
  const serviceAccount = JSON.parse(
    process.env.FIREBASE_SERVICE_ACCOUNT_JSON
  );

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();
const auth = admin.auth();

async function verifyAdmin(req) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ")
    ? header.slice(7)
    : "";

  if (!token) throw new Error("Unauthorized");

  const decoded = await auth.verifyIdToken(token);

  if (decoded.uid !== process.env.FIREBASE_ADMIN_UID) {
    throw new Error("Forbidden");
  }

  return decoded;
}

module.exports = async (req, res) => {
  try {
    if (req.method === "POST") {
      const {
        name,
        type,
        game,
        playerId,
        quantity,
        amount,
        details
      } = req.body || {};

      if (
        typeof name !== "string" ||
        !name.trim() ||
        typeof type !== "string" ||
        !type.trim()
      ) {
        return res.status(400).json({
          error: "بيانات الطلب غير مكتملة"
        });
      }

      const order = {
        name: name.trim().slice(0, 100),
        type: type.trim().slice(0, 100),
        game: typeof game === "string" ? game.slice(0, 100) : "",
        playerId: typeof playerId === "string" ? playerId.slice(0, 100) : "",
        quantity: String(quantity || "").slice(0, 50),
        amount: String(amount || "").slice(0, 50),
        details: typeof details === "string" ? details.slice(0, 2000) : "",
        status: "pending",
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      };

      const doc = await db.collection("orders").add(order);

      return res.status(201).json({
        success: true,
        orderId: doc.id,
        message: "تم استلام طلبك"
      });
    }

    if (req.method === "GET") {
      await verifyAdmin(req);

      const snapshot = await db.collection("orders")
        .orderBy("createdAt", "desc")
        .limit(100)
        .get();

      const orders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      return res.status(200).json({ orders });
    }

    if (req.method === "PATCH") {
      await verifyAdmin(req);

      const { orderId, status } = req.body || {};

      if (
        typeof orderId !== "string" ||
        !["paid", "rejected"].includes(status)
      ) {
        return res.status(400).json({
          error: "بيانات التحديث غير صحيحة"
        });
      }

      await db.collection("orders").doc(orderId).update({
        status,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      return res.status(200).json({
        success: true,
        message: "تم تحديث حالة الطلب"
      });
    }

    res.setHeader("Allow", "POST, GET, PATCH");
    return res.status(405).json({
      error: "Method not allowed"
    });

  } catch (error) {
    const status = error.message === "Forbidden" ? 403 :
      error.message === "Unauthorized" ? 401 : 500;

    return res.status(status).json({
      error: status === 500
        ? "حدث خطأ في السيرفر"
        : error.message
    });
  }
};
