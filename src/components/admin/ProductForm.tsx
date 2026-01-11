"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { addProductAction, updateProductAction } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import type { Product } from "@/lib/types";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  price: z.coerce.number().min(0.01, "Price must be greater than 0"),
  stock: z.coerce.number().int().min(0, "Stock can't be negative"),
  image: z.string().min(1, "Image is required"),
});

interface ProductFormProps {
  product?: Product;
  onFinished: () => void;
}

export function ProductForm({ product, onFinished }: ProductFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const isEditing = !!product;

  const form = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name || "",
      price: product?.price || 0,
      stock: product?.stock || 0,
      image: product?.image || "",
    },
  });

  const onSubmit = async (values: z.infer<typeof productSchema>) => {
    setLoading(true);
    try {
      const result = isEditing
        ? await updateProductAction(product.id, values)
        : await addProductAction(values);

      if (result.error) throw new Error(result.error);
      
      toast({
        title: `Product ${isEditing ? 'updated' : 'added'}`,
        description: `${values.name} has been successfully ${isEditing ? 'updated' : 'added'}.`,
      });
      onFinished();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{isEditing ? "Edit Product" : "Add New Product"}</DialogTitle>
      </DialogHeader>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label htmlFor="name">Product Name</Label>
          <Input id="name" {...form.register("name")} disabled={loading} />
          {form.formState.errors.name && <p className="text-xs text-destructive mt-1">{form.formState.errors.name.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="price">Price</Label>
            <Input id="price" type="number" step="0.01" {...form.register("price")} disabled={loading} />
            {form.formState.errors.price && <p className="text-xs text-destructive mt-1">{form.formState.errors.price.message}</p>}
          </div>
          <div>
            <Label htmlFor="stock">Stock</Label>
            <Input id="stock" type="number" {...form.register("stock")} disabled={loading} />
            {form.formState.errors.stock && <p className="text-xs text-destructive mt-1">{form.formState.errors.stock.message}</p>}
          </div>
        </div>
        <div>
          <Label htmlFor="image">Image</Label>
            <Select onValueChange={(value) => form.setValue('image', value)} defaultValue={product?.image} disabled={loading}>
                <SelectTrigger id="image">
                    <SelectValue placeholder="Select an image" />
                </SelectTrigger>
                <SelectContent>
                    {PlaceHolderImages.map(img => (
                        <SelectItem key={img.id} value={img.id}>{img.id.charAt(0).toUpperCase() + img.id.slice(1)}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
          {form.formState.errors.image && <p className="text-xs text-destructive mt-1">{form.formState.errors.image.message}</p>}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline" disabled={loading}>Cancel</Button>
          </DialogClose>
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? "Save Changes" : "Add Product"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
