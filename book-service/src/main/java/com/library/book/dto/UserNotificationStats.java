package com.library.book.dto;

public record UserNotificationStats(
        String userId,
        long count
) {}
