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

        // SYNC 3 : notification immédiate à l'admin lors de la création
        notificationClient.sendSyncNotification(new NotificationRequest(
                "BOOK_CREATED_SYNC",
                "Livre enregistré dans le catalogue: " + saved.getTitle(),
                "admin",
                saved.getId()
        ));

        // ASYNC : événement catalogue mis à jour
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
    public Book borrow(Long id, String userId) {
        // SYNC 2 : vérifier l'historique utilisateur avant emprunt (Feign GET)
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

        // SYNC 1 : confirmation d'emprunt immédiate
        notificationClient.sendSyncNotification(new NotificationRequest(
                "BORROW_SYNC",
                "Emprunt confirmé pour: " + saved.getTitle(),
                userId,
                saved.getId()
        ));

        // ASYNC : événement emprunt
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
    public Book returnBook(Long id) {
        Book book = findById(id);
        String previousBorrower = book.getBorrowedBy();
        book.setAvailable(true);
        book.setBorrowedBy(null);
        Book saved = bookRepository.save(book);

        // SYNC 4 : accusé de retour immédiat
        if (previousBorrower != null) {
            notificationClient.sendSyncNotification(new NotificationRequest(
                    "RETURN_SYNC",
                    "Retour enregistré pour: " + saved.getTitle(),
                    previousBorrower,
                    saved.getId()
            ));
        }

        // ASYNC : événement retour
        eventPublisher.publish(new BookEvent(
                "BOOK_RETURNED",
                saved.getId(),
                saved.getTitle(),
                previousBorrower,
                "Le livre '" + saved.getTitle() + "' a été retourné"
        ));

        return saved;
    }

    public void delete(Long id) {
        Book book = findById(id);

        // SYNC 5 : alerte suppression immédiate
        notificationClient.sendSyncNotification(new NotificationRequest(
                "BOOK_DELETED_SYNC",
                "Livre retiré du catalogue: " + book.getTitle(),
                "admin",
                book.getId()
        ));

        bookRepository.deleteById(id);

        // ASYNC : événement suppression
        eventPublisher.publish(new BookEvent(
                "BOOK_DELETED",
                book.getId(),
                book.getTitle(),
                "admin",
                "Le livre '" + book.getTitle() + "' a été supprimé du catalogue"
        ));
    }
}
