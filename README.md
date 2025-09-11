# Shopify Hydrogen Store

A complete e-commerce store built with Shopify Hydrogen, React, and TypeScript. This application provides a full-featured shopping experience with product browsing, search, filtering, and native Shopify checkout integration.

## Features

### 🛍️ Core E-commerce Functionality
- **Product Catalog**: Browse all products with infinite scroll loading
- **Product Search**: Real-time search with Shopify's GraphQL API
- **Product Filtering**: Filter by price, availability, tags, and sort options
- **Product Details**: Comprehensive product pages with variant selection
- **Shopping Cart**: Persistent cart with add/remove/update functionality
- **Checkout Integration**: Native Shopify checkout flow

### 🎨 Modern Design & UX
- **Responsive Design**: Optimized for mobile, tablet, and desktop
- **Loading States**: Skeleton loading and smooth transitions
- **Error Handling**: Graceful error handling throughout the app
- **Accessibility**: WCAG compliant components
- **Performance**: Optimized images and lazy loading

### 🔧 Technical Features
- **TypeScript**: Full type safety throughout the application
- **State Management**: Zustand for cart state with persistence
- **GraphQL Integration**: Direct integration with Shopify Storefront API
- **Modern React**: Hooks, context, and functional components
- **Tailwind CSS**: Utility-first styling with custom design system

## Setup Instructions

### 1. Shopify Store Setup

1. **Create a Shopify Store** (if you don't have one):
   - Go to [shopify.com](https://shopify.com) and create a new store
   - Complete the initial setup and add some products

2. **Create a Storefront Access Token**:
   - In your Shopify admin, go to **Apps and sales channels**
   - Click **Develop apps**
   - Click **Create an app**
   - Name your app (e.g., "My Store Frontend")
   - Click **Configure Storefront API scopes**
   - Enable the following scopes:
     - `unauthenticated_read_product_listings`
     - `unauthenticated_read_product_inventory`
     - `unauthenticated_read_product_tags`
     - `unauthenticated_read_collection_listings`
     - `unauthenticated_write_checkouts`
     - `unauthenticated_read_checkouts`
   - Save the configuration
   - Click **Install app**
   - Copy your **Storefront access token**

### 2. Environment Configuration

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Update `.env` with your Shopify credentials:
   ```env
   VITE_SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
   VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN=your_storefront_access_token
   ```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start Development Server

```bash
npm run dev
```

Your store will be available at `http://localhost:5173`

## Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── Cart/            # Shopping cart components
│   ├── Layout/          # Header, Footer, Navigation
│   ├── Product/         # Product display components
│   └── Filters/         # Search and filter components
├── hooks/               # Custom React hooks
├── lib/                 # External service integrations
├── pages/               # Main page components
├── store/               # State management (Zustand)
├── types/               # TypeScript type definitions
├── utils/               # Utility functions
└── App.tsx             # Main application component
```

## Key Components

### Product Management
- `ProductGrid`: Responsive grid layout for product listings
- `ProductCard`: Individual product display with quick actions
- `ProductDetail`: Full product page with variant selection
- `ProductFilters`: Advanced filtering and sorting options

### Shopping Cart
- `CartDrawer`: Slide-out cart with full functionality
- Cart state management with Zustand
- Persistent cart across browser sessions
- Native Shopify checkout integration

### Search & Discovery
- Real-time product search
- Advanced filtering by price, availability, tags
- Sort options (newest, price, bestselling, etc.)
- Infinite scroll for large catalogs

## API Integration

The store uses Shopify's Storefront API v2024-01 with the following key operations:

- **Products**: Fetch product listings with pagination
- **Product Details**: Get individual product information
- **Cart Management**: Create, update, and manage shopping carts
- **Checkout**: Redirect to Shopify's native checkout

All API calls are type-safe with comprehensive TypeScript definitions.

## Customization

### Styling
- Built with Tailwind CSS for easy customization
- Custom color scheme and typography
- Responsive design patterns
- Hover states and micro-interactions

### Functionality
- Modular component architecture
- Easy to extend with new features
- Configurable through environment variables
- Hooks-based state management

## Deployment

### Build for Production
```bash
npm run build
```

The built files will be in the `dist` directory, ready for deployment to any static hosting service.

### Environment Variables for Production
Make sure to set your environment variables in your hosting platform:
- `VITE_SHOPIFY_STORE_DOMAIN`
- `VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN`

## License

MIT License - see LICENSE file for details.