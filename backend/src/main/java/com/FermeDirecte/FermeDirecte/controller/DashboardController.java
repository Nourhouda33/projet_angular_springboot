package com.FermeDirecte.FermeDirecte.controller;

import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import com.FermeDirecte.FermeDirecte.dto.dashboard.AdminDashboardResponse;
import com.FermeDirecte.FermeDirecte.dto.dashboard.SellerDashboardResponse;
import com.FermeDirecte.FermeDirecte.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Tableau de bord", description = "Indicateurs administrateur et vendeur (FD-16)")
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    /** GET /api/dashboard/admin — Admin overview stats */
    @Operation(summary = "Tableau de bord administrateur : utilisateurs, commandes, chiffre d’affaires, top produits")
    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminDashboardResponse> getAdminDashboard() {
        return ResponseEntity.ok(dashboardService.getAdminDashboard());
    }

    /** GET /api/dashboard/seller — Seller-specific stats */
    @Operation(summary = "Tableau de bord vendeur : ventes et produits en stock faible (< 10)")
    @GetMapping("/seller")
    @PreAuthorize("hasAnyRole('SELLER','ADMIN')")
    public ResponseEntity<SellerDashboardResponse> getSellerDashboard(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(dashboardService.getSellerDashboard(userDetails.getUsername()));
    }
}
