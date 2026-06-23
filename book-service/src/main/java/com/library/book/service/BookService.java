package com.library.book.service;

import com.library.book.client.NotificationClient;
import com.library.book.dto.BookEvent;
import com.library.book.dto.NotificationRequest;
import com.library.book.messaging.RabbitMQConfig;
import com.library.book.model.Book;
import com.library.book.repository.BookRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BookService {

    private final BookRepository bookRepository;
    private final NotificationClient notificationClient;
    private final RabbitMQConfig.BookEventPublisher eventPublisher;

    @Value("${library.max-borrows-per-user:5}")
    private int maxBorrowsPerUser;

    public BookService(BookRepository bookRepository,
                       NotificationClient notificationClient,
                       RabbitMQConfig.BookEventPublisher eventPublisher) {
        this.bookRepository = bookRepository;
        this.notificationClient = notificationClient;
        this.eventPublisher = eventPublisher;
    }

    public List<Book> findAll() {
        return bookRepository.findAll();
    }

    public Book findById(Long id) {
        return bookRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Livre introuvable: " + id));
    }

    public Book create(Book book) {
        Book saved = bookRepository.save(book);
        // default create: send sync notification via Feign
        notificationClient.sendSyncNotification(new NotificationRequest(
            "BOOK_CREATED_SYNC",
            "Livre enregistré dans le catalogue: " + saved.getTitle(),
            "admin",
            saved.getId()
        ));
        return saved;
    }

        // Admin create -> async only
        public Book createAsync(Book book) {
        Book saved = bookRepository.save(book);
        eventPublisher.publish(new BookEvent(
            "BOOK_CREATED",
            saved.getId(),
            saved.getTitle(),
            null,
            "Nouveau livre ajouté: " + saved.getTitle()
        ));
        return saved;
        }

    @Transactional
    public Book borrowSync(Long id, String userId) {
        // SYNC only: vérifier l'historique utilisateur via Feign
        var stats = notificationClient.getUserStats(userId);
        if (stats.count() >= maxBorrowsPerUser) {
            throw new RuntimeException("Limite d'emprunts atteinte pour " + userId
                    + " (" + stats.count() + " notifications)");
        }

        Book book = findById(id);
        if (!book.isAvailable()) {
            throw new RuntimeException("Livre déjà emprunté");
        }
        book.setAvailable(false);
        book.setBorrowedBy(userId);
        Book saved = bookRepository.save(book);

        // SYNC only: confirmation d'emprunt immédiate via Feign
        notificationClient.sendSyncNotification(new NotificationRequest(
                "BORROW_SYNC",
                "Emprunt confirmé pour: " + saved.getTitle(),
                userId,
                saved.getId()
        ));

        return saved;
    }

    @Transactional
    public Book borrowAsync(Long id, String userId) {
        Book book = findById(id);
        if (!book.isAvailable()) {
            throw new RuntimeException("Livre déjà emprunté");
        }
        book.setAvailable(false);
        book.setBorrowedBy(userId);
        Book saved = bookRepository.save(book);
        eventPublisher.publish(new BookEvent(
                "BOOK_BORROWED",
                saved.getId(),
                saved.getTitle(),
                userId,
                "Le livre '" + saved.getTitle() + "' a été emprunté par " + userId
        ));
        return saved;
    }

    @Transactional
    public Book returnSync(Long id) {
        Book book = findById(id);
        String previousBorrower = book.getBorrowedBy();
        book.setAvailable(true);
        book.setBorrowedBy(null);
        Book saved = bookRepository.save(book);

        // SYNC only: accusé de retour immédiat
        if (previousBorrower != null) {
            notificationClient.sendSyncNotification(new NotificationRequest(
                    "RETURN_SYNC",
                    "Retour enregistré pour: " + saved.getTitle(),
                    previousBorrower,
                    saved.getId()
            ));
        }
        return saved;
    }

    @Transactional
    public Book returnAsync(Long id) {
        Book book = findById(id);
        String previousBorrower = book.getBorrowedBy();
        book.setAvailable(true);
        book.setBorrowedBy(null);
        Book saved = bookRepository.save(book);
        eventPublisher.publish(new BookEvent(
                "BOOK_RETURNED",
                saved.getId(),
                saved.getTitle(),
                previousBorrower,
                "Le livre '" + saved.getTitle() + "' a été retourné"
        ));
        return saved;
    }

    /**
     * Allow ADMIN to set availability without performing a borrow action.
     */
    public Book setAvailability(Long id, boolean available) {
        Book book = findById(id);
        book.setAvailable(available);
        if (available) {
            // clear borrower when marking available
            book.setBorrowedBy(null);
        }
        Book saved = bookRepository.save(book);

        // default: notify via sync
        notificationClient.sendSyncNotification(new NotificationRequest(
            "AVAILABILITY_UPDATED_SYNC",
            "Disponibilité modifiée pour: " + saved.getTitle() + " -> " + (available ? "available" : "unavailable"),
            "admin",
            saved.getId()
        ));
        return saved;
    }

        // Admin: set availability using async only
        public Book setAvailabilityAsync(Long id, boolean available) {
        Book saved = setAvailability(id, available);
        eventPublisher.publish(new BookEvent(
            "BOOK_AVAILABILITY_CHANGED",
            saved.getId(),
            saved.getTitle(),
            null,
            "Disponibilité: " + (available ? "available" : "unavailable")
        ));
        return saved;
        }

    public void delete(Long id) {
        Book book = findById(id);
        // default delete: send sync notification
        notificationClient.sendSyncNotification(new NotificationRequest(
            "BOOK_DELETED_SYNC",
            "Livre retiré du catalogue: " + book.getTitle(),
            "admin",
            book.getId()
        ));
        bookRepository.deleteById(id);
    }

        // Admin delete -> async only
        public void deleteAsync(Long id) {
        Book book = findById(id);
        bookRepository.deleteById(id);
        eventPublisher.publish(new BookEvent(
            "BOOK_DELETED",
            book.getId(),
            book.getTitle(),
            "admin",
            "Le livre '" + book.getTitle() + "' a été supprimé du catalogue"
        ));
        }
}
