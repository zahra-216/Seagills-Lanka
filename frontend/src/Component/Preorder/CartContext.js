import { createContext, useState, useContext, useEffect } from "react";

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(
    localStorage.getItem("cartItems")
      ? JSON.parse(localStorage.getItem("cartItems"))
      : []
  );

  const getCartUniqueItemsCount = () => {
    return cartItems.length;
  };

  // Enforce single category constraint
  const addToCart = (product, quantity = 1) => {
    // Normalize incoming category for comparison
    const incomingCategory =
      product.category?.toLowerCase().trim().replace(/\s+/g, "") || null;

    if (incomingCategory) {
      // 1. Check if the cart is NOT empty
      if (cartItems.length > 0) {
        // 2. Get the category of the first item (which sets the cart standard)
        const currentCartItemCategory = cartItems[0].category;
        const normalizedCartCategory = currentCartItemCategory
          ?.toLowerCase()
          .trim()
          .replace(/\s+/g, "");

        // 3. Compare the normalized categories
        if (
          normalizedCartCategory &&
          normalizedCartCategory !== incomingCategory
        ) {
          // Alert the user and reject the addition
          alert(
            `A preorder can only contain products from one category. The current cart contains items from '${currentCartItemCategory}'. Please clear your cart or create a separate preorder for the '${product.category}' category.`
          );
          return false; // Stop execution
        }
      }
    }

    // Normal add to cart logic (runs if the category check passes or is skipped)
    const existingItem = cartItems.find((item) => item.id === product.id);

    if (existingItem) {
      setCartItems(
        cartItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      );
    } else {
      // Ensure the category is saved with the cart item for subsequent checks
      setCartItems([...cartItems, { ...product, quantity }]);
    }

    return true; // Item successfully added or quantity updated
  };

  const removeFromCart = (productId) => {
    setCartItems(cartItems.filter((item) => item.id !== productId));
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
    } else {
      setCartItems(
        cartItems.map((item) =>
          item.id === productId ? { ...item, quantity: newQuantity } : item
        )
      );
    }
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      const price = parseFloat(item.price.replace("Rs.", ""));
      return total + price * item.quantity;
    }, 0);
  };

  const getCartItemsCount = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  // Save to localStorage whenever cartItems change
  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
  }, [cartItems]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getCartTotal,
        getCartItemsCount,
        getCartUniqueItemsCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
