package com.library.book.client;

import com.library.book.dto.NotificationRequest;
import com.library.book.dto.UserNotificationStats;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "notification-service", url = "${notification.service.url}")
public interface NotificationClient {

    /** Scénario SYNC 1 & 3 : envoi direct de notification */
    @PostMapping("/api/notifications/sync")
    void sendSyncNotification(@RequestBody NotificationRequest request);

    /** Scénario SYNC 2 : vérification du profil utilisateur avant emprunt */
    @GetMapping("/api/notifications/user/{userId}/stats")
    UserNotificationStats getUserStats(@PathVariable("userId") String userId);
}
