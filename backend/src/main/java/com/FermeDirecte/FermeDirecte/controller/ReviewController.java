package com.FermeDirecte.FermeDirecte.controller;

import com.FermeDirecte.FermeDirecte.dto.review.ReviewRequest;
import com.FermeDirecte.FermeDirecte.dto.review.ReviewResponse;
import com.FermeDirecte.FermeDirecte.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    // ✅ POST /api/reviews — Poster un avis (CUSTOMER, achat vérifié)
    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ReviewResponse> posterAvis(
            @Valid @RequestBody ReviewRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reviewService.poster(request, userDetails.getUsername()));
    }

    // ✅ GET /api/reviews/product/{productId} — Avis d'un produit (public)
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ReviewResponse>> getAvisParProduit(
            @PathVariable Long productId) {

        return ResponseEntity.ok(reviewService.getParProduit(productId));
    }

    // ✅ PUT /api/reviews/{id}/approve — Approuver un avis (ADMIN)
    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ReviewResponse> approuverAvis(@PathVariable Long id) {
        return ResponseEntity.ok(reviewService.approuver(id));
    }
}
