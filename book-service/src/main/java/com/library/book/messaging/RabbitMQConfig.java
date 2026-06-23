package com.library.book.messaging;

import com.library.book.dto.BookEvent;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String BOOK_EVENTS_QUEUE = "book.events";

    @Bean
    public Queue bookEventsQueue() {
        return new Queue(BOOK_EVENTS_QUEUE, true);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public BookEventPublisher bookEventPublisher(RabbitTemplate rabbitTemplate) {
        return new BookEventPublisher(rabbitTemplate);
    }

    public static class BookEventPublisher {
        private final RabbitTemplate rabbitTemplate;

        public BookEventPublisher(RabbitTemplate rabbitTemplate) {
            this.rabbitTemplate = rabbitTemplate;
        }

        public void publish(BookEvent event) {
                // log before publishing to help troubleshooting visibility in RabbitMQ management
                System.out.println("[RabbitMQ Publisher] Publishing event to queue '" + BOOK_EVENTS_QUEUE + "': " + event);
                rabbitTemplate.convertAndSend(BOOK_EVENTS_QUEUE, event);
        }
    }
}
