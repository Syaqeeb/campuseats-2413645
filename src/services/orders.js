import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase.js";

export const STATUSES = ["Received", "Preparing", "Ready", "Collected"];

export async function placeOrders(user, cart, details) {
  const byVendor = new Map();
  for (const line of cart) {
    const lines = byVendor.get(line.vendorId) ?? [];
    byVendor.set(line.vendorId, [...lines, line]);
  }

  const batch = writeBatch(db);
  for (const [vendorId, lines] of byVendor) {
    const ref = doc(collection(db, "orders"));
    batch.set(ref, {
      studentUid: user.uid,
      studentName: details.name,
      mahallah: details.mahallah,
      pickupTime: details.pickupTime,
      vendorId,
      vendorName: lines[0].vendorName,
      vendorOwnerUid: lines[0].vendorOwnerUid ?? null,
      items: lines.map((line) => ({
        itemId: line.id,
        name: line.name,
        price: line.price,
        qty: line.qty || line.quantity || 1,
      })),
      total: lines.reduce(
        (sum, line) => sum + line.price * (line.qty || line.quantity || 1),
        0,
      ),
      status: "Received",
      createdAt: serverTimestamp(),
    });
  }

  await batch.commit();
}

export function subscribeToMyOrders(uid, onData, onError) {
  const q = query(collection(db, "orders"), where("studentUid", "==", uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      orders.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Date.now()) -
          (a.createdAt?.toMillis?.() ?? Date.now()),
      );
      onData(orders);
    },
    onError,
  );
}

export function subscribeToVendorOrders(ownerUid, onData, onError) {
  const q = query(
    collection(db, "orders"),
    where("vendorOwnerUid", "==", ownerUid),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      orders.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Date.now()) -
          (a.createdAt?.toMillis?.() ?? Date.now()),
      );
      onData(orders);
    },
    onError,
  );
}

export const updateOrderStatus = (orderId, status) =>
  updateDoc(doc(db, "orders", orderId), { status });

export function changePickupTime(orderId, pickupTime) {
  return updateDoc(doc(db, "orders", orderId), { pickupTime });
}

export function cancelOrder(orderId) {
  return deleteDoc(doc(db, "orders", orderId));
}
