package com.cinebook.controller;
import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import org.springframework.web.multipart.MultipartFile;
import com.cinebook.dto.BulkShows;
import com.cinebook.exception.ApiException;
import org.springframework.web.bind.annotation.*;
import com.cinebook.service.*;
import com.cinebook.entity.*;
import com.cinebook.security.AuthGuard;

@RestController @RequestMapping("/api/admin")
public class AdminController {
  private final CatalogService catalog; private final AuthGuard guard;
  public AdminController(CatalogService catalog,AuthGuard guard){ this.catalog=catalog; this.guard=guard; }
  @PostMapping("/movies") public Movie addMovie(@RequestHeader(value="Authorization",required=false) String h,@RequestBody Movie b){ guard.admin(h); return catalog.saveMovie(null,b); }
  @PutMapping("/movies/{id}") public Movie editMovie(@RequestHeader(value="Authorization",required=false) String h,@PathVariable Long id,@RequestBody Movie b){ guard.admin(h); return catalog.saveMovie(id,b); }
  @PostMapping("/theaters") public Theater addTheater(@RequestHeader(value="Authorization",required=false) String h,@RequestBody Theater b){ guard.admin(h); return catalog.saveTheater(null,b); }
  @PutMapping("/theaters/{id}") public Theater editTheater(@RequestHeader(value="Authorization",required=false) String h,@PathVariable Long id,@RequestBody Theater b){ guard.admin(h); return catalog.saveTheater(id,b); }
  @PostMapping("/screens") public Screen addScreen(@RequestHeader(value="Authorization",required=false) String h,@RequestBody Screen b){ guard.admin(h); return catalog.saveScreen(null,b); }
  @PutMapping("/screens/{id}") public Screen editScreen(@RequestHeader(value="Authorization",required=false) String h,@PathVariable Long id,@RequestBody Screen b){ guard.admin(h); return catalog.saveScreen(id,b); }
  @DeleteMapping("/movies/{id}") public void deleteMovie(@RequestHeader(value="Authorization",required=false) String h,@PathVariable Long id){ guard.admin(h); catalog.deleteMovie(id); }
  @DeleteMapping("/theaters/{id}") public void deleteTheater(@RequestHeader(value="Authorization",required=false) String h,@PathVariable Long id){ guard.admin(h); catalog.deleteTheater(id); }
  @DeleteMapping("/screens/{id}") public void deleteScreen(@RequestHeader(value="Authorization",required=false) String h,@PathVariable Long id){ guard.admin(h); catalog.deleteScreen(id); }
  @DeleteMapping("/shows/{id}") public void deleteShow(@RequestHeader(value="Authorization",required=false) String h,@PathVariable Long id){ guard.admin(h); catalog.deleteShow(id); }
  @PutMapping("/shows/{id}") public Showtime editShow(@RequestHeader(value="Authorization",required=false) String h,@PathVariable Long id,@RequestBody Showtime b){ guard.admin(h); return catalog.updateShow(id,b); }
  @PostMapping("/shows/bulk") public Object schedule(@RequestHeader(value="Authorization",required=false) String h,@RequestBody BulkShows b){ guard.admin(h); return catalog.schedule(b); }
  @PostMapping("/upload") public Map<String,String> upload(@RequestHeader(value="Authorization",required=false) String h,@RequestParam("file") MultipartFile file) throws IOException {
    guard.admin(h);
    var ext=Map.of("image/jpeg",".jpg","image/png",".png","image/webp",".webp").get(String.valueOf(file.getContentType()));
    ApiException.check(ext!=null,"Upload a JPG, PNG or WebP image");
    var name=UUID.randomUUID()+ext; Files.createDirectories(Path.of("uploads"));
    try(var in=file.getInputStream()){ Files.copy(in,Path.of("uploads",name)); }
    return Map.of("url","/api/uploads/"+name);
  }
}
