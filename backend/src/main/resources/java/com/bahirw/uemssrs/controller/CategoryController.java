package com.bahirw.uemssrs.controller;

import com.bahirw.uemssrs.dto.CategoryDto;
import com.bahirw.uemssrs.repository.CategoryRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/categories")
public class CategoryController {

    private final CategoryRepository categoryRepository;

    public CategoryController(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @GetMapping
    public ResponseEntity<List<CategoryDto>> getActiveCategories() {
        List<CategoryDto> categories = categoryRepository.findByActiveTrue()
                .stream()
                .map(c -> new CategoryDto(c.getId(), c.getCode(), c.getLabel(), c.getDescription()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(categories);
    }
}
