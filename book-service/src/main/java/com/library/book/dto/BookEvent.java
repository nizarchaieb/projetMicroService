package com.library.book.dto;

public record BookEvent(
        String eventType,
        Long bookId,
        String title,
        String userId,
        String message
) {}
