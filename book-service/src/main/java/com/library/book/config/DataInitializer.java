package com.library.book.config;

import com.library.book.model.Book;
import com.library.book.repository.BookRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initBooks(BookRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                Book b1 = new Book();
                b1.setTitle("Le Petit Prince");
                b1.setAuthor("Antoine de Saint-Exupéry");
                b1.setIsbn("978-2070612758");
                b1.setYear(1943);

                Book b2 = new Book();
                b2.setTitle("1984");
                b2.setAuthor("George Orwell");
                b2.setIsbn("978-2070368228");
                b2.setYear(1949);

                Book b3 = new Book();
                b3.setTitle("L'Étranger");
                b3.setAuthor("Albert Camus");
                b3.setIsbn("978-2070360024");
                b3.setYear(1942);

                repository.save(b1);
                repository.save(b2);
                repository.save(b3);
            }
        };
    }
}
