// src/main/java/com/FermeDirecte/FermeDirecte/controller/CategoryController.java
package com.FermeDirecte.FermeDirecte.controller;

import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import com.FermeDirecte.FermeDirecte.dto.category.CategoryRequest;
import com.FermeDirecte.FermeDirecte.dto.category.CategoryResponse;
import com.FermeDirecte.FermeDirecte.service.CategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Catégories", description = "Catégories utilisées pour filtrer le catalogue (FD-8)")
@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    /** GET arbre catégories (root + children) */
    @Operation(summary = "Lister les catégories")
    @GetMapping
    public ResponseEntity<List<CategoryResponse>> getAllCategories() {
        return ResponseEntity.ok(categoryService.getArbre());
    }

    /** GET /api/categories/{id} */
    @Operation(summary = "Consulter une catégorie")
    @GetMapping("/{id}")
    public ResponseEntity<CategoryResponse> getCategory(@PathVariable Long id) {
        return ResponseEntity.ok(categoryService.getArbre()
                .stream()
                .filter(c -> c.getId().equals(id))
                .findFirst()
                .orElseThrow());
    }

    /** POST - Admin only */
    @Operation(summary = "Créer une catégorie (ADMIN)")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CategoryResponse> createCategory(
            @Valid @RequestBody CategoryRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(categoryService.creer(request));
    }

    /** PUT - Admin only */
    @Operation(summary = "Modifier une catégorie (ADMIN)")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CategoryResponse> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request) {

        return ResponseEntity.ok(categoryService.modifier(id, request));
    }

    /** DELETE - Admin only */
    @Operation(summary = "Supprimer une catégorie (ADMIN)")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {

        categoryService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}