import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { user, isAuthenticated, updateCart } = useAuth();

  const normalizeCartItem = (item) => {
    const menuItem = item.item || item.menuItem;

    if (typeof menuItem === "string") {
      return {
        item: {
          _id: menuItem,
          name: "Loading...",
          price: item.price || 0,
          image: item.image,
          description: item.description,
          isVeg: item.isVeg,
          customizations: item.customizations,
          preparationTime: item.preparationTime,
        },
        quantity: item.quantity || 1,
        customizations: item.customizations || {},
        price: item.price || 0,
        _original: item,
      };
    }

    return {
      item: {
        _id: menuItem?._id || menuItem,
        name: menuItem?.name || "Unknown Item",
        price: menuItem?.price || item.price || 0,
        image: menuItem?.image,
        description: menuItem?.description,
        isVeg: menuItem?.isVeg,
        customizations: menuItem?.customizations,
        preparationTime: menuItem?.preparationTime,
      },
      quantity: item.quantity || 1,
      customizations: item.customizations || {},
      price: item.price || menuItem?.price || 0,
    };
  };

  const areItemsEqual = (item1, item2) => {
    const norm1 = normalizeCartItem(item1);
    const norm2 = normalizeCartItem(item2);

    return (
      norm1.item._id === norm2.item._id &&
      JSON.stringify(norm1.customizations || {}) ===
        JSON.stringify(norm2.customizations || {})
    );
  };

  const mergeCarts = (guestCart, userCart) => {
    const merged = [...userCart];

    guestCart.forEach((guestItem) => {
      const normalizedGuestItem = normalizeCartItem(guestItem);
      const existingIndex = merged.findIndex((userItem) =>
        areItemsEqual(userItem, normalizedGuestItem)
      );

      if (existingIndex >= 0) {
        merged[existingIndex].quantity += normalizedGuestItem.quantity;
      } else {
        merged.push(normalizedGuestItem);
      }
    });

    return merged;
  };

  const populateCartItems = useCallback(async (items) => {
    try {
      if (
        items.length > 0 &&
        items[0].item.name &&
        items[0].item.name !== "Loading..."
      ) {
        return items;
      }

      const itemIds = items.map((item) => item.item._id).filter((id) => id);

      if (itemIds.length === 0) return items;

      const response = await fetch(
        "https://qr-based-canteen-1.onrender.com/api/menu"
      );
      const menuItems = await response.json();

      return items.map((cartItem) => {
        const menuItem = menuItems.find((mi) => mi._id === cartItem.item._id);
        if (menuItem) {
          return {
            ...cartItem,
            item: {
              ...cartItem.item,
              name: menuItem.name,
              price: menuItem.price,
              image: menuItem.image,
              description: menuItem.description,
              isVeg: menuItem.isVeg,
              customizations: menuItem.customizations,
              preparationTime: menuItem.preparationTime,
            },
            price: menuItem.price,
          };
        }
        return cartItem;
      });
    } catch (error) {
      console.error("Error populating cart items:", error);
      return items;
    }
  }, []);

  useEffect(() => {
    const loadGuestCart = () => {
      try {
        const savedCart = localStorage.getItem("guestCart");
        if (savedCart) {
          const parsedCart = JSON.parse(savedCart);
          console.log("🛒 Loaded guest cart:", parsedCart);

          const validCart = parsedCart
            .filter((item) => item && (item.item || item.menuItem))
            .map(normalizeCartItem);

          setCartItems(validCart);
        }
      } catch (error) {
        console.error("Error loading guest cart:", error);
        setCartItems([]);
      }
    };

    if (!isAuthenticated) {
      loadGuestCart();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const handleUserLogin = async () => {
      if (isAuthenticated && user) {
        setIsLoading(true);
        console.log("🔐 User logged in - Merging carts");

        try {
          const guestCart = JSON.parse(
            localStorage.getItem("guestCart") || "[]"
          );
          const normalizedGuestCart = guestCart.map(normalizeCartItem);

          const userCart = (user.cart || []).map(normalizeCartItem);
          console.log("📦 Raw user cart from database:", user.cart);
          console.log("📦 Normalized user cart:", userCart);

          let mergedCart;
          if (normalizedGuestCart.length > 0) {
            mergedCart = mergeCarts(normalizedGuestCart, userCart);
            console.log("🔄 Merged cart:", mergedCart);
          } else {
            mergedCart = userCart;
          }

          const populatedCart = await populateCartItems(mergedCart);
          console.log("🎯 Populated cart:", populatedCart);

          await updateCart(populatedCart);
          setCartItems(populatedCart);

          localStorage.removeItem("guestCart");
          console.log("✅ Carts merged successfully");
        } catch (error) {
          console.error("❌ Error merging carts:", error);
          try {
            const userCart = (user.cart || []).map(normalizeCartItem);
            const populatedCart = await populateCartItems(userCart);
            setCartItems(populatedCart);
          } catch (fallbackError) {
            console.error("❌ Fallback also failed:", fallbackError);
            setCartItems((user.cart || []).map(normalizeCartItem));
          }
        } finally {
          setIsLoading(false);
        }
      }
    };

    if (isAuthenticated) {
      handleUserLogin();
    }
  }, [isAuthenticated, user?._id, populateCartItems]);

  useEffect(() => {
    if (!isAuthenticated) {
      console.log("🚪 User logged out - Switching to guest cart");
      const loadGuestCart = () => {
        try {
          const savedCart = localStorage.getItem("guestCart");
          if (savedCart) {
            const parsedCart = JSON.parse(savedCart);
            const normalizedCart = parsedCart.map(normalizeCartItem);
            setCartItems(normalizedCart);
          } else {
            setCartItems([]);
          }
        } catch (error) {
          console.error("Error loading guest cart after logout:", error);
          setCartItems([]);
        }
      };

      loadGuestCart();
    }
  }, [isAuthenticated]);

  const saveCartToServer = useCallback(
    async (items) => {
      try {
        const serverCart = items.map((item) => ({
          item: item.item._id,
          quantity: item.quantity,
          customizations: item.customizations,
          price: item.price,
        }));

        console.log("💾 Saving to server:", serverCart);
        await updateCart(serverCart);
      } catch (error) {
        console.error("❌ Failed to save cart to database:", error);
        throw error;
      }
    },
    [updateCart]
  );

  useEffect(() => {
    if (cartItems.length === 0) {
      if (isAuthenticated) {
        saveCartToServer([]);
      } else {
        localStorage.removeItem("guestCart");
      }
      return;
    }

    const saveCart = async () => {
      if (isAuthenticated) {
        console.log("💾 Saving cart to server:", cartItems);
        try {
          await saveCartToServer(cartItems);
        } catch (error) {
          console.error("❌ Failed to save cart to database:", error);
        }
      } else {
        console.log("💾 Saving to guest cart (localStorage):", cartItems);
        localStorage.setItem("guestCart", JSON.stringify(cartItems));
      }
    };

    const timeoutId = setTimeout(saveCart, 500);
    return () => clearTimeout(timeoutId);
  }, [cartItems, isAuthenticated, saveCartToServer]);

  const addToCart = async (item, quantity = 1, customizations = {}) => {
    setIsLoading(true);

    try {
      setCartItems((prev) => {
        const normalizedNewItem = {
          item: {
            _id: item._id,
            name: item.name,
            price: item.price,
            image: item.image,
            description: item.description,
            isVeg: item.isVeg,
            customizations: item.customizations,
            preparationTime: item.preparationTime,
          },
          quantity,
          customizations: customizations || {},
          price: calculateItemPrice(item, customizations),
        };

        const existingIndex = prev.findIndex((cartItem) =>
          areItemsEqual(cartItem, normalizedNewItem)
        );

        let newCart;
        if (existingIndex >= 0) {
          newCart = [...prev];
          newCart[existingIndex] = {
            ...newCart[existingIndex],
            quantity: newCart[existingIndex].quantity + quantity,
          };
        } else {
          newCart = [...prev, normalizedNewItem];
        }

        console.log("➕ Cart after add:", newCart);
        return newCart;
      });
    } catch (error) {
      console.error("Error adding to cart:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const removeFromCart = async (itemId, customizations = {}) => {
    setIsLoading(true);

    try {
      setCartItems((prev) =>
        prev.filter(
          (item) =>
            !(
              item.item._id === itemId &&
              JSON.stringify(item.customizations || {}) ===
                JSON.stringify(customizations || {})
            )
        )
      );
    } catch (error) {
      console.error("Error removing from cart:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateQuantity = async (itemId, customizations, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId, customizations);
      return;
    }

    setIsLoading(true);

    try {
      setCartItems((prev) =>
        prev.map((item) =>
          item.item._id === itemId &&
          JSON.stringify(item.customizations || {}) ===
            JSON.stringify(customizations || {})
            ? { ...item, quantity: newQuantity }
            : item
        )
      );
    } catch (error) {
      console.error("Error updating quantity:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearCart = async () => {
    setIsLoading(true);

    try {
      setCartItems([]);

      if (isAuthenticated) {
        await saveCartToServer([]);
      } else {
        localStorage.removeItem("guestCart");
      }

      console.log("🗑️ Cart cleared");
    } catch (error) {
      console.error("Error clearing cart:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateItemPrice = (item, customizations = {}) => {
    let price = item.price;

    if (customizations && item.customizations) {
      for (const [customType, customValue] of Object.entries(customizations)) {
        const customization = item.customizations.find(
          (c) => c.name === customType
        );
        if (customization) {
          const option = customization.options.find(
            (o) => o.name === customValue
          );
          if (option) {
            price += option.price;
          }
        }
      }
    }

    return price;
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      return total + item.price * item.quantity;
    }, 0);
  };

  const getCartItemsCount = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const getCartSummary = () => {
    return {
      items: cartItems,
      total: getCartTotal(),
      count: getCartItemsCount(),
      tax: getCartTotal() * 0.05,
      grandTotal: getCartTotal() * 1.05,
    };
  };

  const value = {
    cartItems,
    isLoading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartItemsCount,
    getCartSummary,
    calculateItemPrice,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
