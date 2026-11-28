import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase.js";

const ordersRef = collection(db, "orders");

export async function createOrder({ userId, userEmail, form, items, total }) {
  const docRef = await addDoc(ordersRef, {
    userId,
    userEmail,
    name: form.name,
    mahallah: form.mahallah,
    pickupTime: form.pickupTime,
    items,
    total,
    status: "Pending",
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getUserOrders(userId) {
  const q = query(ordersRef, where("userId", "==", userId));
  const snapshot = await getDocs(q);
  const orders = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  return orders.sort((a, b) => {
    const aTime = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
    const bTime = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
    return bTime - aTime;
  });
}
