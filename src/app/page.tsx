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

const heroImage = PlaceHolderImages.find(p => p.id === 'vegetables');

export default async function Home() {
  const products = await getProducts();

  return (
    <div className="flex-1">
      <section className="relative w-full h-56 flex items-center justify-center text-center p-4 bg-gray-900">
        {heroImage && (
           <Image
            src={heroImage.imageUrl}
            alt={heroImage.description}
            data-ai-hint={heroImage.imageHint}
            fill
            className="object-cover opacity-30"
            priority
          />
        )}
        <div className="relative z-10 flex flex-col items-center w-full">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            <span className="text-primary">ZYPSO</span> mart
          </h1>
          <p className="mt-2 text-sm text-primary-foreground/80 max-w-xs">
            Freshness delivered from farm to your doorstep
          </p>
           <div className="mt-6 w-full max-w-sm">
             <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search for products..."
                className="w-full rounded-full bg-card/90 py-3 pl-12 pr-4 text-base h-12"
              />
            </div>
           </div>
        </div>
      </section>

      <section className="p-4">
        <div className="mb-4">
          <div className="flex space-x-2 overflow-x-auto pb-2 -mx-4 px-4">
            <Button variant="default" className="rounded-full flex-shrink-0 shadow-md">All Items</Button>
            <Button variant="outline" className="rounded-full flex-shrink-0 bg-card">Vegetables</Button>
            <Button variant="outline" className="rounded-full flex-shrink-0 bg-card">Fruits</Button>
            <Button variant="outline" className="rounded-full flex-shrink-0 bg-card">Dairy</Button>
            <Button variant="outline" className="rounded-full flex-shrink-0 bg-card">Meat</Button>
          </div>
        </div>

        {products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
          <div className="text-center py-16 border-2 border-dashed rounded-lg mt-8">
            <p className="text-muted-foreground">No products available.</p>
            <p className="text-sm text-muted-foreground mt-1">Admin needs to add products.</p>
          </div>
        )}
      </section>
    </div>
  );
}
