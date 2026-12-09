// src/main/java/com/FermeDirecte/FermeDirecte/dto/review/ReviewRequest.java
package com.FermeDirecte.FermeDirecte.dto.review;

import jakarta.validation.constraints.*;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ReviewRequest {

    @NotNull
    private Long produitId;

    @NotNull(message = "La note est obligatoire")
    @Min(value = 1, message = "La note doit être comprise entre 1 et 5")
    @Max(value = 5, message = "La note doit être comprise entre 1 et 5")
    private Integer note;

    private String commentaire;
}
