import { createContext, useContext, useState } from "react";

const CartContext = createContext();

export const CartProvider = ({ children }) => {

    const [cart, setCart] = useState([]);

    const [addedItem, setAddedItem] = useState(null);

    // =========================
    // SELECTED CART ITEMS
    // =========================

    const [selectedItems, setSelectedItems] = useState([]);


    // =========================
    // ITEM UNIQUE KEY
    // =========================

    const getItemKey = (
        id,
        selectedSize,
        selectedColor
    ) => {
        return `${id}-${selectedSize}-${selectedColor}`;
    };


    // =========================
    // ADD TO CART
    // =========================

    const addToCart = (
        product,
        selectedSize,
        selectedColor,
        selectedQuantity
    ) => {

        const itemKey = getItemKey(
            product.id,
            selectedSize,
            selectedColor
        );


        // =========================
        // UPDATE CART
        // =========================

        setCart((prevCart) => {

            // Check same product + same size + same color
            const existingProduct = prevCart.find(
                (item) =>
                    item.id === product.id &&
                    item.selectedSize === selectedSize &&
                    item.selectedColor === selectedColor
            );


            // =========================
            // IF ALREADY EXISTS
            // =========================

            if (existingProduct) {

                return prevCart.map((item) =>
                    item.id === product.id &&
                    item.selectedSize === selectedSize &&
                    item.selectedColor === selectedColor
                        ? {
                            ...item,
                            quantity:
                                item.quantity + selectedQuantity
                        }
                        : item
                );
            }


            // =========================
            // NEW CART ITEM
            // =========================

            return [
                
                {
                    ...product,
                    selectedSize,
                    selectedColor,
                    quantity: selectedQuantity
                },
                ...prevCart
            ];
        });


        // =========================
        // SELECT ITEM BY DEFAULT
        // =========================

        setSelectedItems((prevSelected) => {

            if (prevSelected.includes(itemKey)) {
                return prevSelected;
            }

            return [
                ...prevSelected,
                itemKey
            ];
        });


        // =========================
        // CART TOAST
        // =========================

        setAddedItem({
            ...product,
            selectedSize,
            selectedColor,
            quantity: selectedQuantity
        });


        setTimeout(() => {
            setAddedItem(null);
        }, 3000);
    };


    // =========================
    // INCREASE QUANTITY
    // =========================

    const increaseQuantity = (
        id,
        selectedSize,
        selectedColor
    ) => {

        setCart((prevCart) =>
            prevCart.map((item) =>
                item.id === id &&
                item.selectedSize === selectedSize &&
                item.selectedColor === selectedColor
                    ? {
                        ...item,
                        quantity:
                         item.quantity<5
                         ?item.quantity + 1
                           :5
                    }
                    : item
            )
        );
    };


    // =========================
    // DECREASE QUANTITY
    // =========================

    const decreaseQuantity = (
        id,
        selectedSize,
        selectedColor
    ) => {

        setCart((prevCart) => {

            const updatedCart = prevCart
                .map((item) =>
                    item.id === id &&
                    item.selectedSize === selectedSize &&
                    item.selectedColor === selectedColor
                        ? {
                            ...item,
                            quantity: item.quantity - 1
                        }
                        : item
                )
                .filter((item) => item.quantity > 0);


            // =========================
            // CHECK IF ITEM STILL EXISTS
            // =========================

            const stillExists = updatedCart.some(
                (item) =>
                    item.id === id &&
                    item.selectedSize === selectedSize &&
                    item.selectedColor === selectedColor
            );


            // =========================
            // CLEAN REMOVED SELECTION
            // =========================

            if (!stillExists) {

                const itemKey = getItemKey(
                    id,
                    selectedSize,
                    selectedColor
                );

                setSelectedItems((prevSelected) =>
                    prevSelected.filter(
                        (key) => key !== itemKey
                    )
                );
            }


            return updatedCart;
        });
    };


    // =========================
    // REMOVE FROM CART
    // =========================

    const removeFromCart = (
        id,
        selectedSize,
        selectedColor
    ) => {

        // Remove item from cart
        setCart((prevCart) =>
            prevCart.filter(
                (item) =>
                    !(
                        item.id === id &&
                        item.selectedSize === selectedSize &&
                        item.selectedColor === selectedColor
                    )
            )
        );


        // =========================
        // REMOVE FROM SELECTION
        // =========================

        const itemKey = getItemKey(
            id,
            selectedSize,
            selectedColor
        );


        setSelectedItems((prevSelected) =>
            prevSelected.filter(
                (key) => key !== itemKey
            )
        );
    };


    // =========================
    // SELECT / UNSELECT ITEM
    // =========================

    const toggleItemSelection = (
        id,
        selectedSize,
        selectedColor
    ) => {

        const itemKey = getItemKey(
            id,
            selectedSize,
            selectedColor
        );


        setSelectedItems((prevSelected) => {

            // If already selected → unselect
            if (prevSelected.includes(itemKey)) {

                return prevSelected.filter(
                    (key) => key !== itemKey
                );
            }


            // If not selected → select
            return [
                ...prevSelected,
                itemKey
            ];
        });
    };


    // =========================
    // SELECT ALL ITEMS
    // =========================

    const selectAllItems = () => {

        const allKeys = cart.map((item) =>
            getItemKey(
                item.id,
                item.selectedSize,
                item.selectedColor
            )
        );


        setSelectedItems(allKeys);
    };


    // =========================
    // UNSELECT ALL ITEMS
    // =========================

    const clearAllSelections = () => {

        setSelectedItems([]);
    };


    // =========================
    // PROVIDER
    // =========================

    return (
        <CartContext.Provider
            value={{

                // CART
                cart,

                // ADD
                addToCart,

                // QUANTITY
                increaseQuantity,
                decreaseQuantity,

                // REMOVE
                removeFromCart,

                // TOAST
                addedItem,
                setAddedItem,

                // SELECTION
                selectedItems,
                toggleItemSelection,
                selectAllItems,
                clearAllSelections

            }}
        >
            {children}
        </CartContext.Provider>
    );
};


// =========================
// CUSTOM HOOK
// =========================

export const userCart = () => {
    return useContext(CartContext);
};