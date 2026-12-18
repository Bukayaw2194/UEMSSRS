package com.bahirw.uemssrs;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class UemssrsApplication {
    public static void main(String[] args) {
        SpringApplication.run(UemssrsApplication.class, args);
    }
}
