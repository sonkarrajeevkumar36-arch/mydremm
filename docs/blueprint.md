# **App Name**: ZypMart

## Core Features:

- User Authentication: Firebase Authentication for secure user login, signup, and persistent sessions with role-based access control (admin/customer).
- Product Display: Display all grocery products from Firestore, including image, name, price, and stock. Disable 'Add to Cart' for out-of-stock items.
- Cart Management: Add, increase/decrease quantity, and remove items from the cart. Store cart data in Firestore per user with auto price calculation and checkout.
- Order Processing: Create new orders on checkout, reduce product stock, store order details (user ID, products, quantity, total price, order status, timestamp) in Firestore. Allow customers to view their orders.
- Admin Panel: Admin-only access to add, update, delete products, view all orders, change order status, and see total users count.

## Style Guidelines:

- Primary color: A vibrant, saturated red (#E63946) evokes feelings of energy and excitement, reflecting the bustling environment of a marketplace.
- Background color: A very light tint of the primary, almost white (#F1FAEE), to provide a clean and spacious feel that does not distract from the products.
- Accent color: A soft violet (#A8DADC), analogous to the primary color, provides a calming yet distinctive contrast.
- Body and headline font: 'Inter' (sans-serif) for a modern, neutral look.
- Use clean, minimalist icons to represent product categories and actions.
- Employ a responsive, mobile-first design with a clear, intuitive grid structure.
- Subtle transitions and animations to enhance user interaction, such as cart updates and product additions.