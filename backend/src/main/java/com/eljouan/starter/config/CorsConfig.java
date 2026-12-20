/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */
package com.eljouan.starter.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * CORS (Cross-Origin Resource Sharing).
 *
 * Angular tourne sur http://localhost:4200 et l'API sur http://localhost:8080.
 * Pour le navigateur ce sont deux "origines" différentes : par sécurité, il bloque
 * les appels de l'une vers l'autre, sauf si l'API dit explicitement "j'autorise".
 * C'est ce que fait cette classe, pour notre front seulement.
 */
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:4200")
                .allowedMethods("GET");
    }
}
