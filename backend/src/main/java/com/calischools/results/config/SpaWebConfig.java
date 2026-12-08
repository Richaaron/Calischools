package com.calischools.results.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

import java.io.IOException;

/**
 * Serves the Angular single-page app in production, where the built frontend is
 * bundled into the jar under {@code classpath:/static/}.
 *
 * <p>Unknown paths that are not real files fall back to {@code index.html} so
 * client-side routes (e.g. {@code /admin/sessions}) survive a deep link or page
 * refresh. REST endpoints under {@code /api/**} and the H2 console are excluded
 * and keep their normal 404 behavior.
 *
 * <p>Only active under the {@code prod} profile; local development serves the
 * frontend from the Angular dev server.
 */
@Configuration
@Profile("prod")
public class SpaWebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .resourceChain(true)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String resourcePath, Resource location) throws IOException {
                        Resource requested = location.createRelative(resourcePath);
                        if (requested.exists() && requested.isReadable()) {
                            return requested;
                        }
                        if (resourcePath.startsWith("api/") || resourcePath.startsWith("h2-console")) {
                            return null;
                        }
                        return new ClassPathResource("/static/index.html");
                    }
                });
    }
}
