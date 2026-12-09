// src/main/java/com/FermeDirecte/FermeDirecte/dto/cart/CartItemRequest.java
package com.FermeDirecte.FermeDirecte.dto.cart;

import jakarta.validation.constraints.*;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CartItemRequest {

    @NotNull(message = "Le produit est obligatoire")
    private Long produitId;

    private Long varianteId;

    @NotNull(message = "La quantité est obligatoire")
    @Min(value = 1, message = "La quantité doit être au moins 1")
    private Integer quantite;
}
