package com.library.book.dto;

public record NotificationRequest(
        String type,
        String message,
        String userId,
        Long bookId
) {}
