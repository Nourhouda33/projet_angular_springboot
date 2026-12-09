package com.FermeDirecte.FermeDirecte.controller;

import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import com.FermeDirecte.FermeDirecte.dto.order.OrderRequest;
import com.FermeDirecte.FermeDirecte.dto.order.OrderResponse;
import com.FermeDirecte.FermeDirecte.enums.OrderStatus;
import com.FermeDirecte.FermeDirecte.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Commandes", description = "Commande, stock, paiement à la livraison et suivi (FD-10, FD-11, FD-12)")
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class OrderController {

    private final OrderService orderService;

    // ✅ PASSER COMMANDE
    @Operation(summary = "Passer une commande : vérifie et décrémente le stock")
    @PostMapping
    public ResponseEntity<OrderResponse> placeOrder(
            @Valid @RequestBody OrderRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.passerCommande(request, userDetails.getUsername()));
    }

    // ✅ MES COMMANDES — route principale du sujet
    @Operation(summary = "Historique de mes commandes")
    @GetMapping("/my")
    public ResponseEntity<List<OrderResponse>> getMyOrdersAlias(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(
                orderService.mesCommandes(userDetails.getUsername())
        );
    }

    // ✅ MES COMMANDES — route alternative (compatibilité frontend)
    @Operation(summary = "Historique de mes commandes (route alternative)")
    @GetMapping("/my-orders")
    public ResponseEntity<List<OrderResponse>> getMyOrders(
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                orderService.mesCommandes(userDetails.getUsername())
        );
    }

    // ✅ COMMANDES DU VENDEUR
    @Operation(summary = "Commandes reçues par le vendeur")
    @GetMapping("/seller-orders")
    @PreAuthorize("hasRole('SELLER')")
    public ResponseEntity<List<OrderResponse>> getSellerOrders(
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                orderService.commandesVendeur(userDetails.getUsername())
        );
    }

    // ✅ TOUTES LES COMMANDES (ADMIN)
    @Operation(summary = "Toutes les commandes (ADMIN)")
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<OrderResponse>> getAllOrders() {
        return ResponseEntity.ok(orderService.toutesCommandes());
    }

    // ✅ GET BY ID
    @Operation(summary = "Consulter une commande")
    @GetMapping("/{id}")
    public ResponseEntity<OrderResponse> getOrder(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                orderService.getById(id, userDetails.getUsername())
        );
    }

    // ✅ UPDATE STATUS (ADMIN et SELLER)
    @Operation(summary = "Changer le statut : paiement PAID à la livraison, REFUNDED si annulée après paiement")
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'SELLER')")
    public ResponseEntity<OrderResponse> updateStatus(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, String> body,
            @AuthenticationPrincipal UserDetails userDetails) {

        String statutStr = body.get("statut");
        OrderStatus statut = OrderStatus.valueOf(statutStr);

        return ResponseEntity.ok(
                orderService.mettreAJourStatut(id, statut, userDetails.getUsername())
        );
    }

    // ✅ MODIFIER ADRESSE DE LIVRAISON (ADMIN)
    @Operation(summary = "Modifier l’adresse de livraison (ADMIN)")
    @PutMapping("/{id}/address")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<OrderResponse> updateAddress(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, String> body) {
        return ResponseEntity.ok(orderService.mettreAJourAdresse(id, body));
    }

    // ✅ ANNULER — PUT (conforme sujet ShopFlow)
    @Operation(summary = "Annuler une commande (stock restitué)")
    @PutMapping("/{id}/cancel")
    public ResponseEntity<OrderResponse> cancelOrderPut(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(
                orderService.annuler(id, userDetails.getUsername())
        );
    }

    // ✅ ANNULER — POST (compatibilité frontend existant)
    @Operation(summary = "Annuler une commande (variante POST)")
    @PostMapping("/{id}/cancel")
    public ResponseEntity<OrderResponse> cancelOrder(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                orderService.annuler(id, userDetails.getUsername())
        );
    }
}