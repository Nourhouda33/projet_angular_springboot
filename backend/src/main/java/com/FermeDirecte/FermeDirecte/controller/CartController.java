package com.FermeDirecte.FermeDirecte.controller;

import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import com.FermeDirecte.FermeDirecte.dto.cart.CartItemRequest;
import com.FermeDirecte.FermeDirecte.dto.cart.CartResponse;
import com.FermeDirecte.FermeDirecte.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Panier", description = "Gestion du panier client (FD-9)")
@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @Operation(summary = "Consulter son panier")
    @GetMapping
    public ResponseEntity<CartResponse> getCart(
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                cartService.getPanier(userDetails.getUsername())
        );
    }

    @Operation(summary = "Ajouter un produit au panier (contrôle du stock)")
    @PostMapping("/items")
    public ResponseEntity<CartResponse> addItem(
            @Valid @RequestBody CartItemRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                cartService.ajouterArticle(request, userDetails.getUsername())
        );
    }

    @Operation(summary = "Modifier la quantité d une ligne")
    @PutMapping("/items/{itemId}")
    public ResponseEntity<CartResponse> updateItemQty(
            @PathVariable Long itemId,
            @RequestBody CartItemRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                cartService.modifierQuantite(itemId, request.getQuantite(), userDetails.getUsername())
        );
    }

    @Operation(summary = "Retirer une ligne du panier")
    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<CartResponse> removeItem(
            @PathVariable Long itemId,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                cartService.retirerArticle(itemId, userDetails.getUsername())
        );
    }

    @Operation(summary = "Vider le panier")
    @DeleteMapping
    public ResponseEntity<Void> clearCart(
            @AuthenticationPrincipal UserDetails userDetails) {

        cartService.clearCart(userDetails.getUsername());

        return ResponseEntity.noContent().build();
    }
}