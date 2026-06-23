package com.library.book.controller;

import com.library.book.model.Book;
import com.library.book.service.BookService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import org.springframework.security.core.Authentication;

@RestController
@RequestMapping("/api/books")
public class BookController {

    private final BookService bookService;

    public BookController(BookService bookService) {
        this.bookService = bookService;
    }

    @GetMapping
    public List<Book> getAll() {
        return bookService.findAll();
    }

    @GetMapping("/{id}")
    public Book getById(@PathVariable Long id) {
        return bookService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public Book create(@Valid @RequestBody Book book, Authentication authentication) {
        // admin creates -> use async (RabbitMQ) only
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (isAdmin) {
            return bookService.createAsync(book);
        }
        return bookService.create(book);
    }

    @PostMapping("/{id}/borrow")
    @PreAuthorize("hasRole('USER')")
    public Book borrow(@PathVariable Long id, @RequestBody Map<String, String> body, Authentication authentication) {
        String userId = body.getOrDefault("userId", "anonymous");
        return bookService.borrowSync(id, userId);
    }

    @PostMapping("/{id}/return")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public Book returnBook(@PathVariable Long id, Authentication authentication) {
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (isAdmin) {
            return bookService.returnAsync(id);
        }
        return bookService.returnSync(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id, Authentication authentication) {
        // admin delete -> async only
        bookService.deleteAsync(id);
    }

    @PatchMapping("/{id}/availability")
    @PreAuthorize("hasRole('ADMIN')")
    public Book setAvailability(@PathVariable Long id, @RequestBody Map<String, Boolean> body, Authentication authentication) {
        boolean available = body.getOrDefault("available", true);
        // admin action -> use async only
        return bookService.setAvailabilityAsync(id, available);
    }
}
