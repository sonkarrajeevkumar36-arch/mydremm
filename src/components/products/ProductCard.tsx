"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { Product } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { useCart } from "@/hooks/useCart";
import { useToast } from "@/hooks/use-toast";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Plus } from "lucide-react";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { toast } = useToast();

  const handleAddToCart = () => {
    addToCart(product);
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    });
  };
  
  const placeholder = PlaceHolderImages.find(p => p.id === product.image);
  const imageUrl = placeholder ? placeholder.imageUrl : `https://picsum.photos/seed/${product.id}/600/400`;
  const imageHint = placeholder ? placeholder.imageHint : 'grocery item';

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <CardHeader className="p-0">
        <div className="relative aspect-[3/2] w-full">
           <Image
            src={imageUrl}
            alt={product.name}
            data-ai-hint={imageHint}
            fill
            className="object-cover"
          />
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-lg font-headline">{product.name}</CardTitle>
        <CardDescription className="text-sm text-muted-foreground mt-1">
          {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
        </CardDescription>
      </CardContent>
      <CardFooter className="p-4 flex items-center justify-between">
        <p className="text-xl font-bold text-primary">{formatCurrency(product.price)}</p>
        <Button 
          onClick={handleAddToCart} 
          disabled={product.stock === 0}
          aria-label={`Add ${product.name} to cart`}
        >
          <Plus className="mr-2 h-4 w-4" /> Add
        </Button>
      </CardFooter>
    </Card>
  );
}
