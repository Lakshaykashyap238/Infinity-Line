export const calculateDiscount = (price, oldPrice) => {
    if (!oldPrice || oldPrice <= price) {
        return 0;
    }

    return Math.round(
        ((oldPrice - price) / oldPrice) * 100
    );
};