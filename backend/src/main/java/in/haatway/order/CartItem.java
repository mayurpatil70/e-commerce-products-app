package in.haatway.order;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record CartItem(
        @NotNull(message = "A cart item is not valid.") Long variantId,
        @NotNull(message = "Choose a quantity.") @Min(value = 1, message = "Quantity must be at least 1.")
        @Max(value = 10, message = "You can buy up to 10 of one item.") Integer qty) {
}
