import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Product } from "@/lib/types";
import { ProductGrid } from "@/components/products/ProductGrid";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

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
      <section className="relative w-full h-[40vh] md:h-[50vh] my-8 rounded-lg overflow-hidden flex items-center justify-center text-center p-4">
        {heroImage && (
           <Image
            src={heroImage.imageUrl}
            alt={heroImage.description}
            data-ai-hint={heroImage.imageHint}
            fill
            className="object-cover brightness-50"
            priority
          />
        )}
        <div className="relative z-10 flex flex-col items-center">
          <h1 className="text-4xl md:text-6xl font-bold font-headline text-white drop-shadow-lg">
            ZYPSO mart
          </h1>
          <p className="mt-4 text-lg md:text-xl text-primary-foreground/90 max-w-2xl">
            Freshness delivered from farm to your doorstep
          </p>
           <div className="mt-8 w-full max-w-lg">
             <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search for products..."
                className="w-full rounded-full bg-white/90 py-6 pl-12 pr-4 text-lg"
              />
            </div>
           </div>
        </div>
      </section>

      <section className="py-8">
        <div className="mb-8">
          <div className="flex space-x-2 overflow-x-auto pb-4">
            <Button variant="default" className="rounded-full flex-shrink-0">All Items</Button>
            <Button variant="outline" className="rounded-full flex-shrink-0">Vegetables</Button>
            <Button variant="outline" className="rounded-full flex-shrink-0">Fruits</Button>
             <Button variant="outline" className="rounded-full flex-shrink-0">Dairy</Button>
            <Button variant="outline" className="rounded-full flex-shrink-0">Meat</Button>
          </div>
        </div>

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
