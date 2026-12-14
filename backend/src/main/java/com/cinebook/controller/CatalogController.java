package com.cinebook.controller;
import org.springframework.web.bind.annotation.*;
import com.cinebook.service.*;

@RestController @RequestMapping("/api")
public class CatalogController {
  private final CatalogService catalog;
  public CatalogController(CatalogService catalog){ this.catalog=catalog; }
  @GetMapping("/catalog") public Object all(){ return catalog.catalog(); }
}
