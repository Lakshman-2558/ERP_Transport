package com.university.transport;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class TransportErpApplication {
    public static void main(String[] args) {
        SpringApplication.run(TransportErpApplication.class, args);
    }
}
