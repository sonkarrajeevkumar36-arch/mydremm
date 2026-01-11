import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Product } from "@/lib/types";
import { ProductGrid } from "@/components/products/ProductGrid";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import Image from "next/image";

async function getProducts(): Promise<Product[]> {
  const productsCol = collection(db, "products");
  const q = query(productsCol, orderBy("createdAt", "desc"));
  const productsSnapshot = await getDocs(q);
  const productList = productsSnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Product[];
  return productList;
}

const heroImage = PlaceHolderImages.find(p => p.id === 'bread');

export default async function Home() {
  const products = await getProducts();

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
      <section className="relative w-full h-[30vh] md:h-[40vh] my-8 rounded-lg overflow-hidden">
        {heroImage && (
           <Image
            src={heroImage.imageUrl}
            alt={heroImage.description}
            data-ai-hint={heroImage.imageHint}
            fill
            className="object-cover"
            priority
          />
        )}
        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-center">
          <h1 className="text-4xl md:text-6xl font-bold font-headline text-white drop-shadow-lg">
            Fresh Groceries, Delivered Fast
          </h1>
          <p className="mt-4 text-lg md:text-xl text-primary-foreground/90 max-w-2xl">
            Your one-stop shop for quality produce, pantry staples, and more.
          </p>
        </div>
      </section>

      <section className="py-8">
        <h2 className="text-3xl font-bold tracking-tight text-center mb-8 font-headline">
          Featured Products
        </h2>
        {products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
          <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">No products available at the moment.</p>
            <p className="text-sm text-muted-foreground">Please check back later or contact an administrator to add products.</p>
          </div>
        )}
      </section>
    </div>
  );
}
