package com.cinebook.config;
import java.io.IOException;
import java.nio.file.*;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;
@Configuration
public class UploadConfig implements WebMvcConfigurer {
  @Override public void addResourceHandlers(ResourceHandlerRegistry r){
    try{ var dir=Files.createDirectories(Path.of("uploads")); r.addResourceHandler("/api/uploads/**").addResourceLocations(dir.toAbsolutePath().toUri().toString()); }
    catch(IOException e){ throw new IllegalStateException(e); }
  }
}
