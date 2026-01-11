"use server";

import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { collection, doc, setDoc, getDoc, Timestamp, runTransaction, writeBatch, query, getDocs } from "firebase/firestore";
import * as z from "zod";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { Auth, onAuthStateChanged } from "firebase/auth";

const formSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

async function getAuthenticatedUser(authInstance: Auth) {
    return new Promise<{uid: string} | null>((resolve) => {
        const unsubscribe = onAuthStateChanged(authInstance, (user) => {
            unsubscribe();
            resolve(user ? { uid: user.uid } : null);
        });
    });
}


export async function signupAction(values: z.infer<typeof formSchema>) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
    const user = userCredential.user;

    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      email: user.email,
      role: "customer",
      createdAt: Timestamp.now(),
    });

    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function loginAction(values: z.infer<typeof formSchema>) {
  try {
    await signInWithEmailAndPassword(auth, values.email, values.password);
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function checkoutAction() {
    // This is tricky on server actions as auth state is not passed directly
    // A more robust solution would involve passing a session cookie or token
    // For this implementation, we rely on a short-lived auth state check
    const user = await getAuthenticatedUser(auth);

    if (!user) {
        return { success: false, error: "User not authenticated." };
    }

    const cartRef = doc(db, "carts", user.uid);

    try {
        const newOrderId = doc(collection(db, "orders")).id;
        
        await runTransaction(db, async (transaction) => {
            const cartDoc = await transaction.get(cartRef);
            if (!cartDoc.exists() || cartDoc.data().items.length === 0) {
                throw new Error("Your cart is empty.");
            }

            const cartData = cartDoc.data();
            let total = 0;
            const productRefs = new Map<string, any>();
            
            // First, read all product stocks
            for (const item of cartData.items) {
                const productRef = doc(db, "products", item.productId);
                const productDoc = await transaction.get(productRef);
                if (!productDoc.exists() || productDoc.data().stock < item.quantity) {
                    throw new Error(`Not enough stock for ${item.name}.`);
                }
                productRefs.set(item.productId, { ref: productRef, doc: productDoc.data() });
                total += item.price * item.quantity;
            }

            // Then, update all product stocks
            for (const item of cartData.items) {
                const productInfo = productRefs.get(item.productId);
                const newStock = productInfo.doc.stock - item.quantity;
                transaction.update(productInfo.ref, { stock: newStock });
            }

            // Create the order
            const orderRef = doc(db, "orders", newOrderId);
            transaction.set(orderRef, {
                userId: user.uid,
                items: cartData.items,
                total: total,
                status: "pending",
                createdAt: Timestamp.now(),
            });
            
            // Delete the cart
            transaction.delete(cartRef);
        });
        
        revalidatePath("/");
        revalidatePath("/orders");
        return { success: true, orderId: newOrderId };

    } catch (error: any) {
        return { success: false, error: error.message };
    }
}


export async function addProductAction(values: { name: string, price: number, stock: number, image: string}) {
    try {
        const newProductRef = doc(collection(db, "products"));
        await setDoc(newProductRef, {
            ...values,
            createdAt: Timestamp.now()
        });
        revalidatePath('/admin/products');
        return { success: true };
    } catch (error: any) {
        return { error: error.message };
    }
}

export async function updateProductAction(productId: string, values: { name: string, price: number, stock: number, image: string}) {
    try {
        const productRef = doc(db, "products", productId);
        await updateDoc(productRef, values);
        revalidatePath('/admin/products');
        return { success: true };
    } catch (error: any) {
        return { error: error.message };
    }
}

export async function deleteProductAction(productId: string) {
    try {
        const productRef = doc(db, "products", productId);
        await deleteDoc(productRef);
        revalidatePath('/admin/products');
        return { success: true };
    } catch (error: any) {
        return { error: error.message };
    }
}

export async function updateOrderStatusAction(orderId: string, status: string) {
    try {
        const orderRef = doc(db, "orders", orderId);
        await updateDoc(orderRef, { status });
        revalidatePath('/admin/orders');
        return { success: true };
    } catch (error: any) {
        return { error: error.message };
    }
}
